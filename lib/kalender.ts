// Fungsi tanggal murni (tanpa React) untuk kalender. Semua tanggal berbentuk "YYYY-MM-DD",
// bulan "YYYY-MM". Dihitung pada tengah hari UTC supaya tidak bergeser oleh zona waktu.

export const HARI_PENDEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

const noon = (ymd: string) => new Date(`${ymd}T12:00:00Z`);
const pad = (n: number) => String(n).padStart(2, '0');

export function isValidYm(v: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(v)) return false;
  const m = Number(v.slice(5));
  return m >= 1 && m <= 12;
}

export function addDaysYmd(ymd: string, n: number): string {
  const d = noon(ymd);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function addMonthsYm(ym: string, n: number): string {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7));
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

export function daysInMonth(ym: string): number {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7));
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

// Posisi hari pertama pada baris pertama kalender (Senin = 0 ... Minggu = 6)
export function firstWeekdayOffset(ym: string): number {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7));
  return (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
}

export function ymdOf(ym: string, day: number): string {
  return `${ym}-${pad(day)}`;
}

export function diffDays(a: string, b: string): number {
  return Math.round((noon(a).getTime() - noon(b).getTime()) / 86_400_000);
}

const fmt = (opts: Intl.DateTimeFormatOptions, ymd: string) =>
  new Intl.DateTimeFormat('id-ID', { ...opts, timeZone: 'UTC' }).format(noon(ymd));

export const monthLabel = (ym: string) =>
  new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(noon(`${ym}-01`));

export const longLabel = (ymd: string) => fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, ymd);
export const shortLabel = (ymd: string) => fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }, ymd);
export const weekdayLabel = (ymd: string) => fmt({ weekday: 'long' }, ymd);
export const monthShort = (ymd: string) => fmt({ month: 'short' }, ymd);
export const dayNumber = (ymd: string) => Number(ymd.slice(8, 10));

export function relativeLabel(ymd: string, today: string): string {
  const d = diffDays(ymd, today);
  if (d === 0) return 'Hari ini';
  if (d === 1) return 'Besok';
  if (d === -1) return 'Kemarin';
  return d > 0 ? `${d} hari lagi` : `${-d} hari lalu`;
}

// ---- Waktu sekarang menurut WIB, dari penanda waktu (ms). Dipakai layar lobi. ----
const fmtTanggalWib = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' });
const fmtJamWib = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function wibSekarang(ms: number) {
  const d = new Date(ms);
  const jam = fmtJamWib.format(d); // "HH:MM:SS"
  const [h, m, s] = jam.split(':').map(Number);
  return {
    today: fmtTanggalWib.format(d), // "YYYY-MM-DD"
    jam, // "HH:MM:SS"
    hhmm: jam.slice(0, 5),
    menit: h * 60 + m + s / 60, // menit sejak tengah malam (pecahan)
  };
}
