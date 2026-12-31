// Tipe, konstanta, dan logika murni modul BK (keterlambatan, aturan 3x3).
// Tanpa akses database dan tanpa import, jadi aman dipakai di Client maupun Server Component.
//
// Aturan 3x3 (dihitung per semester):
//   terlambat ke-3 -> panggilan orang tua tahap 1
//   terlambat ke-6 -> panggilan orang tua tahap 2
//   terlambat ke-9 -> panggilan orang tua tahap 3
//   lebih dari 9   -> ditandai "perlu tindak lanjut"

export const PER_TAHAP = 3;
export const JUMLAH_TAHAP = 3;
export const BATAS_TINDAK_LANJUT = PER_TAHAP * JUMLAH_TAHAP; // lebih dari ini = tindak lanjut

export const MAX_ALASAN = 300;
export const MIN_ALASAN = 3;

export const ALASAN_CEPAT = [
  'Bangun kesiangan',
  'Macet di jalan',
  'Kendaraan bermasalah',
  'Hujan / banjir',
  'Sakit',
  'Keperluan keluarga',
  'Menunggu angkutan',
];

export interface SiswaBk {
  id: string;
  nis: string;
  nisn: string | null;
  nama: string;
  jk: 'L' | 'P' | null;
  kelas: string;
  aktif: boolean;
}

export interface KeterlambatanItem {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jam_datang: string; // HH:MM
  alasan: string;
}

export interface PanggilanItem {
  id: string;
  siswa_id: string;
  semester: string;
  tahap: number;
  tanggal: string;
  jam: string | null; // HH:MM
  hadir: boolean | null;
}

export interface ImporRow {
  nis: string;
  nisn: string | null;
  nama: string;
  jk: 'L' | 'P' | null;
  kelas: string;
}

// ------------------------------------------------------------
// Tanggal & semester
// ------------------------------------------------------------
export function isValidYmd(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function isValidYm(v: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
}

export function isValidJam(v: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
}

export const SEMESTER_RE = /^\d{4}\/\d{4}-[12]$/;

// Hitungan 3x3 berlaku untuk SATU TAHUN AJARAN penuh (Juli-Juni): keterlambatan semester
// ganjil dan genap dijumlahkan, jadi hukumannya berlanjut dari ganjil ke genap.
// Kunci periode tetap berbentuk "2026/2027-1" supaya data lama tetap terbaca;
// "-1" kini berarti seluruh tahun ajaran (Jul-Jun). Kunci lama berakhiran "-2" (hanya
// Jan-Jun) masih dikenali agar data lama tetap bisa dibuka.
// "2026-12-15" -> "2026/2027-1"; "2027-03-01" -> "2026/2027-1"
export function semesterDari(ymd: string): string {
  const y = Number(ymd.slice(0, 4));
  const m = Number(ymd.slice(5, 7));
  return m >= 7 ? `${y}/${y + 1}-1` : `${y - 1}/${y}-1`;
}

export function labelSemester(key: string): string {
  const m = /^(\d{4}\/\d{4})-([12])$/.exec(key);
  if (!m) return key;
  return m[2] === '1' ? `Tahun ajaran ${m[1]}` : `Genap ${m[1]} (data lama)`;
}

// Rentang tanggal (inklusif) sebuah periode
export function rentangSemester(key: string): { awal: string; akhir: string } {
  const m = /^(\d{4})\/(\d{4})-([12])$/.exec(key);
  if (!m) return { awal: '1970-01-01', akhir: '1970-01-01' };
  return m[3] === '1'
    ? { awal: `${m[1]}-07-01`, akhir: `${m[2]}-06-30` }
    : { awal: `${m[2]}-01-01`, akhir: `${m[2]}-06-30` };
}

// Daftar tahun ajaran dari yang terbaru ke belakang, mulai dari `dari`
export function daftarSemester(dari: string, jumlah = 6): string[] {
  const out: string[] = [];
  let key = dari;
  for (let i = 0; i < jumlah; i++) {
    out.push(key);
    const m = /^(\d{4})\/(\d{4})-([12])$/.exec(key);
    if (!m) break;
    const y = Number(m[1]);
    key = `${y - 1}/${y}-1`;
  }
  return out;
}

export function ymSekarangDari(ymd: string): string {
  return ymd.slice(0, 7);
}

export function geserBulan(ym: string, n: number): string {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7)) - 1 + n;
  const yy = y + Math.floor(m / 12);
  const mm = ((m % 12) + 12) % 12;
  return `${yy}-${String(mm + 1).padStart(2, '0')}`;
}

