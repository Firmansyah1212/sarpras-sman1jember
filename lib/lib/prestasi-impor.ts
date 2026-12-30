// Pemetaan berkas Excel/CSV prestasi -> baris pratinjau. Murni (tanpa React/database),
// dijalankan di browser; hasilnya divalidasi ulang di server oleh imporPrestasi().

import { isValidYmd } from './bk-config';
import { normalisasiCapaian, type Bidang, type Tingkat } from './prestasi-config';

export const MAX_BARIS_IMPOR_PRESTASI = 1500;

export interface BarisPrestasi {
  baris: number; // nomor baris di berkas (mulai 1), untuk pelacakan
  nama: string;
  kelas: string;
  nama_lomba: string;
  penyelenggara: string;
  tingkat: Tingkat | null; // null = tidak dikenali
  tingkatAsli: string;
  bidang: Bidang;
  bidangPasti: boolean; // false = hanya tebakan, perlu dicek
  capaian: string;
  tanggal: string | null; // YYYY-MM-DD
  tanggalAsli: string;
  no_sertifikat: string;
  link_sertifikat: string;
  guru: boolean;
  masalah: string[]; // alasan baris tidak bisa diimpor sebelum diperbaiki
}

export interface HasilBacaPrestasi {
  data: BarisPrestasi[];
  kolomTerbaca: string[];
  error: string | null;
}

const rapikan = (v: unknown) => String(v ?? '').replace(/\s+/g, ' ').trim();
const kecil = (v: unknown) => rapikan(v).toLowerCase();

// ------------------------------------------------------------
// Tanggal
// ------------------------------------------------------------
const BULAN: [string, number][] = [
  ['jan', 1], ['feb', 2], ['mar', 3], ['apr', 4], ['mei', 5], ['may', 5], ['jun', 6], ['jul', 7],
  ['agu', 8], ['agt', 8], ['aug', 8], ['sep', 9], ['okt', 10], ['oct', 10], ['nov', 11], ['des', 12], ['dec', 12],
];

const p2 = (n: number) => String(n).padStart(2, '0');
const ymd = (y: number, m: number, d: number) => `${y}-${p2(m)}-${p2(d)}`;

function bulanDari(kata: string): number | null {
  const k = kata.toLowerCase();
  for (const [awalan, n] of BULAN) if (k.startsWith(awalan)) return n;
  return null;
}

// Menerima: serial Excel (46033), 2026-01-11, 11/01/2026, 11-01-2026, "11 Jan 2026", "3-4 Jan 2026",
// "30 Jan - 1 Feb 2026" (untuk rentang dipakai hari PERTAMA).
export function parseTanggalImpor(mentah: string): string | null {
  const s = rapikan(mentah);
  if (!s) return null;

  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const serial = Math.floor(Number(s));
    const d = new Date(Date.UTC(1899, 11, 30) + serial * 86_400_000);
    const hasil = ymd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    return isValidYmd(hasil) ? hasil : null;
  }

  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m) {
    const hasil = ymd(+m[1], +m[2], +m[3]);
    return isValidYmd(hasil) ? hasil : null;
  }

  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(s);
  if (m) {
    const hasil = ymd(+m[3], +m[2], +m[1]);
    return isValidYmd(hasil) ? hasil : null;
  }

  const tahun = /\b(20\d{2})\b/.exec(s)?.[1];
  const hari = /\b(\d{1,2})\b/.exec(s)?.[1];
  const kataBulan = (s.match(/[A-Za-z]{3,}/g) ?? []).map(bulanDari).find((x) => x !== null);
  if (tahun && hari && kataBulan) {
    const hasil = ymd(+tahun, kataBulan, +hari);
    return isValidYmd(hasil) ? hasil : null;
  }
  return null;
}

// ------------------------------------------------------------
// Tingkat, capaian, bidang
// ------------------------------------------------------------
export function pahamiTingkat(mentah: string): Tingkat | null {
  const k = kecil(mentah);
  if (!k) return null;
  if (k.startsWith('inter')) return 'internasional';
  if (k.startsWith('nas')) return 'nasional';
  if (k.startsWith('prov')) return 'provinsi';
  if (k.startsWith('kab') || k.startsWith('kota') || k.startsWith('kota/')) return 'kabupaten';
  if (k.startsWith('umum')) return 'umum';
  return null;
}

const ROMAWI: Record<string, number> = { i: 1, ii: 2, iii: 3 };

// "2" -> Juara 2, "Juara III" -> Juara 3, "harapan 3" -> Harapan 3, "Madya 1" tetap
export function pahamiCapaian(mentah: string): string {
  const t = rapikan(mentah);
  if (!t) return '';
  const angka = /^(\d{1,2})$/.exec(t);
  if (angka) return normalisasiCapaian(`Juara ${Number(angka[1])}`);
  const rom = /^juara\s+(i{1,3})$/i.exec(t);
  if (rom) return normalisasiCapaian(`Juara ${ROMAWI[rom[1].toLowerCase()]}`);
  return normalisasiCapaian(t);
}

