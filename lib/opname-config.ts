// Tipe & konstanta stock opname. Aman diimpor dari Client maupun Server Component.

export type StatusOpname = 'berjalan' | 'selesai';
export type LingkupOpname = 'semua' | 'inventaris' | 'habis_pakai';

export const LINGKUP_LABEL: Record<LingkupOpname, string> = {
  semua: 'Semua barang',
  inventaris: 'Barang Inventaris saja',
  habis_pakai: 'Barang Habis Pakai saja',
};

export interface Opname {
  id: string;
  judul: string;
  tanggal: string; // YYYY-MM-DD
  lingkup: LingkupOpname;
  status: StatusOpname;
  catatan: string | null;
  created_at: string;
  selesai_at: string | null;
}

export interface OpnameRingkasan extends Opname {
  total: number;
  dihitung: number;
  selisih: number; // jumlah barang yang hasil hitungnya berbeda dari stok sistem
}

export interface OpnameItem {
  id: string;
  opname_id: string;
  barang_id: string;
  stok_sistem: number;
  stok_fisik: number | null;
  catatan: string | null;
  dihitung_at: string | null;
  stok_disesuaikan: boolean;
  barang: {
    nama: string;
    kode: string | null;
    lokasi: string | null;
    satuan: string;
    kategori: 'inventaris' | 'habis_pakai';
  } | null;
}

export interface OpnameInput {
  judul: string;
  tanggal: string;
  lingkup: LingkupOpname;
  catatan: string;
}

export interface HitungInput {
  opname_id: string;
  barang_id: string;
  stok_fisik: number | null;
  catatan: string;
}

// Path halaman barang yang dibuka saat QR dipindai
export const barangPath = (id: string) => `/admin/inventaris/barang/${id}`;

const UUID_IN_TEXT = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

// Ambil id barang dari isi QR (tautan lengkap, atau id saja)
export function parseBarangId(text: string): string | null {
  const m = String(text ?? '').match(UUID_IN_TEXT);
  return m ? m[0].toLowerCase() : null;
}
