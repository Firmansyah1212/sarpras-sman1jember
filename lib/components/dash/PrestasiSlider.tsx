"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Medal, Pause, Play } from "lucide-react";
import { labelBidang, labelTingkat, nadaCapaian, namaPublik, tampilCapaian, type NadaCapaian } from "@/lib/prestasi-config";
import { formatTanggal } from "@/lib/bk-config";
import type { KartuPrestasi } from "@/lib/prestasi";

const JEDA_OTOMATIS_MS = 4800;

// Warna cahaya tiap kartu mengikuti capaian
const WARNA: Record<NadaCapaian, { a: string; b: string; teks: string }> = {
  emas: { a: "rgba(251,191,36,.55)", b: "rgba(249,115,22,.30)", teks: "#fde68a" },
  perak: { a: "rgba(148,163,184,.50)", b: "rgba(99,102,241,.28)", teks: "#e2e8f0" },
  perunggu: { a: "rgba(251,146,60,.50)", b: "rgba(190,60,30,.30)", teks: "#fed7aa" },
  harapan: { a: "rgba(56,189,248,.50)", b: "rgba(37,99,235,.30)", teks: "#bae6fd" },
  lain: { a: "rgba(52,211,153,.48)", b: "rgba(20,184,166,.28)", teks: "#a7f3d0" },
};

