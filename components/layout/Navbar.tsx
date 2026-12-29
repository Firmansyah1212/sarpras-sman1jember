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
  Menu,
  X,
} from "lucide-react";
import type { Pengaturan } from "@/lib/pengaturan-config";

type Menu = { title: string; label?: string; href: string; icon: typeof LayoutDashboard };

const menus: Menu[] = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Ajukan Peminjaman", label: "Peminjaman", href: "/pinjam", icon: FilePlus2 },
  { title: "Daftar Peminjaman", label: "Daftar", href: "/daftar", icon: CalendarDays },
  { title: "Ajukan Kurasi", label: "Kurasi", href: "/kurasi", icon: Trophy },
];

// Hanya untuk admin yang sudah login (pengunjung memakai tombol Login di pojok kanan atas)
const panelAdminMenu: Menu = { title: "Panel Admin", href: "/admin", icon: ShieldCheck };

// Hanya tampil untuk admin
const adminMenus: Menu[] = [
  { title: "Inventaris", href: "/admin/inventaris", icon: Boxes },
  { title: "Data Kurasi", href: "/admin/kurasi", icon: ClipboardCheck },
  { title: "Pengaturan Sekolah", label: "Pengaturan", href: "/admin/pengaturan", icon: Settings },
];

// Akun BK hanya melihat menu ini
const bkMenus: Menu[] = [{ title: "Panel BK", href: "/admin/bk", icon: Clock3 }];

// Menu Prestasi (akun Prestasi dan akun admin penuh)
const prestasiMenus: Menu[] = [{ title: "Prestasi", href: "/admin/prestasi", icon: Trophy }];

// Gerakan pegas untuk pil yang meluncur antar menu
const spring = { type: "spring", stiffness: 520, damping: 38, mass: 0.8 } as const;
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

