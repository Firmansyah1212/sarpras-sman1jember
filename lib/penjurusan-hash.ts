import { createHash, createHmac, timingSafeEqual } from 'crypto';

// Kunci rahasia untuk sidik tanggal lahir. Bisa diatur lewat PENJURUSAN_SECRET; kalau tidak ada,
// diturunkan dari SUPABASE_SERVICE_ROLE_KEY (yang hanya ada di server).
// Catatan: kalau kunci ini berubah, data penjurusan harus diimpor ulang.
function kunci(): string {
  const dasar = process.env.PENJURUSAN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return createHash('sha256').update(`penjurusan-v1:${dasar}`).digest('hex');
}

export function sidikLahir(nis: string, lahir: string): string {
  return createHmac('sha256', kunci()).update(`${nis}|${lahir}`).digest('hex');
}

export function samaSidik(a: string, b: string): boolean {
  const x = Buffer.from(a, 'hex');
  const y = Buffer.from(b, 'hex');
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

export function sidikPendek(teks: string): string {
  return createHmac('sha256', kunci()).update(`id:${teks}`).digest('hex').slice(0, 24);
}
