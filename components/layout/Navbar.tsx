"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  LayoutDashboard,
  CalendarDays,
  FilePlus2,
  ShieldCheck,
  LogIn,
  ArrowRight,
  Settings,
  Boxes,
  ClipboardCheck,
  Trophy,
  Clock3,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import type { Pengaturan } from "@/lib/pengaturan-config";

const menus = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Ajukan Peminjaman", href: "/pinjam", icon: FilePlus2 },
  { title: "Daftar Peminjaman", href: "/daftar", icon: CalendarDays },
  { title: "Ajukan Kurasi", href: "/kurasi", icon: Trophy },
];

// Hanya untuk admin yang sudah login (pengunjung memakai tombol Login di pojok kanan atas)
const panelAdminMenu = { title: "Panel Admin", href: "/admin", icon: ShieldCheck };

// Hanya tampil untuk admin
const adminMenus = [
  { title: "Inventaris", href: "/admin/inventaris", icon: Boxes },
  { title: "Data Kurasi", href: "/admin/kurasi", icon: ClipboardCheck },
  { title: "Pengaturan Sekolah", href: "/admin/pengaturan", icon: Settings },
];

// Akun BK hanya melihat menu ini
const bkMenus = [{ title: "Panel BK", href: "/admin/bk", icon: Clock3 }];

// Menu Prestasi (akun Prestasi dan akun admin penuh)
const prestasiMenus = [{ title: "Prestasi", href: "/admin/prestasi", icon: Trophy }];

// Gerakan pegas untuk pil abu-abu yang mengikuti kursor
const spring = { type: "spring", stiffness: 520, damping: 38, mass: 0.8 } as const;
// Kurva halus untuk panel yang turun/naik
const smooth = [0.22, 1, 0.36, 1] as const;

function initials(nama: string) {
  return (
    nama
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "SP"
  );
}

interface Props {
  pengaturan: Pengaturan;
  isAdmin: boolean;
  isBk?: boolean;
  isPrestasi?: boolean;
  sudahLogin?: boolean;
  panelHref?: string;
}

