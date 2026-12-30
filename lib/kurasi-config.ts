// Konfigurasi & validasi form kurasi prestasi.
// Dipakai bersama oleh form (browser) dan server action, jadi aturan validasinya sama.

export const KURASI_BUCKET = 'kurasi';

export const KELAS_TINGKAT = ['X', 'XI', 'XII'] as const;
export const AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] as const;
export const JENIS_PRESTASI = ['Akademik', 'Non-Akademik'] as const;
export const CAPAIAN = [
  'Juara 1', 'Juara 2', 'Juara 3',
  'Harapan 1', 'Harapan 2', 'Harapan 3',
  'Medali Emas', 'Medali Perak', 'Medali Perunggu',
  'Finalis', 'Lainnya',
] as const;
export const TINGKAT = ['Kabupaten/Kota', 'Provinsi', 'Nasional', 'Internasional'] as const;
export const KEPESERTAAN = ['Individu', 'Kelompok / Beregu'] as const;
export const SEMESTER = ['1', '2', '3', '4', '5', '6'] as const;
export const FREKUENSI = ['Semesteran', 'Tahunan', 'Dua tahunan', 'Lebih dari dua tahun', 'Lainnya'] as const;
export const PENGHARGAAN = [
  'Sertifikat', 'Medali', 'Trofi', 'Uang tunai', 'Beasiswa', 'Program pembinaan', 'Lainnya',
] as const;

export const STATUS_KURASI = ['baru', 'diproses', 'diterima', 'ditolak'] as const;
export type StatusKurasi = (typeof STATUS_KURASI)[number];
export const STATUS_LABEL: Record<StatusKurasi, string> = {
  baru: 'Baru',
  diproses: 'Diproses',
  diterima: 'Diterima',
  ditolak: 'Ditolak',
};

export const STEPS = [
  { id: 1, title: 'Data Diri' },
  { id: 2, title: 'Data Prestasi' },
  { id: 3, title: 'Bukti Prestasi' },
  { id: 4, title: 'Kelengkapan' },
  { id: 5, title: 'Tinjau & Kirim' },
] as const;

/* ------------------------------------------------------------------ */
/* Kolom teks                                                          */
/* ------------------------------------------------------------------ */
export type FieldType = 'text' | 'textarea' | 'email' | 'tel' | 'date' | 'select' | 'digits' | 'url';

export interface FieldSpec {
  key: string;
  label: string;
  step: 1 | 2 | 4;
  type: FieldType;
  required: boolean;
  max: number;
  options?: readonly string[];
  placeholder?: string;
  help?: string;
  half?: boolean; // tampil setengah lebar di layar lebar
}

