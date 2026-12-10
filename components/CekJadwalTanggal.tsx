"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, CalendarCheck, DoorOpen, RotateCw } from "lucide-react";
import { getJadwalBulan } from "@/lib/actions-jadwal";
import type { JadwalItem } from "@/lib/jadwal";
import {
  dayNumber,
  longLabel,
  monthShort,
  relativeLabel,
  weekdayLabel,
} from "@/lib/kalender";
import CalendarGrid from "./calendar/CalendarGrid";
import { roomTheme } from "./calendar/roomTheme";
import { statusStyle } from "./JadwalRow";

const STALE_MS = 60_000; // data bulan berjalan dimuat ulang jika lebih tua dari 1 menit

type Entry = { items: JadwalItem[]; at: number };

export default function CekJadwalTanggal({ today }: { today: string }) {
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [store, setStore] = useState<Record<string, Entry>>({});
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const storeRef = useRef(store);
  storeRef.current = store;
  const inflight = useRef<Set<string>>(new Set());

  const ensure = useCallback(async (ym: string, force = false) => {
    if (inflight.current.has(ym)) return;
    const hit = storeRef.current[ym];
    if (hit && !force && Date.now() - hit.at < STALE_MS) return;

    inflight.current.add(ym);
    setPending((p) => ({ ...p, [ym]: true }));
    setErrors((e) => ({ ...e, [ym]: "" }));
    try {
      const r = await getJadwalBulan(ym);
      if (r.success) setStore((s) => ({ ...s, [ym]: { items: r.items, at: Date.now() } }));
      else setErrors((e) => ({ ...e, [ym]: r.message }));
    } catch {
      setErrors((e) => ({ ...e, [ym]: "Jadwal belum dapat dimuat. Silakan coba lagi." }));
    } finally {
      inflight.current.delete(ym);
      setPending((p) => ({ ...p, [ym]: false }));
    }
  }, []);

  const selMonth = selected.slice(0, 7);
  useEffect(() => {
    ensure(month);
  }, [month, ensure]);
  useEffect(() => {
    ensure(selMonth);
  }, [selMonth, ensure]);

  const select = (ymd: string) => {
    setSelected(ymd);
    setMonth(ymd.slice(0, 7));
  };

  // titik penanda di kalender
  const marks = useMemo(() => {
    const m: Record<string, number> = {};
    for (const i of store[month]?.items ?? []) m[i.tanggal] = (m[i.tanggal] ?? 0) + 1;
    return m;
  }, [store, month]);

  const dayItems = useMemo(
    () => (store[selMonth]?.items ?? []).filter((i) => i.tanggal === selected),
    [store, selMonth, selected]
  );
  const rooms = useMemo(() => Array.from(new Set(dayItems.map((i) => i.ruangan))), [dayItems]);

  const loaded = Boolean(store[selMonth]);
  const loadingDay = !loaded && (pending[selMonth] || !errors[selMonth]);
  const error = !loaded ? errors[selMonth] : "";
  const rel = relativeLabel(selected, today);

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Cek jadwal per tanggal"
        className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_rgba(16,24,40,.07)]"
      >
        <div className="grid lg:grid-cols-[380px_1fr]">
          {/* ===== Kalender ===== */}
          <div className="relative overflow-hidden bg-gradient-to-b from-[#12213d] via-[#0f1b33] to-[#0b1426] p-6 text-white sm:p-7">
            <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[28px] border-white/[.04]" />
            <span className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-blue-500/10 blur-2xl" />

            <div className="relative">
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">Kalender jadwal</p>
              <h3 className="mt-1 text-lg font-bold tracking-tight">Cek jadwal per tanggal</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Pilih tanggal untuk melihat ruangan apa saja yang digunakan.
              </p>

              <div className="mt-6">
                <CalendarGrid
                  variant="dark"
                  month={month}
                  onMonthChange={setMonth}
                  selected={selected}
                  onSelect={(ymd) => select(ymd)}
                  today={today}
                  marks={marks}
                  loading={Boolean(pending[month])}
                  onToday={() => {
                    select(today);
                    ensure(today.slice(0, 7));
                  }}
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Ada jadwal disetujui
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-md ring-1 ring-inset ring-blue-400/70" /> Hari ini
                </span>
              </div>
            </div>
          </div>

          {/* ===== Hasil ===== */}
          <div className="min-w-0 p-6 sm:p-7" aria-live="polite">
            <div className="flex items-start gap-4">
              <div className="flex h-[68px] w-[68px] shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
                <span className="font-display text-[26px] font-bold leading-none">{dayNumber(selected)}</span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                  {monthShort(selected)}
                </span>
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold tracking-tight text-[#14213d]">{weekdayLabel(selected)}</p>
                <p className="text-xs text-slate-500">{longLabel(selected)}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      selected === today
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-slate-50 text-slate-600"
                    }`}
                  >
                    {rel}
                  </span>
                  {loaded && dayItems.length > 0 && (
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {dayItems.length} jadwal · {rooms.length} ruangan
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6">
              {loadingDay && (
                <div className="space-y-3" aria-busy="true">
                  {[0, 1, 2].map((n) => (
                    <div key={n} className="flex animate-pulse gap-4">
                      <div className="h-12 w-14 rounded-xl bg-slate-100" />
                      <div className="h-[72px] flex-1 rounded-2xl bg-slate-100" />
                    </div>
                  ))}
                </div>
              )}

              {!loadingDay && error && (
                <div role="alert" className="flex flex-col items-center rounded-2xl border border-rose-200 bg-rose-50 px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-rose-700">{error}</p>
                  <button
                    type="button"
                    onClick={() => ensure(selMonth, true)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100"
                  >
                    <RotateCw size={13} /> Coba lagi
                  </button>
                </div>
              )}

              {!loadingDay && !error && loaded && (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={selected}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    {dayItems.length === 0 ? (
                      <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-gradient-to-b from-slate-50/80 to-white px-4 py-12 text-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                          <CalendarCheck size={26} />
                        </span>
                        <p className="mt-4 text-sm font-bold text-slate-700">Tidak ada ruangan yang digunakan</p>
                        <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
                          Belum ada peminjaman yang disetujui pada tanggal ini.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="mb-4 flex flex-wrap gap-1.5">
                          {rooms.map((r) => {
                            const t = roomTheme(r);
                            return (
                              <span key={r} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${t.chip}`}>
                                <DoorOpen size={12} /> {r}
                              </span>
                            );
                          })}
                        </div>

                        <ol className="relative space-y-3">
                          <span className="absolute bottom-3 left-[82px] top-3 w-px bg-slate-200" aria-hidden="true" />
                          {dayItems.map((item, idx) => {
                            const t = roomTheme(item.ruangan);
                            const detail = [item.kelas, item.keperluan].filter(Boolean).join(" · ");
                            const done = selected === today && item.status === "selesai";
                            return (
                              <motion.li
                                key={item.id}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05, duration: 0.25, ease: "easeOut" }}
                                className={`relative flex gap-3 ${done ? "opacity-60" : ""}`}
                              >
                                <div className="w-[64px] shrink-0 pt-3 text-right">
                                  <p className="text-sm font-bold text-slate-900">{item.jam_mulai}</p>
                                  <p className="text-[11px] text-slate-400">{item.jam_selesai}</p>
                                </div>
                                <span className={`relative z-10 mt-4 h-3 w-3 shrink-0 rounded-full ring-4 ring-white ${t.bar}`} aria-hidden="true" />
                                <div className={`relative min-w-0 flex-1 overflow-hidden rounded-2xl border bg-gradient-to-br via-white to-white p-4 transition hover:shadow-md ${t.card}`}>
                                  <span className={`absolute inset-y-0 left-0 w-1 ${t.bar}`} />
                                  <div className="flex items-start justify-between gap-3 pl-1">
                                    <div className="min-w-0">
                                      <p className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${t.icon}`}>
                                          <DoorOpen size={13} />
                                        </span>
                                        <span className="truncate">{item.ruangan}</span>
                                      </p>
                                      {detail && <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{detail}</p>}
                                    </div>
                                    {selected === today && (
                                      <span className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold sm:inline-flex ${statusStyle[item.status].cls}`}>
                                        {item.status === "berlangsung" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />}
                                        {statusStyle[item.status].label}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </motion.li>
                            );
                          })}
                        </ol>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
              <Link href="/daftar" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:gap-2.5 hover:underline">
                Lihat daftar peminjaman lengkap <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
