"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileSpreadsheet, Loader2, ShieldCheck, UploadCloud, XCircle } from "lucide-react";
import { imporSiswa } from "@/lib/actions-bk";
import { bacaBerkasSiswa, type HasilBaca } from "@/lib/bk-impor";
import { urutKelas } from "@/lib/bk-config";
import type { StatSiswa } from "@/lib/bk";

export default function SiswaImpor({ stat }: { stat: StatSiswa }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const [membaca, setMembaca] = useState(false);
  const [namaFile, setNamaFile] = useState("");
  const [hasil, setHasil] = useState<HasilBaca | null>(null);
  const [nonaktifkan, setNonaktifkan] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const pilihBerkas = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setHasil(null);
    setNamaFile(file.name);
    setMembaca(true);
    setHasil(await bacaBerkasSiswa(file));
    setMembaca(false);
  };

  const reset = () => {
    setHasil(null);
    setNamaFile("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const impor = () => {
    if (!hasil || hasil.error !== null) return;
    setNotice(null);
    startTransition(async () => {
      const r = await imporSiswa(hasil.data, { nonaktifkan });
      setNotice({ type: r.success ? "success" : "error", text: r.message });
      if (r.success) {
        reset();
        router.refresh();
      }
    });
  };

  const kelasBerkas = hasil && hasil.error === null ? Array.from(new Set(hasil.data.map((d) => d.kelas))).sort(urutKelas) : [];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      {/* ---------- Impor ---------- */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5">
        <div>
          <h2 className="text-sm font-bold text-[#14213d]">Impor data siswa</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            Unggah daftar peserta didik (.xlsx atau .csv) dengan kolom <b>NIS, NAMA, Kelas</b> (NISN dan JK opsional).
            Impor ulang aman dilakukan: siswa dikenali lewat NIS, kelasnya diperbarui, dan tidak ada data ganda.
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-800">
          <ShieldCheck size={16} className="mt-0.5 shrink-0" />
          <span>
            Berkas dibaca di browser Anda. Hanya NIS, NISN, nama, JK, dan kelas yang dikirim ke server. NIK, tempat dan
            tanggal lahir, serta agama tidak ikut terkirim.
          </span>
        </div>

        <label
          htmlFor="berkas-siswa"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center transition hover:border-blue-300 hover:bg-blue-50/40"
        >
          <UploadCloud size={22} className="text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">{namaFile || "Pilih berkas Excel atau CSV"}</span>
          <span className="text-[11px] text-slate-400">.xlsx atau .csv</span>
        </label>
        <input ref={inputRef} id="berkas-siswa" type="file" accept=".xlsx,.csv" onChange={pilihBerkas} className="sr-only" />

        {membaca && (
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 size={14} className="animate-spin" /> Membaca berkas...
          </p>
        )}

        {hasil?.error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <XCircle size={16} className="mt-0.5 shrink-0" />
            <span>{hasil.error}</span>
          </div>
        )}

        {hasil && hasil.error === null && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <FileSpreadsheet size={16} className="text-emerald-600" />
                {hasil.data.length.toLocaleString("id-ID")} siswa di {kelasBerkas.length} kelas
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">Kolom terbaca: {hasil.kolomTerbaca.join(", ")}.</p>
              {(hasil.dilewati > 0 || hasil.duplikat > 0) && (
                <p className="mt-1.5 text-[11px] leading-relaxed text-amber-700">
                  {hasil.dilewati > 0 && `${hasil.dilewati} baris dilewati (NIS/nama/kelas kosong). `}
                  {hasil.duplikat > 0 && `${hasil.duplikat} NIS ganda di berkas (dipakai baris terakhir).`}
                </p>
              )}
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{kelasBerkas.join(" · ")}</p>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
              <input type="checkbox" checked={nonaktifkan} onChange={(e) => setNonaktifkan(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300" />
              <span>
                Nonaktifkan siswa yang <b>tidak ada</b> di berkas ini (misalnya yang sudah lulus). Catatan keterlambatannya
                tetap tersimpan.
              </span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={impor}
                disabled={isPending}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                {isPending ? "Mengimpor..." : "Impor sekarang"}
              </button>
              <button type="button" onClick={reset} disabled={isPending} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100">
                Batal
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
              notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {notice.type === "success" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
            <span>{notice.text}</span>
          </div>
        )}
      </section>

      {/* ---------- Data saat ini ---------- */}
      <section className="h-fit rounded-2xl border border-slate-200/80 bg-white p-5">
        <h2 className="text-sm font-bold text-[#14213d]">Data siswa saat ini</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-2xl font-bold tracking-tight text-[#14213d]">{stat.aktif.toLocaleString("id-ID")}</p>
            <p className="text-[11px] text-slate-500">siswa aktif</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-2xl font-bold tracking-tight text-slate-400">{stat.nonaktif.toLocaleString("id-ID")}</p>
            <p className="text-[11px] text-slate-500">nonaktif</p>
          </div>
        </div>

        {stat.perKelas.length === 0 ? (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Belum ada data siswa. Impor berkas di sebelah untuk memulai.</p>
        ) : (
          <div className="mt-4 max-h-80 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="pb-2 font-semibold">Kelas</th>
                  <th className="pb-2 text-right font-semibold">Siswa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stat.perKelas.map((k) => (
                  <tr key={k.kelas}>
                    <td className="py-1.5 font-medium text-slate-800">{k.kelas}</td>
                    <td className="py-1.5 text-right text-slate-600">{k.jumlah}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