export function awalAkhirBulan(ym: string): { awal: string; akhir: string } {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7));
  const hari = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { awal: `${ym}-01`, akhir: `${ym}-${String(hari).padStart(2, '0')}` };
}

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function labelBulan(ym: string): string {
  return `${BULAN[Number(ym.slice(5, 7)) - 1] ?? ym} ${ym.slice(0, 4)}`;
}

export function labelTanggalPanjang(ymd: string): string {
  if (!isValidYmd(ymd)) return ymd;
  const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const d = new Date(`${ymd}T12:00:00Z`);
  return `${hari[d.getUTCDay()]}, ${Number(ymd.slice(8, 10))} ${BULAN[Number(ymd.slice(5, 7)) - 1]} ${ymd.slice(0, 4)}`;
}

// "2026-12-03" -> "03/12/2026"
export function formatTanggal(ymd: string): string {
  const [y, m, d] = ymd.split('-');
  return y && m && d ? `${d}/${m}/${y}` : ymd;
}

export const hhmm = (t: string | null | undefined) => (t ?? '').slice(0, 5);

// ------------------------------------------------------------
// Aturan 3x3
// ------------------------------------------------------------
export interface StatusBK {
  jumlah: number; // keterlambatan pada tahun ajaran tsb
  tahapJatuhTempo: number; // 0..3 : tahap panggilan yang sudah wajib dilakukan
  tahapBelumDipanggil: number[]; // tahap jatuh tempo yang belum dijadwalkan
  tindakLanjut: boolean; // lebih dari 9x
  tahapBerikut: number | null; // tahap panggilan berikutnya (null jika semua tahap sudah tercapai)
  sisaKeBerikut: number | null; // kurang berapa kali lagi menuju tahap berikutnya
}

export function hitungStatus(jumlah: number, tahapTercatat: Iterable<number>): StatusBK {
  const tercatat = new Set(tahapTercatat);
  const n = Math.max(0, Math.floor(jumlah));
  const jatuhTempo = Math.min(JUMLAH_TAHAP, Math.floor(n / PER_TAHAP));

  const belum: number[] = [];
  for (let t = 1; t <= jatuhTempo; t++) if (!tercatat.has(t)) belum.push(t);

  const berikut = jatuhTempo < JUMLAH_TAHAP ? jatuhTempo + 1 : null;
  return {
    jumlah: n,
    tahapJatuhTempo: jatuhTempo,
    tahapBelumDipanggil: belum,
    tindakLanjut: n > BATAS_TINDAK_LANJUT,
    tahapBerikut: berikut,
    sisaKeBerikut: berikut === null ? null : berikut * PER_TAHAP - n,
  };
}

export type NadaStatus = 'netral' | 'peringatan' | 'bahaya' | 'aman';

// Teks ringkas status siswa untuk ditampilkan di daftar
export function ringkasStatus(s: StatusBK): { teks: string; nada: NadaStatus } {
  if (s.tindakLanjut) {
    return { teks: `${s.jumlah}x terlambat, perlu tindak lanjut`, nada: 'bahaya' };
  }
  if (s.tahapBelumDipanggil.length > 0) {
    return {
      teks: `${s.jumlah}x terlambat, panggilan tahap ${s.tahapBelumDipanggil.join(' & ')} belum dijadwalkan`,
      nada: 'peringatan',
    };
  }
  if (s.jumlah === 0) return { teks: 'Belum pernah terlambat semester ini', nada: 'aman' };
  if (s.tahapBerikut !== null && s.sisaKeBerikut !== null) {
    return {
      teks: `${s.jumlah}x terlambat, ${s.sisaKeBerikut}x lagi menuju panggilan tahap ${s.tahapBerikut}`,
      nada: 'netral',
    };
  }
  return { teks: `${s.jumlah}x terlambat, semua tahap panggilan sudah dijadwalkan`, nada: 'netral' };
}

// ------------------------------------------------------------
// Urutan kelas: X.1, X.2 ... X.10, X.11, XI HUM, XI IPA 1 ... XII ...
// ------------------------------------------------------------
export function urutKelas(a: string, b: string): number {
  return a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' });
}

export function labelJk(jk: 'L' | 'P' | null): string {
  return jk === 'L' ? 'Laki-laki' : jk === 'P' ? 'Perempuan' : '-';
}
