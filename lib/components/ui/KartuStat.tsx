"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Globe,
  Layers,
  Mail,
  Palette,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";

// Kartu angka yang dipakai di seluruh situs: ikon berwarna, angka besar yang menghitung naik,
// dan (bila ada) batang porsi. Satu kartu boleh dijadikan "utama" (biru, lebih lebar).

import type { Nada } from "./stat-util";
export type { Nada } from "./stat-util";
export type KunciIkon = "total" | "menunggu" | "disetujui" | "ditolak" | "jadwal" | "akademik" | "nonAkademik" | "nasional" | "siswa" | "surat" | "piala" | "umum";

export interface ItemKartuStat {
  label: string;
  nilai: number | string;
  catatan?: string;
  nada?: Nada;
  ikon?: KunciIkon;
  persen?: number; // 0-100: tampilkan batang porsi dan lencana
  pil?: string; // teks lencana khusus (menggantikan persen)
  href?: string;
  onKlik?: () => void; // kartu jadi tombol penyaring
  aktif?: boolean; // tampilan terpilih untuk tombol penyaring
  sorot?: boolean; // angka diberi warna peringatan
  utama?: boolean; // kartu biru yang lebih lebar
}

const IKON = {
  total: Layers,
  menunggu: Clock3,
  disetujui: CheckCircle2,
  ditolak: XCircle,
  jadwal: CalendarDays,
  akademik: BookOpen,
  nonAkademik: Palette,
  nasional: Globe,
  siswa: Users,
  surat: Mail,
  piala: Trophy,
  umum: Activity,
} as const;

// Kelas ditulis lengkap supaya terbaca oleh Tailwind
const WARNA: Record<Nada, { chip: string; bar: string; pil: string }> = {
  slate: { chip: "bg-slate-100 text-slate-600", bar: "bg-slate-400", pil: "bg-slate-100 text-slate-600" },
  blue: { chip: "bg-blue-50 text-blue-600", bar: "bg-blue-500", pil: "bg-blue-50 text-blue-700" },
  sky: { chip: "bg-sky-50 text-sky-600", bar: "bg-sky-500", pil: "bg-sky-50 text-sky-700" },
  violet: { chip: "bg-violet-50 text-violet-600", bar: "bg-violet-500", pil: "bg-violet-50 text-violet-700" },
  amber: { chip: "bg-amber-50 text-amber-600", bar: "bg-amber-500", pil: "bg-amber-50 text-amber-700" },
  emerald: { chip: "bg-emerald-50 text-emerald-600", bar: "bg-emerald-500", pil: "bg-emerald-50 text-emerald-700" },
  rose: { chip: "bg-rose-50 text-rose-600", bar: "bg-rose-500", pil: "bg-rose-50 text-rose-700" },
};

// Menebak ikon dari tulisan label bila tidak ditentukan
function tebakIkon(label: string): KunciIkon {
  const l = label.toLowerCase();
  if (/non[- ]?akademik/.test(l)) return "nonAkademik";
  if (/akademik/.test(l)) return "akademik";
  if (/nasional|internasional/.test(l)) return "nasional";
  if (/ditolak|batal|gagal/.test(l)) return "ditolak";
  if (/disetujui|selesai|hadir|sudah|beres/.test(l)) return "disetujui";
  if (/menunggu|belum|telat|terlambat|perlu|proses/.test(l)) return "menunggu";
  if (/jadwal|bulan|semester|tahun|tanggal/.test(l)) return "jadwal";
  if (/siswa|kelas|murid/.test(l)) return "siswa";
  if (/surat|panggil/.test(l)) return "surat";
  if (/prestasi|juara|lomba/.test(l)) return "piala";
  if (/total|seluruh|semua|jumlah/.test(l)) return "total";
  return "umum";
}

const DURASI_MS = 1100;

