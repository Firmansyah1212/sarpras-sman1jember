'use client';

import Select from "@/components/ui/Select";
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  School,
  Trash2,
  XCircle,
} from 'lucide-react';
import { savePengaturan } from '@/lib/actions-pengaturan';
import {
  ALLOWED_LOGO_TYPES,
  MAX_ALAMAT_LENGTH,
  MAX_LOGO_SIZE,
  MAX_NAMA_LENGTH,
  type Pengaturan,
} from '@/lib/pengaturan-config';

const fieldClass =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';
const labelClass = 'text-sm font-semibold text-slate-700';

function parseTahunMulai(tahun: string): number {
  const n = parseInt(tahun.split('/')[0], 10);
  return Number.isFinite(n) ? n : new Date().getFullYear();
}

function initials(nama: string) {
  return (
    nama
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'SP'
  );
}

export default function PengaturanForm({ initial }: { initial: Pengaturan }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const [nama, setNama] = useState(initial.nama_sekolah);
  const [alamat, setAlamat] = useState(initial.alamat_sekolah);
  const [tahunMulai, setTahunMulai] = useState(parseTahunMulai(initial.tahun_pelajaran));
  const [previewUrl, setPreviewUrl] = useState<string | null>(initial.logo_url);
  const [hapusLogo, setHapusLogo] = useState(false);
  const [fileName, setFileName] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });

  // Bersihkan object URL preview agar tidak bocor memori
  const objectUrlRef = useRef<string | null>(null);
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from(
    new Set([tahunMulai, ...Array.from({ length: 9 }, (_, i) => currentYear - 3 + i)])
  ).sort((a, b) => a - b);

  const resetFile = () => {
    if (fileRef.current) fileRef.current.value = '';
    setFileName('');
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!(file.type in ALLOWED_LOGO_TYPES)) {
      setStatus({ type: 'error', message: 'Format logo harus PNG, JPG, atau WEBP.' });
      resetFile();
      return;
    }
    if (file.size > MAX_LOGO_SIZE) {
      setStatus({ type: 'error', message: 'Ukuran logo maksimal 2 MB.' });
      resetFile();
      return;
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;

    setPreviewUrl(url);
    setFileName(file.name);
    setHapusLogo(false);
    setStatus({ type: null, message: '' });
  };

  const handleHapusLogo = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    resetFile();
    setPreviewUrl(null);
    setHapusLogo(true);
    setStatus({ type: null, message: '' });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: null, message: '' });

    const fd = new FormData(e.currentTarget);
    fd.set('hapus_logo', hapusLogo ? '1' : '0');

    startTransition(async () => {
      try {
        const result = await savePengaturan(fd);
        setStatus({ type: result.success ? 'success' : 'error', message: result.message });

        if (result.success) {
          resetFile();
          setHapusLogo(false);
          router.refresh(); // perbarui sidebar & navbar
        }
      } catch (err) {
        setStatus({
          type: 'error',
          message: err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.',
        });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* ===== Kolom kiri: form ===== */}
      <div className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7">
        <div>
          <label htmlFor="nama_sekolah" className={`${labelClass} flex items-center gap-2`}>
            <School size={15} className="text-blue-600" /> Nama Sekolah
          </label>
          <input
            id="nama_sekolah"
            name="nama_sekolah"
            required
            maxLength={MAX_NAMA_LENGTH}
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: SMA Negeri 1 Jember"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="alamat_sekolah" className={`${labelClass} flex items-center gap-2`}>
            <MapPin size={15} className="text-blue-600" /> Alamat Sekolah
          </label>
          <textarea
            id="alamat_sekolah"
            name="alamat_sekolah"
            rows={3}
            maxLength={MAX_ALAMAT_LENGTH}
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            placeholder="Jalan, kelurahan, kecamatan, kota/kabupaten"
            className={`${fieldClass} resize-none`}
          />
          <p className="mt-1 text-right text-[11px] text-slate-400">
            {alamat.length}/{MAX_ALAMAT_LENGTH}
          </p>
        </div>

        <div>
          <label htmlFor="tahun_mulai" className={`${labelClass} flex items-center gap-2`}>
            <CalendarDays size={15} className="text-blue-600" /> Tahun Pelajaran
          </label>
          <div className="mt-2 flex items-center gap-3">
            <Select
              id="tahun_mulai"
              name="tahun_mulai"
              value={tahunMulai}
              onChange={(e) => setTahunMulai(Number(e.target.value))}
              className={`${fieldClass} mt-0 max-w-[160px]`}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
            <span className="text-sm font-semibold text-slate-500">
              / {tahunMulai + 1}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">
            Ditampilkan sebagai <b className="text-slate-600">{tahunMulai}/{tahunMulai + 1}</b> di navbar.
          </p>
        </div>

        <div>
          <p className={labelClass}>Logo Sekolah</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              ref={fileRef}
              id="logo"
              name="logo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFile}
              className="sr-only"
            />
            <label
              htmlFor="logo"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
            >
              <ImagePlus size={17} /> Pilih gambar
            </label>

            {previewUrl && (
              <button
                type="button"
                onClick={handleHapusLogo}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                <Trash2 size={16} /> Hapus logo
              </button>
            )}
          </div>
          <p className="mt-2 truncate text-xs text-slate-500">
            {fileName || (hapusLogo ? 'Logo akan dihapus saat disimpan.' : 'Format PNG, JPG, atau WEBP · maksimal 2 MB')}
          </p>
        </div>

        {status.type && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
              status.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            ) : (
              <XCircle size={18} className="mt-0.5 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>

      {/* ===== Kolom kanan: pratinjau ===== */}
      <aside className="h-fit space-y-4 lg:sticky lg:top-[100px]">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Pratinjau header</p>
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-[#14213d] shadow-sm">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Logo sekolah"
                className="h-11 w-11 shrink-0 rounded-2xl border border-slate-200 bg-white object-contain p-1"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-sm font-black text-white">
                {initials(nama)}
              </div>
            )}
            <div className="min-w-0">
              <p className="line-clamp-2 text-[14px] font-bold leading-tight tracking-tight">
                Sistem Informasi {nama || 'Nama Sekolah'}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Sarpras · Inventaris · Kurasi Prestasi</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Pratinjau tahun pelajaran</p>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
            <p className="min-w-0 truncate text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Tahun Pelajaran
            </p>
            <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 ring-1 ring-slate-200">
              {tahunMulai}/{tahunMulai + 1}
            </span>
          </div>
          {alamat && <p className="mt-3 text-[11px] leading-relaxed text-slate-400">{alamat}</p>}
        </div>
      </aside>
    </form>
  );
}
