import { unstable_noStore as noStore } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';
import { todayWIB } from './jadwal';
import { awalAkhirBulan, daftarSemester, rentangSemester, semesterDari } from './bk-config';
import {
  bulanDalamSemester,
  bulanDalamTahun,
  rentangTahun,
  rekapPerBulan,
  susunRekap,
  urutSorotan,
  type PrestasiItem,
  type RekapPrestasi,
} from './prestasi-config';

const PAGE = 1000;
const KOLOM = 'id, nama, kelas, nama_lomba, penyelenggara, bidang, tingkat, capaian, tanggal_lomba, semester, no_sertifikat, link_sertifikat';

export type Hasil<T> = { data: T; error: null } | { data: null; error: string };
const galat = (e: unknown): { data: null; error: string } => ({
  data: null,
  error: e instanceof Error ? e.message : 'Gagal memuat data.',
});

// Ambil semua prestasi dalam rentang tanggal (terbaru dulu), melewati batas 1000 baris Supabase
async function ambilRentang(awal: string, akhir: string): Promise<PrestasiItem[]> {
  const out: PrestasiItem[] = [];
  for (let from = 0; from < 50_000; from += PAGE) {
    const { data, error } = await supabaseAdmin
      .from('prestasi')
      .select(KOLOM)
      .gte('tanggal_lomba', awal)
      .lte('tanggal_lomba', akhir)
      .order('tanggal_lomba', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as PrestasiItem[];
    out.push(...rows);
    if (rows.length < PAGE) break;
  }
  return out;
}

export async function getPrestasiTerbaru(limit = 10): Promise<Hasil<PrestasiItem[]>> {
  noStore();
  try {
    const { data, error } = await supabaseAdmin
      .from('prestasi')
      .select(KOLOM)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return { data: (data ?? []) as PrestasiItem[], error: null };
  } catch (e) {
    return galat(e);
  }
}

export async function getPrestasiById(id: string): Promise<PrestasiItem | null> {
  noStore();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const { data } = await supabaseAdmin.from('prestasi').select(KOLOM).eq('id', id).maybeSingle();
  return (data as PrestasiItem | null) ?? null;
}

// Semua semester yang tersedia: dari 6 semester terakhir
export function pilihanSemester(): string[] {
  return daftarSemester(semesterDari(todayWIB()), 8);
}

// Pilihan rekap tahunan: tahun kalender (Jan-Des) dan tahun ajaran (Jul-Jun), 4 terakhir masing-masing
export function pilihanTahun(): { kalender: string[]; ajaran: string[] } {
  const [y, m] = todayWIB().split('-').map(Number);
  const kalender = Array.from({ length: 4 }, (_, i) => String(y - i));
  const mulai = m >= 7 ? y : y - 1;
  const ajaran = Array.from({ length: 4 }, (_, i) => `${mulai - i}/${mulai - i + 1}`);
  return { kalender, ajaran };
}

export interface DaftarSemester {
  semester: string;
  items: PrestasiItem[];
}

export async function getDaftarSemester(semester: string): Promise<Hasil<DaftarSemester>> {
  noStore();
  try {
    const { awal, akhir } = rentangSemester(semester);
    return { data: { semester, items: await ambilRentang(awal, akhir) }, error: null };
  } catch (e) {
    return galat(e);
  }
}

export interface RingkasanPrestasi {
  semester: string;
  rekap: RekapPrestasi;
  bulanIni: number;
}

export async function getRingkasanPrestasi(): Promise<Hasil<RingkasanPrestasi>> {
  noStore();
  try {
    const hariIni = todayWIB();
    const semester = semesterDari(hariIni);
    const { awal, akhir } = rentangSemester(semester);
    const items = await ambilRentang(awal, akhir);
    const bulan = hariIni.slice(0, 7);
    return {
      data: {
        semester,
        rekap: susunRekap(items),
        bulanIni: items.filter((i) => i.tanggal_lomba.slice(0, 7) === bulan).length,
      },
      error: null,
    };
  } catch (e) {
    return galat(e);
  }
}

export interface RekapData {
  mode: 'bulan' | 'semester' | 'tahun';
  kunci: string; // YYYY-MM atau 2026/2027-1
  semester: string;
  rekap: RekapPrestasi;
  perBulan: { ym: string; akademik: number; nonAkademik: number; total: number }[];
  items: PrestasiItem[];
}

export async function getRekapBulan(ym: string): Promise<Hasil<RekapData>> {
  noStore();
  try {
    const { awal, akhir } = awalAkhirBulan(ym);
    const items = await ambilRentang(awal, akhir);
    return {
      data: { mode: 'bulan', kunci: ym, semester: semesterDari(awal), rekap: susunRekap(items), perBulan: [], items },
      error: null,
    };
  } catch (e) {
    return galat(e);
  }
}

export async function getRekapSemester(semester: string): Promise<Hasil<RekapData>> {
  noStore();
  try {
    const { awal, akhir } = rentangSemester(semester);
    const items = await ambilRentang(awal, akhir);
    return {
      data: {
        mode: 'semester',
        kunci: semester,
        semester,
        rekap: susunRekap(items),
        perBulan: rekapPerBulan(items, bulanDalamSemester(semester)),
        items,
      },
      error: null,
    };
  } catch (e) {
    return galat(e);
  }
}

export async function getRekapTahun(key: string): Promise<Hasil<RekapData>> {
  noStore();
  try {
    const { awal, akhir } = rentangTahun(key);
    const items = await ambilRentang(awal, akhir);
    return {
      data: {
        mode: 'tahun',
        kunci: key,
        semester: semesterDari(awal),
        rekap: susunRekap(items),
        perBulan: rekapPerBulan(items, bulanDalamTahun(key)),
        items,
      },
      error: null,
    };
  } catch (e) {
    return galat(e);
  }
}

// ------------------------------------------------------------
// Beranda publik: HANYA kolom yang aman ditampilkan (tanpa nomor/link sertifikat)
// ------------------------------------------------------------
export interface KartuPrestasi {
  id: string;
  nama: string;
  kelas: string;
  nama_lomba: string;
  bidang: PrestasiItem['bidang'];
  tingkat: PrestasiItem['tingkat'];
  capaian: string;
  tanggal_lomba: string;
}

export interface BerandaPrestasi {
  tahunAjaran: string; // 2026/2027
  rekap: RekapPrestasi;
  kartu: KartuPrestasi[];
}

// Tahun ajaran berjalan (Jul-Jun) menurut tanggal hari ini
export function tahunAjaranBerjalan(): string {
  const [y, m] = todayWIB().split('-').map(Number);
  const mulai = m >= 7 ? y : y - 1;
  return `${mulai}/${mulai + 1}`;
}

export async function getBerandaPrestasi(jumlahKartu = 12): Promise<BerandaPrestasi | null> {
  noStore();
  try {
    const tahunAjaran = tahunAjaranBerjalan();
    const { awal, akhir } = rentangTahun(tahunAjaran);
    const items = await ambilRentang(awal, akhir);
    if (items.length === 0) return null;
    const kartu = [...items]
      .sort(urutSorotan)
      .slice(0, jumlahKartu)
      .map((p) => ({
        id: p.id,
        nama: p.nama,
        kelas: p.kelas,
        nama_lomba: p.nama_lomba,
        bidang: p.bidang,
        tingkat: p.tingkat,
        capaian: p.capaian,
        tanggal_lomba: p.tanggal_lomba,
      }));
    return { tahunAjaran, rekap: susunRekap(items), kartu };
  } catch {
    return null; // tabel belum dibuat / gangguan: bagian ini disembunyikan, beranda tetap jalan
  }
}
