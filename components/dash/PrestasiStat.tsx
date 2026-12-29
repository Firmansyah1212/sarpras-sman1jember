"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Globe, Palette, Trophy } from "lucide-react";

export type KunciStat = "total" | "akademik" | "nonAkademik" | "nasional";

export interface ItemStat {
  kunci: KunciStat;
  label: string;
  nilai: number;
  persen: number; // porsi dari total, 0-100
}

const IKON = { total: Trophy, akademik: BookOpen, nonAkademik: Palette, nasional: Globe } as const;

// Kelas ditulis lengkap supaya terbaca oleh Tailwind
const WARNA = {
  akademik: { chip: "bg-sky-50 text-sky-600", bar: "bg-sky-500", pil: "bg-sky-50 text-sky-700" },
  nonAkademik: { chip: "bg-violet-50 text-violet-600", bar: "bg-violet-500", pil: "bg-violet-50 text-violet-700" },
  nasional: { chip: "bg-amber-50 text-amber-600", bar: "bg-amber-500", pil: "bg-amber-50 text-amber-700" },
} as const;

const DURASI_MS = 1100;

export default function PrestasiStat({ items, tahunAjaran }: { items: ItemStat[]; tahunAjaran: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // 0 = angka dan batang mulai dari kosong, 1 = penuh. Server dan pengguna tanpa animasi langsung melihat angka akhir.
  const [p, setP] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setP(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const mulai = performance.now();
        const tik = (t: number) => {
          const x = Math.min(1, (t - mulai) / DURASI_MS);
          setP(1 - Math.pow(1 - x, 3)); // melambat di akhir
          if (x < 1) raf = requestAnimationFrame(tik);
        };
        raf = requestAnimationFrame(tik);
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const angka = (n: number) => Math.round(n * p).toLocaleString("id-ID");

  return (
    <div ref={ref} className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
      {items.map((it) => {
        const Ikon = IKON[it.kunci];

        if (it.kunci === "total") {
          return (
            <div
              key={it.kunci}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 p-6 text-white shadow-[0_24px_50px_-24px_rgba(0,56,243,.8)] col-span-2 lg:col-span-1"
            >
              <Trophy aria-hidden="true" size={150} strokeWidth={1.2} className="pointer-events-none absolute -bottom-6 -right-6 text-white/10" />
              <div className="relative flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20">
                  <Ikon size={19} />
                </span>
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/90 ring-1 ring-white/15">
                  TA {tahunAjaran}
                </span>
              </div>
              <p className="relative mt-6 text-5xl font-bold tabular-nums leading-none tracking-tight">
                <span aria-hidden="true">{angka(it.nilai)}</span>
                <span className="sr-only">{it.nilai.toLocaleString("id-ID")}</span>
              </p>
              <p className="relative mt-3 text-sm font-medium text-white/80">{it.label}</p>
            </div>
          );
        }

        const w = WARNA[it.kunci];
        return (
          <div
            key={it.kunci}
            className={`relative overflow-hidden rounded-3xl border border-white bg-white/75 p-4 shadow-[0_14px_40px_-24px_rgba(11,27,77,.4)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-[0_22px_44px_-24px_rgba(11,27,77,.45)] sm:p-6 ${it.kunci === "nasional" ? "max-lg:col-span-2" : ""}`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${w.chip}`}>
                <Ikon size={19} />
              </span>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums ${w.pil}`}>
                {it.persen}%<span className="hidden sm:inline"> dari total</span>
              </span>
            </div>
            <p className="mt-5 text-3xl font-bold sm:mt-6 sm:text-4xl tabular-nums leading-none tracking-tight text-slate-900">
              <span aria-hidden="true">{angka(it.nilai)}</span>
              <span className="sr-only">{it.nilai.toLocaleString("id-ID")}</span>
            </p>
            <p className="mt-2 text-[13px] font-medium leading-snug text-slate-500 sm:mt-3 sm:text-sm">{it.label}</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100" role="presentation">
              <div className={`h-full rounded-full ${w.bar}`} style={{ width: `${Math.max(it.persen > 0 ? 3 : 0, it.persen) * p}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