export default function KartuStat({ items, className = "" }: { items: ItemKartuStat[]; className?: string }) {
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
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const adaUtama = items.some((i) => i.utama);
  const n = items.length;
  const kolom =
    adaUtama && n === 4
      ? "lg:grid-cols-[1.3fr_1fr_1fr_1fr]"
      : adaUtama && n === 5
        ? "lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]"
        : n >= 5
          ? "lg:grid-cols-5"
          : n === 4
            ? "lg:grid-cols-4"
            : "lg:grid-cols-3";

  const tanpaUtama = items.filter((i) => !i.utama).length;
  const angka = (v: number | string) => (typeof v === "number" ? Math.round(v * p).toLocaleString("id-ID") : v);
  const angkaAkhir = (v: number | string) => (typeof v === "number" ? v.toLocaleString("id-ID") : v);

  return (
    <div ref={ref} className={`grid grid-cols-2 gap-3 ${kolom} ${className}`}>
      {items.map((it, i) => {
        const Ikon = IKON[it.ikon ?? tebakIkon(it.label)];
        const nada = it.nada ?? "slate";
        const w = WARNA[nada];
        // kartu terakhir yang sendirian di baris terakhir (HP) dibuat selebar layar
        const sendirian = !it.utama && tanpaUtama % 2 === 1 && i === n - 1;
        const span = it.utama ? "col-span-2 lg:col-span-1" : sendirian ? "col-span-2 lg:col-span-1" : "";
        const lencana: ReactNode =
          it.pil ?? (it.persen !== undefined ? (
            <>
              {it.persen}%<span className="hidden sm:inline"> dari total</span>
            </>
          ) : undefined);

        const isi = it.utama ? (
          <>
            <Ikon aria-hidden="true" size={150} strokeWidth={1.2} className="pointer-events-none absolute -bottom-6 -right-6 text-white/10" />
            <div className="relative flex items-center justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20">
                <Ikon size={19} />
              </span>
              {lencana && (
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white/90 ring-1 ring-white/15">{lencana}</span>
              )}
            </div>
            <p className="relative mt-6 text-5xl font-bold tabular-nums leading-none tracking-tight">
              <span aria-hidden="true">{angka(it.nilai)}</span>
              <span className="sr-only">{angkaAkhir(it.nilai)}</span>
            </p>
            <p className="relative mt-3 text-sm font-medium text-white/85">{it.label}</p>
            {it.catatan && <p className="relative mt-0.5 text-xs text-white/60">{it.catatan}</p>}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${w.chip}`}>
                <Ikon size={19} />
              </span>
              {lencana && <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums ${w.pil}`}>{lencana}</span>}
            </div>
            <p
              className={`mt-5 text-3xl font-bold tabular-nums leading-none tracking-tight sm:mt-6 sm:text-4xl ${
                it.sorot ? "text-amber-600" : "text-slate-900"
              }`}
            >
              <span aria-hidden="true">{angka(it.nilai)}</span>
              <span className="sr-only">{angkaAkhir(it.nilai)}</span>
            </p>
            <p className="mt-2 text-[13px] font-medium leading-snug text-slate-600 sm:mt-3 sm:text-sm">{it.label}</p>
            {it.catatan && <p className="mt-0.5 text-xs leading-snug text-slate-400">{it.catatan}</p>}
            {it.persen !== undefined && (
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100" role="presentation">
                <div className={`h-full rounded-full ${w.bar}`} style={{ width: `${Math.max(it.persen > 0 ? 3 : 0, it.persen) * p}%` }} />
              </div>
            )}
          </>
        );

        const kelas = it.utama
          ? `relative block overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 p-6 text-white shadow-[0_24px_50px_-24px_rgba(0,56,243,.8)] ${span} ${
              it.aktif ? "ring-4 ring-blue-300/70" : ""
            }`
          : `relative block overflow-hidden rounded-3xl border border-white bg-white/75 p-4 shadow-[0_14px_40px_-24px_rgba(11,27,77,.4)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-[0_22px_44px_-24px_rgba(11,27,77,.45)] sm:p-6 ${span} ${
              it.aktif ? "bg-white ring-2 ring-blue-500" : ""
            }`;
        const fokus = "outline-none focus-visible:ring-4 focus-visible:ring-blue-500/25";

        if (it.onKlik) {
          return (
            <button key={`${it.label}-${i}`} type="button" onClick={it.onKlik} aria-pressed={!!it.aktif} className={`${kelas} w-full text-left ${fokus}`}>
              {isi}
            </button>
          );
        }
        return it.href ? (
          <Link key={`${it.label}-${i}`} href={it.href} className={`${kelas} ${fokus}`}>
            {isi}
          </Link>
        ) : (
          <div key={`${it.label}-${i}`} className={kelas}>
            {isi}
          </div>
        );
      })}
    </div>
  );
}
