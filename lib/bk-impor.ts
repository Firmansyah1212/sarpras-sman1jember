// Pembaca berkas daftar siswa (.xlsx / .csv) untuk impor data BK.
// Dijalankan di BROWSER: kolom sensitif (NIK, tempat/tanggal lahir, agama) dibuang di sini
// dan tidak pernah dikirim ke server. Hanya NIS, NISN, nama, JK, dan kelas yang dikembalikan.
//
// Fungsi di file ini murni (tanpa React dan tanpa database) kecuali bacaBerkasSiswa(),
// yang memuat jszip secara dinamis.

import type { ImporRow } from './bk-config';

export const MAX_BARIS_IMPOR = 6000;

// ------------------------------------------------------------
// XML -> tabel
// ------------------------------------------------------------
function decodeXml(s: string): string {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function teksDariT(xml: string): string {
  const bersih = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, ''); // buang furigana
  let out = '';
  const re = /<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(bersih))) out += m[1] ?? '';
  return decodeXml(out);
}

export function parseSharedStrings(xml: string): string[] {
  const out: string[] = [];
  const re = /<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) out.push(teksDariT(m[1] ?? ''));
  return out;
}

function kolomKeIndeks(huruf: string): number {
  let n = 0;
  for (const ch of huruf) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

export function parseSheetXml(sheet: string, shared: string[]): string[][] {
  const rows: string[][] = [];
  const rowRe = /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g;
  let rm: RegExpExecArray | null;
  let urutan = 0;

  while ((rm = rowRe.exec(sheet))) {
    const nomor = /\br="(\d+)"/.exec(rm[1]);
    const idx = nomor ? Number(nomor[1]) - 1 : urutan;
    urutan = idx + 1;

    const cells: string[] = [];
    const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cm: RegExpExecArray | null;
    let kolomBerikut = 0;

    while ((cm = cellRe.exec(rm[2] ?? ''))) {
      const attrs = cm[1];
      const ref = /\br="([A-Z]+)\d+"/.exec(attrs);
      const col = ref ? kolomKeIndeks(ref[1]) : kolomBerikut;
      kolomBerikut = col + 1;

      const tipe = /\bt="([^"]*)"/.exec(attrs)?.[1] ?? '';
      const isi = cm[2] ?? '';
      const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(isi)?.[1];

      let nilai = '';
      if (tipe === 'inlineStr') nilai = teksDariT(/<is\b[^>]*>([\s\S]*?)<\/is>/.exec(isi)?.[1] ?? '');
      else if (tipe === 's') nilai = v !== undefined ? shared[Number(v)] ?? '' : '';
      else if (tipe === 'b') nilai = v === '1' ? 'TRUE' : 'FALSE';
      else if (v !== undefined) nilai = decodeXml(v);

      while (cells.length < col) cells.push('');
      cells[col] = nilai;
    }

    while (rows.length < idx) rows.push([]);
    rows[idx] = cells;
  }
  return rows;
}

// ------------------------------------------------------------
// CSV -> tabel
// ------------------------------------------------------------
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, '');
  const barisPertama = src.split(/\r?\n/, 1)[0] ?? '';
  const pemisah =
    (barisPertama.match(/;/g)?.length ?? 0) > (barisPertama.match(/,/g)?.length ?? 0) ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let kutip = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (kutip) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else kutip = false;
      } else cell += ch;
    } else if (ch === '"') kutip = true;
    else if (ch === pemisah) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// ------------------------------------------------------------
// Tabel -> data siswa
// ------------------------------------------------------------
export interface HasilBaca {
  data: ImporRow[];
  dilewati: number; // baris tanpa NIS / nama / kelas
  duplikat: number; // NIS ganda di dalam berkas (dipakai yang terakhir)
  kolomTerbaca: string[]; // nama kolom yang dipakai, untuk ditampilkan ke pengguna
  error: string | null;
}

const rapikan = (v: unknown) => String(v ?? '').replace(/\s+/g, ' ').trim();
const kecil = (v: unknown) => rapikan(v).toLowerCase();

function cariKolom(header: string[], cocok: (h: string) => boolean): number {
  return header.findIndex((h) => cocok(kecil(h)));
}

