import { unstable_noStore as noStore } from 'next/cache';
import { redirect } from 'next/navigation';
import { supabaseAdmin } from './supabase/admin';
import { getPeran, halamanKhusus } from './admin-auth';
import type { Barang, JenisTransaksi, Transaksi } from './inventaris-config';

// Halaman inventaris dan kurasi khusus admin: wajib login. Akun BK dialihkan ke panel BK.
export async function requireAdminPage(next?: string) {
  const { user, peran } = await getPeran();

  if (!user) redirect(next ? `/admin/login?next=${encodeURIComponent(next)}` : '/admin/login');
  const khusus = halamanKhusus(peran);
  if (khusus) redirect(khusus);
  return user;
}

export async function getBarangList(): Promise<{ data: Barang[]; error: string | null }> {
  noStore();
  try {
    const { data, error } = await supabaseAdmin
      .from('inventaris_barang')
      .select('*')
      .order('nama', { ascending: true });

    if (error) return { data: [], error: error.message };
    return { data: (data ?? []) as Barang[], error: null };
  } catch (e) {
    return { data: [], error: e instanceof Error ? e.message : 'Gagal memuat data.' };
  }
}

export async function getTransaksiList(
  jenis?: JenisTransaksi,
  limit = 300
): Promise<{ data: Transaksi[]; error: string | null }> {
  noStore();
  try {
    let query = supabaseAdmin
      .from('inventaris_transaksi')
      .select(
        'id, barang_id, jenis, jumlah, tanggal, pihak, keterangan, stok_sebelum, stok_sesudah, created_at, barang:inventaris_barang(nama, satuan, kode)'
      )
      .order('tanggal', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit);

    if (jenis) query = query.eq('jenis', jenis);

    const { data, error } = await query;
    if (error) return { data: [], error: error.message };

    const rows = (data ?? []).map((row: any) => ({
      ...row,
      barang: Array.isArray(row.barang) ? row.barang[0] ?? null : row.barang ?? null,
    })) as Transaksi[];

    return { data: rows, error: null };
  } catch (e) {
    return { data: [], error: e instanceof Error ? e.message : 'Gagal memuat data.' };
  }
}
