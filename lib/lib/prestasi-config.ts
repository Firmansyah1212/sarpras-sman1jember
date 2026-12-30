// Tipe, konstanta, dan logika murni modul Prestasi.
// Tanpa akses database, aman dipakai di Client maupun Server Component.

import { semesterDari } from './bk-config';

export { semesterDari };

export type Bidang = 'akademik' | 'non_akademik';
export type Tingkat = 'internasional' | 'nasional' | 'provinsi' | 'kabupaten' | 'umum';

export const BIDANG_LIST: { value: Bidang; label: string; ringkas: string }[] = [
  { value: 'akademik', label: 'Akademik', ringkas: 'Akademik' },
  { value: 'non_akademik', label: 'Non-akademik', ringkas: 'Non-akademik' },
];

export const TINGKAT_LIST: { value: Tingkat; label: string }[] = [
  { value: 'internasional', label: 'Internasional' },
  { value: 'nasional', label: 'Nasional' },
  { value: 'provinsi', label: 'Provinsi' },
  { value: 'kabupaten', label: 'Kabupaten/Kota' },
  { value: 'umum', label: 'Umum' },
];

export const CAPAIAN_GRUP: { grup: string; items: { value: string; label: string }[] }[] = [
  {
    grup: 'Juara',
    items: [
      { value: 'juara_1', label: 'Juara 1' },
      { value: 'juara_2', label: 'Juara 2' },
      { value: 'juara_3', label: 'Juara 3' },
    ],
  },
  {
    grup: 'Harapan',
    items: [1, 2, 3, 4, 5].map((n) => ({ value: `harapan_${n}`, label: `Harapan ${n}` })),
  },
  {
    grup: 'Medali',
    items: [
      { value: 'emas', label: 'Medali Emas' },
      { value: 'perak', label: 'Medali Perak' },
      { value: 'perunggu', label: 'Medali Perunggu' },
    ],
  },
  {
    grup: 'Lainnya',
    items: [
      { value: 'juara_favorit', label: 'Juara Favorit' },
      { value: 'honorable_mention', label: 'Honorable Mention' },
    ],
  },
];

export const CAPAIAN_VALUES: string[] = CAPAIAN_GRUP.flatMap((g) => g.items.map((i) => i.value));

const CAPAIAN_LABEL = new Map(CAPAIAN_GRUP.flatMap((g) => g.items.map((i) => [i.value, i.label] as const)));

export const labelCapaian = (v: string) => CAPAIAN_LABEL.get(v) ?? v;
export const labelTingkat = (v: string) => TINGKAT_LIST.find((t) => t.value === v)?.label ?? v;
export const labelBidang = (v: string) => BIDANG_LIST.find((b) => b.value === v)?.label ?? v;

export const isBidang = (v: unknown): v is Bidang => v === 'akademik' || v === 'non_akademik';
export const isTingkat = (v: unknown): v is Tingkat => TINGKAT_LIST.some((t) => t.value === v);
export const isCapaian = (v: unknown): v is string => typeof v === 'string' && CAPAIAN_VALUES.includes(v);

// Capaian boleh diketik bebas (mis. "Juara 4", "Best Speaker"). Teks yang sama dengan pilihan
// bawaan (tanpa membedakan huruf besar/kecil) disimpan sebagai kode bawaannya agar terhitung rapi.
export const MAX_CAPAIAN = 60;
export const MIN_CAPAIAN = 2;
const rapikan = (v: string) => v.replace(/\s+/g, ' ').trim();
const LABEL_KE_KODE = new Map(CAPAIAN_GRUP.flatMap((g) => g.items.map((i) => [i.label.toLowerCase(), i.value] as const)));
// Beberapa penulisan umum yang sama artinya dengan pilihan bawaan
LABEL_KE_KODE.set('emas', 'emas');
LABEL_KE_KODE.set('perak', 'perak');
LABEL_KE_KODE.set('perunggu', 'perunggu');
export function normalisasiCapaian(teks: unknown): string {
  const t = rapikan(String(teks ?? '')).slice(0, MAX_CAPAIAN);
  if (!t) return '';
  const lower = t.toLowerCase();
  return LABEL_KE_KODE.get(lower) ?? (CAPAIAN_VALUES.includes(lower) ? lower : t);
}

