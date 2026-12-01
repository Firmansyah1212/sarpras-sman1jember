"use client";

import { X, FileText, CalendarDays, Clock3, MapPin, UserRound } from "lucide-react";

interface Props { open: boolean; onClose: () => void; data: any | null; }

export default function DetailDialog({ open, onClose, data }: Props) {
  if (!open || !data) return null;
  const status = data.status === "disetujui" ? { label: "Disetujui", style: "bg-emerald-50 text-emerald-700" } : data.status === "ditolak" ? { label: "Ditolak", style: "bg-rose-50 text-rose-700" } : { label: "Menunggu", style: "bg-amber-50 text-amber-700" };
  return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="admin-detail-title" onClick={(e) => e.stopPropagation()} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl shadow-slate-950/20">
      <header className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6"><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600">Informasi Pengajuan</p><h2 id="admin-detail-title" className="mt-1 text-lg font-bold text-slate-900">Detail Peminjaman</h2></div><button onClick={onClose} aria-label="Tutup detail" className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X size={19} /></button></header>
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"><div><p className="text-xs text-slate-500">Status pengajuan</p><span className={`mt-1.5 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${status.style}`}>{status.label}</span></div><p className="text-xs text-slate-400">ID: {String(data.id).slice(0, 12)}</p></div>
        <div className="grid gap-3 sm:grid-cols-2"><Info icon={<UserRound size={15} />} label="Nama Pemohon" value={data.nama} /><Info icon={<UserRound size={15} />} label="Asal Pemohon" value={data.kelas} /><Info icon={<MapPin size={15} />} label="Tempat Dipinjam" value={data.ruangan} /><Info icon={<CalendarDays size={15} />} label="Tanggal" value={data.tanggal} /><Info icon={<Clock3 size={15} />} label="Waktu" value={`${data.jam_mulai?.slice(0, 5) ?? "-"} – ${data.jam_selesai?.slice(0, 5) ?? "-"}`} /></div>
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Keperluan</p><div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">{data.keperluan || "Tidak ada keterangan."}</div></div>
        {data.file_url && <a href={data.file_url} target="_blank" rel="noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 sm:w-auto"><FileText size={17} /> Lihat Proposal PDF</a>}
      </div>
      <footer className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-right sm:px-6"><button onClick={onClose} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Tutup</button></footer>
    </section>
  </div>;
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | null }) {
  return <div className="rounded-xl border border-slate-200/80 p-3.5"><p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{icon}{label}</p><p className="mt-2 break-words text-sm font-semibold text-slate-800">{value || "-"}</p></div>;
}