export const FIELDS: FieldSpec[] = [
  // ---- Langkah 1: data diri ----
  { key: 'nama_lengkap', label: 'Nama Lengkap', step: 1, type: 'text', required: true, max: 120, placeholder: 'Sesuai ijazah / data sekolah' },
  { key: 'kelas_tingkat', label: 'Kelas', step: 1, type: 'select', required: true, max: 10, options: KELAS_TINGKAT, half: true },
  { key: 'jurusan', label: 'Jurusan / Rombel', step: 1, type: 'text', required: true, max: 60, placeholder: 'Contoh: IPA 2 atau IPS 1', half: true, help: 'Cantumkan jurusan dan nomor kelas kamu.' },
  { key: 'nisn', label: 'NISN', step: 1, type: 'digits', required: true, max: 10, placeholder: '10 digit', half: true },
  { key: 'nis', label: 'NIS', step: 1, type: 'digits', required: true, max: 12, placeholder: 'Nomor induk siswa', half: true },
  { key: 'tanggal_lahir', label: 'Tanggal Lahir', step: 1, type: 'date', required: true, max: 10, half: true },
  { key: 'agama', label: 'Agama', step: 1, type: 'select', required: true, max: 20, options: AGAMA, half: true },
  { key: 'no_hp', label: 'No. HP / WhatsApp', step: 1, type: 'tel', required: true, max: 20, placeholder: '08xxxxxxxxxx', half: true },
  { key: 'email', label: 'Email', step: 1, type: 'email', required: true, max: 120, placeholder: 'nama@email.com', half: true },
  { key: 'alamat', label: 'Alamat Rumah Lengkap', step: 1, type: 'textarea', required: true, max: 400, placeholder: 'Jalan, RT/RW, desa/kelurahan, kecamatan, kabupaten/kota, kode pos' },

  // ---- Langkah 2: data prestasi ----
  { key: 'jenis_prestasi', label: 'Jenis Prestasi', step: 2, type: 'select', required: true, max: 30, options: JENIS_PRESTASI, half: true },
  { key: 'capaian_prestasi', label: 'Capaian Prestasi', step: 2, type: 'select', required: true, max: 60, options: CAPAIAN, half: true },
  { key: 'semester', label: 'Semester saat Mendapatkan Prestasi', step: 2, type: 'select', required: true, max: 1, options: SEMESTER, half: true },
  { key: 'nama_ajang', label: 'Nama Ajang', step: 2, type: 'text', required: true, max: 200, placeholder: 'Contoh: Olimpiade Sains Nasional' },
  { key: 'nama_cabang', label: 'Nama Cabang', step: 2, type: 'text', required: true, max: 200, placeholder: 'Contoh: Matematika', half: true },
  { key: 'bidang_lomba', label: 'Bidang Lomba', step: 2, type: 'text', required: true, max: 120, placeholder: 'Contoh: Sains / Olahraga / Seni', half: true },
  { key: 'tingkat_lomba', label: 'Tingkat Lomba', step: 2, type: 'select', required: true, max: 30, options: TINGKAT, half: true },
  { key: 'kepesertaan', label: 'Kepesertaan', step: 2, type: 'select', required: true, max: 30, options: KEPESERTAAN, half: true },
  { key: 'nama_penyelenggara', label: 'Nama Penyelenggara', step: 2, type: 'text', required: true, max: 200 },
  { key: 'tanggal_mulai', label: 'Tanggal Mulai Lomba', step: 2, type: 'date', required: true, max: 10, half: true },
  { key: 'tanggal_selesai', label: 'Tanggal Selesai Lomba', step: 2, type: 'date', required: true, max: 10, half: true },
  { key: 'deskripsi', label: 'Deskripsi Singkat Lomba', step: 2, type: 'textarea', required: true, max: 1000, placeholder: 'Jelaskan secara singkat tentang lomba ini' },
  { key: 'website_penyelenggara', label: 'Laman Website Penyelenggara', step: 2, type: 'url', required: false, max: 300, placeholder: 'https://...', half: true },
  { key: 'website_ajang', label: 'Laman Website Ajang', step: 2, type: 'url', required: false, max: 300, placeholder: 'https://...', half: true },

  // ---- Langkah 4: kelengkapan ----
  { key: 'frekuensi', label: 'Frekuensi Penyelenggaraan Ajang', step: 4, type: 'select', required: true, max: 40, options: FREKUENSI },
  { key: 'tingkatan_seleksi', label: 'Tingkatan Seleksi Ajang', step: 4, type: 'select', required: true, max: 30, options: TINGKAT, help: 'Pilih satu, yaitu tingkatan tertinggi yang kamu ikuti.' },
  { key: 'tahapan_seleksi', label: 'Tahapan yang Diikuti', step: 4, type: 'text', required: false, max: 200, placeholder: 'Contoh: Penyisihan, semifinal, final' },
];

/* ------------------------------------------------------------------ */
/* Kolom berkas / tautan                                               */
/* ------------------------------------------------------------------ */
export type FileKind = 'pdf' | 'png'; // pdf = semua berkas bukti; png = khusus pas foto 4x6

export interface FileSpec {
  key: string;
  label: string;
  step: 1 | 3 | 4;
  kind: FileKind;
  max: number; // jumlah file maksimal
  proof: 'file' | 'file_or_link'; // wajib berkas, atau cukup tautan
  hasLink: boolean;
  help?: string;
}