// Kelompok capaian untuk pewarnaan: emas/juara 1 = tertinggi
export type NadaCapaian = 'emas' | 'perak' | 'perunggu' | 'harapan' | 'lain';
export function nadaCapaian(v: string): NadaCapaian {
  if (!CAPAIAN_VALUES.includes(v)) return 'lain';
  if (v === 'juara_1' || v === 'emas') return 'emas';
  if (v === 'juara_2' || v === 'perak') return 'perak';
  if (v === 'juara_3' || v === 'perunggu') return 'perunggu';
  if (v.startsWith('harapan_')) return 'harapan';
  return 'lain';
}

export const MAX_NAMA = 100;
export const MAX_LOMBA = 150;
export const MAX_KELAS = 30;
export const MAX_NO_SERTIFIKAT = 80;
export const MAX_LINK = 500;
export const MAX_PENYELENGGARA = 150;

export interface PrestasiItem {
  id: string;
  nama: string;
  kelas: string;
  nama_lomba: string;
  penyelenggara: string | null;
  bidang: Bidang;
  tingkat: Tingkat;
  capaian: string;
  tanggal_lomba: string; // YYYY-MM-DD
  semester: string;
  no_sertifikat: string | null;
  link_sertifikat: string | null;
}

// Hanya tautan http(s) yang diterima (menolak javascript:, data:, dll.). Mengembalikan null jika tidak valid.
export function bersihkanLink(v: unknown): string | null {
  const s = String(v ?? '').trim();
  if (!s) return null;
  if (s.length > MAX_LINK) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------
// Rekap otomatis
// ------------------------------------------------------------
export interface SelBidang {
  akademik: number;
  non_akademik: number;
  total: number;
}

export interface RekapPrestasi {
  total: number;
  akademik: number;
  nonAkademik: number;
  perTingkat: { tingkat: Tingkat; label: string; sel: SelBidang }[];
  juaraSatu: number; // juara 1 + medali emas
}

const selKosong = (): SelBidang => ({ akademik: 0, non_akademik: 0, total: 0 });

export function susunRekap(items: Pick<PrestasiItem, 'bidang' | 'tingkat' | 'capaian'>[]): RekapPrestasi {
  const per = new Map<Tingkat, SelBidang>(TINGKAT_LIST.map((t) => [t.value, selKosong()]));
  let akademik = 0;
  let nonAkademik = 0;
  let juaraSatu = 0;
  for (const it of items) {
    const sel = per.get(it.tingkat);
    if (!sel) continue;
    sel[it.bidang] += 1;
    sel.total += 1;
    if (it.bidang === 'akademik') akademik += 1;
    else nonAkademik += 1;
    if (it.capaian === 'juara_1' || it.capaian === 'emas') juaraSatu += 1;
  }
  return {
    total: akademik + nonAkademik,
    akademik,
    nonAkademik,
    perTingkat: TINGKAT_LIST.map((t) => ({ tingkat: t.value, label: t.label, sel: per.get(t.value)! })),
    juaraSatu,
  };
}

// Rincian per bulan di dalam satu semester (6 bulan)
export function rekapPerBulan(
  items: Pick<PrestasiItem, 'bidang' | 'tanggal_lomba'>[],
  bulanList: string[]
): { ym: string; akademik: number; nonAkademik: number; total: number }[] {
  return bulanList.map((ym) => {
    let a = 0;
    let n = 0;
    for (const it of items) {
      if (it.tanggal_lomba.slice(0, 7) !== ym) continue;
      if (it.bidang === 'akademik') a += 1;
      else n += 1;
    }
    return { ym, akademik: a, nonAkademik: n, total: a + n };
  });
}

// Enam bulan dalam semester: "2026/2027-1" -> 2026-07..2026-12
export function bulanDalamSemester(key: string): string[] {
  const m = /^(\d{4})\/(\d{4})-([12])$/.exec(key);
  if (!m) return [];
  const [y, bulan] = m[3] === '1' ? [m[1], [7, 8, 9, 10, 11, 12]] : [m[2], [1, 2, 3, 4, 5, 6]];
  return (bulan as number[]).map((b) => `${y}-${String(b).padStart(2, '0')}`);
}

// ------------------------------------------------------------
// Rekap tahunan: "2026" = tahun kalender (Jan-Des); "2025/2026" = tahun ajaran (Jul-Jun)
// ------------------------------------------------------------
export const TAHUN_RE = /^(\d{4})(?:\/(\d{4}))?$/;

export function isTahunValid(key: string): boolean {
  const m = TAHUN_RE.exec(key);
  if (!m) return false;
  const y1 = Number(m[1]);
  if (y1 < 2000 || y1 > 2100) return false;
  return m[2] === undefined || Number(m[2]) === y1 + 1;
}

export function bulanDalamTahun(key: string): string[] {
  const m = TAHUN_RE.exec(key);
  if (!m) return [];
  const p = (n: number) => String(n).padStart(2, '0');
  if (m[2] === undefined) return Array.from({ length: 12 }, (_, i) => `${m[1]}-${p(i + 1)}`);
  return [7, 8, 9, 10, 11, 12].map((b) => `${m[1]}-${p(b)}`).concat([1, 2, 3, 4, 5, 6].map((b) => `${m[2]}-${p(b)}`));
}

export function rentangTahun(key: string): { awal: string; akhir: string } {
  const m = TAHUN_RE.exec(key)!;
  if (m[2] === undefined) return { awal: `${m[1]}-01-01`, akhir: `${m[1]}-12-31` };
  return { awal: `${m[1]}-07-01`, akhir: `${m[2]}-06-30` };
}

export const labelTahun = (key: string) => (key.includes('/') ? `Tahun ajaran ${key}` : `Tahun ${key}`);

// ------------------------------------------------------------
// Tampilan publik (beranda)
// ------------------------------------------------------------
// Cara nama siswa ditampilkan di beranda yang bisa dilihat semua orang:
//   'lengkap' = nama lengkap, 'singkat' = nama depan + inisial (mis. "Naufalino P. J.")
export const NAMA_DI_BERANDA: 'lengkap' | 'singkat' = 'lengkap';

export function namaPublik(nama: string, mode: 'lengkap' | 'singkat' = NAMA_DI_BERANDA): string {
  const kata = nama.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (mode === 'lengkap' || kata.length <= 1) return kata.join(' ');
  return [kata[0], ...kata.slice(1).map((k) => `${k[0].toUpperCase()}.`)].join(' ');
}

const BOBOT_TINGKAT: Record<string, number> = { internasional: 5, nasional: 4, provinsi: 3, kabupaten: 2, umum: 1 };
const BOBOT_CAPAIAN: Record<string, number> = {
  juara_1: 10, emas: 10, juara_2: 9, perak: 9, juara_3: 8, perunggu: 8,
  harapan_1: 6, harapan_2: 6, harapan_3: 6, harapan_4: 5, harapan_5: 5, juara_favorit: 4, honorable_mention: 4,
};

// Urutan sorotan: tingkat tertinggi dulu, lalu capaian terbaik, lalu yang terbaru
export function urutSorotan<T extends { tingkat: string; capaian: string; tanggal_lomba: string }>(a: T, b: T): number {
  return (
    (BOBOT_TINGKAT[b.tingkat] ?? 0) - (BOBOT_TINGKAT[a.tingkat] ?? 0) ||
    (BOBOT_CAPAIAN[b.capaian] ?? 3) - (BOBOT_CAPAIAN[a.capaian] ?? 3) ||
    b.tanggal_lomba.localeCompare(a.tanggal_lomba)
  );
}

// Angka/kata besar di kartu: juara_2 -> { besar: "2", kecil: "Juara" }
export function tampilCapaian(capaian: string): { besar: string; kecil: string; panjang: boolean } {
  const m = /^(juara|harapan)_(\d)$/.exec(capaian);
  if (m) return { besar: m[2], kecil: m[1] === 'juara' ? 'Juara' : 'Harapan', panjang: false };
  if (capaian === 'emas' || capaian === 'perak' || capaian === 'perunggu') {
    return { besar: labelCapaian(capaian).replace('Medali ', ''), kecil: 'Medali', panjang: true };
  }
  return { besar: labelCapaian(capaian), kecil: '', panjang: true };
}
