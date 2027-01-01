import { supabaseAdmin } from './supabase/admin';

export interface SiswaJurusan {
  nis: string;
  nama: string;
  jurusan: string;
  kelas_asal: string | null;
  kelas_tujuan: string | null;
}

// Untuk panel BK (hanya dibaca). Kolom lahir_hash sengaja TIDAK diambil.
export async function getDaftarJurusan(): Promise<{ data: SiswaJurusan[]; error: string | null }> {
  const out: SiswaJurusan[] = [];
  for (let dari = 0; ; dari += 1000) {
    const { data, error } = await supabaseAdmin
      .from('penjurusan')
      .select('nis, nama, jurusan, kelas_asal, kelas_tujuan')
      .order('nama')
      .range(dari, dari + 999);
    if (error) return { data: [], error: error.message };
    out.push(...((data ?? []) as SiswaJurusan[]));
    if (!data || data.length < 1000) break;
  }
  return { data: out, error: null };
}
