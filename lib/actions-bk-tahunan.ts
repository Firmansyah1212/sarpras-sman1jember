'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';
import { cekAksesBk } from './bk-auth';
import { todayWIB } from './jadwal';
import { PILIHAN_TAHUN_ALUMNI, jendelaKenaikan, tahunAjaranTujuan, tentukanKenaikan } from './bk-kenaikan';

export interface PratinjauKenaikan {
  error: string | null;
  tahunAjaran: string;
  boleh: boolean;
  alasanTidakBoleh: string | null;
  sudah: { waktu: string; naik: number; lulus: number } | null;
  naikX: number; // X -> XI
  naikXI: number; // XI -> XII
  lulus: number; // XII -> lulus
  butuh: number; // kelas X tanpa data penjurusan
  lewati: number; // kelas tidak dikenali
  contohButuh: { nama: string; kelas: string }[];
  contohLewati: { nama: string; kelas: string }[];
}

interface Rencana {
  nis: string;
  kelas: string | null;
  lulus: boolean;
}

async function bacaSemua<T>(ambil: (dari: number, sampai: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<{ data: T[]; error: string | null }> {
  const out: T[] = [];
  for (let dari = 0; ; dari += 1000) {
    const { data, error } = await ambil(dari, dari + 999);
    if (error) return { data: [], error: error.message };
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return { data: out, error: null };
}

async function susunRencana() {
  const siswa = await bacaSemua<{ nis: string; nama: string; kelas: string }>((a, b) =>
    supabaseAdmin.from('bk_siswa').select('nis, nama, kelas').eq('aktif', true).order('nis').range(a, b),
  );
  if (siswa.error) return { error: siswa.error };

  // Data penjurusan dipakai hanya untuk kelas X. Jika tabelnya belum ada, dianggap kosong.
  const peta = new Map<string, string>();
  const jur = await bacaSemua<{ nis: string; kelas_tujuan: string | null }>((a, b) =>
    supabaseAdmin.from('penjurusan').select('nis, kelas_tujuan').order('nis').range(a, b),
  );
  if (!jur.error) jur.data.forEach((j) => j.kelas_tujuan && peta.set(j.nis, j.kelas_tujuan));

  const rencana: Rencana[] = [];
  const r = { naikX: 0, naikXI: 0, lulus: 0, butuh: 0, lewati: 0 };
  const contohButuh: { nama: string; kelas: string }[] = [];
  const contohLewati: { nama: string; kelas: string }[] = [];

  for (const s of siswa.data) {
    const nisPenjurusan = s.nis.replace(/^0+/, '');
    const a = tentukanKenaikan(s.kelas, peta.get(nisPenjurusan) ?? null);
    if (a.jenis === 'naik') {
      a.dari === 'X' ? r.naikX++ : r.naikXI++;
      rencana.push({ nis: s.nis, kelas: a.kelasBaru, lulus: false });
    } else if (a.jenis === 'lulus') {
      r.lulus++;
      rencana.push({ nis: s.nis, kelas: null, lulus: true });
    } else if (a.jenis === 'butuh') {
      r.butuh++;
      if (contohButuh.length < 30) contohButuh.push({ nama: s.nama, kelas: s.kelas });
    } else {
      r.lewati++;
      if (contohLewati.length < 30) contohLewati.push({ nama: s.nama, kelas: s.kelas });
    }
  }
  return { error: null, rencana, ...r, contohButuh, contohLewati };
}

export async function pratinjauKenaikan(): Promise<PratinjauKenaikan> {
  const kosong: PratinjauKenaikan = {
    error: null, tahunAjaran: '', boleh: false, alasanTidakBoleh: null, sudah: null,
    naikX: 0, naikXI: 0, lulus: 0, butuh: 0, lewati: 0, contohButuh: [], contohLewati: [],
  };
  const akses = await cekAksesBk();
  if (akses.status !== 'ok') return { ...kosong, error: 'Akses ditolak. Fitur ini hanya untuk akun guru BK.' };

  try {
    const hariIni = todayWIB();
    const tahunAjaran = tahunAjaranTujuan(hariIni);

    const { data: log, error: eLog } = await supabaseAdmin.from('bk_kenaikan').select('waktu, naik, lulus').eq('tahun_ajaran', tahunAjaran).maybeSingle();
    if (eLog) return { ...kosong, tahunAjaran, error: /relation|does not exist|schema cache/i.test(eLog.message) ? 'Fitur ini belum aktif. Jalankan database/bk-kenaikan-kelas.sql di Supabase dulu.' : eLog.message };

    const rc = await susunRencana();
    if (rc.error !== null) return { ...kosong, tahunAjaran, error: rc.error };

    let alasan: string | null = null;
    if (log) alasan = `Kenaikan kelas untuk tahun ajaran ${tahunAjaran} sudah dijalankan.`;
    else if (!jendelaKenaikan(hariIni)) alasan = 'Kenaikan kelas hanya bisa dijalankan pada bulan Mei sampai September, menjelang atau di awal tahun ajaran baru.';
    else if (rc.naikX + rc.naikXI + rc.lulus === 0) alasan = 'Tidak ada siswa yang bisa dinaikkan.';

    return {
      error: null, tahunAjaran, boleh: alasan === null, alasanTidakBoleh: alasan,
      sudah: log ? { waktu: log.waktu, naik: log.naik, lulus: log.lulus } : null,
      naikX: rc.naikX, naikXI: rc.naikXI, lulus: rc.lulus, butuh: rc.butuh, lewati: rc.lewati,
      contohButuh: rc.contohButuh, contohLewati: rc.contohLewati,
    };
  } catch (e) {
    return { ...kosong, error: e instanceof Error ? e.message : 'Gagal memeriksa data.' };
  }
}

export async function jalankanKenaikan(opsi: { izinkanSisa: boolean }): Promise<{ success: boolean; message: string }> {
  const akses = await cekAksesBk();
  if (akses.status !== 'ok') return { success: false, message: 'Akses ditolak. Fitur ini hanya untuk akun guru BK.' };

  const p = await pratinjauKenaikan(); // dihitung ulang di server; kiriman dari browser tidak dipercaya
  if (p.error) return { success: false, message: p.error };
  if (!p.boleh) return { success: false, message: p.alasanTidakBoleh ?? 'Kenaikan kelas belum bisa dijalankan.' };
  if ((p.butuh > 0 || p.lewati > 0) && !opsi?.izinkanSisa) {
    return { success: false, message: 'Ada siswa yang tidak akan berubah kelasnya. Centang persetujuan di bawah daftar tersebut dulu.' };
  }

  const rc = await susunRencana();
  if (rc.error !== null) return { success: false, message: rc.error };

  const { data, error } = await supabaseAdmin.rpc('bk_terapkan_kenaikan', {
    p_tahun: p.tahunAjaran,
    p_rencana: rc.rencana,
    p_oleh: akses.userId,
  });
  if (error) {
    if (/duplicate key|23505/i.test(error.message)) return { success: false, message: `Kenaikan kelas untuk tahun ajaran ${p.tahunAjaran} sudah pernah dijalankan.` };
    if (/function|schema cache/i.test(error.message)) return { success: false, message: 'Fungsi kenaikan belum ada. Jalankan database/bk-kenaikan-kelas.sql di Supabase dulu.' };
    return { success: false, message: `Gagal menjalankan: ${error.message}. Tidak ada data yang berubah.` };
  }

  revalidatePath('/admin/bk', 'layout');
  const h = (data ?? {}) as { naik?: number; lulus?: number };
  return { success: true, message: `Selesai untuk tahun ajaran ${p.tahunAjaran}: ${h.naik ?? 0} siswa naik kelas, ${h.lulus ?? 0} siswa lulus (dinonaktifkan).` };
}

// ------------------------------------------------------------
// Pembersihan alumni
// ------------------------------------------------------------
function batasTanggal(tahun: number): string {
  const [y, m, d] = todayWIB().split('-').map(Number);
  return `${y - tahun}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

const tahunValid = (t: number) => (PILIHAN_TAHUN_ALUMNI as readonly number[]).includes(t);

export async function pratinjauAlumni(tahun: number): Promise<{ error: string | null; jumlah: number }> {
  const akses = await cekAksesBk();
  if (akses.status !== 'ok') return { error: 'Akses ditolak.', jumlah: 0 };
  if (!tahunValid(tahun)) return { error: 'Pilihan tahun tidak valid.', jumlah: 0 };
  const { count, error } = await supabaseAdmin
    .from('bk_siswa')
    .select('id', { count: 'exact', head: true })
    .eq('aktif', false)
    .not('nonaktif_pada', 'is', null)
    .lt('nonaktif_pada', batasTanggal(tahun));
  if (error) return { error: /column|does not exist/i.test(error.message) ? 'Fitur ini belum aktif. Jalankan database/bk-kenaikan-kelas.sql di Supabase dulu.' : error.message, jumlah: 0 };
  return { error: null, jumlah: count ?? 0 };
}

export async function hapusAlumni(tahun: number): Promise<{ success: boolean; message: string }> {
  const akses = await cekAksesBk();
  if (akses.status !== 'ok') return { success: false, message: 'Akses ditolak.' };
  if (!tahunValid(tahun)) return { success: false, message: 'Pilihan tahun tidak valid.' };
  const { data, error } = await supabaseAdmin
    .from('bk_siswa')
    .delete()
    .eq('aktif', false)
    .not('nonaktif_pada', 'is', null)
    .lt('nonaktif_pada', batasTanggal(tahun))
    .select('id');
  if (error) return { success: false, message: `Gagal menghapus: ${error.message}` };
  revalidatePath('/admin/bk', 'layout');
  return { success: true, message: `${data?.length ?? 0} data alumni beserta riwayat keterlambatan dan panggilannya sudah dihapus permanen.` };
}
