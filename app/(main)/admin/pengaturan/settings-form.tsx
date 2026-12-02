 "use client";

import { useState, useTransition } from "react";
import { saveSchoolSettings, uploadSchoolLogo } from "./actions";

type Settings = {
  school_name: string;
  school_address: string;
  academic_year: string;
  logo_url: string | null;
};

export default function SchoolSettingsForm({ settings }: { settings: Settings }) {
  const [name, setName] = useState(settings.school_name);
  const [address, setAddress] = useState(settings.school_address);
  const [year, setYear] = useState(settings.academic_year);
  const [logo, setLogo] = useState(settings.logo_url);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSave() {
    setMessage(""); setError("");
    const data = new FormData();
    data.set("school_name", name);
    data.set("school_address", address);
    data.set("academic_year", year);
    startTransition(async () => {
      try {
        await saveSchoolSettings(data);
        setMessage("Identitas sekolah berhasil disimpan.");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal menyimpan pengaturan.");
      }
    });
  }

  function handleLogo(file?: File) {
    if (!file) return;
    setMessage(""); setError("");
    const data = new FormData();
    data.set("logo", file);
    startTransition(async () => {
      try {
        await uploadSchoolLogo(data);
        // URL diperbarui setelah refresh halaman agar mengambil data terbaru dari server.
        setLogo(URL.createObjectURL(file));
        setMessage("Logo berhasil diunggah. Jika belum tampil di semua bagian, muat ulang halaman.");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal mengunggah logo.");
      }
    });
  }

  const field = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";
  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div>
        <h2 className="text-base font-bold text-slate-900">Logo Sekolah</h2>
        <p className="mt-1 text-xs text-slate-500">Format PNG, JPG, atau WEBP. Maksimal 2 MB.</p>
        <div className="mt-4 flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            {logo ? <img src={logo} alt="Pratinjau logo sekolah" className="h-full w-full object-contain p-2" /> : <span className="text-xs text-slate-400">Belum ada logo</span>}
          </div>
          <label className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
            Pilih dan unggah logo
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={pending} onChange={(e) => handleLogo(e.target.files?.[0])} />
          </label>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <h2 className="text-base font-bold text-slate-900">Identitas Sekolah</h2>
        <label className="mt-4 block text-sm font-semibold text-slate-700">Nama sekolah
          <input className={field} value={name} maxLength={150} onChange={(e) => setName(e.target.value)} placeholder="Contoh: SMA Negeri 1 Jember" />
        </label>
        <label className="mt-4 block text-sm font-semibold text-slate-700">Alamat sekolah
          <textarea className={field} rows={3} maxLength={300} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Masukkan alamat sekolah" />
        </label>
        <label className="mt-4 block text-sm font-semibold text-slate-700">Tahun pelajaran
          <input className={field} value={year} maxLength={20} onChange={(e) => setYear(e.target.value)} placeholder="Contoh: 2026/2027" />
        </label>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      <div className="flex justify-end border-t border-slate-100 pt-5">
        <button disabled={pending} onClick={handleSave} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
          {pending ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>
    </div>
  );
}
