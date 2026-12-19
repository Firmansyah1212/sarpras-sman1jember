'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';
import { cekAksesPrestasi } from './prestasi-auth';
import { addDays, todayWIB } from './jadwal';
import { isValidYmd } from './bk-config';
import { MAX_BARIS_IMPOR_PRESTASI } from './prestasi-impor';
import {
  MAX_KELAS,
  MAX_LOMBA,
  MAX_NAMA,
  MAX_NO_SERTIFIKAT,
  bersihkanLink,
  isBidang,
  MAX_CAPAIAN,
  MAX_PENYELENGGARA,
  MIN_CAPAIAN,
  normalisasiCapaian,
  isTingkat,
  semesterDari,
} from './prestasi-config';

export interface ActionResult {
  success: boolean;
  message: string;
}

export interface PrestasiInput {
  nama: string;
  kelas: string;
  nama_lomba: string;
  penyelenggara: string;
  bidang: string;
  tingkat: string;
  capaian: string;
  tanggal_lomba: string;
  no_sertifikat: string;
  link_sertifikat: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clean = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

const TIDAK_BERHAK: ActionResult = {
  success: false,
  message: 'Akses ditolak. Fitur ini hanya untuk akun prestasi. Silakan login ulang dengan akun yang sesuai.',
};

async function akunPrestasi(): Promise<string | null> {
  const akses = await cekAksesPrestasi();
  return akses.status === 'ok' ? akses.userId : null;
}

function refresh() {
  revalidatePath('/admin/prestasi', 'layout');
}

// Memeriksa dan merapikan isian. Mengembalikan pesan galat atau data siap simpan.
function periksa(
  input: PrestasiInput,
  opsi: { wajibPenyelenggara: boolean } = { wajibPenyelenggara: true }
): { error: string } | { error: null; data: Record<string, string | null> } {
  const nama = clean(input?.nama, MAX_NAMA);
  if (nama.length < 3) return { error: 'Nama siswa wajib diisi (minimal 3 huruf).' };

  const kelas = clean(input?.kelas, MAX_KELAS);
  if (!kelas) return { error: 'Kelas wajib diisi.' };

  const namaLomba = clean(input?.nama_lomba, MAX_LOMBA);
  if (namaLomba.length < 3) return { error: 'Nama lomba wajib diisi.' };

  if (!isBidang(input?.bidang)) return { error: 'Pilih bidang: akademik atau non-akademik.' };
  if (!isTingkat(input?.tingkat)) return { error: 'Pilih tingkat lomba.' };
  const penyelenggara = clean(input?.penyelenggara, MAX_PENYELENGGARA);
  if (opsi.wajibPenyelenggara && penyelenggara.length < 2) return { error: 'Penyelenggara lomba wajib diisi.' };

  const capaian = normalisasiCapaian(input?.capaian);
  if (capaian.length < MIN_CAPAIAN) return { error: `Capaian wajib diisi (pilih atau ketik, maksimal ${MAX_CAPAIAN} karakter).` };

  const tanggal = String(input?.tanggal_lomba ?? '');
  if (!isValidYmd(tanggal)) return { error: 'Tanggal lomba tidak valid.' };
  const hariIni = todayWIB();
  if (tanggal > hariIni) return { error: 'Tanggal lomba tidak boleh di masa depan.' };
  if (tanggal < addDays(hariIni, -365 * 5)) return { error: 'Tanggal lomba terlalu lama (maksimal 5 tahun lalu).' };

  const noSert = clean(input?.no_sertifikat, MAX_NO_SERTIFIKAT) || null;

  const linkMentah = String(input?.link_sertifikat ?? '').trim();
  const link = bersihkanLink(linkMentah);
  if (linkMentah && !link) return { error: 'Link sertifikat tidak valid. Gunakan alamat yang diawali http:// atau https://.' };

  return {
    error: null,
    data: {
      nama,
      kelas,
      nama_lomba: namaLomba,
      bidang: input.bidang,
      tingkat: input.tingkat,
      penyelenggara: penyelenggara || null,
      capaian,
      tanggal_lomba: tanggal,
      semester: semesterDari(tanggal),
      no_sertifikat: noSert,
      link_sertifikat: link,
    },
  };
}

export async function simpanPrestasi(input: PrestasiInput): Promise<ActionResult> {
  const userId = await akunPrestasi();
  if (!userId) return TIDAK_BERHAK;

  const p = periksa(input);
  if (p.error !== null) return { success: false, message: p.error };

  // Cegah catatan ganda (siswa, lomba, dan tanggal yang sama)
  const { count, error: errCek } = await supabaseAdmin
    .from('prestasi')
    .select('id', { count: 'exact', head: true })
    .ilike('nama', String(p.data.nama).replace(/[%_\\]/g, ''))
    .ilike('nama_lomba', String(p.data.nama_lomba).replace(/[%_\\]/g, ''))
    .eq('tanggal_lomba', String(p.data.tanggal_lomba));
  if (errCek) return { success: false, message: `Gagal menyimpan: ${errCek.message}` };
  if ((count ?? 0) > 0) {
    return { success: false, message: 'Prestasi ini sudah tercatat (siswa, lomba, dan tanggal sama). Periksa di tab Daftar.' };
  }

  const { error } = await supabaseAdmin.from('prestasi').insert({ ...p.data, dicatat_oleh: userId });
  if (error) return { success: false, message: `Gagal menyimpan: ${error.message}` };

  refresh();
  return { success: true, message: `Prestasi ${p.data.nama} berhasil disimpan.` };
}

export async function ubahPrestasi(id: string, input: PrestasiInput): Promise<ActionResult> {
  if (!(await akunPrestasi())) return TIDAK_BERHAK;
  if (!UUID_RE.test(String(id))) return { success: false, message: 'Data tidak ditemukan.' };

  const p = periksa(input);
  if (p.error !== null) return { success: false, message: p.error };

  const { data, error } = await supabaseAdmin
    .from('prestasi')
    .update({ ...p.data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');
  if (error) return { success: false, message: `Gagal menyimpan: ${error.message}` };
  if (!data || data.length === 0) return { success: false, message: 'Data tidak ditemukan.' };

  refresh();
  return { success: true, message: 'Perubahan disimpan.' };
}

export async function hapusPrestasi(id: string): Promise<ActionResult> {
  if (!(await akunPrestasi())) return TIDAK_BERHAK;
  if (!UUID_RE.test(String(id))) return { success: false, message: 'Data tidak ditemukan.' };

  const { error } = await supabaseAdmin.from('prestasi').delete().eq('id', id);
  if (error) return { success: false, message: `Gagal menghapus: ${error.message}` };

  refresh();
  return { success: true, message: 'Prestasi dihapus.' };
}

// ------------------------------------------------------------
// Impor dari Excel/CSV (dibaca di browser; divalidasi ulang di sini)
// ------------------------------------------------------------
export interface ImporPrestasiResult extends ActionResult {
  masuk?: number;
  duplikat?: number;
  ditolak?: number;
}

const kunciDuplikat = (nama: unknown, lomba: unknown, tanggal: unknown) =>
  `${String(nama).toLowerCase()}|${String(lomba).toLowerCase()}|${tanggal}`;

export async function imporPrestasi(rows: PrestasiInput[]): Promise<ImporPrestasiResult> {
  const userId = await akunPrestasi();
  if (!userId) return TIDAK_BERHAK;
  if (!Array.isArray(rows) || rows.length === 0) return { success: false, message: 'Tidak ada data untuk diimpor.' };
  if (rows.length > MAX_BARIS_IMPOR_PRESTASI) {
    return { success: false, message: `Terlalu banyak baris (maksimal ${MAX_BARIS_IMPOR_PRESTASI} per impor).` };
  }

  // Validasi ulang tiap baris: jangan percaya data dari browser
  const valid: Record<string, string | null>[] = [];
  let ditolak = 0;
  for (const r of rows) {
    const p = periksa(r, { wajibPenyelenggara: false });
    if (p.error !== null) ditolak++;
    else valid.push(p.data);
  }
  if (valid.length === 0) return { success: false, message: 'Tidak ada baris yang lolos pemeriksaan. Periksa kembali berkasnya.' };

  // Buang baris kembar: di dalam berkas dan yang sudah tercatat (siswa + lomba + tanggal sama)
  const tanggalList = valid.map((v) => String(v.tanggal_lomba)).sort();
  const sudahAda = new Set<string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin
      .from('prestasi')
      .select('nama, nama_lomba, tanggal_lomba')
      .gte('tanggal_lomba', tanggalList[0])
      .lte('tanggal_lomba', tanggalList[tanggalList.length - 1])
      .order('id')
      .range(from, from + 999);
    if (error) return { success: false, message: `Gagal memeriksa data yang sudah ada: ${error.message}` };
    for (const d of data ?? []) sudahAda.add(kunciDuplikat(d.nama, d.nama_lomba, d.tanggal_lomba));
    if (!data || data.length < 1000) break;
  }

  const baru: Record<string, string | null>[] = [];
  let duplikat = 0;
  for (const v of valid) {
    const k = kunciDuplikat(v.nama, v.nama_lomba, v.tanggal_lomba);
    if (sudahAda.has(k)) {
      duplikat++;
      continue;
    }
    sudahAda.add(k);
    baru.push(v);
  }

  for (let i = 0; i < baru.length; i += 200) {
    const { error } = await supabaseAdmin
      .from('prestasi')
      .insert(baru.slice(i, i + 200).map((v) => ({ ...v, dicatat_oleh: userId })));
    if (error) {
      return {
        success: false,
        message: `Impor berhenti setelah ${i} baris: ${error.message}. Baris yang sudah masuk tidak akan ganda jika Anda mengimpor ulang berkas yang sama.`,
      };
    }
  }

  refresh();
  const catatan = [duplikat ? `${duplikat} dilewati karena sudah tercatat` : '', ditolak ? `${ditolak} ditolak` : ''].filter(Boolean);
  return {
    success: true,
    message: `Impor selesai: ${baru.length} prestasi masuk${catatan.length ? `, ${catatan.join(', ')}` : ''}.`,
    masuk: baru.length,
    duplikat,
    ditolak,
  };
}

export async function hapusPrestasiBanyak(ids: string[]): Promise<ActionResult> {
  if (!(await akunPrestasi())) return TIDAK_BERHAK;
  if (!Array.isArray(ids) || ids.length === 0) return { success: false, message: 'Tidak ada prestasi yang dipilih.' };
  const unik = Array.from(new Set(ids.map(String)));
  if (unik.length > 1000) return { success: false, message: 'Terlalu banyak sekaligus (maksimal 1000).' };
  if (unik.some((id) => !UUID_RE.test(id))) return { success: false, message: 'Ada data yang tidak valid.' };

  for (let i = 0; i < unik.length; i += 100) {
    const { error } = await supabaseAdmin.from('prestasi').delete().in('id', unik.slice(i, i + 100));
    if (error) return { success: false, message: `Gagal menghapus: ${error.message}` };
  }
  refresh();
  return { success: true, message: `${unik.length} prestasi dihapus.` };
}