export const FILE_FIELDS: FileSpec[] = [
  { key: 'foto_resmi', label: 'Foto Resmi 4x6', step: 1, kind: 'png', max: 1, proof: 'file', hasLink: false, help: 'Pas foto resmi dengan format PNG (wajib).' },

  { key: 'sk_pemenang', label: 'SK / Daftar Pemenang / Surat Keterangan Pemenang', step: 3, kind: 'pdf', max: 5, proof: 'file_or_link', hasLink: true, help: 'Unggah PDF atau isi tautan. Lengkapi dengan SK/daftar pemenang atau surat keterangan sebagai pemenang dari penyelenggara, atau bukti lain pendukung capaian prestasi. Boleh berupa tautan daftar pemenang dari website.' },
  { key: 'sertifikat', label: 'Sertifikat Lomba', step: 3, kind: 'pdf', max: 3, proof: 'file', hasLink: false, help: 'Unggah dalam bentuk PDF.' },
  { key: 'foto_juara', label: 'Foto Juara saat Ikut Lomba', step: 3, kind: 'pdf', max: 3, proof: 'file_or_link', hasLink: true, help: 'Unggah dalam bentuk PDF (foto bisa digabung dalam satu PDF), atau isi tautan ke foto, misalnya Google Drive.' },
  { key: 'foto_lomba', label: 'Foto saat Mengikuti Lomba', step: 3, kind: 'pdf', max: 5, proof: 'file_or_link', hasLink: true, help: 'Unggah dalam bentuk PDF, atau isi tautan ke foto. Jika lomba online, boleh berupa screenshot.' },
  { key: 'juknis', label: 'Juknis Lomba / Buku Panduan Mengikuti Lomba', step: 3, kind: 'pdf', max: 3, proof: 'file_or_link', hasLink: true },

  { key: 'konsistensi', label: 'Bukti Konsistensi Frekuensi Penyelenggaraan', step: 4, kind: 'pdf', max: 5, proof: 'file_or_link', hasLink: true, help: 'Konsistensi kekerapan penyelenggaraan ditentukan oleh keberkalaan lomba, misalnya semesteran, tahunan, dua tahunan, dan seterusnya. Lampirkan bukti dokumen atau tautan kekerapan penyelenggaraan ajang.' },
  { key: 'sarpras', label: 'Sarana dan Prasarana Ajang', step: 4, kind: 'pdf', max: 5, proof: 'file_or_link', hasLink: true, help: 'Sarana adalah peralatan yang dipakai langsung dalam ajang untuk menjamin standar mutu. Prasarana adalah fasilitas yang menunjang terselenggaranya ajang. Lampirkan dokumentasi pelaksanaan jika lomba luring, atau video/foto (screenshot) jalannya lomba jika daring.' },
  { key: 'penghargaan', label: 'Bukti Penghargaan / Apresiasi dari Penyelenggara', step: 4, kind: 'pdf', max: 5, proof: 'file_or_link', hasLink: true, help: 'Penghargaan dapat berupa sertifikat, medali, trofi, uang tunai, beasiswa, program pembinaan, dan lainnya. Jawaban perlu dibuktikan dengan berkas atau tautan, boleh lebih dari satu.' },
  { key: 'dokumen_standar', label: 'Dokumen Standar Penyelenggaraan Ajang', step: 4, kind: 'pdf', max: 5, proof: 'file_or_link', hasLink: true, help: 'Dokumen standar memuat visi dan misi, tujuan, prosedur penyelenggaraan, dan kriteria penilaian. Boleh lebih dari satu.' },
  { key: 'tingkatan_seleksi_bukti', label: 'Bukti Tingkatan Seleksi Ajang', step: 4, kind: 'pdf', max: 5, proof: 'file_or_link', hasLink: true, help: 'Ajang dapat diselenggarakan bertingkat (kabupaten/kota, provinsi, nasional, internasional) dengan tahapan seperti penyisihan, semifinal, dan final. Lampirkan bukti dokumen atau tautan.' },
];

