"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileSpreadsheet, Loader2, ShieldCheck, UploadCloud, Users, XCircle } from "lucide-react";
import { imporSiswa } from "@/lib/actions-bk";
import { bacaBerkasSiswa, type HasilBaca } from "@/lib/bk-impor";
import { urutKelas } from "@/lib/bk-config";
import type { StatSiswa } from "@/lib/bk";
import { BkStatStrip, NoBadge, Panel, tombolUtama } from "./ui";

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
    <div className="space-y-6">
      <BkStatStrip
        items={[
          { label: "Siswa aktif", value: stat.aktif, note: "Bisa dicatat keterlambatannya", dot: "bg-emerald-500" },
          { label: "Nonaktif", value: stat.nonaktif, note: "Mis. sudah lulus", dot: "bg-slate-400" },
          { label: "Jumlah kelas", value: stat.perKelas.length, note: "Kelas yang terisi", dot: "bg-blue-500" },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
        {/* ---------- Impor ---------- */}
        <Panel
          title="Impor data siswa"
          description="Unggah daftar peserta didik (.xlsx atau .csv) dengan kolom NIS dan NAMA. Kelas dibaca dari kolom Kelas atau dari judul (mis. DAFTAR HADIR KELAS XI HUM). NISN dan JK opsional."
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-800">
              <ShieldCheck size={16} className="mt-0.5 shrink-0" />
              <span>
                Berkas dibaca di browser Anda. Hanya NIS, NISN, nama, JK, dan kelas yang dikirim ke server. NIK, tempat dan tanggal lahir,
                serta agama tidak ikut terkirim. Impor ulang aman: siswa dikenali lewat NIS, kelasnya diperbarui, dan tidak ada data ganda.
              </span>
            </div>

            <label
              htmlFor="berkas-siswa"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-slate-200">
                <UploadCloud size={20} />
              </span>
              <span className="text-sm font-semibold text-slate-800">{namaFile || "Pilih berkas Excel atau CSV"}</span>
              <span className="text-[11px] text-slate-400">.xlsx atau .csv</span>
            </label>
            <input ref={inputRef} id="berkas-siswa" type="file" accept=".xlsx,.csv" onChange={pilihBerkas} className="sr-only" />

            {membaca && (
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 size={14} className="animate-spin" /> Membaca berkas...
              </p>
            )}

            {hasil?.error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
                <XCircle size={16} className="mt-0.5 shrink-0" />
                <span>{hasil.error}</span>
              </div>
            )}

            {hasil && hasil.error === null && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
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
                  <input
                    type="checkbox"
                    checked={nonaktifkan}
                    onChange={(e) => setNonaktifkan(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-600"
                    style={{ width: "1rem", padding: 0 }}
                  />
                  <span>
                    Nonaktifkan siswa yang <b>tidak ada</b> di berkas ini (misalnya yang sudah lulus). Catatan keterlambatannya tetap tersimpan.
                  </span>
                </label>

                <div className="flex gap-2">
                  <button type="button" onClick={impor} disabled={isPending} className={`${tombolUtama} flex-1`}>
                    {isPending ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                    {isPending ? "Mengimpor..." : "Impor sekarang"}
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    disabled={isPending}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {notice && (
              <div
                role="status"
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
                  notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {notice.type === "success" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
                <span>{notice.text}</span>
              </div>
            )}
          </div>
        </Panel>

        {/* ---------- Data saat ini ---------- */}
        <Panel title="Siswa per kelas" description="Jumlah siswa aktif di setiap kelas." className="overflow-hidden">
          {stat.perKelas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
              <Users size={22} className="mx-auto text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-600">Belum ada data siswa</p>
              <p className="mt-0.5 text-xs text-slate-400">Impor berkas di sebelah untuk memulai.</p>
            </div>
          ) : (
            <div className="-mx-5 -mb-5 max-h-[28rem] overflow-y-auto sm:-mx-6 sm:-mb-6">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <tr className="border-b border-slate-100">
                    <th className="w-14 py-2.5 pl-5 pr-2 text-center sm:pl-6">No</th>
                    <th className="px-3 py-2.5">Kelas</th>
                    <th className="py-2.5 pl-3 pr-5 text-right sm:pr-6">Siswa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stat.perKelas.map((k, i) => (
                    <tr key={k.kelas} className="transition hover:bg-slate-50/60">
                      <td className="py-2.5 pl-5 pr-2 text-center sm:pl-6">
                        <NoBadge n={i + 1} />
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-800">{k.kelas}</td>
                      <td className="py-2.5 pl-3 pr-5 text-right font-semibold tabular-nums text-slate-700 sm:pr-6">{k.jumlah}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
