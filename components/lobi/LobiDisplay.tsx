"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { CalendarCheck, DoorOpen, Maximize, Minimize, WifiOff } from "lucide-react";
import { getDataLobi, type DataLobi } from "@/lib/actions-lobi";
import { longLabel, wibSekarang } from "@/lib/kalender";
import { bagiHalaman, durasiTeks, persenBerjalan, ruanganAktif, susunHariIni, type BarisLobi } from "@/lib/lobi";
import { roomTheme } from "@/components/calendar/roomTheme";
import { useBaseUrl } from "@/components/inventaris/useBaseUrl";

// Layar dirancang pada kanvas tetap 1920x1080 lalu diskalakan agar pas di TV atau monitor apa pun.
const W = 1920;
const H = 1080;
const PER_HALAMAN = 6;
const POLL_MS = 60_000; // ambil data baru tiap 1 menit
const PUTAR_MS = 12_000; // ganti halaman tiap 12 detik jika jadwal lebih dari 6
const RELOAD_MS = 6 * 60 * 60 * 1000; // muat ulang halaman tiap 6 jam (menangkap pembaruan situs)

const STATUS = {
  berlangsung: { label: "Sedang berlangsung", chip: "bg-emerald-400/15 text-emerald-300 ring-emerald-300/30" },
  akan: { label: "Akan dimulai", chip: "bg-blue-400/15 text-blue-200 ring-blue-300/25" },
  selesai: { label: "Selesai", chip: "bg-white/5 text-slate-400 ring-white/10" },
} as const;

