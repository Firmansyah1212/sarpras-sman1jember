'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';
import { cekAksesBk } from './bk-auth';
import { addDays, todayWIB } from './jadwal';
import {
  JUMLAH_TAHAP,
  MAX_ALASAN,
  MIN_ALASAN,
  PER_TAHAP,
  SEMESTER_RE,
  hitungStatus,
  isValidJam,
  isValidYmd,
  labelSemester,
  ringkasStatus,
  semesterDari,
  type ImporRow,
  type SiswaBk,
  type StatusBK,
} from './bk-config';
import { MAX_BARIS_IMPOR } from './bk-impor';

export interface ActionResult {
  success: boolean;
  message: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clean = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

const TIDAK_BERHAK: ActionResult = {
  success: false,
  message: 'Akses ditolak. Fitur ini hanya untuk akun guru BK. Silakan login ulang dengan akun BK.',
};

// Mengembalikan id pengguna jika akun adalah guru BK, selain itu null
async function guruBk(): Promise<string | null> {
  const akses = await cekAksesBk();
  return akses.status === 'ok' ? akses.userId : null;
}

function refresh() {
  revalidatePath('/admin/bk', 'layout');
}

async function hitungSemester(siswaId: string, semester: string) {
  const [{ count }, { data: p }] = await Promise.all([
    supabaseAdmin
      .from('bk_keterlambatan')
      .select('id', { count: 'exact', head: true })
      .eq('siswa_id', siswaId)
      .eq('semester', semester),
    supabaseAdmin.from('bk_panggilan').select('tahap').eq('siswa_id', siswaId).eq('semester', semester),
  ]);
  const status = hitungStatus(count ?? 0, (p ?? []).map((x: { tahap: number }) => x.tahap));
  return status;
}

// ------------------------------------------------------------
// Cari siswa (untuk form input)
// ------------------------------------------------------------
export interface SiswaCari extends SiswaBk {
  status: StatusBK;
  ringkas: string;
  nada: string;
}

export async function cariSiswaBk(input: {
  q: string;
  kelas: string;
}): Promise<{ success: boolean; message: string; items: SiswaCari[] }> {
  if (!(await guruBk())) return { ...TIDAK_BERHAK, items: [] };

  // Sisakan karakter aman agar tidak merusak pola pencarian
  const q = String(input?.q ?? '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 60);
  const kelas = clean(input?.kelas, 30);
  if (!kelas && q.length < 2) return { success: true, message: 'OK', items: [] };

  let query = supabaseAdmin
    .from('bk_siswa')
    .select('id, nis, nisn, nama, jk, kelas, aktif')
    .eq('aktif', true);

  if (kelas) query = query.eq('kelas', kelas);
  if (q) {
    query = /^\d+$/.test(q) ? query.or(`nis.like.${q}%,nisn.like.${q}%`) : query.ilike('nama', `%${q}%`);
  }

  const { data, error } = await query.order('nama', { ascending: true }).limit(40);
  if (error) return { success: false, message: `Gagal mencari siswa: ${error.message}`, items: [] };

  const siswa = (data ?? []) as SiswaBk[];
  if (siswa.length === 0) return { success: true, message: 'OK', items: [] };

  const semester = semesterDari(todayWIB());
  const ids = siswa.map((s) => s.id);
  const [{ data: late }, { data: pang }] = await Promise.all([
    supabaseAdmin.from('bk_keterlambatan').select('siswa_id').eq('semester', semester).in('siswa_id', ids).limit(5000),
    supabaseAdmin.from('bk_panggilan').select('siswa_id, tahap').eq('semester', semester).in('siswa_id', ids),
  ]);

  const jumlah = new Map<string, number>();
  for (const r of late ?? []) jumlah.set(r.siswa_id, (jumlah.get(r.siswa_id) ?? 0) + 1);
  const tahap = new Map<string, number[]>();
  for (const r of pang ?? []) tahap.set(r.siswa_id, [...(tahap.get(r.siswa_id) ?? []), r.tahap]);

  const items = siswa.map((s) => {
    const status = hitungStatus(jumlah.get(s.id) ?? 0, tahap.get(s.id) ?? []);
    const r = ringkasStatus(status);
    return { ...s, status, ringkas: r.teks, nada: r.nada };
  });
  return { success: true, message: 'OK', items };
}

// ------------------------------------------------------------
// Catat keterlambatan
// ------------------------------------------------------------
export interface CatatResult extends ActionResult {
  jumlah?: number;
  tahapBaru?: number | null; // tahap panggilan yang baru tercapai oleh catatan ini
  tindakLanjut?: boolean;
}

export async function catatKeterlambatan(input: {
  siswa_id: string;
  tanggal: string;
  jam_datang: string;
  alasan: string;
}): Promise<CatatResult> {
  const userId = await guruBk();
  if (!userId) return TIDAK_BERHAK;

  if (!UUID_RE.test(String(input?.siswa_id))) return { success: false, message: 'Pilih siswa terlebih dahulu.' };

  const tanggal = String(input.tanggal ?? '');
  if (!isValidYmd(tanggal)) return { success: false, message: 'Tanggal tidak valid.' };
  const hariIni = todayWIB();
  if (tanggal > hariIni) return { success: false, message: 'Tanggal tidak boleh di masa depan.' };
  if (tanggal < addDays(hariIni, -400)) return { success: false, message: 'Tanggal terlalu lama.' };

  const jam = String(input.jam_datang ?? '');
  if (!isValidJam(jam)) return { success: false, message: 'Jam datang tidak valid (format 07:15).' };

  const alasan = clean(input.alasan, MAX_ALASAN);
  if (alasan.length < MIN_ALASAN) return { success: false, message: 'Alasan keterlambatan wajib diisi.' };

  const { data: siswa, error: errSiswa } = await supabaseAdmin
    .from('bk_siswa')
    .select('id, nama, kelas, aktif')
    .eq('id', input.siswa_id)
    .maybeSingle();
  if (errSiswa) return { success: false, message: `Gagal membaca data siswa: ${errSiswa.message}` };
  if (!siswa) return { success: false, message: 'Siswa tidak ditemukan.' };
  if (!siswa.aktif) return { success: false, message: 'Siswa ini sudah tidak aktif.' };

  const semester = semesterDari(tanggal);
  const { error } = await supabaseAdmin.from('bk_keterlambatan').insert({
    siswa_id: siswa.id,
    kelas: siswa.kelas,
    tanggal,
    jam_datang: jam,
    alasan,
    semester,
    dicatat_oleh: userId,
  });

  if (error) {
    if (error.code === '23505') {
      return { success: false, message: `${siswa.nama} sudah tercatat terlambat pada tanggal tersebut.` };
    }
    return { success: false, message: `Gagal menyimpan: ${error.message}` };
  }

  const status = await hitungSemester(siswa.id, semester);
  const n = status.jumlah;
  const tahapBaru = n % PER_TAHAP === 0 && n <= PER_TAHAP * JUMLAH_TAHAP ? n / PER_TAHAP : null;

  let pesan = `Tersimpan: ${siswa.nama} (${siswa.kelas}) terlambat pukul ${jam}. Ini keterlambatan ke-${n} pada ${labelSemester(semester)}.`;
  if (status.tindakLanjut) {
    pesan += ' Sudah lebih dari 9 kali, perlu tindak lanjut.';
  } else if (tahapBaru) {
    pesan += ` Mencapai ${n}x: jadwalkan panggilan orang tua tahap ${tahapBaru}.`;
  } else if (status.tahapBelumDipanggil.length > 0) {
    pesan += ` Panggilan orang tua tahap ${status.tahapBelumDipanggil.join(' & ')} belum dijadwalkan.`;
  } else if (status.tahapBerikut !== null && status.sisaKeBerikut !== null) {
    pesan += ` ${status.sisaKeBerikut}x lagi menuju panggilan tahap ${status.tahapBerikut}.`;
  }

  refresh();
  return { success: true, message: pesan, jumlah: n, tahapBaru, tindakLanjut: status.tindakLanjut };
}

export async function hapusKeterlambatan(id: string): Promise<ActionResult> {
  if (!(await guruBk())) return TIDAK_BERHAK;
  if (!UUID_RE.test(String(id))) return { success: false, message: 'Data tidak valid.' };

  const { error } = await supabaseAdmin.from('bk_keterlambatan').delete().eq('id', id);
  if (error) return { success: false, message: `Gagal menghapus: ${error.message}` };

  refresh();
  return { success: true, message: 'Catatan keterlambatan dihapus.' };
}

// ------------------------------------------------------------
// Panggilan orang tua
// ------------------------------------------------------------
export async function jadwalkanPanggilan(input: {
  siswa_id: string;
  semester: string;
  tahap: number;
  tanggal: string;
  jam: string;
}): Promise<ActionResult> {
  const userId = await guruBk();
  if (!userId) return TIDAK_BERHAK;

  const tahap = Number(input?.tahap);
  if (!UUID_RE.test(String(input?.siswa_id)) || !SEMESTER_RE.test(String(input?.semester))) {
    return { success: false, message: 'Data tidak valid.' };
  }
  if (!Number.isInteger(tahap) || tahap < 1 || tahap > JUMLAH_TAHAP) {
    return { success: false, message: 'Tahap panggilan tidak valid.' };
  }

  const tanggal = String(input.tanggal ?? '');
  if (!isValidYmd(tanggal)) return { success: false, message: 'Tanggal panggilan tidak valid.' };
  const hariIni = todayWIB();
  if (tanggal < addDays(hariIni, -30) || tanggal > addDays(hariIni, 365)) {
    return { success: false, message: 'Tanggal panggilan di luar rentang yang wajar.' };
  }

  const jam = String(input.jam ?? '').trim();
  if (jam && !isValidJam(jam)) return { success: false, message: 'Jam panggilan tidak valid (format 08:00).' };

  // Panggilan tahap N baru boleh dijadwalkan setelah siswa terlambat N x 3 kali
  const status = await hitungSemester(input.siswa_id, input.semester);
  if (status.jumlah < tahap * PER_TAHAP) {
    return {
      success: false,
      message: `Panggilan tahap ${tahap} baru bisa dijadwalkan setelah ${tahap * PER_TAHAP}x terlambat (saat ini ${status.jumlah}x).`,
    };
  }

  const { error } = await supabaseAdmin.from('bk_panggilan').insert({
    siswa_id: input.siswa_id,
    semester: input.semester,
    tahap,
    tanggal,
    jam: jam || null,
    dicatat_oleh: userId,
  });

  if (error) {
    if (error.code === '23505') return { success: false, message: `Panggilan tahap ${tahap} sudah dijadwalkan.` };
    return { success: false, message: `Gagal menyimpan: ${error.message}` };
  }

  refresh();
  return { success: true, message: `Panggilan tahap ${tahap} dijadwalkan.` };
}

export async function ubahStatusPanggilan(id: string, hadir: boolean | null): Promise<ActionResult> {
  if (!(await guruBk())) return TIDAK_BERHAK;
  if (!UUID_RE.test(String(id)) || (hadir !== null && typeof hadir !== 'boolean')) {
    return { success: false, message: 'Data tidak valid.' };
  }

  const { error } = await supabaseAdmin.from('bk_panggilan').update({ hadir }).eq('id', id);
  if (error) return { success: false, message: `Gagal menyimpan: ${error.message}` };

  refresh();
  return { success: true, message: 'Status kehadiran disimpan.' };
}

export async function hapusPanggilan(id: string): Promise<ActionResult> {
  if (!(await guruBk())) return TIDAK_BERHAK;
  if (!UUID_RE.test(String(id))) return { success: false, message: 'Data tidak valid.' };

  const { error } = await supabaseAdmin.from('bk_panggilan').delete().eq('id', id);
  if (error) return { success: false, message: `Gagal menghapus: ${error.message}` };

  refresh();
  return { success: true, message: 'Jadwal panggilan dihapus.' };
}

// ------------------------------------------------------------
// Impor data siswa (dari Excel yang sudah dibaca di browser)
// ------------------------------------------------------------
export interface ImporResult extends ActionResult {
  baru?: number;
  diperbarui?: number;
  dinonaktifkan?: number;
}

export async function imporSiswa(rows: ImporRow[], opsi: { nonaktifkan: boolean }): Promise<ImporResult> {
  if (!(await guruBk())) return TIDAK_BERHAK;
  if (!Array.isArray(rows) || rows.length === 0) return { success: false, message: 'Tidak ada data untuk diimpor.' };
  if (rows.length > MAX_BARIS_IMPOR) return { success: false, message: `Terlalu banyak baris (maksimal ${MAX_BARIS_IMPOR}).` };

  // Validasi ulang di server: jangan percaya data dari browser
  const bersih = new Map<string, ImporRow>();
  for (const r of rows) {
    const nis = clean(r?.nis, 30);
    const nama = clean(r?.nama, 150);
    const kelas = clean(r?.kelas, 30).toUpperCase();
    if (!nis || !nama || !kelas) {
      return { success: false, message: 'Ada baris tanpa NIS, nama, atau kelas. Periksa berkasnya lalu coba lagi.' };
    }
    const nisn = clean(r?.nisn, 20);
    bersih.set(nis, { nis, nisn: nisn || null, nama, kelas, jk: r?.jk === 'L' || r?.jk === 'P' ? r.jk : null });
  }

  // Siswa yang sudah ada, untuk menghitung baru / diperbarui dan menonaktifkan yang tidak ada di berkas
  const ada: { id: string; nis: string; aktif: boolean }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin
      .from('bk_siswa')
      .select('id, nis, aktif')
      .order('id')
      .range(from, from + 999);
    if (error) return { success: false, message: `Gagal membaca data siswa: ${error.message}` };
    ada.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const nisAda = new Set(ada.map((a) => a.nis));

  // Pengaman: berkas yang salah (mis. hanya satu kelas) jangan sampai menonaktifkan hampir semua siswa
  let akanNonaktif: string[] = [];
  if (opsi?.nonaktifkan) {
    akanNonaktif = ada.filter((a) => a.aktif && !bersih.has(a.nis)).map((a) => a.id);
    const aktifSekarang = ada.filter((a) => a.aktif).length;
    if (aktifSekarang > 0 && akanNonaktif.length > aktifSekarang * 0.5) {
      return {
        success: false,
        message: `Impor dibatalkan: ${akanNonaktif.length} dari ${aktifSekarang} siswa aktif akan dinonaktifkan. Kemungkinan berkas hanya berisi sebagian kelas. Kalau memang mengimpor per kelas atau per angkatan, hilangkan centang "Nonaktifkan siswa yang tidak ada di berkas" lalu coba lagi. Tidak ada data yang diubah.`,
      };
    }
  }

  const daftar = Array.from(bersih.values());
  const waktu = new Date().toISOString();
  for (let i = 0; i < daftar.length; i += 400) {
    const { error } = await supabaseAdmin
      .from('bk_siswa')
      .upsert(
        daftar.slice(i, i + 400).map((r) => ({ ...r, aktif: true, updated_at: waktu })),
        { onConflict: 'nis' }
      );
    if (error) {
      return { success: false, message: `Impor berhenti di baris ${i + 1}: ${error.message}. Impor ulang aman dilakukan.` };
    }
  }

  for (let i = 0; i < akanNonaktif.length; i += 100) {
    const { error } = await supabaseAdmin
      .from('bk_siswa')
      .update({ aktif: false, updated_at: waktu })
      .in('id', akanNonaktif.slice(i, i + 100));
    if (error) return { success: false, message: `Data masuk, tetapi gagal menonaktifkan siswa lama: ${error.message}` };
  }

  const baru = daftar.filter((r) => !nisAda.has(r.nis)).length;
  refresh();
  return {
    success: true,
    message: `Impor selesai: ${baru} siswa baru, ${daftar.length - baru} diperbarui${akanNonaktif.length ? `, ${akanNonaktif.length} dinonaktifkan` : ''}.`,
    baru,
    diperbarui: daftar.length - baru,
    dinonaktifkan: akanNonaktif.length,
  };
}
