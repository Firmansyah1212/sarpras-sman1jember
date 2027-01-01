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
  ArrowRight,
  Settings,
  Boxes,
  ClipboardCheck,
  Trophy,
  GraduationCap,
  ListChecks,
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
  { title: "Cek Jurusan", label: "Jurusan", href: "/jurusan", icon: GraduationCap },
];

// Hanya untuk admin yang sudah login (pengunjung memakai tombol Login di pojok kanan atas)
const panelAdminMenu: Menu = { title: "Panel Admin", href: "/admin", icon: ShieldCheck };

// Hanya tampil untuk admin
const adminMenus: Menu[] = [
  { title: "Inventaris", href: "/admin/inventaris", icon: Boxes },
  { title: "Data Kurasi", href: "/admin/kurasi", icon: ClipboardCheck },
  { title: "Penjurusan", href: "/admin/penjurusan", icon: ListChecks },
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
  const wrapRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const menuKhusus = [...(isBk ? bkMenus : []), ...(isPrestasi ? prestasiMenus : [])];
  const allMenus: Menu[] = isAdmin ? [...menus, panelAdminMenu, ...adminMenus, ...menuKhusus] : menuKhusus.length > 0 ? menuKhusus : menus;

  // Banyak menu (admin) baru muat sebaris di layar lebar; sedikit menu muat di laptop kecil
  const banyak = allMenus.length > 5;
  const kelasTrack = banyak ? "hidden xl:flex" : "hidden lg:flex";
  const kelasBurger = banyak ? "xl:hidden" : "lg:hidden";

  const isActive = (href: string) => {
    // "/" dan "/admin" hanya aktif jika persis sama
    if (href === "/" || href === "/admin") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Di paling atas navbar transparan; setelah digulir berubah jadi kaca
  useEffect(() => {
    const cek = () => setScrolled(window.scrollY > 24);
    cek();
    window.addEventListener("scroll", cek, { passive: true });
    return () => window.removeEventListener("scroll", cek);
  }, []);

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
  // Saat menu HP terbuka, bilah selalu berbentuk kaca supaya teks terbaca
  const kaca = scrolled || open;

  return (
    <MotionConfig reducedMotion="user">
      <header ref={wrapRef} className="fixed inset-x-0 top-0 z-50 print:hidden">
        {/* latar kaca: transparan di paling atas, muncul halus saat halaman digulir */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 border-b border-white/10 bg-[#16245c]/75 shadow-[0_12px_36px_-18px_rgba(6,15,51,.7)] backdrop-blur-2xl backdrop-saturate-150 transition-opacity duration-300 ${
            kaca ? "opacity-100" : "opacity-0"
          }`}
        />

        <div className="relative mx-auto flex h-16 w-full max-w-[1360px] items-center gap-2 px-4 sm:h-[68px] sm:px-6 lg:px-8">
          {/* ===== Logo saja ===== */}
          <Link
            href="/"
            title={`Sistem Informasi ${pengaturan.nama_sekolah} · Tahun Pelajaran ${pengaturan.tahun_pelajaran}`}
            aria-label={`Sistem Informasi ${pengaturan.nama_sekolah}, ke beranda`}
            className="mr-1 flex shrink-0 items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 lg:mr-4"
          >
            {pengaturan.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pengaturan.logo_url} alt="" className="h-10 w-auto max-w-[3rem] object-contain drop-shadow-sm sm:h-11" />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white sm:h-11 sm:w-11">
                {initials(pengaturan.nama_sekolah)}
              </div>
            )}
          </Link>

          {/* ===== Menu sebaris (layar lebar) ===== */}
          <nav aria-label="Menu utama" onPointerLeave={() => setHoveredItem(null)} className={`${kelasTrack} items-center gap-0.5`}>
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
                  className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-blue-500/60 xl:px-4 ${
                    kaca
                      ? active ? "text-white" : "text-white/75 hover:text-white"
                      : active ? "text-[#0b1b4d]" : "text-[#0b1b4d]/75 hover:text-[#0b1b4d]"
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
                        className={`absolute inset-0 rounded-full ${kaca ? "bg-white/10" : "bg-white/50"}`}
                      />
                    )}
                  </AnimatePresence>
                  {active && (
                    <motion.span
                      layoutId="nav-aktif"
                      transition={spring}
                      className={`absolute inset-0 rounded-full ${kaca ? "bg-white/15" : "bg-white/80 shadow-[0_6px_14px_-8px_rgba(11,27,77,.5)]"}`}
                    />
                  )}
                  <span className="relative z-10">{menu.label ?? menu.title}</span>
                </Link>
              );
            })}
          </nav>

          {/* ===== Kanan: Login + tombol menu ===== */}
          <div className="ml-auto flex items-center gap-2">
            {tampilkanLogin && (
              <Link
                href="/admin/login"
                className={`group inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-[14px] font-semibold text-white outline-none transition duration-300 focus-visible:ring-2 focus-visible:ring-blue-400/70 ${
                  kaca ? "bg-blue-600 hover:bg-blue-500" : "bg-[#0b1b4d] hover:bg-blue-600"
                }`}
              >
                Login
                <ArrowRight size={14} className="hidden transition group-hover:translate-x-0.5 sm:block" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Tutup menu" : "Buka menu"}
              aria-expanded={open}
              aria-controls="menu-ponsel"
              className={`flex h-10 w-10 items-center justify-center rounded-full outline-none transition focus-visible:ring-2 focus-visible:ring-blue-400/70 ${kelasBurger} ${
                kaca ? "text-white hover:bg-white/15" : "text-[#0b1b4d] hover:bg-white/60"
              }`}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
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
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: smooth }}
              className={`absolute inset-x-0 top-full border-b border-white/10 bg-[#16245c]/90 shadow-[0_28px_60px_-24px_rgba(6,15,51,.9)] backdrop-blur-2xl ${kelasBurger}`}
            >
              <ul className="mx-auto grid max-w-[1360px] gap-1 p-3 sm:grid-cols-2 sm:px-6">
                {allMenus.map((menu) => {
                  const Icon = menu.icon;
                  const active = isActive(menu.href);
                  return (
                    <li key={menu.href}>
                      <Link
                        href={menu.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-white/50 ${
                          active ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon size={17} className={active ? "text-blue-200" : "text-white/45"} />
                        {menu.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <p className="mx-auto max-w-[1360px] px-7 pb-3 text-[11px] font-medium text-white/40 sm:px-9">
                Tahun Pelajaran {pengaturan.tahun_pelajaran}
              </p>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}
