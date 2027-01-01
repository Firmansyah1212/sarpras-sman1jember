"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Download, FileUp, Trash2 } from "lucide-react";
import KartuStat from "@/components/ui/KartuStat";
import { hapusSemuaPenjurusan, imporPenjurusan } from "@/lib/actions-penjurusan";
import { bacaBerkasJurusan, petakanJson, type HasilJurusan } from "@/lib/penjurusan-impor";
import { JURUSAN } from "@/lib/penjurusan-config";

const NADA = { HUMANIORA: "violet", IPA: "blue", IPS: "amber", KESEHATAN: "emerald", TEKNIK: "slate" } as const;
const NAMA = { HUMANIORA: "Humaniora", IPA: "IPA", IPS: "IPS", KESEHATAN: "Kesehatan", TEKNIK: "Teknik" } as const;

const CONTOH_CSV = "NIS,Nama,Tanggal Lahir,Jurusan,Kelas,Kelas Tujuan\n16869,CONTOH SISWA,2009-10-15,IPA,X.1,XI IPA 1\n";
const CONTOH_JSON = `[
  {
    "id": 16869,
    "name": "CONTOH SISWA",
    "class": "X.1",
    "subject_group": "IPA",
    "birth_date": "2009-10-15",
    "phase": "XI IPA 1"
  }
]`;

