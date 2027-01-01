'use server';

import { headers } from 'next/headers';
import { supabaseAdmin } from './supabase/admin';
import { getAdminUser } from './admin-auth';
import { sidikLahir, samaSidik, sidikPendek } from './penjurusan-hash';
import {
  JURUSAN,
  MAX_BARIS_PENJURUSAN,
  MAX_NAMA,
  normalJurusan,
  normalNis,
  normalTanggal,
  rapikanTeks,
  type BarisJurusan,
  type Jurusan,
} from './penjurusan-config';

export interface CekHasil {
  status: 'ok' | 'tidak_cocok' | 'terkunci' | 'galat';
  message: string;
  nama?: string;
  jurusan?: Jurusan;
  kelasTujuan?: string | null;
}

// Batas percobaan salah: mencegah orang menebak tanggal lahir milik NIS tertentu
const BATAS_IP = 10; // per 15 menit
const BATAS_NIS = 5; // per jam
const JENDELA_IP_MS = 15 * 60 * 1000;
const JENDELA_NIS_MS = 60 * 60 * 1000;

async function hitungGagal(kunci: string, dalamMs: number): Promise<number> {
  const sejak = new Date(Date.now() - dalamMs).toISOString();
  const { count, error } = await supabaseAdmin
    .from('penjurusan_percobaan')
    .select('id', { count: 'exact', head: true })
    .eq('kunci', kunci)
    .gt('waktu', sejak);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function cekPenjurusan(nisMentah: string, lahirMentah: string): Promise<CekHasil> {
  const nis = normalNis(nisMentah);
  const lahir = normalTanggal(lahirMentah);
  if (!nis || !lahir) {
    return { status: 'galat', message: 'Isi NIS dan tanggal lahir dengan benar.' };
  }

  try {
    const h = await headers();
    const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'tanpa-ip';
    const kunciIp = `ip:${sidikPendek(ip)}`;
    const kunciNis = `nis:${nis}`;

    const [gagalIp, gagalNis] = await Promise.all([hitungGagal(kunciIp, JENDELA_IP_MS), hitungGagal(kunciNis, JENDELA_NIS_MS)]);
    if (gagalIp >= BATAS_IP || gagalNis >= BATAS_NIS) {
      return { status: 'terkunci', message: 'Terlalu banyak percobaan yang tidak cocok. Coba lagi beberapa saat lagi, atau tanyakan ke wali kelas.' };
    }

    const { data, error } = await supabaseAdmin
      .from('penjurusan')
      .select('nama, jurusan, kelas_tujuan, lahir_hash')
      .eq('nis', nis)
      .maybeSingle();
    if (error) throw new Error(error.message);

    // Selalu hitung sidik, ada atau tidaknya NIS, supaya waktu responsnya seragam
    const sidik = sidikLahir(nis, lahir);
    const cocok = !!data && samaSidik(sidik, data.lahir_hash);

    if (!cocok) {
      await supabaseAdmin.from('penjurusan_percobaan').insert([{ kunci: kunciIp }, { kunci: kunciNis }]);
      if (Math.random() < 0.05) {
        await supabaseAdmin
          .from('penjurusan_percobaan')
          .delete()
          .lt('waktu', new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString());
      }
      return { status: 'tidak_cocok', message: 'Data tidak ditemukan. Periksa kembali NIS dan tanggal lahir Anda.' };
    }

    return {
      status: 'ok',
      message: 'Ditemukan.',
      nama: data!.nama,
      jurusan: data!.jurusan as Jurusan,
      kelasTujuan: data!.kelas_tujuan ?? null,
    };
  } catch (e) {
    const pesan = e instanceof Error ? e.message : '';
    if (/relation|does not exist|schema cache/i.test(pesan)) {
      return { status: 'galat', message: 'Fitur ini belum aktif. Hubungi admin sekolah.' };
    }
    return { status: 'galat', message: 'Terjadi gangguan. Silakan coba lagi sebentar lagi.' };
  }
}

// ------------------------------------------------------------
// Admin
// ------------------------------------------------------------
export interface ImporJurusanResult {
  success: boolean;
  message: string;
  baru?: number;
  diperbarui?: number;
  dihapus?: number;
}

export async function imporPenjurusan(rows: BarisJurusan[], opsi: { ganti: boolean }): Promise<ImporJurusanResult> {
  const admin = await getAdminUser();
  if (!admin) return { success: false, message: 'Hanya admin yang boleh mengimpor data penjurusan.' };
  if (!Array.isArray(rows) || rows.length === 0) return { success: false, message: 'Tidak ada data untuk diimpor.' };
  if (rows.length > MAX_BARIS_PENJURUSAN) return { success: false, message: `Terlalu banyak baris (maksimal ${MAX_BARIS_PENJURUSAN}).` };

  // Periksa ulang semuanya di server
  const bersih = new Map<string, { nis: string; nama: string; jurusan: Jurusan; kelas_asal: string | null; kelas_tujuan: string | null; lahir_hash: string }>();
  for (const r of rows) {
    const nis = normalNis(r?.nis);
    const nama = rapikanTeks(r?.nama).slice(0, MAX_NAMA);
    const lahir = normalTanggal(r?.lahir);
    const jurusan = normalJurusan(r?.jurusan);
    if (!nis || !nama || !lahir || !jurusan || !JURUSAN.includes(jurusan)) continue;
    bersih.set(nis, {
      nis,
      nama,
      jurusan,
      kelas_asal: rapikanTeks(r?.kelas).toUpperCase().slice(0, 30) || null,
      kelas_tujuan: rapikanTeks(r?.tujuan).toUpperCase().slice(0, 30) || null,
      lahir_hash: sidikLahir(nis, lahir),
    });
  }
  if (bersih.size === 0) return { success: false, message: 'Tidak ada baris yang valid.' };

  const daftar = Array.from(bersih.values());
  const ada = new Set<string>();
  for (let i = 0; i < daftar.length; i += 400) {
    const { data, error } = await supabaseAdmin
      .from('penjurusan')
      .select('nis')
      .in('nis', daftar.slice(i, i + 400).map((d) => d.nis));
    if (error) return { success: false, message: `Gagal membaca data: ${error.message}` };
    (data ?? []).forEach((d: { nis: string }) => ada.add(d.nis));
  }

  const waktu = new Date().toISOString();
  for (let i = 0; i < daftar.length; i += 400) {
    const { error } = await supabaseAdmin
      .from('penjurusan')
      .upsert(daftar.slice(i, i + 400).map((d) => ({ ...d, updated_at: waktu })), { onConflict: 'nis' });
    if (error) return { success: false, message: `Gagal menyimpan: ${error.message}` };
  }

  let dihapus = 0;
  if (opsi?.ganti) {
    const { data, error } = await supabaseAdmin.from('penjurusan').delete().lt('updated_at', waktu).select('nis');
    if (error) return { success: false, message: `Data masuk, tetapi gagal membersihkan data lama: ${error.message}` };
    dihapus = data?.length ?? 0;
  }

  const baru = daftar.filter((d) => !ada.has(d.nis)).length;
  return {
    success: true,
    message: `Impor selesai: ${baru} siswa baru, ${daftar.length - baru} diperbarui${dihapus ? `, ${dihapus} data lama dihapus` : ''}.`,
    baru,
    diperbarui: daftar.length - baru,
    dihapus,
  };
}

export async function hapusSemuaPenjurusan(): Promise<{ success: boolean; message: string }> {
  const admin = await getAdminUser();
  if (!admin) return { success: false, message: 'Hanya admin yang boleh menghapus data penjurusan.' };
  const { error } = await supabaseAdmin.from('penjurusan').delete().not('nis', 'is', null);
  if (error) return { success: false, message: `Gagal menghapus: ${error.message}` };
  return { success: true, message: 'Semua data penjurusan sudah dihapus.' };
}

export async function ambilStatistikPenjurusan(): Promise<{ total: number; perJurusan: Record<string, number>; error: string | null }> {
  const admin = await getAdminUser();
  if (!admin) return { total: 0, perJurusan: {}, error: 'Tidak berhak.' };
  const perJurusan: Record<string, number> = {};
  let total = 0;
  for (const j of JURUSAN) {
    const { count, error } = await supabaseAdmin.from('penjurusan').select('nis', { count: 'exact', head: true }).eq('jurusan', j);
    if (error) return { total: 0, perJurusan: {}, error: error.message };
    perJurusan[j] = count ?? 0;
    total += count ?? 0;
  }
  return { total, perJurusan, error: null };
}