function Kartu({ k }: { k: KartuPrestasi }) {
  const w = WARNA[nadaCapaian(k.capaian)];
  const c = tampilCapaian(k.capaian);
  const tinggi = k.tingkat === "internasional" || k.tingkat === "nasional";

  return (
    <article
      className="group relative flex min-h-[27rem] w-[80%] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] bg-[#0a0f1f] p-6 text-white shadow-[0_14px_24px_-16px_rgba(15,23,42,.5)] ring-1 ring-white/10 transition duration-500 hover:-translate-y-1 sm:w-[19.5rem] sm:p-7"
    >
      {/* cahaya latar */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full blur-3xl" style={{ background: w.a }} />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full blur-3xl" style={{ background: w.b }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,.07),transparent_32%)]" />

      <div className="relative flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold backdrop-blur ${tinggi ? "bg-white/20 text-white" : "bg-white/10 text-white/80"}`}>
          {labelTingkat(k.tingkat)}
        </span>
        <span className="text-[11px] font-medium text-white/55">{labelBidang(k.bidang)}</span>
      </div>

      {/* capaian: angka besar */}
      <div className="relative mt-8 flex-1">
        {c.panjang ? (
          <>
            <Medal size={34} style={{ color: w.teks }} />
            {c.kecil && <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/60">{c.kecil}</p>}
            <p className={`mt-1 font-display font-semibold leading-[1.05] tracking-tight ${c.besar.length > 12 ? "text-3xl" : "text-5xl"}`} style={{ color: w.teks }}>
              {c.besar}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/60">{c.kecil}</p>
            <p
              className="font-display text-[8.5rem] font-semibold leading-[0.85] tracking-tighter"
              style={{ backgroundImage: `linear-gradient(to bottom, #ffffff, ${w.teks})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}
            >
              {c.besar}
            </p>
          </>
        )}
      </div>

      <div className="relative mt-6">
        <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-white [-webkit-box-orient:vertical] [-webkit-line-clamp:3] [display:-webkit-box] overflow-hidden">
          {k.nama_lomba}
        </h3>
        <p className="mt-3 text-sm font-medium text-white/90">{namaPublik(k.nama)}</p>
        <p className="mt-0.5 text-xs text-white/50">
          Kelas {k.kelas} · {formatTanggal(k.tanggal_lomba)}
        </p>
      </div>
    </article>
  );
}

export default function PrestasiSlider({ kartu }: { kartu: KartuPrestasi[] }) {
  const lajur = useRef<HTMLDivElement>(null);
  const [aktif, setAktif] = useState(0);
  const [dijeda, setDijeda] = useState(false); // dijeda sementara (hover / sentuh / fokus)
  const [berhenti, setBerhenti] = useState(false); // dihentikan pengguna lewat tombol
  const [kurangiGerak, setKurangiGerak] = useState(false);
  const timerSentuh = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setKurangiGerak(mq.matches);
    const f = () => setKurangiGerak(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  const keIndeks = useCallback((i: number) => {
    const el = lajur.current;
    if (!el || !el.children[i]) return;
    const awal = (el.children[0] as HTMLElement).offsetLeft;
    el.scrollTo({ left: (el.children[i] as HTMLElement).offsetLeft - awal, behavior: "smooth" });
  }, []);

  const geser = useCallback(
    (arah: 1 | -1) => {
      const n = kartu.length;
      keIndeks((aktif + arah + n) % n);
    },
    [aktif, kartu.length, keIndeks]
  );

  // indeks aktif mengikuti posisi gulir (juga saat digeser dengan jari/mouse)
  const saatGulir = useCallback(() => {
    const el = lajur.current;
    if (!el || el.children.length < 2) return;
    const langkah = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
    const maks = el.scrollWidth - el.clientWidth;
    const i = el.scrollLeft >= maks - 4 ? el.children.length - 1 : Math.round(el.scrollLeft / langkah);
    setAktif(Math.max(0, Math.min(el.children.length - 1, i)));
  }, []);

  const jalan = !berhenti && !dijeda && !kurangiGerak && kartu.length > 1;

  // geser otomatis; berulang dari awal setelah kartu terakhir
  useEffect(() => {
    if (!jalan) return;
    const t = setTimeout(() => geser(1), JEDA_OTOMATIS_MS);
    return () => clearTimeout(t);
  }, [jalan, aktif, geser]);

  const jedaSentuh = () => {
    setDijeda(true);
    if (timerSentuh.current) clearTimeout(timerSentuh.current);
    timerSentuh.current = setTimeout(() => setDijeda(false), 6000);
  };
  useEffect(() => () => void (timerSentuh.current && clearTimeout(timerSentuh.current)), []);

  const navBtn =
    "hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900 disabled:opacity-40 sm:flex";

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Sorotan prestasi siswa">
      <style>{`@keyframes prestasi-isi{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>

      <div
        ref={lajur}
        onScroll={saatGulir}
        onMouseEnter={() => setDijeda(true)}
        onMouseLeave={() => setDijeda(false)}
        onFocus={() => setDijeda(true)}
        onBlur={() => setDijeda(false)}
        onTouchStart={jedaSentuh}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-8 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {kartu.map((k) => (
          <Kartu key={k.id} k={k} />
        ))}
      </div>

      {/* kontrol ala Apple: titik berubah jadi pil yang terisi, tombol jeda, panah */}
      <div className="mt-1 flex items-center justify-center gap-3">
        <button type="button" onClick={() => geser(-1)} aria-label="Sebelumnya" className={navBtn}>
          <ChevronLeft size={18} />
        </button>

        <div className="flex items-center gap-3 rounded-full bg-slate-200/70 px-4 py-2.5 backdrop-blur">
          <div className="flex items-center gap-2" role="tablist" aria-label="Pilih kartu">
            {kartu.map((k, i) => {
              const on = i === aktif;
              return (
                <button
                  key={k.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-label={`Kartu ${i + 1} dari ${kartu.length}`}
                  onClick={() => keIndeks(i)}
                  className={`relative h-2 overflow-hidden rounded-full bg-slate-400/60 transition-all duration-300 ${on ? "w-9" : "w-2 hover:bg-slate-500/70"}`}
                >
                  {on && (
                    <span
                      className="absolute inset-0 origin-left rounded-full bg-slate-800"
                      style={
                        jalan
                          ? { animation: `prestasi-isi ${JEDA_OTOMATIS_MS}ms linear forwards` }
                          : { transform: "scaleX(1)" }
                      }
                    />
                  )}
                </button>
              );
            })}
          </div>
          {!kurangiGerak && kartu.length > 1 && (
            <button
              type="button"
              onClick={() => setBerhenti((b) => !b)}
              aria-label={berhenti ? "Putar otomatis" : "Jeda geser otomatis"}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-white transition hover:bg-slate-700"
            >
              {berhenti ? <Play size={9} fill="currentColor" /> : <Pause size={9} fill="currentColor" />}
            </button>
          )}
        </div>

        <button type="button" onClick={() => geser(1)} aria-label="Berikutnya" className={navBtn}>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
