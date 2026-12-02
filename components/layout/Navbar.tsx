"use client";

import { Menu, CalendarDays, ChevronDown } from "lucide-react";
import type { Pengaturan } from "@/lib/pengaturan-config";

interface Props {
  onMenuClick?: () => void;
  pengaturan: Pengaturan;
}

export default function Navbar({ onMenuClick, pengaturan }: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onMenuClick} aria-label="Buka navigasi" className="-ml-2 rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
          <Menu size={21} />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-[#14213d] sm:text-[15px]">Sistem Peminjaman Sarpras</p>
          <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-wide text-slate-400">{pengaturan.nama_sekolah}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 sm:gap-2.5">
        <CalendarDays size={15} className="text-blue-600" />
        <span className="hidden sm:inline">Tahun Pelajaran</span>
        <span className="text-slate-900">{pengaturan.tahun_pelajaran}</span>
        <ChevronDown size={13} className="text-slate-400" />
      </div>
    </header>
  );
}
