'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';
import { MAX_JUMLAH } from './inventaris-config';
import type { HitungInput, OpnameInput } from './opname-config';

export interface ActionResult {
  success: boolean;
  message: string;
  id?: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

async function getAdminUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

const NOT_LOGGED_IN: ActionResult = {
  success: false,
  message: 'Sesi berakhir. Silakan login kembali sebagai admin.',
};

const clean = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

function isValidDate(value: string) {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function refresh() {
  revalidatePath('/admin/inventaris', 'layout');
}

export async function mulaiOpname(input: OpnameInput): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;

  const judul = clean(input.judul, 150);
  if (!judul) return { success: false, message: 'Judul opname wajib diisi.' };
  if (!isValidDate(input.tanggal)) return { success: false, message: 'Tanggal tidak valid.' };
  if (!['semua', 'inventaris', 'habis_pakai'].includes(input.lingkup)) {
    return { success: false, message: 'Lingkup opname tidak valid.' };
  }

  const { data, error } = await supabaseAdmin.rpc('inventaris_mulai_opname', {
    p_judul: judul,
    p_tanggal: input.tanggal,
    p_lingkup: input.lingkup,
    p_catatan: clean(input.catatan, 300),
    p_user: user.id,
  });

  if (error) {
    // indeks unik: hanya satu opname berjalan
    if (error.code === '23505') {
      return { success: false, message: 'Masih ada stock opname yang berjalan. Selesaikan atau batalkan dulu.' };
    }
    return { success: false, message: error.message };
  }

  refresh();
  return { success: true, message: 'Stock opname dimulai.', id: data as string };
}

// Simpan hasil hitung satu barang (dipanggil otomatis saat input ditinggalkan)
export async function simpanHitungOpname(input: HitungInput): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;

  if (!UUID_RE.test(input.opname_id) || !UUID_RE.test(input.barang_id)) {
    return { success: false, message: 'Data tidak valid.' };
  }

  const fisik = input.stok_fisik;
  if (fisik !== null && (!Number.isInteger(fisik) || fisik < 0 || fisik > MAX_JUMLAH)) {
    return { success: false, message: 'Jumlah fisik harus bilangan bulat 0 atau lebih.' };
  }

  const { data: op } = await supabaseAdmin
    .from('inventaris_opname')
    .select('status')
    .eq('id', input.opname_id)
    .maybeSingle();

  if (!op) return { success: false, message: 'Stock opname tidak ditemukan.' };
  if (op.status !== 'berjalan') return { success: false, message: 'Stock opname ini sudah selesai.' };

  const { data, error } = await supabaseAdmin
    .from('inventaris_opname_item')
    .update({
      stok_fisik: fisik,
      catatan: clean(input.catatan, 200) || null,
      dihitung_at: fisik === null ? null : new Date().toISOString(),
    })
    .eq('opname_id', input.opname_id)
    .eq('barang_id', input.barang_id)
    .select('id');

  if (error) return { success: false, message: error.message };
  if (!data || data.length === 0) return { success: false, message: 'Barang tidak ada di opname ini.' };

  return { success: true, message: 'Tersimpan.' };
}

export async function selesaikanOpname(id: string): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;
  if (!UUID_RE.test(id)) return { success: false, message: 'Data tidak valid.' };

  const { data, error } = await supabaseAdmin.rpc('inventaris_selesaikan_opname', {
    p_opname_id: id,
    p_user: user.id,
  });

  if (error) return { success: false, message: error.message };

  const r = (data ?? {}) as { dihitung?: number; disesuaikan?: number; belum_dihitung?: number };
  refresh();
  return {
    success: true,
    message: `Stock opname selesai. ${r.dihitung ?? 0} barang dihitung, stok ${r.disesuaikan ?? 0} barang disesuaikan.`,
  };
}

export async function batalkanOpname(id: string): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;
  if (!UUID_RE.test(id)) return { success: false, message: 'Data tidak valid.' };

  // Hanya opname yang masih berjalan yang boleh dibatalkan (stok belum diubah)
  const { data, error } = await supabaseAdmin
    .from('inventaris_opname')
    .delete()
    .eq('id', id)
    .eq('status', 'berjalan')
    .select('id');

  if (error) return { success: false, message: error.message };
  if (!data || data.length === 0) {
    return { success: false, message: 'Hanya opname yang masih berjalan yang bisa dibatalkan.' };
  }

  refresh();
  return { success: true, message: 'Stock opname dibatalkan.' };
}
