"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { CalendarDays, X } from "lucide-react";
import CalendarGrid from "../calendar/CalendarGrid";
import { shortLabel } from "@/lib/kalender";

interface Props {
  value: string; // YYYY-MM-DD, kosong = semua tanggal
  onChange: (value: string) => void;
  marks?: Record<string, number>;
}

// Pemilih tanggal bergaya kalender untuk filter di panel admin
export default function AdminDatePicker({ value, onChange, marks }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState("");

  // Hari ini menurut WIB; dihitung saat dibuka agar tidak berbeda antara server dan browser
  const today = useMemo(
    () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open]
  );

  useEffect(() => {
    if (open) setMonth((value || today).slice(0, 7));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={`flex h-11 w-full items-center gap-2.5 rounded-xl border px-3 pr-9 text-left text-sm outline-none transition focus-visible:ring-4 focus-visible:ring-blue-500/10 ${
            value
              ? "border-blue-300 bg-blue-50/60 font-semibold text-blue-700"
              : "border-slate-200 bg-slate-50/70 text-slate-500 hover:border-slate-300"
          } ${open ? "ring-4 ring-blue-500/10" : ""}`}
        >
          <CalendarDays size={16} className={value ? "text-blue-600" : "text-slate-400"} />
          <span className="truncate">{value ? shortLabel(value) : "Semua tanggal"}</span>
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Hapus filter tanggal"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-blue-500 transition hover:bg-blue-100"
          >
            <X size={14} />
          </button>
        )}

        <AnimatePresence>
          {open && (
            <motion.div
              role="dialog"
              aria-label="Pilih tanggal"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="absolute left-0 top-full z-30 mt-2 w-[min(92vw,330px)] origin-top rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_24px_60px_rgba(16,24,40,.18)] xl:left-auto xl:right-0"
            >
              <CalendarGrid
                variant="light"
                month={month || today.slice(0, 7)}
                onMonthChange={setMonth}
                selected={value || null}
                today={today}
                marks={marks}
                onSelect={(ymd, source) => {
                  onChange(ymd);
                  setMonth(ymd.slice(0, 7));
                  if (source === "click") setOpen(false);
                }}
                onToday={() => {
                  onChange(today);
                  setMonth(today.slice(0, 7));
                  setOpen(false);
                }}
              />

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Ada pengajuan
                </span>
                {value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("");
                      setOpen(false);
                    }}
                    className="text-[11px] font-semibold text-slate-500 transition hover:text-rose-600"
                  >
                    Tampilkan semua tanggal
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
