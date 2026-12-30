import { unstable_noStore as noStore } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';

// Hitung stok habis & menipis dari daftar barang habis pakai
export function hitungStok(rows: { stok: number; stok_minimum: number }[]) {
  let habis = 0;
  let menipis = 0;
  for (const r of rows) {
    if (r.stok <= 0) habis++;
    else if (r.stok_minimum > 0 && r.stok <= r.stok_minimum) menipis++;
  }
  return { habis, menipis };
}

export interface RingkasanAdmin {
  kurasiBaru: number | null; // null = tidak bisa dihitung (mis. tabel belum dibuat)
  stokHabis: number | null;
  stokMenipis: number | null;
  opnameBerjalan: number | null;
}

// Angka "perlu tindakan" untuk admin di dashboard. Setiap bagian berdiri sendiri:
// jika satu tabel belum ada, bagian lain tetap tampil.
export async function getRingkasanAdmin(): Promise<RingkasanAdmin> {
  noStore();
  const hasil: RingkasanAdmin = { kurasiBaru: null, stokHabis: null, stokMenipis: null, opnameBerjalan: null };

  try {
    const [kurasi, barang, opname] = await Promise.all([
      supabaseAdmin.from('kurasi_prestasi').select('id', { count: 'exact', head: true }).eq('status', 'baru'),
      supabaseAdmin.from('inventaris_barang').select('stok, stok_minimum').eq('kategori', 'habis_pakai').limit(5000),
      supabaseAdmin.from('inventaris_opname').select('id', { count: 'exact', head: true }).eq('status', 'berjalan'),
    ]);

    if (!kurasi.error) hasil.kurasiBaru = kurasi.count ?? 0;
    if (!barang.error) {
      const s = hitungStok((barang.data ?? []) as { stok: number; stok_minimum: number }[]);
      hasil.stokHabis = s.habis;
      hasil.stokMenipis = s.menipis;
    }
    if (!opname.error) hasil.opnameBerjalan = opname.count ?? 0;
  } catch {
    /* biarkan null */
  }

  return hasil;
}
