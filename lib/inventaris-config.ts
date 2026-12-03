// Tipe & konstanta inventaris. Aman diimpor dari Client maupun Server Component.

export type KategoriBarang = 'inventaris' | 'habis_pakai';
export type JenisTransaksi = 'masuk' | 'keluar';
export type StatusStok = 'habis' | 'menipis' | 'aman';

export const KATEGORI_LABEL: Record<KategoriBarang, string> = {
  inventaris: 'Barang Inventaris',
  habis_pakai: 'Habis Pakai',
};

export const SATUAN_OPTIONS = [
  'unit', 'buah', 'pcs', 'set', 'lembar', 'pak', 'rim', 'box',
  'botol', 'liter', 'kg', 'meter', 'roll', 'lusin',
];

export interface Barang {
  id: string;
  kode: string | null;
  nama: string;
  kategori: KategoriBarang;
  satuan: string;
  stok: number;
  stok_minimum: number;
  lokasi: string | null;
  keterangan: string | null;
  created_at: string;
  updated_at: string;
}

export interface Transaksi {
  id: string;
  barang_id: string;
  jenis: JenisTransaksi;
  jumlah: number;
  tanggal: string; // YYYY-MM-DD
  pihak: string | null;
  keterangan: string | null;
  stok_sebelum: number;
  stok_sesudah: number;
  created_at: string;
  barang: { nama: string; satuan: string; kode: string | null } | null;
}

export interface BarangInput {
  nama: string;
  kode: string;
  kategori: KategoriBarang;
  satuan: string;
  stok_awal?: number; // hanya saat menambah barang baru
  stok_minimum: number;
  lokasi: string;
  keterangan: string;
}

export interface TransaksiInput {
  barang_id: string;
  jenis: JenisTransaksi;
  jumlah: number;
  tanggal: string; // YYYY-MM-DD
  pihak: string;
  keterangan: string;
}

export const MAX_JUMLAH = 1_000_000;

export function statusStok(b: Pick<Barang, 'stok' | 'stok_minimum'>): StatusStok {
  if (b.stok <= 0) return 'habis';
  if (b.stok_minimum > 0 && b.stok <= b.stok_minimum) return 'menipis';
  return 'aman';
}

// "2026-12-03" -> "03/12/2026" (tanpa konversi zona waktu)
export function formatTanggal(tanggal: string): string {
  const [y, m, d] = tanggal.split('-');
  return y && m && d ? `${d}/${m}/${y}` : tanggal;
}

export function formatAngka(n: number): string {
  return n.toLocaleString('id-ID');
}
