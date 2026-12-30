import { unstable_noStore as noStore } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';
import { DEFAULT_PENGATURAN, type Pengaturan } from './pengaturan-config';

/**
 * Ambil pengaturan sekolah dari Supabase.
 * Jika tabel belum dibuat / belum ada baris / terjadi error, kembalikan
 * nilai default supaya aplikasi tetap berjalan.
 */
export async function getPengaturan(): Promise<Pengaturan> {
  noStore(); // selalu ambil data terbaru, jangan di-cache

  try {
    const { data, error } = await supabaseAdmin
      .from('pengaturan_sekolah')
      .select('nama_sekolah, alamat_sekolah, tahun_pelajaran, logo_url')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_PENGATURAN;

    return {
      nama_sekolah: data.nama_sekolah || DEFAULT_PENGATURAN.nama_sekolah,
      alamat_sekolah: data.alamat_sekolah ?? '',
      tahun_pelajaran: data.tahun_pelajaran || DEFAULT_PENGATURAN.tahun_pelajaran,
      logo_url: data.logo_url ?? null,
    };
  } catch {
    return DEFAULT_PENGATURAN;
  }
}