function normalJk(v: string): 'L' | 'P' | null {
  const x = kecil(v);
  if (x === 'l' || x.startsWith('laki')) return 'L';
  if (x === 'p' || x.startsWith('perempuan') || x.startsWith('wanita')) return 'P';
  return null;
}

// Mengambil nama kelas dari baris judul, mis. "DAFTAR HADIR KELAS XI HUM" -> "XI HUM".
export function kelasDariJudul(barisAtas: string[][]): string {
  for (const r of barisAtas) {
    for (const c of r ?? []) {
      const m = /\bkelas\s+((?:XII|XI|X)\b[^\n]*)/i.exec(rapikan(c));
      if (m) return m[1].replace(/\s*(tahun|semester|hari|tanggal)\b.*$/i, '').trim().toUpperCase();
    }
  }
  return '';
}

interface PetaKolom {
  nis: number;
  nisn: number;
  nama: number;
  jk: number;
  kelas: number;
  header: string[];
}

function adalahHeader(r: string[]): boolean {
  const h = r.map(kecil);
  return h.includes('nis') && h.some((x) => x.startsWith('nama'));
}

function petaKolom(header: string[]): PetaKolom {
  return {
    nis: cariKolom(header, (h) => h === 'nis'),
    nisn: cariKolom(header, (h) => h === 'nisn'),
    nama: cariKolom(header, (h) => h.startsWith('nama')),
    jk: cariKolom(header, (h) => h === 'jk' || h === 'l/p' || h === 'jenis kelamin'),
    kelas: cariKolom(header, (h) => h === 'kelas' || h.startsWith('rombel')),
    header,
  };
}

// Mendukung dua bentuk berkas:
//  1. satu tabel dengan kolom Kelas;
//  2. daftar hadir per kelas, dengan judul "DAFTAR HADIR KELAS XI HUM" lalu tabel siswa.
//     Beberapa kelas boleh ditumpuk dalam satu sheet: setiap judul kelas dan baris judul kolom
//     yang muncul berikutnya memulai kelompok baru.
export function petakanSiswa(rows: string[][]): HasilBaca {
  const kosong = (error: string): HasilBaca => ({ data: [], dilewati: 0, duplikat: 0, kolomTerbaca: [], error });

  if (!rows.slice(0, 20).some((r) => adalahHeader(r ?? []))) {
    return kosong('Baris judul kolom tidak ditemukan. Berkas harus punya kolom NIS dan NAMA.');
  }

  const data = new Map<string, ImporRow>();
  let dilewati = 0;
  let duplikat = 0;
  let peta: PetaKolom | null = null;
  let pertama: PetaKolom | null = null;
  let kelasAktif = '';
  const kelasJudulTerbaca = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] ?? [];
    if (r.every((c) => rapikan(c) === '')) continue; // baris kosong bukan kesalahan

    if (adalahHeader(r)) {
      peta = petaKolom(r);
      pertama = pertama ?? peta;
      continue;
    }
    if (!peta) {
      // judul laporan di atas tabel pertama; bisa memuat nama kelas
      const k = kelasDariJudul([r]);
      if (k) {
        kelasAktif = k;
        kelasJudulTerbaca.add(k);
      }
      continue;
    }

    const nis = rapikan(r[peta.nis]);
    const nama = rapikan(r[peta.nama]);

    if (!nis) {
      const k = kelasDariJudul([r]);
      if (k) {
        kelasAktif = k;
        kelasJudulTerbaca.add(k);
        continue;
      }
      if (!nama || /^[lp]\s*=/i.test(nama)) continue; // sisa judul, nomor jam, atau rekap "L = 16  P = 20"
    }

    const kelas = peta.kelas >= 0 ? rapikan(r[peta.kelas]).toUpperCase() : kelasAktif;
    if (!nis || !nama || !kelas) {
      dilewati++;
      continue;
    }

    const nisn = peta.nisn >= 0 ? rapikan(r[peta.nisn]) : '';
    if (data.has(nis)) duplikat++;
    data.set(nis, {
      nis,
      nisn: nisn || null,
      nama,
      jk: peta.jk >= 0 ? normalJk(rapikan(r[peta.jk])) : null,
      kelas,
    });
  }

  const p = pertama!;
  const kolomTerbaca = [
    ['NIS', p.nis],
    ['NISN', p.nisn],
    ['Nama', p.nama],
    ['JK', p.jk],
    ['Kelas', p.kelas],
  ]
    .filter(([, c]) => (c as number) >= 0)
    .map(([n, c]) => `${n} (kolom "${rapikan(p.header[c as number])}")`);
  if (p.kelas < 0) {
    kolomTerbaca.push(
      kelasJudulTerbaca.size > 1
        ? `Kelas (dari ${kelasJudulTerbaca.size} judul kelas di berkas)`
        : `Kelas (dari judul berkas: "${Array.from(kelasJudulTerbaca)[0] ?? ''}")`,
    );
  }

  if (data.size === 0) {
    return {
      ...kosong(
        p.kelas < 0 && kelasJudulTerbaca.size === 0
          ? 'Kelas tidak ditemukan. Tambahkan kolom Kelas, atau pastikan judul berkas memuat tulisan seperti "KELAS XI HUM".'
          : 'Tidak ada baris siswa yang valid di berkas ini.',
      ),
      dilewati,
    };
  }
  if (data.size > MAX_BARIS_IMPOR) {
    return { ...kosong(`Terlalu banyak baris (maksimal ${MAX_BARIS_IMPOR}).`), dilewati };
  }

  return { data: Array.from(data.values()), dilewati, duplikat, kolomTerbaca, error: null };
}

