'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';
import {
  MAX_JUMLAH,
  type BarangInput,
  type TransaksiInput,
} from './inventaris-config';

export interface ActionResult {
  success: boolean;
  message: string;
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

// Tanggal hari ini menurut WIB (YYYY-MM-DD)
function todayWIB() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
}

function isValidDate(value: string) {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function refresh() {
  revalidatePath('/admin/inventaris', 'layout');
}

type BarangValue = {
  nama: string;
  kode: string | null;
  kategori: BarangInput['kategori'];
  satuan: string;
  stok_minimum: number;
  lokasi: string | null;
  keterangan: string | null;
};

type ValidationResult = { ok: false; error: string } | { ok: true; value: BarangValue };

function validateBarang(input: BarangInput): ValidationResult {
  const nama = clean(input.nama, 150);
  const kode = clean(input.kode, 40);
  const satuan = clean(input.satuan, 20) || 'unit';
  const lokasi = clean(input.lokasi, 100);
  const keterangan = clean(input.keterangan, 300);
  const stokMinimum = Number(input.stok_minimum ?? 0);

  if (!nama) return { ok: false, error: 'Nama barang wajib diisi.' };
  if (input.kategori !== 'inventaris' && input.kategori !== 'habis_pakai') {
    return { ok: false, error: 'Kategori barang tidak valid.' };
  }
  if (!Number.isInteger(stokMinimum) || stokMinimum < 0 || stokMinimum > MAX_JUMLAH) {
    return { ok: false, error: 'Stok minimum harus berupa bilangan bulat 0 atau lebih.' };
  }

  return {
    ok: true,
    value: {
      nama,
      kode: kode || null,
      kategori: input.kategori,
      satuan,
      stok_minimum: stokMinimum,
      lokasi: lokasi || null,
      keterangan: keterangan || null,
    },
  };
}

// ------------------------------------------------------------
// Data barang
// ------------------------------------------------------------
export async function createBarang(input: BarangInput): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;

  const v = validateBarang(input);
  if (!v.ok) return { success: false, message: v.error };

  const stokAwal = Number(input.stok_awal ?? 0);
  if (!Number.isInteger(stokAwal) || stokAwal < 0 || stokAwal > MAX_JUMLAH) {
    return { success: false, message: 'Stok awal harus berupa bilangan bulat 0 atau lebih.' };
  }

  // Barang dibuat dengan stok 0; stok awal dicatat sebagai "barang masuk" agar tercatat di riwayat
  const { data: created, error } = await supabaseAdmin
    .from('inventaris_barang')
    .insert({ ...v.value, stok: 0 })
    .select('id')
    .single();

  if (error || !created) {
    if (error?.code === '23505') {
      return { success: false, message: 'Kode barang sudah dipakai barang lain.' };
    }
    return { success: false, message: `Gagal menambah barang: ${error?.message ?? 'tidak diketahui'}` };
  }

  if (stokAwal > 0) {
    const { error: rpcError } = await supabaseAdmin.rpc('inventaris_catat_transaksi', {
      p_barang_id: created.id,
      p_jenis: 'masuk',
      p_jumlah: stokAwal,
      p_tanggal: todayWIB(),
      p_pihak: null,
      p_keterangan: 'Stok awal',
      p_user: user.id,
    });

    if (rpcError) {
      refresh();
      return {
        success: false,
        message: `Barang tersimpan, tetapi stok awal gagal dicatat: ${rpcError.message}`,
      };
    }
  }

  refresh();
  return { success: true, message: `Barang "${v.value.nama}" berhasil ditambahkan.` };
}

export async function updateBarang(id: string, input: BarangInput): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;
  if (!UUID_RE.test(id)) return { success: false, message: 'Barang tidak valid.' };

  const v = validateBarang(input);
  if (!v.ok) return { success: false, message: v.error };

  // Stok tidak diubah di sini; perubahan stok hanya lewat Barang Masuk / Keluar
  const { error } = await supabaseAdmin
    .from('inventaris_barang')
    .update({ ...v.value, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    if (error.code === '23505') {
      return { success: false, message: 'Kode barang sudah dipakai barang lain.' };
    }
    return { success: false, message: `Gagal menyimpan perubahan: ${error.message}` };
  }

  refresh();
  return { success: true, message: 'Data barang berhasil diperbarui.' };
}

export async function deleteBarang(id: string): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;
  if (!UUID_RE.test(id)) return { success: false, message: 'Barang tidak valid.' };

  // Riwayat barang ikut terhapus (ON DELETE CASCADE)
  const { error } = await supabaseAdmin.from('inventaris_barang').delete().eq('id', id);

  if (error) return { success: false, message: `Gagal menghapus barang: ${error.message}` };

  refresh();
  return { success: true, message: 'Barang berhasil dihapus.' };
}

// ------------------------------------------------------------
// Barang masuk / keluar (mengubah stok)
// ------------------------------------------------------------
export async function catatTransaksi(input: TransaksiInput): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;

  if (!UUID_RE.test(input.barang_id)) {
    return { success: false, message: 'Pilih barang terlebih dahulu.' };
  }
  if (input.jenis !== 'masuk' && input.jenis !== 'keluar') {
    return { success: false, message: 'Jenis transaksi tidak valid.' };
  }

  const jumlah = Number(input.jumlah);
  if (!Number.isInteger(jumlah) || jumlah <= 0 || jumlah > MAX_JUMLAH) {
    return { success: false, message: 'Jumlah harus berupa bilangan bulat lebih dari 0.' };
  }
  if (!isValidDate(input.tanggal)) {
    return { success: false, message: 'Tanggal tidak valid.' };
  }

  const { data, error } = await supabaseAdmin.rpc('inventaris_catat_transaksi', {
    p_barang_id: input.barang_id,
    p_jenis: input.jenis,
    p_jumlah: jumlah,
    p_tanggal: input.tanggal,
    p_pihak: clean(input.pihak, 150) || null,
    p_keterangan: clean(input.keterangan, 300) || null,
    p_user: user.id,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  const sesudah = (data as { stok_sesudah?: number } | null)?.stok_sesudah;
  refresh();
  return {
    success: true,
    message:
      input.jenis === 'masuk'
        ? `Barang masuk dicatat.${sesudah !== undefined ? ` Stok sekarang: ${sesudah}.` : ''}`
        : `Barang keluar dicatat.${sesudah !== undefined ? ` Sisa stok: ${sesudah}.` : ''}`,
  };
}
