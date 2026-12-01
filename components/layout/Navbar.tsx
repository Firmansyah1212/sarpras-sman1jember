"use client";

import { Menu, CalendarDays, ChevronDown } from "lucide-react";

interface Props { onMenuClick?: () => void; }

export default function Navbar({ onMenuClick }: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onMenuClick} aria-label="Buka navigasi" className="-ml-2 rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
          <Menu size={21} />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-[#14213d] sm:text-[15px]">Sistem Peminjaman Sarpras</p>
          <p className="mt-0.5 truncate text-[11px] font-medium tracking-wide text-slate-400">SMA NEGERI 1 JEMBER</p>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 sm:gap-2.5">
        <CalendarDays size={15} className="text-blue-600" />
        <span className="hidden sm:inline">Tahun Pelajaran</span>
        <span className="text-slate-900">2026/2027</span>
        <ChevronDown size={13} className="text-slate-400" />
      </div>
    </header>
  );
}