export const FILE_FIELD_KEYS = FILE_FIELDS.map((f) => f.key);
export const fileSpec = (key: string) => FILE_FIELDS.find((f) => f.key === key);
export const linkKey = (key: string) => `tautan_${key}`;

/* ------------------------------------------------------------------ */
/* Batas berkas                                                        */
/* ------------------------------------------------------------------ */
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB (sesudah foto dikecilkan)
export const MAX_PICK_BYTES = 25 * 1024 * 1024; // batas file yang boleh dipilih (foto akan dikecilkan)

export const MIME_PDF = 'application/pdf';
export const MIME_PNG = 'image/png';

export const allowedMimes = (kind: FileKind) => (kind === 'png' ? [MIME_PNG] : [MIME_PDF]);
export const acceptAttr = (kind: FileKind) => (kind === 'png' ? 'image/png' : 'application/pdf');
export const kindLabel = (kind: FileKind) => (kind === 'png' ? 'PNG' : 'PDF');

// Periksa isi berkas (bukan sekadar nama/tipe yang diklaim): PDF diawali "%PDF", PNG punya tanda tangan 8 byte.
export function hasValidSignature(kind: FileKind, head: Uint8Array): boolean {
  if (kind === 'png') {
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return head.length >= 8 && sig.every((b, i) => head[i] === b);
  }
  // PDF: "%PDF" boleh muncul dalam 1024 byte pertama (toleransi pembaca PDF)
  const limit = Math.min(head.length, 1024) - 3;
  for (let i = 0; i < limit; i++) {
    if (head[i] === 0x25 && head[i + 1] === 0x50 && head[i + 2] === 0x44 && head[i + 3] === 0x46) return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Tipe payload                                                        */
/* ------------------------------------------------------------------ */
export interface KurasiFileMeta {
  field: string;
  path: string;
  name: string;
  size: number;
  type: string;
}

export interface KurasiSubmission {
  id: string;
  values: Record<string, string>;
  penghargaan_jenis: string[];
  files: KurasiFileMeta[];
  pernyataan: boolean;
  hp: string; // kolom jebakan bot (harus kosong)
}

/* ------------------------------------------------------------------ */
/* Validasi (dipakai di browser per langkah dan di server untuk semua)  */
/* ------------------------------------------------------------------ */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function normalizePhone(v: string) {
  return v.replace(/[\s\-().]/g, '');
}

export function normalizeUrl(v: string) {
  const t = v.trim();
  if (!t) return '';
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

export function isValidDate(v: string) {
  if (!DATE_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function isValidUrl(v: string) {
  try {
    const u = new URL(normalizeUrl(v));
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.includes('.');
  } catch {
    return false;
  }
}

export type Errors = Record<string, string>;

export function validateStep(
  step: number,
  values: Record<string, string>,
  fileCounts: Record<string, number>,
  penghargaan: string[]
): Errors {
  const errors: Errors = {};
  const v = (k: string) => (values[k] ?? '').trim();

  for (const f of FIELDS.filter((x) => x.step === step)) {
    const val = v(f.key);

    if (!val) {
      if (f.required) errors[f.key] = `${f.label} wajib diisi.`;
      continue;
    }
    if (val.length > f.max) {
      errors[f.key] = `${f.label} maksimal ${f.max} karakter.`;
      continue;
    }

    switch (f.type) {
      case 'select':
        if (f.options && !f.options.includes(val)) errors[f.key] = `Pilihan ${f.label} tidak valid.`;
        break;
      case 'email':
        if (!EMAIL_RE.test(val)) errors[f.key] = 'Format email tidak valid.';
        break;
      case 'tel':
        if (!/^(\+62|62|0)8\d{7,12}$/.test(normalizePhone(val))) errors[f.key] = 'Nomor HP tidak valid (contoh 081234567890).';
        break;
      case 'digits':
        if (!/^\d+$/.test(val)) errors[f.key] = `${f.label} hanya boleh berisi angka.`;
        else if (f.key === 'nisn' && val.length !== 10) errors[f.key] = 'NISN harus 10 digit.';
        else if (f.key === 'nis' && val.length < 3) errors[f.key] = 'NIS tidak valid.';
        break;
      case 'date':
        if (!isValidDate(val)) errors[f.key] = `${f.label} tidak valid.`;
        break;
      case 'url':
        if (!isValidUrl(val)) errors[f.key] = 'Alamat website tidak valid.';
        break;
    }
  }

  if (step === 1) {
    const lahir = v('tanggal_lahir');
    if (!errors.tanggal_lahir && lahir) {
      const y = Number(lahir.slice(0, 4));
      const now = new Date().getFullYear();
      if (y < now - 30 || y > now - 10) errors.tanggal_lahir = 'Tanggal lahir tidak masuk akal. Periksa kembali.';
    }
  }

  if (step === 2) {
    if (v('capaian_prestasi') === 'Lainnya') {
      const lain = v('capaian_lainnya');
      if (!lain) errors.capaian_lainnya = 'Tuliskan capaian prestasi kamu.';
      else if (lain.length > 60) errors.capaian_lainnya = 'Maksimal 60 karakter.';
    }
    if (!errors.tanggal_mulai && !errors.tanggal_selesai && v('tanggal_mulai') && v('tanggal_selesai')) {
      if (v('tanggal_selesai') < v('tanggal_mulai')) {
        errors.tanggal_selesai = 'Tanggal selesai tidak boleh sebelum tanggal mulai.';
      }
    }
  }

  // Berkas / tautan
  for (const spec of FILE_FIELDS.filter((x) => x.step === step)) {
    const count = fileCounts[spec.key] ?? 0;
    const link = spec.hasLink ? v(linkKey(spec.key)) : '';

    if (link) {
      if (link.length > 500) errors[spec.key] = 'Tautan maksimal 500 karakter.';
      else if (!isValidUrl(link)) {
        errors[spec.key] = 'Tautan tidak valid. Tulis alamat lengkap, misalnya https://drive.google.com/...';
      }
    }
    if (count > spec.max) {
      errors[spec.key] = `Maksimal ${spec.max} berkas.`;
    } else if (spec.proof === 'file' && count === 0) {
      errors[spec.key] = `${spec.label} wajib diunggah.`;
    } else if (spec.proof === 'file_or_link' && count === 0 && !link) {
      errors[spec.key] = 'Unggah berkas PDF atau isi tautan sebagai bukti.';
    }
  }

  if (step === 4 && penghargaan.length === 0) {
    errors.penghargaan_jenis = 'Pilih minimal satu jenis penghargaan.';
  }

  return errors;
}

/* ------------------------------------------------------------------ */
/* Tipe data baris & helper tampilan                                    */
/* ------------------------------------------------------------------ */
export interface KurasiStoredFile {
  path: string;
  name: string;
  size: number;
  type: string;
}

export interface KurasiRow {
  id: string;
  created_at: string;
  updated_at: string;
  status: StatusKurasi;
  catatan_admin: string | null;
  nama_lengkap: string;
  kelas_tingkat: string;
  jurusan: string;
  nisn: string;
  nis: string;
  tanggal_lahir: string;
  agama: string;
  no_hp: string;
  email: string;
  alamat: string;
  jenis_prestasi: string;
  capaian_prestasi: string;
  semester: number;
  nama_ajang: string;
  nama_cabang: string;
  bidang_lomba: string;
  tingkat_lomba: string;
  kepesertaan: string;
  deskripsi: string;
  nama_penyelenggara: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  website_penyelenggara: string | null;
  website_ajang: string | null;
  frekuensi: string;
  penghargaan_jenis: string[];
  tingkatan_seleksi: string;
  tahapan_seleksi: string | null;
  tautan: Record<string, string>;
  files: Record<string, KurasiStoredFile[]>;
}

// "2026-12-03" -> "03/12/2026"
export function fmtDate(v: string | null | undefined): string {
  if (!v) return '—';
  const [y, m, d] = v.slice(0, 10).split('-');
  return y && m && d ? `${d}/${m}/${y}` : v;
}

export function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
