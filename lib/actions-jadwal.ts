'use server';

import { supabaseAdmin } from './supabase/admin';
import { addMonthsYm, daysInMonth, isValidYm } from './kalender';
import {
  addDays,
  isValidYmd,
  labelTanggal,
  mapJadwalRow,
  nowTimeWIB,
  todayWIB,
  type JadwalItem,
} from './jadwal';

export interface JadwalTanggalResult {
  success: boolean;
  message: string;
  tanggal: string;
  label: string;
  items: JadwalItem[];
}

const RENTANG_HARI = 730; // batas wajar: 2 tahun ke belakang dan ke depan

// Jadwal penggunaan pada satu tanggal (hanya peminjaman yang sudah disetujui).
// Data yang sama dengan yang sudah tampil di dashboard publik.
export async function getJadwalTanggal(tanggal: string): Promise<JadwalTanggalResult> {
  const fail = (message: string): JadwalTanggalResult => ({
    success: false,
    message,
    tanggal: String(tanggal ?? ''),
    label: '',
    items: [],
  });

  try {
    if (typeof tanggal !== 'string' || !isValidYmd(tanggal)) return fail('Tanggal tidak valid.');

    const today = todayWIB();
    if (tanggal < addDays(today, -RENTANG_HARI) || tanggal > addDays(today, RENTANG_HARI)) {
      return fail('Tanggal di luar rentang yang bisa dicek.');
    }

    const { data, error } = await supabaseAdmin
      .from('peminjaman')
      .select('id, ruangan, kelas, keperluan, tanggal, jam_mulai, jam_selesai')
      .eq('status', 'disetujui')
      .eq('tanggal', tanggal)
      .order('jam_mulai', { ascending: true })
      .limit(200);

    if (error) return fail('Jadwal belum dapat dimuat. Silakan coba lagi.');

    const now = nowTimeWIB();
    return {
      success: true,
      message: 'OK',
      tanggal,
      label: labelTanggal(tanggal, true),
      items: (data ?? []).map((r: any) => mapJadwalRow(r, today, now)),
    };
  } catch {
    return fail('Jadwal belum dapat dimuat. Silakan coba lagi.');
  }
}

export interface JadwalBulanResult {
  success: boolean;
  message: string;
  ym: string;
  items: JadwalItem[];
}

const RENTANG_BULAN = 24;

// Seluruh jadwal (disetujui) dalam satu bulan, untuk kalender di dashboard.
// Satu permintaan per bulan; memilih tanggal di bulan itu tidak perlu meminta lagi.
export async function getJadwalBulan(ym: string): Promise<JadwalBulanResult> {
  const fail = (message: string): JadwalBulanResult => ({
    success: false,
    message,
    ym: String(ym ?? ''),
    items: [],
  });

  try {
    if (typeof ym !== 'string' || !isValidYm(ym)) return fail('Bulan tidak valid.');

    const thisMonth = todayWIB().slice(0, 7);
    if (ym < addMonthsYm(thisMonth, -RENTANG_BULAN) || ym > addMonthsYm(thisMonth, RENTANG_BULAN)) {
      return fail('Bulan di luar rentang yang bisa dicek.');
    }

    const { data, error } = await supabaseAdmin
      .from('peminjaman')
      .select('id, ruangan, kelas, keperluan, tanggal, jam_mulai, jam_selesai')
      .eq('status', 'disetujui')
      .gte('tanggal', `${ym}-01`)
      .lte('tanggal', `${ym}-${String(daysInMonth(ym)).padStart(2, '0')}`)
      .order('tanggal', { ascending: true })
      .order('jam_mulai', { ascending: true })
      .limit(600);

    if (error) return fail('Jadwal belum dapat dimuat. Silakan coba lagi.');

    const today = todayWIB();
    const now = nowTimeWIB();
    const items = (data ?? [])
      .map((r: any) => mapJadwalRow(r, today, now))
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.jam_mulai.localeCompare(b.jam_mulai));

    return { success: true, message: 'OK', ym, items };
  } catch {
    return fail('Jadwal belum dapat dimuat. Silakan coba lagi.');
  }
}
