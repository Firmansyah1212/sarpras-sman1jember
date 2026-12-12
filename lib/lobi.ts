// Logika murni layar lobi (tanpa React dan tanpa akses database), mudah diuji.
// Semua waktu dalam WIB.

export interface JadwalLobi {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jam_mulai: string; // HH:MM
  jam_selesai: string; // HH:MM
  ruangan: string;
  kelas: string | null;
  keperluan: string | null;
}

export type StatusLobi = 'berlangsung' | 'akan' | 'selesai';

export interface BarisLobi extends JadwalLobi {
  status: StatusLobi;
  mulaiMenit: number;
  selesaiMenit: number;
}

export function menitDari(hhmm: string): number {
  const [h, m] = String(hhmm ?? '').split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

export function statusSaatIni(item: JadwalLobi, today: string, nowMenit: number): StatusLobi {
  if (item.tanggal < today) return 'selesai';
  if (item.tanggal > today) return 'akan';
  const s = menitDari(item.jam_mulai);
  const e = menitDari(item.jam_selesai);
  return nowMenit >= e ? 'selesai' : nowMenit >= s ? 'berlangsung' : 'akan';
}

const URUTAN: Record<StatusLobi, number> = { berlangsung: 0, akan: 1, selesai: 2 };

// Yang relevan dulu: sedang berlangsung, lalu akan datang, lalu yang sudah selesai (masing-masing berurutan jam)
export function susunHariIni(items: JadwalLobi[], today: string, nowMenit: number): BarisLobi[] {
  return items
    .filter((i) => i.tanggal === today)
    .map((i) => ({
      ...i,
      status: statusSaatIni(i, today, nowMenit),
      mulaiMenit: menitDari(i.jam_mulai),
      selesaiMenit: menitDari(i.jam_selesai),
    }))
    .sort(
      (a, b) =>
        URUTAN[a.status] - URUTAN[b.status] ||
        a.mulaiMenit - b.mulaiMenit ||
        a.ruangan.localeCompare(b.ruangan)
    );
}

// Persentase waktu yang sudah berjalan (0–100)
export function persenBerjalan(mulai: number, selesai: number, nowMenit: number): number {
  if (selesai <= mulai) return 0;
  return Math.round(Math.min(1, Math.max(0, (nowMenit - mulai) / (selesai - mulai))) * 100);
}

// "25 menit", "1 jam", "1 jam 20 menit"
export function durasiTeks(menit: number): string {
  const m = Math.max(0, Math.ceil(menit));
  if (m < 60) return `${m} menit`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} jam ${r} menit` : `${h} jam`;
}

export function bagiHalaman<T>(arr: T[], ukuran: number): T[][] {
  if (ukuran <= 0) return [arr];
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += ukuran) out.push(arr.slice(i, i + ukuran));
  return out;
}

// Ruangan yang sedang dipakai saat ini (tanpa duplikat)
export function ruanganAktif(baris: BarisLobi[]): string[] {
  return Array.from(new Set(baris.filter((b) => b.status === 'berlangsung').map((b) => b.ruangan)));
}
