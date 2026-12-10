"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import {
  HARI_PENDEK,
  addDaysYmd,
  addMonthsYm,
  daysInMonth,
  firstWeekdayOffset,
  longLabel,
  monthLabel,
  ymdOf,
} from "@/lib/kalender";

type Variant = "dark" | "light";

// Warna tiap varian ditulis lengkap agar terbaca Tailwind
const STYLE = {
  dark: {
    title: "text-white",
    nav: "text-slate-300 hover:bg-white/10 hover:text-white",
    todayBtn: "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10",
    weekday: "text-slate-500",
    day: "text-slate-200 hover:bg-white/10",
    past: "text-slate-500 hover:bg-white/5",
    today: "ring-1 ring-inset ring-blue-400/70 text-blue-200",
    dot: "bg-emerald-400",
    focus: "focus-visible:ring-2 focus-visible:ring-blue-300",
  },
  light: {
    title: "text-[#14213d]",
    nav: "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
    todayBtn: "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
    weekday: "text-slate-400",
    day: "text-slate-700 hover:bg-slate-100",
    past: "text-slate-400 hover:bg-slate-50",
    today: "ring-1 ring-inset ring-blue-300 text-blue-600",
    dot: "bg-emerald-500",
    focus: "focus-visible:ring-2 focus-visible:ring-blue-400",
  },
} as const;

interface Props {
  month: string; // YYYY-MM yang sedang ditampilkan
  onMonthChange: (ym: string) => void;
  selected: string | null; // YYYY-MM-DD
  onSelect: (ymd: string, source: "click" | "key") => void;
  today: string; // YYYY-MM-DD
  marks?: Record<string, number>; // tanggal -> jumlah jadwal (titik penanda)
  variant?: Variant;
  loading?: boolean;
  onToday?: () => void;
}

export default function CalendarGrid({
  month,
  onMonthChange,
  selected,
  onSelect,
  today,
  marks = {},
  variant = "dark",
  loading = false,
  onToday,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const s = STYLE[variant];

  const total = daysInMonth(month);
  const offset = firstWeekdayOffset(month);
  const cells: (string | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: total }, (_, i) => ymdOf(month, i + 1)),
  ];

  // Hanya satu tanggal yang bisa difokuskan lewat Tab; sisanya dijangkau dengan tombol panah
  const tabbable =
    selected && selected.startsWith(month) ? selected : today.startsWith(month) ? today : ymdOf(month, 1);

  const focusLater = (ymd: string) =>
    setTimeout(() => rootRef.current?.querySelector<HTMLButtonElement>(`[data-date="${ymd}"]`)?.focus(), 60);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const base = selected ?? tabbable;
    let next: string | null = null;

    switch (e.key) {
      case "ArrowLeft": next = addDaysYmd(base, -1); break;
      case "ArrowRight": next = addDaysYmd(base, 1); break;
      case "ArrowUp": next = addDaysYmd(base, -7); break;
      case "ArrowDown": next = addDaysYmd(base, 7); break;
      case "Home": next = ymdOf(base.slice(0, 7), 1); break;
      case "End": next = ymdOf(base.slice(0, 7), daysInMonth(base.slice(0, 7))); break;
      case "PageUp":
      case "PageDown": {
        const ym = addMonthsYm(base.slice(0, 7), e.key === "PageUp" ? -1 : 1);
        next = ymdOf(ym, Math.min(Number(base.slice(8, 10)), daysInMonth(ym)));
        break;
      }
    }
    if (!next) return;
    e.preventDefault();
    onSelect(next, "key");
    focusLater(next);
  };

  return (
    <div ref={rootRef}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className={`text-base font-bold capitalize tracking-tight ${s.title}`} aria-live="polite">
            {monthLabel(month)}
          </p>
          {loading && <Loader2 size={14} className="animate-spin text-slate-400" aria-label="Memuat" />}
        </div>
        <div className="flex items-center gap-1">
          {onToday && (
            <button
              type="button"
              onClick={onToday}
              className={`mr-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${s.todayBtn}`}
            >
              Hari ini
            </button>
          )}
          <button type="button" aria-label="Bulan sebelumnya" onClick={() => onMonthChange(addMonthsYm(month, -1))} className={`rounded-lg p-1.5 transition ${s.nav}`}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" aria-label="Bulan berikutnya" onClick={() => onMonthChange(addMonthsYm(month, 1))} className={`rounded-lg p-1.5 transition ${s.nav}`}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {HARI_PENDEK.map((h) => (
          <div key={h} className={`pb-1.5 text-[10px] font-bold uppercase tracking-wider ${s.weekday}`}>
            {h}
          </div>
        ))}
      </div>

      <div role="grid" aria-label={monthLabel(month)} onKeyDown={onKeyDown} className="grid grid-cols-7 gap-1">
        {cells.map((ymd, i) => {
          if (!ymd) return <div key={`kosong-${i}`} aria-hidden="true" />;

          const count = marks[ymd] ?? 0;
          const isSelected = ymd === selected;
          const isToday = ymd === today;
          const isPast = ymd < today;

          return (
            <button
              key={ymd}
              type="button"
              data-date={ymd}
              tabIndex={ymd === tabbable ? 0 : -1}
              aria-pressed={isSelected}
              aria-label={`${longLabel(ymd)}${isToday ? ", hari ini" : ""}${count > 0 ? `, ${count} jadwal` : ""}`}
              onClick={() => onSelect(ymd, "click")}
              className={`relative flex aspect-square items-center justify-center rounded-xl text-sm font-semibold outline-none transition-all duration-150 ${s.focus} ${
                isSelected
                  ? "scale-105 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                  : `${isPast ? s.past : s.day} ${isToday ? s.today : ""}`
              }`}
            >
              {Number(ymd.slice(8, 10))}
              {count > 0 && (
                <span className="absolute bottom-1 flex gap-[3px]" aria-hidden="true">
                  {Array.from({ length: Math.min(count, 3) }, (_, d) => (
                    <span key={d} className={`h-1 w-1 rounded-full ${isSelected ? "bg-white" : s.dot}`} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
