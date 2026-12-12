'use server';

import { getJadwalPenggunaan, type JadwalPenggunaanData } from './jadwal';
import { getPengaturan } from './pengaturan';

export interface DataLobi {
  jadwal: JadwalPenggunaanData;
  namaSekolah: string;
  tahunPelajaran: string;
  logoUrl: string | null;
  serverTime: number; // ms; dipakai layar untuk menyamakan jam dengan server
}

// Data untuk layar lobi: jadwal hari ini dan mendatang (peminjaman yang sudah disetujui).
// Sama dengan data yang sudah tampil di dashboard publik.
export async function getDataLobi(): Promise<DataLobi> {
  const [jadwal, pengaturan] = await Promise.all([getJadwalPenggunaan(), getPengaturan()]);
  return {
    jadwal,
    namaSekolah: pengaturan.nama_sekolah,
    tahunPelajaran: pengaturan.tahun_pelajaran,
    logoUrl: pengaturan.logo_url,
    serverTime: Date.now(),
  };
}
