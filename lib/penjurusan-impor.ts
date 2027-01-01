// Pembaca berkas penjurusan (.xlsx / .csv / .json). Dijalankan di browser; hasilnya dikirim ke server
// yang memeriksa ulang semuanya. Tanggal lahir hanya dipakai untuk dihitung sidiknya di server,
// tidak pernah disimpan apa adanya.

import { JURUSAN, MAX_BARIS_PENJURUSAN, MAX_NAMA, normalJurusan, normalNis, normalTanggal, rapikanTeks, type BarisJurusan, type Jurusan } from './penjurusan-config';

export interface HasilJurusan {
  data: BarisJurusan[];
  dilewati: { baris: number; alasan: string }[];
  perJurusan: Record<Jurusan, number>;
  kolomTerbaca: string[];
  error: string | null;
}

function kosong(error: string): HasilJurusan {
  return { data: [], dilewati: [], perJurusan: hitungAwal(), kolomTerbaca: [], error };
}

function hitungAwal(): Record<Jurusan, number> {
  return { HUMANIORA: 0, IPA: 0, IPS: 0, KESEHATAN: 0, TEKNIK: 0 };
}

const kecil = (v: unknown) => rapikanTeks(v).toLowerCase().replace(/[_\-.]/g, ' ');

interface BarisMentah {
  nis: unknown;
  nama: unknown;
  lahir: unknown;
  jurusan: unknown;
  kelas: unknown;
  tujuan: unknown;
  no: number;
}

function susun(
  baris: BarisMentah[],
  kolomTerbaca: string[],
): HasilJurusan {
  const data = new Map<string, BarisJurusan>();
  const dilewati: { baris: number; alasan: string }[] = [];
  const perJurusan = hitungAwal();

  for (const b of baris) {
    const nis = normalNis(b.nis);
    const nama = rapikanTeks(b.nama).slice(0, MAX_NAMA);
    const lahir = normalTanggal(b.lahir);
    const jurusan = normalJurusan(b.jurusan);
    if (!nis) { dilewati.push({ baris: b.no, alasan: 'NIS kosong atau tidak valid' }); continue; }
    if (!nama) { dilewati.push({ baris: b.no, alasan: 'Nama kosong' }); continue; }
    if (!lahir) { dilewati.push({ baris: b.no, alasan: 'Tanggal lahir kosong atau formatnya tidak dikenali' }); continue; }
    if (!jurusan) { dilewati.push({ baris: b.no, alasan: `Jurusan tidak dikenali (pilihan: ${JURUSAN.join(', ')})` }); continue; }
    data.set(nis, {
      nis,
      nama,
      lahir,
      jurusan,
      kelas: rapikanTeks(b.kelas).toUpperCase() || null,
      tujuan: rapikanTeks(b.tujuan).toUpperCase() || null,
    });
  }

  for (const d of Array.from(data.values())) perJurusan[d.jurusan]++;
  if (data.size === 0) {
    return { ...kosong('Tidak ada baris yang valid. Pastikan ada kolom NIS, Nama, Tanggal Lahir, dan Jurusan.'), dilewati };
  }
  if (data.size > MAX_BARIS_PENJURUSAN) return { ...kosong(`Terlalu banyak baris (maksimal ${MAX_BARIS_PENJURUSAN}).`), dilewati };
  return { data: Array.from(data.values()), dilewati, perJurusan, kolomTerbaca, error: null };
}

