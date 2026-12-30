"use client";

import Select from "@/components/ui/Select";
import { useMemo, useState } from "react";
import { Printer, Search } from "lucide-react";
import { KATEGORI_LABEL, type Barang, type KategoriBarang } from "@/lib/inventaris-config";
import QrLabel from "./QrLabel";
import LocalWarning from "./LocalWarning";
import { isLocalBase, useBaseUrl } from "./useBaseUrl";

interface Props {
  barang: Barang[];
  sekolah: string;
  initialIds: string[];
}

export default function LabelPrinter({ barang, sekolah, initialIds }: Props) {
  const base = useBaseUrl();
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialIds.filter((id) => barang.some((b) => b.id === id)))
  );
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState<"semua" | KategoriBarang>("semua");

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return barang.filter((b) => {
      if (kategori !== "semua" && b.kategori !== kategori) return false;
      if (!q) return true;
      return b.nama.toLowerCase().includes(q) || (b.kode ?? "").toLowerCase().includes(q) || (b.lokasi ?? "").toLowerCase().includes(q);
    });
  }, [barang, search, kategori]);

  const chosen = useMemo(() => barang.filter((b) => selected.has(b.id)), [barang, selected]);
  const allVisibleSelected = visible.length > 0 && visible.every((b) => selected.has(b.id));

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAllVisible = () =>
    setSelected((s) => {
      const next = new Set(s);
      if (allVisibleSelected) visible.forEach((b) => next.delete(b.id));
      else visible.forEach((b) => next.add(b.id));
      return next;
    });

  return (
    <div className="space-y-6">
      {isLocalBase(base) && <LocalWarning />}

      {/* ===== Pemilihan barang (tidak ikut tercetak) ===== */}
      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 print:hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, kode, atau lokasi..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
          <Select
            value={kategori}
            onChange={(e) => setKategori(e.target.value as "semua" | KategoriBarang)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="semua">Semua kategori</option>
            <option value="inventaris">{KATEGORI_LABEL.inventaris}</option>
            <option value="habis_pakai">{KATEGORI_LABEL.habis_pakai}</option>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
            <input type="checkbox" checked={allVisibleSelected} onChange={toggleAllVisible} className="h-4 w-4 accent-blue-600" />
            Pilih semua yang tampil ({visible.length})
          </label>
          <div className="flex items-center gap-2">
            {selected.size > 0 && (
              <button type="button" onClick={() => setSelected(new Set())} className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100">
                Kosongkan
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              disabled={chosen.length === 0 || !base}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Printer size={16} /> Cetak {chosen.length > 0 ? `(${chosen.length})` : ""}
            </button>
          </div>
        </div>

        <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
          {visible.length === 0 && <li className="p-4 text-center text-sm text-slate-500">Tidak ada barang yang cocok.</li>}
          {visible.map((b) => (
            <li key={b.id}>
              <label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 transition hover:bg-slate-50">
                <input type="checkbox" checked={selected.has(b.id)} onChange={() => toggle(b.id)} className="h-4 w-4 shrink-0 accent-blue-600" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-800">{b.nama}</span>
                  <span className="block truncate text-xs text-slate-500">{[b.kode, b.lokasi].filter(Boolean).join(" · ") || KATEGORI_LABEL[b.kategori]}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      {/* ===== Lembar label: inilah yang tercetak ===== */}
      {chosen.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 print:hidden">
          Pilih barang di atas untuk menampilkan pratinjau label.
        </div>
      ) : (
        <div>
          <p className="mb-3 text-xs font-semibold text-slate-500 print:hidden">Pratinjau ({chosen.length} label)</p>
          <div id="label-sheet" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 print:grid-cols-3 print:gap-2">
            {chosen.map((b) => (
              <QrLabel key={b.id} barang={b} baseUrl={base} sekolah={sekolah} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