export default function PenjurusanAdmin({ total, perJurusan, galatAwal }: { total: number; perJurusan: Record<string, number>; galatAwal: string | null }) {
  const router = useRouter();
  const [hasil, setHasil] = useState<HasilJurusan | null>(null);
  const [nama, setNama] = useState("");
  const [tempel, setTempel] = useState("");
  const [ganti, setGanti] = useState(false);
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);
  const [sibuk, mulai] = useTransition();
  const berkas = useRef<HTMLInputElement>(null);

  const pilihBerkas = async (f: File | undefined) => {
    setPesan(null);
    if (!f) return;
    setNama(f.name);
    setHasil(await bacaBerkasJurusan(f));
  };

  const bacaTempel = () => {
    setPesan(null);
    setNama("JSON yang ditempel");
    setHasil(petakanJson(tempel));
  };

  const impor = () => {
    if (!hasil || hasil.error || hasil.data.length === 0) return;
    mulai(async () => {
      const r = await imporPenjurusan(hasil.data, { ganti });
      setPesan({ ok: r.success, teks: r.message });
      if (r.success) {
        setHasil(null);
        setNama("");
        setTempel("");
        if (berkas.current) berkas.current.value = "";
        router.refresh();
      }
    });
  };

  const hapusSemua = () => {
    if (!window.confirm("Hapus SEMUA data penjurusan? Tindakan ini tidak bisa dibatalkan.")) return;
    mulai(async () => {
      const r = await hapusSemuaPenjurusan();
      setPesan({ ok: r.success, teks: r.message });
      if (r.success) router.refresh();
    });
  };

  const unduhContoh = () => {
    const url = URL.createObjectURL(new Blob([CONTOH_CSV], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "contoh-penjurusan.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {galatAwal && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Tabel penjurusan belum siap ({galatAwal}). Jalankan <b>database/penjurusan.sql</b> di Supabase SQL Editor dulu.
        </div>
      )}

      <p className="text-sm text-slate-600">
        <b className="text-slate-900">{total}</b> siswa tersimpan dan bisa mengecek jurusannya.
      </p>
      <KartuStat
        items={[
          ...JURUSAN.map((j) => ({ label: NAMA[j], nilai: perJurusan[j] ?? 0, nada: NADA[j], persen: total ? Math.round(((perJurusan[j] ?? 0) / total) * 100) : 0 })),
        ]}
      />

      <section className="space-y-5 rounded-3xl border border-white bg-white/75 p-5 shadow-[0_18px_50px_-28px_rgba(11,27,77,.45)] backdrop-blur-md sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Impor data penjurusan</h2>
          <p className="mt-1 text-sm text-slate-600">
            Unggah Excel (.xlsx), CSV, atau JSON. Kolom yang dibutuhkan: <b>NIS</b>, <b>Nama</b>, <b>Tanggal Lahir</b>, <b>Jurusan</b> (Humaniora, IPA, IPS, Kesehatan, atau Teknik). <b>Kelas</b> dan <b>Kelas Tujuan</b> (mis. XI IPA 1) boleh ada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_26px_-14px_rgba(0,56,243,.9)] transition hover:bg-blue-700">
            <FileUp size={16} /> Pilih berkas
            <input ref={berkas} type="file" accept=".xlsx,.csv,.json" className="sr-only" onChange={(e) => pilihBerkas(e.target.files?.[0])} />
          </label>
          <button type="button" onClick={unduhContoh} className="inline-flex items-center gap-2 rounded-xl border border-[#d3dcee] bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700">
            <Download size={16} /> Contoh CSV
          </button>
          {nama && <span className="truncate text-sm text-slate-500">{nama}</span>}
        </div>

        <details className="rounded-2xl border border-slate-200 bg-white/70 p-4">
          <summary className="cursor-pointer text-sm font-semibold text-slate-700">Atau tempel JSON</summary>
          <textarea
            value={tempel}
            onChange={(e) => setTempel(e.target.value)}
            placeholder={CONTOH_JSON}
            rows={8}
            spellCheck={false}
            className="mt-3 w-full rounded-xl border border-[#d3dcee] bg-white p-3 font-mono text-xs"
          />
          <button type="button" onClick={bacaTempel} disabled={!tempel.trim()} className="mt-3 rounded-xl border border-[#d3dcee] bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700 disabled:opacity-40">
            Baca JSON
          </button>
        </details>

        {hasil?.error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {hasil.error}
          </p>
        )}

        {hasil && !hasil.error && (
          <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CheckCircle2 size={17} className="text-emerald-600" /> {hasil.data.length} siswa siap diimpor
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              {JURUSAN.map((j) => (
                <span key={j} className="rounded-full bg-white px-3 py-1 font-semibold text-slate-700 ring-1 ring-slate-200">
                  {NAMA[j]}: {hasil.perJurusan[j]}
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-500">Kolom terbaca: {hasil.kolomTerbaca.join(" · ")}</p>

            {hasil.dilewati.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <p className="font-semibold">{hasil.dilewati.length} baris dilewati</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {hasil.dilewati.slice(0, 5).map((d) => (
                    <li key={d.baris}>Baris {d.baris}: {d.alasan}</li>
                  ))}
                </ul>
                {hasil.dilewati.length > 5 && <p className="mt-1">…dan {hasil.dilewati.length - 5} lainnya.</p>}
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
              <input type="checkbox" checked={ganti} onChange={(e) => setGanti(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-600" style={{ width: "1rem", padding: 0 }} />
              <span>Hapus data lama yang <b>tidak ada</b> di berkas ini. Centang hanya kalau berkas ini berisi seluruh siswa.</span>
            </label>

            <button type="button" onClick={impor} disabled={sibuk} className="h-11 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
              {sibuk ? "Menyimpan..." : `Impor ${hasil.data.length} siswa`}
            </button>
          </div>
        )}

        {pesan && (
          <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${pesan.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
            {pesan.teks}
          </p>
        )}

        <p className="text-xs leading-relaxed text-slate-500">
          Tanggal lahir tidak disimpan apa adanya. Server hanya menyimpan sidik (hash) dari NIS dan tanggal lahir, jadi isi tabel tidak memperlihatkan tanggal lahir siswa.
        </p>
      </section>

      {total > 0 && (
        <button type="button" onClick={hapusSemua} disabled={sibuk} className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600 transition hover:text-rose-700 disabled:opacity-50">
          <Trash2 size={16} /> Hapus semua data penjurusan
        </button>
      )}
    </div>
  );
}
