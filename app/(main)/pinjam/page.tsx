'use client';

import Select from "@/components/ui/Select";
import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Info,
  Loader2,
  MapPin,
  School,
  UploadCloud,
  UserRound,
  XCircle,
} from 'lucide-react';
import { createPeminjaman } from '@/lib/actions';

type JenisPeminjaman = 'kelas' | 'ruangan';

interface FormData {
  jenis_peminjaman: JenisPeminjaman;
  nama: string;
  asal_pemohon: string;
  kelas: string;
  ruangan: string;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  keperluan: string;
  file: File | null;
}

const initialFormData: FormData = {
  jenis_peminjaman: 'ruangan',
  nama: '',
  asal_pemohon: '',
  kelas: '',
  ruangan: '',
  tanggal: '',
  jam_mulai: '',
  jam_selesai: '',
  keperluan: '',
  file: null,
};

const fieldClass =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

const labelClass = 'text-sm font-semibold text-slate-700';

export default function FormPeminjaman() {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [fileName, setFileName] = useState('Belum ada dokumen dipilih');
  const [status, setStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });
  const [loading, setLoading] = useState(false);

  const handleJenisChange = (jenis: JenisPeminjaman) => {
    setFormData((prev) => ({
      ...prev,
      jenis_peminjaman: jenis,
      kelas: '',
      ruangan: '',
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    if (file && file.type !== 'application/pdf') {
      setStatus({ type: 'error', message: 'File harus berformat PDF.' });
      e.target.value = '';
      return;
    }

    if (file && file.size > 5 * 1024 * 1024) {
      setStatus({ type: 'error', message: 'Ukuran file maksimal 5MB.' });
      e.target.value = '';
      return;
    }

    setStatus({ type: null, message: '' });
    setFormData((prev) => ({ ...prev, file }));
    setFileName(file ? file.name : 'Belum ada dokumen dipilih');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: null, message: '' });

    try {
      const formDataToSend = new FormData();

      formDataToSend.append('jenis_peminjaman', formData.jenis_peminjaman);
      formDataToSend.append('nama', formData.nama);
      formDataToSend.append('asal_pemohon', formData.asal_pemohon);
      formDataToSend.append(
        'kelas',
        formData.jenis_peminjaman === 'kelas' ? formData.kelas : ''
      );
      formDataToSend.append(
        'ruangan',
        formData.jenis_peminjaman === 'ruangan' ? formData.ruangan : ''
      );
      formDataToSend.append('tanggal', formData.tanggal);
      formDataToSend.append('jam_mulai', formData.jam_mulai);
      formDataToSend.append('jam_selesai', formData.jam_selesai);
      formDataToSend.append('keperluan', formData.keperluan);

      if (formData.file) {
        formDataToSend.append('file_url', formData.file);
      }

      const result = await createPeminjaman(formDataToSend);

      if (!result.success) {
        setStatus({ type: 'error', message: result.message });
        return;
      }

      setStatus({ type: 'success', message: result.message });
      setFormData(initialFormData);
      setFileName('Belum ada dokumen dipilih');

      const fileInput = document.getElementById('file') as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';

      setTimeout(() => {
        window.location.href = '/daftar';
      }, 1200);
    } catch (err: unknown) {
      console.error('ERROR PEMINJAMAN:', err);
      setStatus({
        type: 'error',
        message: err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat mengirim data.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-8 text-white shadow-lg shadow-slate-900/10 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-1/3 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              Layanan Sarana dan Prasarana
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              Formulir Peminjaman
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              Ajukan penggunaan kelas atau fasilitas sekolah dengan mengisi
              informasi berikut secara lengkap dan benar.
            </p>
          </div>
          <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 sm:flex">
            <FileText className="h-8 w-8 text-blue-200" />
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <form
          onSubmit={handleSubmit}
          className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7"
        >
          {status.type && (
            <div
              role="alert"
              className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${
                status.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <div className="space-y-8">
            <section>
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <School className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">Jenis peminjaman</h2>
                  <p className="text-xs text-slate-500">Pilih fasilitas yang ingin digunakan</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleJenisChange('kelas')}
                  aria-pressed={formData.jenis_peminjaman === 'kelas'}
                  className={`group flex min-h-28 items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    formData.jenis_peminjaman === 'kelas'
                      ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/10'
                      : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    formData.jenis_peminjaman === 'kelas'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    <School className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-900">Pinjam kelas</span>
                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                      Untuk penggunaan ruang kelas atau ruang belajar.
                    </span>
                  </span>
                  <span className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                    formData.jenis_peminjaman === 'kelas'
                      ? 'border-blue-600 bg-blue-600 ring-2 ring-blue-200 ring-offset-2'
                      : 'border-slate-300'
                  }`} />
                </button>

                <button
                  type="button"
                  onClick={() => handleJenisChange('ruangan')}
                  aria-pressed={formData.jenis_peminjaman === 'ruangan'}
                  className={`group flex min-h-28 items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    formData.jenis_peminjaman === 'ruangan'
                      ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/10'
                      : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    formData.jenis_peminjaman === 'ruangan'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    <MapPin className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-900">Pinjam ruangan</span>
                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                      Untuk aula, laboratorium, lapangan, dan fasilitas lain.
                    </span>
                  </span>
                  <span className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                    formData.jenis_peminjaman === 'ruangan'
                      ? 'border-blue-600 bg-blue-600 ring-2 ring-blue-200 ring-offset-2'
                      : 'border-slate-300'
                  }`} />
                </button>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <UserRound className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">Identitas pemohon</h2>
                  <p className="text-xs text-slate-500">Informasi orang atau kelompok yang mengajukan</p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="nama" className={labelClass}>
                    Nama peminjam <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="nama"
                    name="nama"
                    value={formData.nama}
                    onChange={handleChange}
                    required
                    placeholder="Masukkan nama lengkap"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="asal_pemohon" className={labelClass}>
                    Asal pemohon <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="asal_pemohon"
                    name="asal_pemohon"
                    value={formData.asal_pemohon}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: Guru, OSIS, Siswa X.1"
                    className={fieldClass}
                  />
                  <p className="mt-1.5 text-xs text-slate-400">Tuliskan kelas, organisasi, atau unit asal.</p>
                </div>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">Tempat yang dipinjam</h2>
                  <p className="text-xs text-slate-500">Tentukan kelas atau fasilitas tujuan</p>
                </div>
              </div>

              {formData.jenis_peminjaman === 'kelas' ? (
                <div>
                  <label htmlFor="kelas" className={labelClass}>
                    Kelas yang dipinjam <span className="text-rose-500">*</span>
                  </label>
                  <Select
                    id="kelas"
                    name="kelas"
                    value={formData.kelas}
                    onChange={handleChange}
                    required
                    className={fieldClass}
                  >
                    <option value="">Pilih kelas</option>
                    <optgroup label="Kelas X">
                      {Array.from({ length: 11 }, (_, i) => (
                        <option key={`X.${i + 1}`} value={`X.${i + 1}`}>X.{i + 1}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Kelas XI dan XII">
                      <option value="XI Humaniora">XI Humaniora</option>
                      <option value="XII Humaniora">XII Humaniora</option>
                      <option value="XI Kesehatan 1">XI Kesehatan 1</option>
                      <option value="XI Kesehatan 2">XI Kesehatan 2</option>
                      <option value="XI Kesehatan 3">XI Kesehatan 3</option>
                      <option value="XII Kesehatan 1">XII Kesehatan 1</option>
                      <option value="XII Kesehatan 2">XII Kesehatan 2</option>
                      <option value="XII Kesehatan 3">XII Kesehatan 3</option>
                      <option value="XI Teknik 1">XI Teknik 1</option>
                      <option value="XI Teknik 2">XI Teknik 2</option>
                      <option value="XII Teknik 1">XII Teknik 1</option>
                      <option value="XII Teknik 2">XII Teknik 2</option>
                      <option value="XII Teknik 3">XII Teknik 3</option>
                      <option value="XI IPA 1">XI IPA 1</option>
                      <option value="XI IPA 2">XI IPA 2</option>
                      <option value="XI IPA 3">XI IPA 3</option>
                      <option value="XII IPA 1">XII IPA 1</option>
                      <option value="XII IPA 2">XII IPA 2</option>
                      <option value="XI IPS 1">XI IPS 1</option>
                      <option value="XI IPS 2">XI IPS 2</option>
                      <option value="XII IPS 1">XII IPS 1</option>
                      <option value="XII IPS 2">XII IPS 2</option>
                    </optgroup>
                  </Select>
                </div>
              ) : (
                <div>
                  <label htmlFor="ruangan" className={labelClass}>
                    Ruangan <span className="text-rose-500">*</span>
                  </label>
                  <Select
                    id="ruangan"
                    name="ruangan"
                    value={formData.ruangan}
                    onChange={handleChange}
                    required
                    className={fieldClass}
                  >
                    <option value="">Pilih ruangan</option>
                    <option value="Aula Pratama">Aula Pratama</option>
                    <option value="Aula Madya">Aula Madya</option>
                    <option value="Aula Jarkasi">Aula Jarkasi</option>
                    <option value="Lab Komputer 1">Lab Komputer 1</option>
                    <option value="Lab Komputer 2">Lab Komputer 2</option>
                    <option value="Lab Komputer 3">Lab Komputer 3</option>
                    <option value="Lapangan">Lapangan</option>
                    <option value="Ruang Rapat">Ruang Rapat</option>
                  </Select>
                </div>
              )}
            </section>

            <section className="border-t border-slate-100 pt-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">Jadwal peminjaman</h2>
                  <p className="text-xs text-slate-500">Pilih tanggal serta rentang waktu penggunaan</p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label htmlFor="tanggal" className={labelClass}>
                    Tanggal <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="tanggal"
                    name="tanggal"
                    value={formData.tanggal}
                    onChange={handleChange}
                    required
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="jam_mulai" className={labelClass}>
                    Jam mulai <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    id="jam_mulai"
                    name="jam_mulai"
                    value={formData.jam_mulai}
                    onChange={handleChange}
                    required
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="jam_selesai" className={labelClass}>
                    Jam selesai <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    id="jam_selesai"
                    name="jam_selesai"
                    value={formData.jam_selesai}
                    onChange={handleChange}
                    required
                    min={formData.jam_mulai || undefined}
                    className={fieldClass}
                  />
                </div>
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <Clock3 className="h-4 w-4" />
                Pastikan waktu selesai lebih akhir daripada waktu mulai.
              </p>
            </section>

            <section className="border-t border-slate-100 pt-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">Keperluan dan dokumen</h2>
                  <p className="text-xs text-slate-500">Jelaskan tujuan penggunaan fasilitas</p>
                </div>
              </div>

              <div>
                <label htmlFor="keperluan" className={labelClass}>
                  Keperluan <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="keperluan"
                  name="keperluan"
                  value={formData.keperluan}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Contoh: Kegiatan rapat persiapan acara sekolah..."
                  className={`${fieldClass} min-h-28 resize-y`}
                />
              </div>

              <div className="mt-5">
                <label htmlFor="file" className={labelClass}>
                  Surat / proposal <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <label
                  htmlFor="file"
                  className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50/50"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                    <UploadCloud className="h-5 w-5" />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-slate-700">
                    Klik untuk memilih dokumen PDF
                  </span>
                  <span className="mt-1 max-w-full truncate text-xs text-slate-500">
                    {fileName}
                  </span>
                  <span className="mt-2 text-[11px] text-slate-400">PDF · Maksimal 5 MB</span>
                </label>
                <input
                  type="file"
                  id="file"
                  name="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>
            </section>

            <div className="border-t border-slate-100 pt-6">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/15 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mengirim pengajuan...
                  </>
                ) : (
                  <>
                    Kirim pengajuan
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <p className="mt-3 text-xs text-slate-400">
                <span className="text-rose-500">*</span> Wajib diisi sebelum pengajuan dikirim.
              </p>
            </div>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
            <div className="flex items-center gap-2 text-blue-800">
              <Info className="h-5 w-5" />
              <h3 className="font-bold">Panduan pengajuan</h3>
            </div>
            <ol className="mt-4 space-y-3 text-sm leading-5 text-slate-600">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-blue-700">1</span>
                Pilih jenis tempat yang akan dipinjam.
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-blue-700">2</span>
                Lengkapi identitas dan tujuan peminjaman.
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-blue-700">3</span>
                Tentukan tanggal dan waktu penggunaan.
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-blue-700">4</span>
                Periksa kembali data, lalu kirim pengajuan.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold text-slate-900">Sebelum mengirim</h3>
            <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-500">
              <li>• Pastikan tanggal dan jam sudah benar.</li>
              <li>• Pilih tempat sesuai kebutuhan kegiatan.</li>
              <li>• Lampirkan proposal PDF jika tersedia.</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
