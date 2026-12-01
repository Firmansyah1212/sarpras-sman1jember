"use client";

import { Check, X, Pencil, Trash2, FileText, Eye, CalendarDays, Clock3, Inbox } from "lucide-react";

interface Props {
  data: any[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onEdit: (item: any) => void;
  onDelete: (id: string) => void;
  onDetail: (item: any) => void;
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string; dot: string }> = {
    disetujui: { label: "Disetujui", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/15", dot: "bg-emerald-500" },
    ditolak: { label: "Ditolak", className: "bg-rose-50 text-rose-700 ring-rose-600/15", dot: "bg-rose-500" },
    menunggu: { label: "Menunggu", className: "bg-amber-50 text-amber-700 ring-amber-600/15", dot: "bg-amber-500" },
  };
  const item = config[status] ?? config.menunggu;
  return <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${item.className}`}><span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />{item.label}</span>;
}

export default function AdminDesktopTable({ data, onApprove, onReject, onEdit, onDelete, onDetail }: Props) {
  return (
    <section className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:block">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Data Peminjaman</h2>
          <p className="mt-0.5 text-xs text-slate-500">Kelola dan tinjau seluruh pengajuan sarana prasarana.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{data.length} data</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1120px] border-collapse text-left">
          <thead>
            <tr className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              <th className="px-6 py-4">Pemohon</th>
              <th className="px-4 py-4">Asal Pemohon</th>
              <th className="px-4 py-4">Tempat</th>
              <th className="px-4 py-4">Jadwal</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4 text-center">Proposal</th>
              <th className="px-6 py-4 text-right">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.length === 0 ? (
              <tr><td colSpan={7} className="px-6 py-16 text-center"><div className="mx-auto flex max-w-xs flex-col items-center"><span className="mb-3 rounded-2xl bg-slate-100 p-3 text-slate-400"><Inbox size={23} /></span><p className="text-sm font-semibold text-slate-700">Belum ada data peminjaman</p><p className="mt-1 text-xs text-slate-500">Data yang sesuai dengan pencarian atau filter akan muncul di sini.</p></div></td></tr>
            ) : data.map((item) => (
              <tr key={item.id} className="group transition-colors hover:bg-slate-50/80">
                <td className="px-6 py-4"><p className="max-w-[210px] truncate text-sm font-semibold text-slate-800" title={item.nama}>{item.nama}</p><p className="mt-1 text-xs text-slate-400">ID: {String(item.id).slice(0, 8)}</p></td>
                <td className="px-4 py-4"><span className="inline-flex max-w-[170px] truncate rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600" title={item.kelas}>{item.kelas || "-"}</span></td>
                <td className="px-4 py-4"><p className="text-sm font-medium text-slate-700">{item.ruangan || "-"}</p></td>
                <td className="px-4 py-4"><div className="space-y-1.5 text-xs text-slate-500"><p className="flex items-center gap-2"><CalendarDays size={13} className="text-slate-400" />{item.tanggal || "-"}</p><p className="flex items-center gap-2"><Clock3 size={13} className="text-slate-400" />{item.jam_mulai?.slice(0, 5)} – {item.jam_selesai?.slice(0, 5)}</p></div></td>
                <td className="px-4 py-4"><StatusBadge status={item.status} /></td>
                <td className="px-4 py-4 text-center">{item.file_url ? <a href={item.file_url} target="_blank" rel="noreferrer" aria-label="Buka proposal PDF" title="Buka proposal PDF" className="inline-flex rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"><FileText size={16} /></a> : <span className="text-xs text-slate-300">Tidak ada</span>}</td>
                <td className="px-6 py-4"><div className="flex items-center justify-end gap-1.5">
                  <ActionButton label="Detail" onClick={() => onDetail(item)}><Eye size={15} /></ActionButton>
                  {item.status === "menunggu" && <><ActionButton label="Setujui" tone="green" onClick={() => onApprove(item.id)}><Check size={15} /></ActionButton><ActionButton label="Tolak" tone="red" onClick={() => onReject(item.id)}><X size={15} /></ActionButton></>}
                  <ActionButton label="Edit" tone="blue" onClick={() => onEdit(item)}><Pencil size={15} /></ActionButton>
                  <ActionButton label="Hapus" tone="red" onClick={() => onDelete(item.id)}><Trash2 size={15} /></ActionButton>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-3"><p className="text-xs text-slate-400">Menampilkan <span className="font-semibold text-slate-600">{data.length}</span> data peminjaman</p></div>
    </section>
  );
}

function ActionButton({ children, label, onClick, tone = "slate" }: { children: React.ReactNode; label: string; onClick: () => void; tone?: "slate" | "green" | "red" | "blue" }) {
  const tones = { slate: "text-slate-500 hover:bg-slate-100 hover:text-slate-800", green: "text-emerald-600 hover:bg-emerald-50", red: "text-rose-600 hover:bg-rose-50", blue: "text-blue-600 hover:bg-blue-50" };
  return <button type="button" aria-label={label} title={label} onClick={onClick} className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition ${tones[tone]}`}>{children}</button>;
}
