"use client";

import { Search, RotateCw, SlidersHorizontal, X } from "lucide-react";

interface Props {
  search: string;
  setSearch: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  ruangan: string;
  setRuangan: (value: string) => void;
  onRefresh: () => void;
}

export default function AdminToolbar({ search, setSearch, status, setStatus, ruangan, setRuangan, onRefresh }: Props) {
  const hasFilter = Boolean(search || status || ruangan);
  return <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
    <div className="mb-3 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><SlidersHorizontal size={16} /></span><div><h2 className="text-sm font-semibold text-slate-800">Cari & Filter Data</h2><p className="text-xs text-slate-400">Temukan pengajuan berdasarkan pemohon, status, atau tempat.</p></div></div>
    <div className="grid gap-2.5 md:grid-cols-[minmax(220px,1.7fr)_minmax(150px,1fr)_minmax(150px,1fr)_auto]">
      <div className="relative"><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, asal pemohon..." className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10" /></div>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-700 outline-none focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10"><option value="">Semua Status</option><option value="menunggu">Menunggu</option><option value="disetujui">Disetujui</option><option value="ditolak">Ditolak</option></select>
      <select value={ruangan} onChange={(e) => setRuangan(e.target.value)} className="h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-700 outline-none focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10"><option value="">Semua Tempat</option><option>Aula Pratama</option><option>Aula Madya</option><option>Aula Jarkasi</option><option>Lab Komputer 1</option><option>Lab Komputer 2</option><option>Lab Komputer 3</option><option>Lapangan</option><option>Ruang Rapat</option></select>
      <button onClick={onRefresh} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700"><RotateCw size={15} /> Refresh</button>
    </div>
    {hasFilter && <div className="mt-3 flex justify-end"><button onClick={() => { setSearch(""); setStatus(""); setRuangan(""); }} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-700"><X size={13} /> Reset filter</button></div>}
  </section>;
}