export default function Navbar({ pengaturan, isAdmin, isBk = false, isPrestasi = false, sudahLogin = false }: Props) {
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const menuKhusus = [...(isBk ? bkMenus : []), ...(isPrestasi ? prestasiMenus : [])];
  const allMenus: Menu[] = isAdmin ? [...menus, panelAdminMenu, ...adminMenus, ...menuKhusus] : menuKhusus.length > 0 ? menuKhusus : menus;

  // Banyak menu (admin) baru muat sebaris di layar lebar; sedikit menu muat di laptop kecil
  const banyak = allMenus.length > 5;
  const kelasTrack = banyak ? "hidden xl:flex" : "hidden lg:flex";
  const kelasBurger = banyak ? "xl:hidden" : "lg:hidden";
  const kelasTeksMerek = banyak ? "hidden sm:block xl:hidden 2xl:block" : "hidden sm:block";

  const isActive = (href: string) => {
    // "/" dan "/admin" hanya aktif jika persis sama
    if (href === "/" || href === "/admin") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Tutup menu setelah pindah halaman
  useEffect(() => {
    setOpen(false);
    setHoveredItem(null);
  }, [pathname]);

  // Tutup saat menekan Escape atau mengetuk di luar navbar
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const tampilkanLogin = !sudahLogin && !pathname.startsWith("/admin/login");

  return (
    <MotionConfig reducedMotion="user">
      {/* Melayang tetap di atas layar (fixed), mengikuti halaman saat di-scroll */}
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4 sm:px-4 print:hidden">
        <div ref={wrapRef} className="pointer-events-auto relative w-full max-w-[1280px]">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#050b24]/90 p-1.5 pr-2 shadow-[0_24px_50px_-22px_rgba(2,6,23,.85)] ring-1 ring-black/20 backdrop-blur-2xl backdrop-saturate-150 sm:gap-3 sm:p-2 sm:pr-2.5">
            {/* ===== Merek ===== */}
            <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-full pr-2 outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:pr-3">
              {pengaturan.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={pengaturan.logo_url}
                  alt={`Logo ${pengaturan.nama_sekolah}`}
                  className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-1 sm:h-11 sm:w-11"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white sm:h-11 sm:w-11">
                  {initials(pengaturan.nama_sekolah)}
                </div>
              )}
              <div className={`min-w-0 ${kelasTeksMerek}`}>
                <p className="truncate font-display text-[13px] font-bold leading-tight tracking-tight text-white">
                  Sistem Informasi {pengaturan.nama_sekolah}
                </p>
                <p className="mt-0.5 truncate text-[11px] font-medium text-white/50">Tahun Pelajaran {pengaturan.tahun_pelajaran}</p>
              </div>
            </Link>

            {/* ===== Menu sebaris (layar lebar) ===== */}
            <nav
              aria-label="Menu utama"
              onPointerLeave={() => setHoveredItem(null)}
              className={`${kelasTrack} ml-auto items-center gap-0.5 rounded-full bg-[#c5d3f2] p-1`}
            >
              {allMenus.map((menu) => {
                const active = isActive(menu.href);
                const isHovered = hoveredItem === menu.href && !active;
                return (
                  <Link
                    key={menu.href}
                    href={menu.href}
                    title={menu.title}
                    aria-current={active ? "page" : undefined}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHoveredItem(menu.href)}
                    onFocus={() => setHoveredItem(menu.href)}
                    onBlur={() => setHoveredItem(null)}
                    className={`relative whitespace-nowrap rounded-full px-3.5 py-2.5 text-[14px] font-semibold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-blue-700/50 xl:px-4 ${
                      active ? "text-[#0b1b4d]" : "text-[#0b1b4d]/70 hover:text-[#0b1b4d]"
                    }`}
                  >
                    <AnimatePresence>
                      {isHovered && (
                        <motion.span
                          layoutId="nav-hover"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ ...spring, opacity: { duration: 0.15 } }}
                          className="absolute inset-0 rounded-full bg-white/45"
                        />
                      )}
                    </AnimatePresence>
                    {active && (
                      <motion.span
                        layoutId="nav-aktif"
                        transition={spring}
                        className="absolute inset-0 rounded-full bg-white shadow-[0_6px_14px_-6px_rgba(11,27,77,.45)]"
                      />
                    )}
                    <span className="relative z-10">{menu.label ?? menu.title}</span>
                  </Link>
                );
              })}

              {tampilkanLogin && (
                <Link
                  href="/admin/login"
                  className="group ml-0.5 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#050b24] px-5 py-2.5 text-[14px] font-semibold text-white outline-none transition hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-blue-700/60"
                >
                  Login
                  <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
                </Link>
              )}
            </nav>

            {/* ===== Layar kecil: Login + tombol menu ===== */}
            <div className={`ml-auto flex items-center gap-2 ${kelasBurger}`}>
              {tampilkanLogin && (
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-blue-900 outline-none transition hover:bg-blue-100 focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <LogIn size={15} />
                  Login
                </Link>
              )}
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? "Tutup menu" : "Buka menu"}
                aria-expanded={open}
                aria-controls="menu-ponsel"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white outline-none transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/60"
              >
                {open ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </div>

          {/* ===== Panel menu untuk layar kecil ===== */}
          <AnimatePresence>
            {open && (
              <motion.nav
                id="menu-ponsel"
                key="menu-ponsel"
                aria-label="Menu utama"
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.24, ease: smooth }}
                className={`absolute inset-x-0 top-full mt-2 origin-top rounded-[1.75rem] border border-white/10 bg-[#050b24]/90 p-2 shadow-[0_28px_60px_-24px_rgba(2,6,23,.9)] backdrop-blur-2xl ${kelasBurger}`}
              >
                <ul className="grid gap-1 sm:grid-cols-2">
                  {allMenus.map((menu) => {
                    const Icon = menu.icon;
                    const active = isActive(menu.href);
                    return (
                      <li key={menu.href}>
                        <Link
                          href={menu.href}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-white/50 ${
                            active ? "bg-white text-[#0b1b4d]" : "text-white/75 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <Icon size={17} className={active ? "text-blue-600" : "text-white/45"} />
                          {menu.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <p className="px-4 pb-2 pt-3 text-[11px] font-medium text-white/40">Tahun Pelajaran {pengaturan.tahun_pelajaran}</p>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
    </MotionConfig>
  );
}
