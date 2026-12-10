import { DoorOpen } from "lucide-react";
import type { JadwalItem } from "@/lib/jadwal";

export const statusStyle: Record<JadwalItem["status"], { label: string; cls: string }> = {
  berlangsung: { label: "Sedang berlangsung", cls: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  akan: { label: "Akan dimulai", cls: "border-blue-200 bg-blue-50 text-blue-700" },
  selesai: { label: "Selesai", cls: "border-slate-200 bg-slate-100 text-slate-500" },
};

// Satu baris jadwal: jam, ruangan, asal & keperluan. Dipakai di dashboard.
export default function JadwalRow({ item, showStatus }: { item: JadwalItem; showStatus: boolean }) {
  const done = item.status === "selesai" && showStatus;
  const detail = [item.kelas, item.keperluan].filter(Boolean).join(" · ");

  return (
    <li className={`flex items-center gap-3 rounded-xl border border-slate-200/70 bg-white/80 p-3 ${done ? "opacity-60" : ""}`}>
      <div className="w-[76px] shrink-0 text-center">
        <p className="text-sm font-bold text-slate-900">{item.jam_mulai}</p>
        <p className="text-[11px] text-slate-400">s.d. {item.jam_selesai}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-slate-800">
          <DoorOpen size={14} className="shrink-0 text-slate-400" />
          <span className="truncate">{item.ruangan}</span>
        </p>
        {detail && <p className="mt-0.5 truncate text-xs text-slate-500">{detail}</p>}
      </div>
      {showStatus && (
        <span className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold sm:inline-flex ${statusStyle[item.status].cls}`}>
          {item.status === "berlangsung" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />}
          {statusStyle[item.status].label}
        </span>
      )}
    </li>
  );
}
