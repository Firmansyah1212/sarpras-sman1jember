import { unstable_noStore as noStore } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';
import type { Barang, Transaksi } from './inventaris-config';
import type { Opname, OpnameItem, OpnameRingkasan } from './opname-config';

export async function getOpnameList(): Promise<{ data: OpnameRingkasan[]; error: string | null }> {
  noStore();
  try {
    const { data: ops, error } = await supabaseAdmin
      .from('inventaris_opname')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);

    if (error) return { data: [], error: error.message };
    const list = (ops ?? []) as Opname[];
    if (list.length === 0) return { data: [], error: null };

    const { data: items, error: itemError } = await supabaseAdmin
      .from('inventaris_opname_item')
      .select('opname_id, stok_sistem, stok_fisik')
      .in('opname_id', list.map((o) => o.id))
      .limit(20000);

    if (itemError) return { data: [], error: itemError.message };

    const stat = new Map<string, { total: number; dihitung: number; selisih: number }>();
    for (const it of items ?? []) {
      const s = stat.get(it.opname_id) ?? { total: 0, dihitung: 0, selisih: 0 };
      s.total++;
      if (it.stok_fisik !== null) {
        s.dihitung++;
        if (it.stok_fisik !== it.stok_sistem) s.selisih++;
      }
      stat.set(it.opname_id, s);
    }

    return {
      data: list.map((o) => ({ ...o, ...(stat.get(o.id) ?? { total: 0, dihitung: 0, selisih: 0 }) })),
      error: null,
    };
  } catch (e) {
    return { data: [], error: e instanceof Error ? e.message : 'Gagal memuat data.' };
  }
}

export async function getOpnameDetail(
  id: string
): Promise<{ opname: Opname; items: OpnameItem[] } | null> {
  noStore();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const { data: opname } = await supabaseAdmin
    .from('inventaris_opname')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (!opname) return null;

  const { data, error } = await supabaseAdmin
    .from('inventaris_opname_item')
    .select(
      'id, opname_id, barang_id, stok_sistem, stok_fisik, catatan, dihitung_at, stok_disesuaikan, barang:inventaris_barang(nama, kode, lokasi, satuan, kategori)'
    )
    .eq('opname_id', id)
    .limit(5000);

  if (error) return null;

  const items = ((data ?? []) as any[])
    .map((row) => ({
      ...row,
      barang: Array.isArray(row.barang) ? row.barang[0] ?? null : row.barang ?? null,
    }))
    .sort((a, b) => (a.barang?.nama ?? '').localeCompare(b.barang?.nama ?? '')) as OpnameItem[];

  return { opname: opname as Opname, items };
}

export async function getBarangDetail(
  id: string
): Promise<{ barang: Barang; riwayat: Transaksi[] } | null> {
  noStore();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const { data: barang } = await supabaseAdmin
    .from('inventaris_barang')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (!barang) return null;

  const { data: riwayat } = await supabaseAdmin
    .from('inventaris_transaksi')
    .select('id, barang_id, jenis, jumlah, tanggal, pihak, keterangan, stok_sebelum, stok_sesudah, created_at')
    .eq('barang_id', id)
    .order('tanggal', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(15);

  return {
    barang: barang as Barang,
    riwayat: ((riwayat ?? []) as any[]).map((r) => ({ ...r, barang: null })) as Transaksi[],
  };
}
