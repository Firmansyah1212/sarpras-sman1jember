"use client";

import { Check, FileText, Inbox, Loader2, Pencil, Trash2, X } from "lucide-react";
import { shortLabel } from "@/lib/kalender";
import { roomTheme } from "../calendar/roomTheme";
import StatusPill from "./StatusPill";

interface Props {
  data: any[];
  loadingId?: string | null;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onEdit: (item: any) => void;
  onDelete: (id: string) => void;
  onDetail: (item: any) => void;
}

const tgl = (v: string) => {
  try {
    return shortLabel(String(v).slice(0, 10));
  } catch {
    return String(v ?? "-");
  }
};

export default function AdminDesktopTable({ data, loadingId, onApprove, onReject, onEdit, onDelete, onDetail }: Props) {
  if (data.length === 0) {
    return (
      <div className="hidden flex-col items-center px-6 py-20 text-center lg:flex">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <Inbox size={24} />
        </span>
        <p className="text-base font-semibold text-slate-800">Tidak ada data yang cocok</p>
        <p className="mt-1 max-w-xs text-sm text-slate-500">Coba ubah kata kunci atau filter pencarian.</p>
      </div>
    );
  }

  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full min-w-[960px] border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-100 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            <th className="py-3.5 pl-6 pr-4 font-medium">Pemohon</th>
            <th className="px-4 py-3.5 font-medium">Tempat</th>
            <th className="px-4 py-3.5 font-medium">Jadwal</th>
            <th className="px-4 py-3.5 font-medium">Status</th>
            <th className="py-3.5 pl-4 pr-6 text-right font-medium">Tindakan</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {data.map((item) => {
            const busy = loadingId === item.id;
            const t = roomTheme(item.ruangan || "-");
            return (
              <tr
                key={item.id}
                onClick={() => onDetail(item)}
                className={`group cursor-pointer transition-colors hover:bg-slate-50/80 ${busy ? "pointer-events-none opacity-50" : ""}`}
              >
                <td className="max-w-[280px] py-4 pl-6 pr-4">
                  <p className="truncate text-sm font-medium text-slate-900" title={item.nama}>{item.nama}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500" title={item.kelas}>{item.kelas || "—"}</p>
                </td>

                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-2 text-sm text-slate-700">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${t.bar}`} />
                    {item.ruangan || "—"}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <p className="text-sm text-slate-800">{tgl(item.tanggal)}</p>
                  <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                    {item.jam_mulai?.slice(0, 5)} – {item.jam_selesai?.slice(0, 5)}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <StatusPill status={item.status} />
                </td>

                <td className="py-4 pl-4 pr-6" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1">
                    {busy && <Loader2 size={16} className="mr-1 animate-spin text-slate-400" />}

                    {item.status === "menunggu" && (
                      <>
                        <button
                          type="button"
                          onClick={() => onApprove(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                        >
                          <Check size={13} /> Setujui
                        </button>
                        <button
                          type="button"
                          onClick={() => onReject(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                        >
                          <X size={13} /> Tolak
                        </button>
                      </>
                    )}

                    <span className="ml-1 flex items-center gap-0.5 opacity-60 transition group-hover:opacity-100">
                      {item.file_url && (
                        <a
                          href={item.file_url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Buka proposal PDF"
                          title="Buka proposal PDF"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                        >
                          <FileText size={15} />
                        </a>
                      )}
                      <IconBtn label="Edit" onClick={() => onEdit(item)}><Pencil size={15} /></IconBtn>
                      <IconBtn label="Hapus" danger onClick={() => onDelete(item.id)}><Trash2 size={15} /></IconBtn>
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function IconBtn({ children, label, onClick, danger = false }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition ${
        danger ? "hover:bg-rose-50 hover:text-rose-600" : "hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}
