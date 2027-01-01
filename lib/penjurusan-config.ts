// Aturan dan pembersih data penjurusan. Murni (tanpa database), aman dipakai di browser maupun server.

export const JURUSAN = ['HUMANIORA', 'IPA', 'IPS', 'KESEHATAN', 'TEKNIK'] as const;
export type Jurusan = (typeof JURUSAN)[number];

export const MAX_BARIS_PENJURUSAN = 6000;
export const MAX_NAMA = 120;

export interface BarisJurusan {
  nis: string;
  nama: string;
  lahir: string; // YYYY-MM-DD
  jurusan: Jurusan;
  kelas: string | null; // kelas asal, mis. X.1
  tujuan: string | null; // kelas tujuan, mis. XI IPA 1
}

export function rapikanTeks(v: unknown): string {
  return String(v ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// NIS: hanya angka, nol di depan dibuang ("0853" dan "853" dianggap sama)
export function normalNis(v: unknown): string {
  const d = rapikanTeks(v).replace(/\.0+$/, '').replace(/\D/g, '').replace(/^0+/, '');
  return d.length >= 1 && d.length <= 20 ? d : '';
}

const PETA_JURUSAN: Record<string, Jurusan> = {
  HUMANIORA: 'HUMANIORA',
  HUM: 'HUMANIORA',
  IPA: 'IPA',
  MIPA: 'IPA',
  IPS: 'IPS',
  KESEHATAN: 'KESEHATAN',
  KES: 'KESEHATAN',
  TEKNIK: 'TEKNIK',
  TEK: 'TEKNIK',
  TEKNOLOGI: 'TEKNIK',
};

export function normalJurusan(v: unknown): Jurusan | null {
  const k = rapikanTeks(v).toUpperCase().replace(/[^A-Z]/g, '');
  return PETA_JURUSAN[k] ?? null;
}

const NAMA_BULAN: Record<string, number> = {
  januari: 1, january: 1, jan: 1,
  februari: 2, february: 2, feb: 2, pebruari: 2,
  maret: 3, march: 3, mar: 3,
  april: 4, apr: 4,
  mei: 5, may: 5,
  juni: 6, june: 6, jun: 6,
  juli: 7, july: 7, jul: 7,
  agustus: 8, august: 8, agu: 8, aug: 8, agt: 8,
  september: 9, sep: 9, sept: 9,
  oktober: 10, october: 10, okt: 10, oct: 10,
  november: 11, nov: 11, nopember: 11,
  desember: 12, december: 12, des: 12, dec: 12,
};

function ymd(y: number, m: number, d: number): string | null {
  if (y < 1990 || y > 2025 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const t = new Date(Date.UTC(y, m - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// Menerima: 2009-10-15, 15/10/2009, 15-10-2009, 15.10.2009, "15 Oktober 2009", "Oct 15, 2009",
// dan angka seri tanggal Excel (mis. 40101). Untuk 10/11/2009 dianggap hari/bulan/tahun.
export function normalTanggal(v: unknown): string | null {
  const s = rapikanTeks(v);
  if (!s) return null;

  if (/^\d{4,6}(\.\d+)?$/.test(s) && !/^\d{4}$/.test(s)) {
    const seri = Math.floor(Number(s));
    if (seri > 10000 && seri < 60000) {
      const t = new Date(Date.UTC(1899, 11, 30) + seri * 86400000);
      return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    }
  }

  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ].*)?$/.exec(s);
  if (m) return ymd(+m[1], +m[2], +m[3]);

  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);
  if (m) {
    let d = +m[1];
    let mo = +m[2];
    if (mo > 12 && d <= 12) [d, mo] = [mo, d]; // terlihat seperti bulan/hari/tahun
    return ymd(+m[3], mo, d);
  }

  m = /^(\d{1,2})\s+([A-Za-z]+)\.?,?\s+(\d{4})$/.exec(s);
  if (m && NAMA_BULAN[m[2].toLowerCase()]) return ymd(+m[3], NAMA_BULAN[m[2].toLowerCase()], +m[1]);

  m = /^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(s);
  if (m && NAMA_BULAN[m[1].toLowerCase()]) return ymd(+m[3], NAMA_BULAN[m[1].toLowerCase()], +m[2]);

  return null;
}
