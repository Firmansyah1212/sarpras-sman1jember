"use client";

import Select from "@/components/ui/Select";
import AdminDatePicker from "./AdminDatePicker";
import { ArrowUpDown, RotateCw, Search, X } from "lucide-react";
import { URUT_LABEL, type UrutPeminjaman } from "@/lib/paginate";

interface Props {
  search: string;
  setSearch: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  ruangan: string;
  setRuangan: (value: string) => void;
  tanggal: string;
  setTanggal: (value: string) => void;
  urut: UrutPeminjaman;
  setUrut: (value: UrutPeminjaman) => void;
  marks?: Record<string, number>;
  counts: { semua: number; menunggu: number; disetujui: number; ditolak: number };
  refreshing?: boolean;
  onRefresh: () => void;
}

const control =
  "h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

const RUANGAN = ["Aula Pratama", "Aula Madya", "Aula Jarkasi", "Lab Komputer 1", "Lab Komputer 2", "Lab Komputer 3", "Lapangan", "Ruang Rapat"];

export default function AdminToolbar({
  search, setSearch, status, setStatus, ruangan, setRuangan, tanggal, setTanggal,
  urut, setUrut, marks, counts, refreshing = false, onRefresh,
}: Props) {
  const hasFilter = Boolean(search || status || ruangan || tanggal);

  const tabs: { value: string; label: string; count: number }[] = [
    { value: "", label: "Semua", count: counts.semua },
    { value: "menunggu", label: "Menunggu", count: counts.menunggu },
    { value: "disetujui", label: "Disetujui", count: counts.disetujui },
    { value: "ditolak", label: "Ditolak", count: counts.ditolak },
  ];

  return (
    <section className="space-y-3 rounded-[20px] border border-slate-200/70 bg-white p-4 shadow-sm sm:p-5">
      {/* Baris 1: pencarian + status */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau asal pemohon..."
            className={`${control} w-full pl-10`}
          />
        </div>

        <div
          role="group"
          aria-label="Filter status"
          className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((t) => {
            const active = status === t.value;
            return (
              <button
                key={t.label}
                type="button"
                aria-pressed={active}
                onClick={() => setStatus(t.value)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${active ? "bg-slate-100 text-slate-600" : "text-slate-400"}`}>
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Baris 2: tempat, tanggal, urutan */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
        <Select value={ruangan} onChange={(e) => setRuangan(e.target.value)} className={`${control} lg:w-48`} aria-label="Filter tempat">
          <option value="">Semua tempat</option>
          {RUANGAN.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </Select>

        <div className="lg:w-56">
          <AdminDatePicker value={tanggal} onChange={setTanggal} marks={marks} />
        </div>

        <label className="relative lg:w-56">
          <ArrowUpDown size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Select value={urut} onChange={(e) => setUrut(e.target.value as UrutPeminjaman)} className={`${control} w-full pl-9`} aria-label="Urutkan">
            {(Object.keys(URUT_LABEL) as UrutPeminjaman[]).map((k) => (
              <option key={k} value={k}>
                {URUT_LABEL[k]}
              </option>
            ))}
          </Select>
        </label>

        <div className="flex items-center justify-end gap-2 sm:col-span-2 lg:ml-auto">
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatus("");
                setRuangan("");
                setTanggal("");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X size={13} /> Reset filter
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Muat ulang data"
            title="Muat ulang data"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
          >
            <RotateCw size={16} className={refreshing ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
    </section>
  );
}
