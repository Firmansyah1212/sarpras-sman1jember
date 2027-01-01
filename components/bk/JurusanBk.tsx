"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import KartuStat from "@/components/ui/KartuStat";
import Select from "@/components/ui/Select";
import type { SiswaJurusan } from "@/lib/bk-jurusan";

const JURUSAN = ["HUMANIORA", "IPA", "IPS", "KESEHATAN", "TEKNIK"] as const;
const NAMA: Record<string, string> = { HUMANIORA: "Humaniora", IPA: "IPA", IPS: "IPS", KESEHATAN: "Kesehatan", TEKNIK: "Teknik" };
const NADA = { HUMANIORA: "violet", IPA: "blue", IPS: "amber", KESEHATAN: "emerald", TEKNIK: "slate" } as const;
const LENCANA: Record<string, string> = {
  HUMANIORA: "bg-violet-50 text-violet-700 border-violet-200",
  IPA: "bg-blue-50 text-blue-700 border-blue-200",
  IPS: "bg-amber-50 text-amber-700 border-amber-200",
  KESEHATAN: "bg-emerald-50 text-emerald-700 border-emerald-200",
  TEKNIK: "bg-slate-100 text-slate-700 border-slate-200",
};
const PER_HALAMAN = 25;

export default function JurusanBk({ data }: { data: SiswaJurusan[] }) {
  const [cari, setCari] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [kelas, setKelas] = useState("");
  const [hal, setHal] = useState(1);

  const daftarKelas = useMemo(
    () => Array.from(new Set(data.map((d) => d.kelas_tujuan).filter((k): k is string => !!k))).sort((a, b) => a.localeCompare(b, "id", { numeric: true })),
    [data],
  );
  const hitung = useMemo(() => {
    const r: Record<string, number> = {};
    data.forEach((d) => (r[d.jurusan] = (r[d.jurusan] ?? 0) + 1));
    return r;
  }, [data]);

  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return data.filter(
      (d) =>
        (!jurusan || d.jurusan === jurusan) &&
        (!kelas || d.kelas_tujuan === kelas) &&
        (!q || d.nama.toLowerCase().includes(q) || d.nis.includes(q.replace(/^0+/, "") || q)),
    );
  }, [data, cari, jurusan, kelas]);

  const total = Math.max(1, Math.ceil(tersaring.length / PER_HALAMAN));
  const h = Math.min(hal, total);
  const tampil = tersaring.slice((h - 1) * PER_HALAMAN, h * PER_HALAMAN);
  const ubah = (fn: () => void) => { fn(); setHal(1); };
  const kolom = "h-11 w-full rounded-xl border border-[#d3dcee] bg-white/80 px-4 text-sm";

  if (data.length === 0) {
    return (
      <div className="rounded-3xl border border-white bg-white/75 p-10 text-center text-sm text-slate-600 backdrop-blur-md">
        Belum ada data penjurusan. Admin perlu mengimpornya dulu lewat menu <b>Penjurusan</b>.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <KartuStat
        items={JURUSAN.map((j) => ({
          label: NAMA[j],
          nilai: hitung[j] ?? 0,
          nada: NADA[j],
          persen: Math.round(((hitung[j] ?? 0) / data.length) * 100),
          onKlik: () => ubah(() => setJurusan(jurusan === j ? "" : j)),
          aktif: jurusan === j,
        }))}
      />

      <section className="overflow-hidden rounded-3xl border border-white bg-white/75 shadow-[0_18px_50px_-28px_rgba(11,27,77,.45)] backdrop-blur-md">
        <div className="grid gap-3 border-b border-[#dde5f3] p-4 sm:p-5 md:grid-cols-[1fr_220px_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input type="search" value={cari} onChange={(e) => ubah(() => setCari(e.target.value))} placeholder="Cari nama atau NIS..." aria-label="Cari siswa" className={`${kolom} pl-10`} />
          </div>
          <Select aria-label="Kelas tujuan" value={kelas} onChange={(e) => ubah(() => setKelas(e.target.value))} className={kolom}>
            <option value="">Semua kelas tujuan</option>
            {daftarKelas.map((k) => <option key={k} value={k}>{k}</option>)}
          </Select>
          <Select aria-label="Jurusan" value={jurusan} onChange={(e) => ubah(() => setJurusan(e.target.value))} className={kolom}>
            <option value="">Semua jurusan</option>
            {JURUSAN.map((j) => <option key={j} value={j}>{NAMA[j]}</option>)}
          </Select>
        </div>

        <ul className="divide-y divide-[#e6ecf7]">
          {tampil.map((d) => (
            <li key={d.nis} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3.5 sm:px-6">
              <div className="min-w-0 flex-1 basis-56">
                <p className="truncate text-sm font-bold text-slate-900">{d.nama}</p>
                <p className="text-xs text-slate-500">NIS {d.nis}{d.kelas_asal ? ` · dari ${d.kelas_asal}` : ""}</p>
              </div>
              {d.kelas_tujuan && <span className="text-sm font-medium text-slate-600">{d.kelas_tujuan}</span>}
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${LENCANA[d.jurusan] ?? LENCANA.TEKNIK}`}>{NAMA[d.jurusan] ?? d.jurusan}</span>
            </li>
          ))}
        </ul>

        {tersaring.length === 0 && <p className="px-5 py-12 text-center text-sm text-slate-500">Tidak ada siswa yang cocok dengan pencarian.</p>}

        <div className="flex items-center justify-between gap-3 border-t border-[#dde5f3] bg-white/50 px-4 py-3 text-xs text-slate-500 sm:px-6">
          <span><b className="text-slate-800">{tersaring.length}</b> siswa</span>
          {total > 1 && (
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setHal(Math.max(1, h - 1))} disabled={h <= 1} aria-label="Halaman sebelumnya" className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d3dcee] bg-white text-slate-600 transition hover:text-blue-700 disabled:opacity-35"><ChevronLeft size={15} /></button>
              <span className="px-2 tabular-nums">Halaman {h} / {total}</span>
              <button type="button" onClick={() => setHal(Math.min(total, h + 1))} disabled={h >= total} aria-label="Halaman berikutnya" className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d3dcee] bg-white text-slate-600 transition hover:text-blue-700 disabled:opacity-35"><ChevronRight size={15} /></button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
