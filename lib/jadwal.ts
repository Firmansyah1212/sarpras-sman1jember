import { unstable_noStore as noStore } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';

export interface JadwalItem {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jam_mulai: string; // HH:MM
  jam_selesai: string; // HH:MM
  ruangan: string;
  kelas: string | null; // asal pemohon
  keperluan: string | null;
  status: 'berlangsung' | 'akan' | 'selesai'; // khusus jadwal hari ini
}

export interface JadwalHari {
  tanggal: string;
  label: string; // "Besok" / "Rabu, 10 Desember"
  items: JadwalItem[];
}

export interface JadwalPenggunaanData {
  today: string;
  todayLabel: string; // "Senin, 7 Desember 2026"
  hariIni: JadwalItem[];
  mendatang: JadwalHari[];
  mendatangTotal: number; // jumlah seluruh jadwal mendatang (termasuk yang tidak ditampilkan)
  error: string | null;
}

// Semua perhitungan tanggal & jam memakai WIB, bukan jam server (Vercel memakai UTC)
const TZ = 'Asia/Jakarta';
const MAX_MENDATANG = 8;

export const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());

export const nowTimeWIB = () =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());

// Tanggal "YYYY-MM-DD" -> objek Date pada tengah hari UTC (aman dari pergeseran zona waktu)
export const toNoonUtc = (ymd: string) => new Date(`${ymd}T12:00:00Z`);

export function addDays(ymd: string, days: number) {
  const d = toNoonUtc(ymd);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function labelTanggal(ymd: string, withYear: boolean) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(toNoonUtc(ymd));
}

export const hhmm = (t: string | null) => (t ?? '').slice(0, 5);

export function isValidYmd(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = toNoonUtc(v);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

// Status satu jadwal dibanding "sekarang" (WIB)
export function statusJadwal(
  tanggal: string,
  today: string,
  now: string,
  mulai: string,
  selesai: string
): JadwalItem['status'] {
  if (tanggal < today) return 'selesai';
  if (tanggal > today) return 'akan';
  return now >= selesai ? 'selesai' : now >= mulai ? 'berlangsung' : 'akan';
}

export function mapJadwalRow(r: any, today: string, now: string): JadwalItem {
  const mulai = hhmm(r.jam_mulai);
  const selesai = hhmm(r.jam_selesai);
  return {
    id: String(r.id),
    tanggal: String(r.tanggal),
    jam_mulai: mulai,
    jam_selesai: selesai,
    ruangan: String(r.ruangan ?? '-'),
    kelas: r.kelas ?? null,
    keperluan: r.keperluan ?? null,
    status: statusJadwal(String(r.tanggal), today, now, mulai, selesai),
  };
}

export async function getJadwalPenggunaan(): Promise<JadwalPenggunaanData> {
  noStore();

  const today = todayWIB();
  const now = nowTimeWIB();
  const tomorrow = addDays(today, 1);

  const empty: JadwalPenggunaanData = {
    today,
    todayLabel: labelTanggal(today, true),
    hariIni: [],
    mendatang: [],
    mendatangTotal: 0,
    error: null,
  };

  try {
    // Hanya peminjaman yang sudah disetujui, mulai hari ini dan seterusnya
    const { data, error } = await supabaseAdmin
      .from('peminjaman')
      .select('id, ruangan, kelas, keperluan, tanggal, jam_mulai, jam_selesai')
      .eq('status', 'disetujui')
      .gte('tanggal', today)
      .order('tanggal', { ascending: true })
      .order('jam_mulai', { ascending: true })
      .limit(300);

    if (error) return { ...empty, error: error.message };

    // Urutkan lagi di sini agar pengelompokan per tanggal tidak bergantung pada urutan dari database
    const rows = (data ?? [])
      .map((r: any) => mapJadwalRow(r, today, now))
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.jam_mulai.localeCompare(b.jam_mulai));

    const hariIni = rows.filter((r) => r.tanggal === today);
    const upcoming = rows.filter((r) => r.tanggal > today);

    // Kelompokkan per tanggal, batasi jumlah item yang ditampilkan
    const groups: JadwalHari[] = [];
    for (const item of upcoming.slice(0, MAX_MENDATANG)) {
      let g = groups[groups.length - 1];
      if (!g || g.tanggal !== item.tanggal) {
        g = {
          tanggal: item.tanggal,
          label: item.tanggal === tomorrow ? 'Besok' : labelTanggal(item.tanggal, false),
          items: [],
        };
        groups.push(g);
      }
      g.items.push(item);
    }

    return { ...empty, hariIni, mendatang: groups, mendatangTotal: upcoming.length };
  } catch (e) {
    return { ...empty, error: e instanceof Error ? e.message : 'Gagal memuat jadwal.' };
  }
}