export function petakanTabelJurusan(rows: string[][]): HasilJurusan {
  let hIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 30); i++) {
    const h = (rows[i] ?? []).map(kecil);
    if (h.some((x) => x === 'nis' || x === 'id') && h.some((x) => x.startsWith('nama') || x === 'name') && h.some((x) => x.includes('jurusan') || x.includes('peminatan') || x === 'subject group')) {
      hIdx = i;
      break;
    }
  }
  if (hIdx < 0) return kosong('Baris judul kolom tidak ditemukan. Berkas harus punya kolom NIS, Nama, Tanggal Lahir, dan Jurusan.');

  const header = (rows[hIdx] ?? []).map(kecil);
  const cari = (fn: (h: string) => boolean) => header.findIndex(fn);
  const cNis = cari((h) => h === 'nis' || h === 'id');
  const cNama = cari((h) => h.startsWith('nama') || h === 'name');
  const cLahir = cari((h) => h.includes('lahir') || h === 'birth date' || h === 'dob');
  const cJur = cari((h) => h.includes('jurusan') || h.includes('peminatan') || h === 'subject group');
  const cTujuan = cari((h) => h.includes('tujuan') || h === 'phase' || h.includes('kelas xi') || h.includes('rombel baru'));
  const cKelas = cari((h) => h === "kelas" || h === "class" || h === "kelas asal");
  if (cLahir < 0) return kosong('Kolom tanggal lahir tidak ditemukan (beri judul "Tanggal Lahir").');

  const baris: BarisMentah[] = [];
  for (let i = hIdx + 1; i < rows.length; i++) {
    const r = rows[i] ?? [];
    if (r.every((c) => rapikanTeks(c) === '')) continue;
    baris.push({ no: i + 1, nis: r[cNis], nama: r[cNama], lahir: r[cLahir], jurusan: r[cJur], kelas: cKelas >= 0 ? r[cKelas] : '', tujuan: cTujuan >= 0 ? r[cTujuan] : '' });
  }
  const nama = (c: number, n: string) => (c >= 0 ? `${n} (kolom "${rapikanTeks((rows[hIdx] ?? [])[c])}")` : '');
  return susun(baris, [nama(cNis, 'NIS'), nama(cNama, 'Nama'), nama(cLahir, 'Tanggal lahir'), nama(cJur, 'Jurusan'), nama(cTujuan, 'Kelas tujuan'), nama(cKelas, 'Kelas asal')].filter(Boolean));
}

// JSON: larik objek seperti {"id":16869,"name":"...","class":"X.1","subject_group":"IPA","birth_date":"2009-10-15","phase":"XI IPA 1"}
export function petakanJson(teks: string): HasilJurusan {
  let isi: unknown;
  try {
    isi = JSON.parse(teks);
  } catch {
    return kosong('JSON tidak valid. Pastikan berupa larik [ {...}, {...} ] dengan tanda kurung dan koma yang benar.');
  }
  const larik = Array.isArray(isi) ? isi : isi && typeof isi === 'object' && Array.isArray((isi as { data?: unknown }).data) ? (isi as { data: unknown[] }).data : null;
  if (!larik) return kosong('JSON harus berupa larik objek siswa.');
  if (larik.length > MAX_BARIS_PENJURUSAN * 2) return kosong(`Terlalu banyak baris (maksimal ${MAX_BARIS_PENJURUSAN}).`);

  const ambil = (o: Record<string, unknown>, ...k: string[]) => {
    for (const x of k) if (o[x] !== undefined && o[x] !== null) return o[x];
    return '';
  };
  const baris = larik.map((o, i) => {
    const r = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>;
    return {
      no: i + 1,
      nis: ambil(r, 'id', 'nis'),
      nama: ambil(r, 'name', 'nama'),
      lahir: ambil(r, 'birth_date', 'tanggal_lahir', 'tgl_lahir'),
      jurusan: ambil(r, 'subject_group', 'jurusan', 'peminatan'),
      kelas: ambil(r, 'class', 'kelas'),
      tujuan: ambil(r, 'phase', 'kelas_tujuan'),
    };
  });
  return susun(baris, ['JSON: id/nis, name/nama, birth_date, subject_group/jurusan, class, phase']);
}

export async function bacaBerkasJurusan(file: File): Promise<HasilJurusan> {
  if (file.name.toLowerCase().endsWith('.json')) return petakanJson(await file.text());
  const { bacaTabelBerkas } = await import('./bk-impor');
  const t = await bacaTabelBerkas(file);
  if (t.error !== null) return kosong(t.error);
  return petakanTabelJurusan(t.rows);
}