export default function Navbar({ pengaturan, isAdmin, isBk = false, isPrestasi = false, sudahLogin = false, panelHref = "/admin" }: Props) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [hover, setHover] = useState(false); // mouse sedang di atas header
  const [pinned, setPinned] = useState(false); // dibuka lewat klik/ketuk
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const show = hover || pinned;
  const menuKhusus = [...(isBk ? bkMenus : []), ...(isPrestasi ? prestasiMenus : [])];
  const allMenus = isAdmin ? [...menus, panelAdminMenu, ...adminMenus, ...menuKhusus] : menuKhusus.length > 0 ? menuKhusus : menus;

  const isActive = (href: string) => {
    // "/" dan "/admin" hanya aktif jika persis sama
    if (href === "/" || href === "/admin") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Tutup menu setelah pindah halaman
  useEffect(() => {
    setHover(false);
    setPinned(false);
    setHoveredItem(null);
  }, [pathname]);

  // Tutup saat menekan Escape atau mengetuk di luar header
  useEffect(() => {
    if (!show) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHover(false);
        setPinned(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setHover(false);
        setPinned(false);
      }
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [show]);

  useEffect(() => {
    return () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    };
  }, []);

  // Hanya mouse yang memicu hover (layar sentuh memakai tombol)
  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setHover(true);
  };
  const onPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    // jeda singkat supaya menu tidak berkedip saat kursor bergeser sedikit
    leaveTimer.current = setTimeout(() => {
      setHover(false);
      setHoveredItem(null);
    }, 180);
  };

  return (
    <MotionConfig reducedMotion="user">
      <header
        ref={headerRef}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        className="sticky top-0 z-40 border-b border-white/10 bg-gradient-to-r from-[#040813]/85 via-[#0b1d45]/80 to-[#040813]/85 shadow-[0_10px_30px_-12px_rgba(2,6,23,.55)] backdrop-blur-2xl backdrop-saturate-150 print:hidden"
      >
        {/* kilau kaca di bagian atas dan garis biru tipis di tepi bawah */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[.08] via-transparent to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-300/60 to-transparent" />

        {/* ===== Baris utama: tombol (HP) | logo + nama di tengah | tahun pelajaran ===== */}
        <div className="mx-auto grid h-[72px] w-full max-w-[1504px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center">
            <button
              type="button"
              onClick={() => setPinned((v) => !v)}
              aria-label={show ? "Tutup menu" : "Buka menu"}
              aria-expanded={show}
              aria-controls="menu-utama"
              className="-ml-1 rounded-xl p-2 text-white/80 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              {show ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <Link href="/" className="flex min-w-0 items-center justify-center gap-2.5 sm:gap-3">
            {pengaturan.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pengaturan.logo_url}
                alt={`Logo ${pengaturan.nama_sekolah}`}
                className="h-10 w-10 shrink-0 rounded-2xl border border-white/30 bg-white object-contain p-1 shadow-md shadow-black/30 sm:h-11 sm:w-11"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-sm font-black tracking-tight text-white shadow-sm sm:h-11 sm:w-11">
                {initials(pengaturan.nama_sekolah)}
              </div>
            )}
            <div className="min-w-0">
              <p className="line-clamp-2 font-display text-[13px] font-bold leading-tight tracking-tight text-white sm:truncate sm:text-[15px]">
                Sistem Informasi {pengaturan.nama_sekolah}
              </p>
              <p className="mt-0.5 hidden truncate text-[10px] font-semibold uppercase tracking-[.16em] text-white/45 sm:block">
                Sarpras · Inventaris · Kurasi Prestasi
              </p>
            </div>
          </Link>

          <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-3">
            <div className="hidden shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white/75 backdrop-blur md:flex">
              <CalendarDays size={15} className="text-blue-200" />
              <span className="hidden xl:inline">Tahun Pelajaran</span>
              <span className="text-white">{pengaturan.tahun_pelajaran}</span>
            </div>

            {sudahLogin ? (
              <Link
                href={panelHref}
                className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/10 py-1.5 pl-1.5 pr-3.5 text-[13px] font-semibold text-white outline-none backdrop-blur transition hover:border-white/25 hover:bg-white/20 focus-visible:ring-4 focus-visible:ring-blue-500/20"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm shadow-black/30">
                  <ShieldCheck size={15} />
                </span>
                Panel
              </Link>
            ) : pathname.startsWith("/admin/login") ? null : (
              <Link
                href="/admin/login"
                className="group relative inline-flex shrink-0 items-center gap-2 overflow-hidden rounded-full bg-white py-2 pl-3.5 pr-3.5 text-[13px] font-semibold text-slate-900 sm:pr-3 shadow-[0_8px_20px_-8px_rgba(147,197,253,.55)] outline-none ring-1 ring-white/70 transition duration-300 hover:-translate-y-0.5 hover:bg-[#f3ec9a] hover:text-blue-900 hover:shadow-[0_10px_24px_-8px_rgba(243,236,154,.7)] hover:ring-[#f3ec9a] focus-visible:ring-4 focus-visible:ring-blue-500/30 active:translate-y-0 sm:pl-4"
              >
                <LogIn size={15} className="shrink-0 opacity-90" />
                <span>Login</span>
                <span className="hidden h-5 w-5 items-center justify-center rounded-full bg-slate-900/10 sm:flex transition duration-300 group-hover:translate-x-0.5 group-hover:bg-white/25">
                  <ArrowRight size={12} />
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* ===== Gagang kecil di tengah bawah header (desktop) =====
            Petunjuk bahwa ada menu tersembunyi, sekaligus tombol untuk
            membuka/menutup lewat klik atau keyboard. */}
        <button
          type="button"
          onClick={() => setPinned((v) => !v)}
          aria-label={show ? "Tutup menu" : "Buka menu"}
          aria-expanded={show}
          aria-controls="menu-utama"
          className="absolute bottom-0 left-1/2 z-10 hidden h-6 w-11 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#0b1530] text-white/60 shadow-md shadow-black/30 outline-none transition-colors hover:border-blue-300/60 hover:text-blue-200 focus-visible:ring-4 focus-visible:ring-blue-500/20 lg:flex"
        >
          <motion.span animate={{ rotate: show ? 180 : 0 }} transition={{ duration: 0.3, ease: smooth }}>
            <ChevronDown size={15} />
          </motion.span>
        </button>

        {/* ===== Panel menu: turun halus saat kursor diarahkan ke header =====
            Melayang di atas konten (absolute), jadi halaman tidak bergeser. */}
        <AnimatePresence>
          {show && (
            <motion.nav
              id="menu-utama"
              key="menu-utama"
              aria-label="Menu utama"
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28, ease: smooth }}
              className="absolute inset-x-0 top-full border-b border-white/10 bg-gradient-to-b from-[#0a1430]/90 to-[#050914]/90 shadow-[0_26px_50px_rgba(2,6,23,.4)] backdrop-blur-2xl backdrop-saturate-150"
            >
              <motion.div
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.045, delayChildren: 0.06 } } }}
                onPointerLeave={() => setHoveredItem(null)}
                className="mx-auto flex w-full max-w-[1504px] flex-col gap-1 px-4 pb-4 pt-3 sm:px-6 lg:flex-row lg:flex-wrap lg:items-center lg:justify-center lg:gap-1.5 lg:px-8 lg:pb-5 lg:pt-4"
              >
                {allMenus.map((menu) => {
                  const Icon = menu.icon;
                  const active = isActive(menu.href);
                  const isHovered = hoveredItem === menu.href && !active;

                  return (
                    <motion.div
                      key={menu.href}
                      variants={{
                        hidden: { opacity: 0, y: -8 },
                        show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: smooth } },
                      }}
                      whileTap={{ scale: 0.97 }}
                      className="shrink-0"
                    >
                      <Link
                        href={menu.href}
                        aria-current={active ? "page" : undefined}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setHoveredItem(menu.href)}
                        onFocus={() => setHoveredItem(menu.href)}
                        onBlur={() => setHoveredItem(null)}
                        className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-blue-500/40 lg:inline-flex lg:gap-2 lg:px-4 lg:py-2.5 ${
                          active ? "text-white" : isHovered ? "text-white" : "text-white/60"
                        }`}
                      >
                        {/* pil abu-abu yang meluncur mengikuti kursor */}
                        <AnimatePresence>
                          {isHovered && (
                            <motion.span
                              layoutId="menu-hover"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ ...spring, opacity: { duration: 0.15 } }}
                              className="absolute inset-0 rounded-xl bg-white/10"
                            />
                          )}
                        </AnimatePresence>

                        {/* menu aktif */}
                        {active && (
                          <span className="absolute inset-0 rounded-xl bg-blue-600 shadow-md shadow-blue-600/30" />
                        )}

                        <Icon
                          size={17}
                          className={`relative z-10 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 ${
                            active ? "text-white" : "text-white/45 group-hover:text-blue-200"
                          }`}
                        />
                        <span className="relative z-10">{menu.title}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}
