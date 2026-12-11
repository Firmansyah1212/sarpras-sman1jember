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

export default function AdminMobileCards({ data, loadingId, onApprove, onReject, onEdit, onDelete, onDetail }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center px-5 py-16 text-center lg:hidden">
        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <Inbox size={22} />
        </span>
        <p className="text-sm font-semibold text-slate-800">Tidak ada data yang cocok</p>
        <p className="mt-1 text-xs text-slate-500">Coba ubah kata kunci atau filter pencarian.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100 lg:hidden">
      {data.map((item) => {
        const busy = loadingId === item.id;
        const t = roomTheme(item.ruangan || "-");
        return (
          <li key={item.id} className={busy ? "pointer-events-none opacity-50" : ""}>
            <div role="button" tabIndex={0} onClick={() => onDetail(item)} onKeyDown={(e) => e.key === "Enter" && onDetail(item)} className="block cursor-pointer px-4 pb-3 pt-4 transition active:bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-slate-900">{item.nama}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{item.kelas || "—"}</p>
                </div>
                <StatusPill status={item.status} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <span className={`h-2 w-2 rounded-full ${t.bar}`} />
                  {item.ruangan || "—"}
                </span>
                <span>{tgl(item.tanggal)}</span>
                <span className="tabular-nums text-slate-500">
                  {item.jam_mulai?.slice(0, 5)} – {item.jam_selesai?.slice(0, 5)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-4 pb-4">
              {busy && <Loader2 size={16} className="animate-spin text-slate-400" />}
              {item.status === "menunggu" && (
                <>
                  <button type="button" onClick={() => onApprove(item.id)} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                    <Check size={14} /> Setujui
                  </button>
                  <button type="button" onClick={() => onReject(item.id)} className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600">
                    <X size={14} /> Tolak
                  </button>
                </>
              )}
              <span className="ml-auto flex items-center gap-1">
                {item.file_url && (
                  <a href={item.file_url} target="_blank" rel="noreferrer" aria-label="Buka proposal PDF" className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                    <FileText size={16} />
                  </a>
                )}
                <button type="button" onClick={() => onEdit(item)} aria-label="Edit peminjaman" className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <Pencil size={16} />
                </button>
                <button type="button" onClick={() => onDelete(item.id)} aria-label="Hapus peminjaman" className="rounded-full p-2 text-rose-500 hover:bg-rose-50">
                  <Trash2 size={16} />
                </button>
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