const KATA_NON = [
  'futsal', 'basket', 'voli', 'sepak', 'bola', 'renang', 'atletik', 'lari', 'pencak', 'silat', 'karate', 'taekwondo', 'judo',
  'bulutangkis', 'badminton', 'tenis', 'catur', 'panahan', 'senam', 'olahraga', 'olah raga', 'porprov', 'popda', 'o2sn', 'fls2n',
  'tari', 'musik', 'vokal', 'solo', 'paduan suara', 'band', 'teater', 'drama', 'seni', 'lukis', 'gambar', 'fotografi', 'foto',
  'film', 'video', 'desain', 'design', 'poster', 'pramuka', 'paskibra', 'pmr', 'esport', 'e-sport', 'mobile legends', 'modeling',
  'fashion', 'puisi', 'baca puisi', 'cipta', 'stand up', 'story telling', 'storytelling', 'pidato', 'kaligrafi', 'tilawah', 'mtq', 'qiro',
  'cheer', 'dance', 'taekwon', 'wushu', 'gulat', 'tinju', 'balap', 'sepeda', 'hockey', 'hoki',
];
const KATA_AKADEMIK = [
  'olimpiade', 'olympiad', 'olimpiade', 'osn', 'ksn', 'kompetisi sains', 'sains', 'matematika', 'fisika', 'kimia', 'biologi',
  'ekonomi', 'geografi', 'sejarah', 'sosiologi', 'astronomi', 'informatika', 'komputer', 'bahasa', 'english', 'inggris', 'indonesia',
  'debat', 'karya tulis', 'kti', 'riset', 'penelitian', 'essay', 'esai', 'cerdas cermat', 'literasi', 'akuntansi', 'kebumian',
  'coding', 'programming', 'robot', 'inovasi', 'science', 'math', 'physics', 'chemistry', 'biology', 'economics', 'olympic',
  'kompetisi', 'youth competition', 'jerman', 'mandarin', 'jepang', 'arab', 'prancis', 'korea',
];

function adaKata(teks: string, daftar: string[]) {
  return daftar.some((k) => teks.includes(k));
}

export function tebakBidang(namaLomba: string): { bidang: Bidang; pasti: boolean } {
  const t = ` ${kecil(namaLomba)} `;
  const non = adaKata(t, KATA_NON);
  const akad = adaKata(t, KATA_AKADEMIK);
  if (non && !akad) return { bidang: 'non_akademik', pasti: true };
  if (akad && !non) return { bidang: 'akademik', pasti: true };
  return { bidang: 'akademik', pasti: false };
}

// ------------------------------------------------------------
// Tabel -> baris
// ------------------------------------------------------------
function cari(teks: string[], cocok: (h: string) => boolean): number {
  return teks.findIndex((h) => h !== '' && cocok(h));
}

