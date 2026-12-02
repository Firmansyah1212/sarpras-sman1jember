// Konstanta & tipe pengaturan sekolah.
// File ini aman diimpor dari Client Component maupun Server Component.

export interface Pengaturan {
  nama_sekolah: string;
  alamat_sekolah: string;
  tahun_pelajaran: string; // format "2026/2027"
  logo_url: string | null;
}

export const DEFAULT_PENGATURAN: Pengaturan = {
  nama_sekolah: 'SMA Negeri 1 Jember',
  alamat_sekolah: '',
  tahun_pelajaran: '2026/2027',
  logo_url: null,
};

export const LOGO_BUCKET = 'logo-sekolah';
export const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_LOGO_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

export const MAX_NAMA_LENGTH = 120;
export const MAX_ALAMAT_LENGTH = 300;

export const TAHUN_MIN = 2000;
export const TAHUN_MAX = 2100;
