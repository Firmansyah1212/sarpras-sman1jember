"use client";

import { Check, X, Pencil, Trash2, FileText, Eye, CalendarDays, Clock3, MapPin, Inbox } from "lucide-react";

interface Props {
  data: any[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onEdit: (item: any) => void;
  onDelete: (id: string) => void;
  onDetail: (item: any) => void;
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = { disetujui: "bg-emerald-50 text-emerald-700", ditolak: "bg-rose-50 text-rose-700", menunggu: "bg-amber-50 text-amber-700" };
  const labels: Record<string, string> = { disetujui: "Disetujui", ditolak: "Ditolak", menunggu: "Menunggu" };
  return <span className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${styles[status] ?? styles.menunggu}`}>{labels[status] ?? "Menunggu"}</span>;
}

export default function AdminMobileCards({ data, onApprove, onReject, onEdit, onDelete, onDetail }: Props) {
  if (data.length === 0) return <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center lg:hidden"><span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Inbox size={22} /></span><p className="text-sm font-semibold text-slate-700">Belum ada data peminjaman</p><p className="mt-1 text-xs text-slate-500">Coba ubah kata kunci atau filter pencarian.</p></div>;

  return <div className="space-y-3 lg:hidden">
    {data.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4">
        <div className="min-w-0"><h3 className="truncate text-sm font-semibold text-slate-900">{item.nama}</h3><p className="mt-1 text-xs text-slate-500">{item.kelas || "Asal pemohon tidak dicantumkan"}</p></div>
        <StatusBadge status={item.status} />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 px-4 py-4">
        <Info icon={<MapPin size={14} />} label="Tempat" value={item.ruangan || "-"} />
        <Info icon={<CalendarDays size={14} />} label="Tanggal" value={item.tanggal || "-"} />
        <Info icon={<Clock3 size={14} />} label="Waktu" value={`${item.jam_mulai?.slice(0, 5) ?? "-"} – ${item.jam_selesai?.slice(0, 5) ?? "-"}`} />
        <div><p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Proposal</p>{item.file_url ? <a href={item.file_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700"><FileText size={14} /> Lihat PDF</a> : <p className="mt-1 text-xs text-slate-500">Tidak ada</p>}</div>
      </div>
      {item.keperluan && <div className="mx-4 mb-3 rounded-xl bg-slate-50 px-3 py-2.5"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Keperluan</p><p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">{item.keperluan}</p></div>}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3">
        <button onClick={() => onDetail(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"><Eye size={14} /> Detail</button>
        {item.status === "menunggu" && <><button onClick={() => onApprove(item.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"><Check size={14} /> Setujui</button><button onClick={() => onReject(item.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"><X size={14} /> Tolak</button></>}
        <button onClick={() => onEdit(item)} aria-label="Edit peminjaman" className="ml-auto rounded-lg border border-slate-200 bg-white p-2 text-slate-500"><Pencil size={15} /></button>
        <button onClick={() => onDelete(item.id)} aria-label="Hapus peminjaman" className="rounded-lg border border-slate-200 bg-white p-2 text-rose-600"><Trash2 size={15} /></button>
      </div>
    </article>)}
  </div>;
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="min-w-0"><p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{icon}{label}</p><p className="mt-1 truncate text-xs font-medium text-slate-700">{value}</p></div>;
}