export function petakanPrestasi(rows: string[][]): HasilBacaPrestasi {
  const gagal = (error: string): HasilBacaPrestasi => ({ data: [], kolomTerbaca: [], error });

  // Baris judul kolom (boleh ada judul laporan di atasnya). Header bisa dua baris.
  let hIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 25); i++) {
    const h = (rows[i] ?? []).map(kecil);
    if (h.some((x) => /^nama(\s+peserta|\s+siswa)?$/.test(x) || x.startsWith('nama peserta')) && h.some((x) => /kegiatan|lomba/.test(x))) {
      hIdx = i;
      break;
    }
  }
  if (hIdx < 0) return gagal('Baris judul kolom tidak ditemukan. Berkas harus punya kolom NAMA PESERTA dan NAMA KEGIATAN/LOMBA.');

  const barisAtas = rows[hIdx] ?? [];
  const barisBawah = rows[hIdx + 1] ?? [];
  // Baris di bawah judul dianggap sub-judul jika kolom pertamanya bukan nomor urut dan tidak ada nama peserta bernomor
  const subJudul = barisBawah.some((c) => rapikan(c) !== '') && !/^\d+$/.test(rapikan(barisBawah[0]));
  const lebar = Math.max(barisAtas.length, subJudul ? barisBawah.length : 0);
  const teks = Array.from({ length: lebar }, (_, c) => kecil(`${barisAtas[c] ?? ''} ${subJudul ? barisBawah[c] ?? '' : ''}`));

  const cNama = cari(teks, (h) => /peserta/.test(h) || /^nama(\s+siswa)?(\s|$)/.test(h) && !/kegiatan|lomba|lembaga|sekolah/.test(h));
  const cLomba = cari(teks, (h) => /kegiatan|lomba/.test(h));
  const cKelas = cari(teks, (h) => /^kelas/.test(h));
  const cStatus = cari(teks, (h) => /^status/.test(h));
  const cTingkat = cari(teks, (h) => /jenis\s*prestasi|tingkat/.test(h));
  const cTanggal = cari(teks, (h) => /tanggal|tgl/.test(h));
  const cJuara = cari(teks, (h) => /juara|capaian|peringkat|prestasi\s*yang/.test(h) && !/jenis\s*prestasi/.test(h));
  const cNoSert = cari(teks, (h) => /(no|nomor)\.?\s*sertifikat/.test(h));
  const cLink = cari(teks, (h) => /link|tautan|url/.test(h));
  const cPenyelenggara = cari(teks, (h) => /penyelenggara|panitia|pelaksana/.test(h));
  const cBidang = cari(teks, (h) => /bidang|kategori/.test(h));

  const wajib: [string, number][] = [
    ['NAMA PESERTA', cNama],
    ['NAMA KEGIATAN/LOMBA', cLomba],
    ['JENIS PRESTASI (tingkat)', cTingkat],
    ['TANGGAL', cTanggal],
    ['JUARA', cJuara],
  ];
  const hilang = wajib.filter(([, c]) => c < 0).map(([n]) => n);
  if (hilang.length > 0) return gagal(`Kolom berikut tidak ditemukan di berkas: ${hilang.join(', ')}.`);

  const mulai = hIdx + 1 + (subJudul ? 1 : 0);
  const data: BarisPrestasi[] = [];

  for (let i = mulai; i < rows.length; i++) {
    const r = rows[i] ?? [];
    if (r.every((c) => rapikan(c) === '')) continue;

    const nama = rapikan(r[cNama]);
    const namaLomba = rapikan(r[cLomba]);
    if (!nama && !namaLomba) continue; // baris catatan kaki / pemisah

    const tingkatAsli = rapikan(r[cTingkat]);
    const tanggalAsli = rapikan(r[cTanggal]);
    const tanggal = parseTanggalImpor(tanggalAsli);
    const tingkat = pahamiTingkat(tingkatAsli);
    const capaian = pahamiCapaian(rapikan(r[cJuara]));
    const guru = cStatus >= 0 && /^guru|^gtk|^pendidik/.test(kecil(r[cStatus]));

    const tebak = tebakBidang(namaLomba);
    let bidang = tebak.bidang;
    let pasti = tebak.pasti;
    if (cBidang >= 0) {
      const b = kecil(r[cBidang]);
      if (b.startsWith('non')) {
        bidang = 'non_akademik';
        pasti = true;
      } else if (b.startsWith('akad')) {
        bidang = 'akademik';
        pasti = true;
      }
    }

    const masalah: string[] = [];
    if (nama.length < 3) masalah.push('Nama kosong');
    if (namaLomba.length < 3) masalah.push('Nama lomba kosong');
    if (cKelas < 0) masalah.push('Kolom kelas tidak ada');
    else if (!rapikan(r[cKelas])) masalah.push('Kelas kosong');
    if (!tanggal) masalah.push(`Tanggal tidak terbaca${tanggalAsli ? ` ("${tanggalAsli}")` : ''}`);
    if (!capaian) masalah.push('Juara/capaian kosong');
    if (!tingkat) masalah.push(`Tingkat tidak dikenali${tingkatAsli ? ` ("${tingkatAsli}")` : ''}`);

    data.push({
      baris: i + 1,
      nama,
      kelas: cKelas >= 0 ? rapikan(r[cKelas]).toUpperCase() : '',
      nama_lomba: namaLomba,
      penyelenggara: cPenyelenggara >= 0 ? rapikan(r[cPenyelenggara]) : '',
      tingkat,
      tingkatAsli,
      bidang,
      bidangPasti: pasti,
      capaian,
      tanggal,
      tanggalAsli,
      no_sertifikat: cNoSert >= 0 ? rapikan(r[cNoSert]) : '',
      link_sertifikat: cLink >= 0 ? rapikan(r[cLink]) : '',
      guru,
      masalah,
    });
  }

  if (data.length === 0) return gagal('Tidak ada baris prestasi di berkas ini.');
  if (data.length > MAX_BARIS_IMPOR_PRESTASI) return gagal(`Terlalu banyak baris (maksimal ${MAX_BARIS_IMPOR_PRESTASI} per impor).`);

  const kolomTerbaca = (
    [
      ['Nama', cNama], ['Kelas', cKelas], ['Status', cStatus], ['Lomba', cLomba], ['Tingkat', cTingkat], ['Tanggal', cTanggal],
      ['Juara', cJuara], ['No. sertifikat', cNoSert], ['Link', cLink], ['Penyelenggara', cPenyelenggara], ['Bidang', cBidang],
    ] as [string, number][]
  )
    .filter(([, c]) => c >= 0)
    .map(([n, c]) => `${n} (kolom "${rapikan(barisAtas[c])}")`);

  return { data, kolomTerbaca, error: null };
}

export const CONTOH_CSV =
  'NO,NAMA PESERTA,KELAS,STATUS,NAMA KEGIATAN/LOMBA,PENYELENGGARA,JENIS PRESTASI,TANGGAL LOMBA,JUARA,NO. SERTIFIKAT,LINK SERTIFIKAT\r\n' +
  '1,Contoh Siswa Satu,X,SISWA,Olimpiade Matematika Tingkat Kabupaten,Dinas Pendidikan,KAB,11 Jan 2026,1,123/2026,https://drive.google.com/contoh\r\n' +
  '2,Contoh Siswa Dua,XI IPA 2,SISWA,Lomba Paduan Suara,Pemkab Jember,PROV,3-4 Feb 2026,Harapan 2,,\r\n';