function Baris({ b, nowMenit }: { b: BarisLobi; nowMenit: number }) {
  const t = roomTheme(b.ruangan);
  const detail = [b.kelas, b.keperluan].filter(Boolean).join(" · ");
  const pct = persenBerjalan(b.mulaiMenit, b.selesaiMenit, nowMenit);

  return (
    <div
      className={`relative flex h-[108px] shrink-0 items-center gap-8 overflow-hidden rounded-[28px] border px-9 ${
        b.status === "berlangsung"
          ? "border-emerald-400/40 bg-emerald-400/[.07] shadow-[0_0_70px_rgba(52,211,153,.14)]"
          : b.status === "akan"
          ? "border-white/10 bg-white/[.04]"
          : "border-white/5 bg-white/[.02] opacity-45"
      }`}
    >
      <span className={`absolute inset-y-5 left-0 w-1.5 rounded-r-full ${t.bar}`} />

      <div className="w-[190px] shrink-0">
        <p className="font-display text-[40px] font-semibold leading-none tabular-nums">{b.jam_mulai}</p>
        <p className="mt-2 text-[19px] tabular-nums text-slate-400">s.d. {b.jam_selesai}</p>
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-3 truncate font-display text-[34px] font-semibold leading-tight">
          <DoorOpen size={30} className="shrink-0 text-slate-400" />
          <span className="truncate">{b.ruangan}</span>
        </p>
        {detail && <p className="mt-1.5 truncate text-[20px] text-slate-400">{detail}</p>}
      </div>

      <div className="w-[270px] shrink-0 text-right">
        <span className={`inline-flex items-center gap-2.5 rounded-full px-5 py-2 text-[18px] font-semibold ring-1 ring-inset ${STATUS[b.status].chip}`}>
          {b.status === "berlangsung" && (
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
            </span>
          )}
          {STATUS[b.status].label}
        </span>
        {b.status === "berlangsung" && (
          <p className="mt-2 text-[18px] text-emerald-200/80">Selesai dalam {durasiTeks(b.selesaiMenit - nowMenit)}</p>
        )}
        {b.status === "akan" && (
          <p className="mt-2 text-[18px] text-slate-400">Mulai dalam {durasiTeks(b.mulaiMenit - nowMenit)}</p>
        )}
      </div>

      {b.status === "berlangsung" && (
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/10">
          <div className="h-full bg-emerald-400 transition-[width] duration-1000" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

export default function LobiDisplay({ initial }: { initial: DataLobi }) {
  const base = useBaseUrl();
  const [data, setData] = useState(initial);
  const [nowMs, setNowMs] = useState(initial.serverTime);
  const [online, setOnline] = useState(true);
  const [lastOk, setLastOk] = useState(initial.serverTime);
  const [pageIdx, setPageIdx] = useState(0);
  const [stage, setStage] = useState({ scale: 1, x: 0, y: 0, ready: false });
  const [idle, setIdle] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  // selisih jam perangkat dengan jam server, supaya jam di layar benar walau jam TV keliru
  const offsetRef = useRef(0);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const d = await getDataLobi();
      offsetRef.current = d.serverTime - Date.now();
      setData(d);
      setNowMs(d.serverTime);
      setLastOk(d.serverTime);
      setOnline(true);
    } catch {
      setOnline(false); // tetap tampilkan data terakhir, jangan kosongkan layar
    }
  }, []);

  // jam berdetak tiap detik
  useEffect(() => {
    offsetRef.current = initial.serverTime - Date.now();
    const id = setInterval(() => setNowMs(Date.now() + offsetRef.current), 1000);
    return () => clearInterval(id);
  }, [initial.serverTime]);

  // ambil data baru berkala + muat ulang halaman tiap beberapa jam
  useEffect(() => {
    const poll = setInterval(refresh, POLL_MS);
    const reload = setTimeout(() => window.location.reload(), RELOAD_MS);
    return () => {
      clearInterval(poll);
      clearTimeout(reload);
    };
  }, [refresh]);

  const wib = wibSekarang(nowMs);

  // ganti hari (lewat tengah malam): langsung ambil jadwal hari baru
  useEffect(() => {
    if (wib.today !== data.jadwal.today) refresh();
  }, [wib.today, data.jadwal.today, refresh]);

  // skala kanvas agar pas di layar
  useEffect(() => {
    const fit = () => {
      const s = Math.min(window.innerWidth / W, window.innerHeight / H);
      setStage({ scale: s, x: (window.innerWidth - W * s) / 2, y: (window.innerHeight - H * s) / 2, ready: true });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // layar tetap menyala (jika browser mendukung)
  useEffect(() => {
    let lock: { release?: () => Promise<void> } | null = null;
    const minta = async () => {
      try {
        lock = await (navigator as any).wakeLock?.request("screen");
      } catch {
        /* tidak didukung atau ditolak */
      }
    };
    minta();
    const onVis = () => document.visibilityState === "visible" && minta();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      lock?.release?.().catch(() => {});
    };
  }, []);

  // kursor dan tombol layar penuh hilang saat tidak digerakkan
  useEffect(() => {
    const aktif = () => {
      setIdle(false);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setIdle(true), 3000);
    };
    aktif();
    window.addEventListener("mousemove", aktif);
    window.addEventListener("keydown", aktif);
    return () => {
      window.removeEventListener("mousemove", aktif);
      window.removeEventListener("keydown", aktif);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => (e.key === "f" || e.key === "F") && toggleFullscreen();
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [toggleFullscreen]);

  // ---- data turunan ----
  const baris = useMemo(() => susunHariIni(data.jadwal.hariIni, wib.today, wib.menit), [data.jadwal.hariIni, wib.today, wib.menit]);
  const halaman = useMemo(() => bagiHalaman(baris, PER_HALAMAN), [baris]);
  const idx = Math.min(pageIdx, Math.max(0, halaman.length - 1));

  useEffect(() => {
    if (halaman.length <= 1) return;
    const id = setInterval(() => setPageIdx((i) => (i + 1) % halaman.length), PUTAR_MS);
    return () => clearInterval(id);
  }, [halaman.length]);

  const jumlah = {
    berlangsung: baris.filter((b) => b.status === "berlangsung").length,
    akan: baris.filter((b) => b.status === "akan").length,
    selesai: baris.filter((b) => b.status === "selesai").length,
  };
  const aktif = ruanganAktif(baris);

  const mendatang = useMemo(() => {
    const out: { tanggal: string; label: string; items: typeof data.jadwal.mendatang[number]["items"] }[] = [];
    let sisa = 5;
    for (const g of data.jadwal.mendatang) {
      if (sisa <= 0 || out.length >= 3) break;
      out.push({ tanggal: g.tanggal, label: g.label, items: g.items.slice(0, sisa) });
      sisa -= Math.min(sisa, g.items.length);
    }
    return out;
  }, [data.jadwal.mendatang]);

  const inisial = data.namaSekolah.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "SP";

  return (
    <div className={`fixed inset-0 overflow-hidden bg-[#050a16] text-white ${idle ? "cursor-none" : ""}`}>
      <div
        style={{ width: W, height: H, transform: `translate(${stage.x}px, ${stage.y}px) scale(${stage.scale})`, transformOrigin: "top left", opacity: stage.ready ? 1 : 0 }}
        className="absolute left-0 top-0 overflow-hidden transition-opacity duration-500"
      >
        {/* latar */}
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_85%_-10%,rgba(37,99,235,.28),transparent),radial-gradient(ellipse_60%_55%_at_0%_105%,rgba(99,102,241,.20),transparent)]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.025)_1px,transparent_1px)] bg-[size:64px_64px]" />

        <div className="relative flex h-full flex-col px-16 pb-6 pt-8">
          {/* ===== Kepala ===== */}
          <header className="flex h-[120px] shrink-0 items-center justify-between">
            <div className="flex items-center gap-6">
              {data.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={data.logoUrl} alt="" className="h-[84px] w-[84px] rounded-[24px] bg-white object-contain p-2" />
              ) : (
                <div className="flex h-[84px] w-[84px] items-center justify-center rounded-[24px] bg-blue-600 font-display text-[30px] font-bold">{inisial}</div>
              )}
              <div>
                <p className="font-display text-[38px] font-semibold leading-tight">Sistem Informasi {data.namaSekolah}</p>
                <p className="mt-1 text-[19px] font-semibold uppercase tracking-[.24em] text-blue-300">Jadwal penggunaan sarana dan prasarana</p>
              </div>
            </div>

            <div className="text-right">
              <p className="font-display text-[72px] font-semibold leading-none tabular-nums">{wib.jam}</p>
              <p className="mt-2 text-[24px] text-slate-300">{longLabel(wib.today)} · WIB</p>
            </div>
          </header>

          {/* ===== Isi ===== */}
          <main className="mt-6 grid min-h-0 flex-1 grid-cols-[1fr_600px] grid-rows-[minmax(0,1fr)] gap-10">
            {/* Kiri: jadwal hari ini */}
            <section className="flex min-h-0 flex-col">
              <div className="mb-4 flex h-[52px] shrink-0 items-center justify-between">
                <h2 className="font-display text-[34px] font-semibold">Hari ini</h2>
                <div className="flex items-center gap-4 text-[19px] font-medium">
                  <span className="text-emerald-300">{jumlah.berlangsung} berlangsung</span>
                  <span className="text-blue-200">{jumlah.akan} akan datang</span>
                  <span className="text-slate-500">{jumlah.selesai} selesai</span>
                  {halaman.length > 1 && (
                    <span className="ml-3 flex items-center gap-2" aria-hidden="true">
                      {halaman.map((_, i) => (
                        <span key={i} className={`h-2.5 rounded-full transition-all ${i === idx ? "w-8 bg-white" : "w-2.5 bg-white/25"}`} />
                      ))}
                    </span>
                  )}
                </div>
              </div>

              {baris.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-[32px] border border-dashed border-white/15 text-center">
                  <CalendarCheck size={76} className="text-emerald-300/80" />
                  <p className="mt-6 font-display text-[42px] font-semibold">Tidak ada penggunaan ruangan hari ini</p>
                  <p className="mt-3 text-[23px] text-slate-400">Belum ada peminjaman yang disetujui untuk hari ini.</p>
                </div>
              ) : (
                <div className="relative flex-1">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className="absolute inset-0 flex flex-col gap-3"
                    >
                      {(halaman[idx] ?? []).map((b) => (
                        <Baris key={b.id} b={b} nowMenit={wib.menit} />
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}
            </section>

            {/* Kanan: ringkasan */}
            <aside className="flex min-h-0 flex-col gap-5">
              <div className="shrink-0 rounded-[32px] border border-white/10 bg-white/[.04] p-6">
                <p className="text-[18px] font-semibold uppercase tracking-[.2em] text-emerald-300">Sedang digunakan</p>
                <div className="mt-2 flex items-end gap-4">
                  <span className="font-display text-[72px] font-semibold leading-none tabular-nums">{aktif.length}</span>
                  <span className="pb-1.5 text-[24px] text-slate-300">ruangan</span>
                </div>
                <div className="mt-3 flex min-h-[40px] flex-wrap gap-2.5">
                  {aktif.slice(0, 4).map((r) => (
                    <span key={r} className="rounded-xl bg-emerald-400/10 px-4 py-1 text-[19px] font-medium text-emerald-200 ring-1 ring-inset ring-emerald-300/20">{r}</span>
                  ))}
                  {aktif.length > 4 && <span className="py-1 text-[19px] text-slate-400">+{aktif.length - 4} lainnya</span>}
                  {aktif.length === 0 && <span className="py-1 text-[19px] text-slate-500">Tidak ada yang sedang digunakan</span>}
                </div>
              </div>

              <div className="relative min-h-0 flex-1 overflow-hidden rounded-[32px] border border-white/10 bg-white/[.04] p-6">
                <p className="text-[18px] font-semibold uppercase tracking-[.2em] text-blue-300">Jadwal mendatang</p>
                {mendatang.length === 0 ? (
                  <p className="mt-4 text-[22px] text-slate-500">Belum ada jadwal mendatang.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {mendatang.map((g) => (
                      <div key={g.tanggal}>
                        <p className="text-[21px] font-semibold leading-[1.25] text-blue-200">{g.label}</p>
                        <ul className="mt-1.5 space-y-1.5">
                          {g.items.map((it) => (
                            <li key={it.id} className="flex items-baseline gap-4 text-[22px] leading-[1.25]">
                              <span className="w-[170px] shrink-0 tabular-nums text-slate-400">{it.jam_mulai} – {it.jam_selesai}</span>
                              <span className="truncate text-white">{it.ruangan}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0a1124] to-transparent" />
              </div>

              <div className="flex shrink-0 items-center gap-6 rounded-[32px] border border-white/10 bg-white/[.04] p-5">
                <div className="shrink-0 rounded-2xl bg-white p-2.5">
                  {base ? <QRCodeSVG value={`${base}/pinjam`} size={132} level="M" marginSize={0} fgColor="#0b1426" bgColor="#ffffff" /> : <div className="h-[132px] w-[132px]" />}
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[26px] font-semibold leading-tight">Ingin meminjam ruangan?</p>
                  <p className="mt-1.5 text-[19px] leading-snug text-slate-400">Pindai QR untuk mengajukan peminjaman dari HP kamu.</p>
                </div>
              </div>
            </aside>
          </main>

          {/* ===== Kaki ===== */}
          <footer className="mt-5 flex h-[36px] shrink-0 items-center justify-between text-[18px] text-slate-500">
            <span className="flex items-center gap-3">
              {online ? (
                <>
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  Diperbarui {wibSekarang(lastOk).jam} WIB
                </>
              ) : (
                <span className="flex items-center gap-2 text-amber-300">
                  <WifiOff size={18} /> Koneksi terputus. Menampilkan data terakhir ({wibSekarang(lastOk).jam})
                </span>
              )}
            </span>
            <span>Tahun Pelajaran {data.tahunPelajaran}</span>
          </footer>
        </div>
      </div>

      {/* tombol layar penuh: muncul saat mouse digerakkan */}
      <button
        type="button"
        onClick={toggleFullscreen}
        aria-label="Layar penuh"
        className={`absolute right-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20 ${idle ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        {fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
        {fullscreen ? "Keluar layar penuh" : "Layar penuh (F)"}
      </button>
    </div>
  );
}