// ------------------------------------------------------------
// Berkas (browser) -> data siswa
// ------------------------------------------------------------
function atribut(tag: string, nama: string): string | null {
  const m = new RegExp(`\\b${nama}="([^"]*)"`).exec(tag);
  return m ? decodeXml(m[1]) : null;
}

// Membaca sheet pertama berkas .xlsx / .csv menjadi tabel teks. Dipakai impor siswa BK dan impor prestasi.
export async function bacaTabelBerkas(file: File): Promise<{ rows: string[][]; error: null } | { rows: null; error: string }> {
  const gagal = (error: string) => ({ rows: null, error });
  const nama = file.name.toLowerCase();

  try {
    if (nama.endsWith('.csv')) return { rows: parseCsv(await file.text()), error: null };
    if (nama.endsWith('.xls')) {
      return gagal('Format .xls lama tidak didukung. Buka di Excel lalu simpan sebagai .xlsx atau .csv.');
    }
    if (!nama.endsWith('.xlsx')) return gagal('Gunakan berkas .xlsx atau .csv.');

    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(await file.arrayBuffer());

    // Cari sheet pertama lewat workbook.xml + relasinya
    let jalurSheet: string | null = null;
    const wb = await zip.file('xl/workbook.xml')?.async('string');
    const rels = await zip.file('xl/_rels/workbook.xml.rels')?.async('string');
    if (wb && rels) {
      const sheetTag = /<sheet\b[^>]*>/.exec(wb)?.[0];
      const rid = sheetTag ? atribut(sheetTag, 'r:id') : null;
      if (rid) {
        for (const tag of rels.match(/<Relationship\b[^>]*>/g) ?? []) {
          if (atribut(tag, 'Id') === rid) {
            const target = atribut(tag, 'Target') ?? '';
            jalurSheet = target.startsWith('/') ? target.slice(1) : `xl/${target}`;
            break;
          }
        }
      }
    }
    if (!jalurSheet || !zip.file(jalurSheet)) {
      jalurSheet =
        Object.keys(zip.files)
          .filter((p) => /^xl\/worksheets\/sheet\d+\.xml$/.test(p))
          .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))[0] ?? null;
    }
    if (!jalurSheet) return gagal('Sheet tidak ditemukan di berkas Excel ini.');

    const sharedXml = (await zip.file('xl/sharedStrings.xml')?.async('string')) ?? '';
    const sheetXml = await zip.file(jalurSheet)!.async('string');
    return { rows: parseSheetXml(sheetXml, parseSharedStrings(sharedXml)), error: null };
  } catch {
    return gagal('Berkas tidak dapat dibaca. Pastikan berkasnya tidak rusak atau diberi password.');
  }
}

export async function bacaBerkasSiswa(file: File): Promise<HasilBaca> {
  const t = await bacaTabelBerkas(file);
  if (t.error !== null) return { data: [], dilewati: 0, duplikat: 0, kolomTerbaca: [], error: t.error };
  return petakanSiswa(t.rows);
}
