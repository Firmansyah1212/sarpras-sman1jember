"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  LayoutDashboard,
  CalendarDays,
  FilePlus2,
  ShieldCheck,
  Settings,
  Menu,
  X,
} from "lucide-react";
import type { Pengaturan } from "@/lib/pengaturan-config";

const menus = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Ajukan Peminjaman", href: "/pinjam", icon: FilePlus2 },
  { title: "Daftar Peminjaman", href: "/daftar", icon: CalendarDays },
  { title: "Panel Admin", href: "/admin", icon: ShieldCheck },
];

// Hanya tampil untuk admin
const adminMenus = [
  { title: "Pengaturan Sekolah", href: "/admin/pengaturan", icon: Settings },
];

// Gerakan pegas untuk pil menu yang meluncur
const spring = { type: "spring", stiffness: 520, damping: 38, mass: 0.8 } as const;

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
}

export default function Navbar({ pengaturan, isAdmin }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const allMenus = isAdmin ? [...menus, ...adminMenus] : menus;

  // Tutup menu mobile saat pindah halaman
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    // "/" dan "/admin" hanya aktif jika persis sama
    if (href === "/" || href === "/admin") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Menu desktop: pil biru meluncur ke menu aktif, pil abu mengikuti kursor
  const desktopLinks = (prefix: string) =>
    allMenus.map((menu, i) => {
      const Icon = menu.icon;
      const active = isActive(menu.href);
      const showHover = hovered === menu.href && !active;

      return (
        <motion.div
          key={menu.href}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.3, ease: "easeOut" }}
          whileTap={{ scale: 0.96 }}
          className="shrink-0"
        >
          <Link
            href={menu.href}
            aria-current={active ? "page" : undefined}
            onMouseEnter={() => setHovered(menu.href)}
            onFocus={() => setHovered(menu.href)}
            onBlur={() => setHovered(null)}
            className={`group relative inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
              active ? "text-white" : hovered === menu.href ? "text-slate-900" : "text-slate-500"
            }`}
          >
            <AnimatePresence>
              {showHover && (
                <motion.span
                  layoutId={`${prefix}-hover`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ ...spring, opacity: { duration: 0.15 } }}
                  className="absolute inset-0 rounded-xl bg-slate-100"
                />
              )}
            </AnimatePresence>

            {active && (
              <motion.span
                layoutId={`${prefix}-active`}
                transition={spring}
                className="absolute inset-0 rounded-xl bg-blue-600 shadow-md shadow-blue-600/25"
              />
            )}

            <Icon
              size={17}
              className={`relative z-10 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 ${
                active ? "text-white" : "text-slate-400 group-hover:text-blue-600"
              }`}
            />
            <span className="relative z-10">{menu.title}</span>
          </Link>
        </motion.div>
      );
    });

  // Menu mobile: muncul bergantian satu per satu
  const mobileLinks = () =>
    allMenus.map((menu) => {
      const Icon = menu.icon;
      const active = isActive(menu.href);
      return (
        <motion.div
          key={menu.href}
          variants={{
            hidden: { opacity: 0, x: -12 },
            show: { opacity: 1, x: 0 },
          }}
          whileTap={{ scale: 0.98 }}
        >
          <Link
            href={menu.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-colors duration-200 ${
              active
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon size={18} className={active ? "text-white" : "text-slate-400"} />
            {menu.title}
          </Link>
        </motion.div>
      );
    });

  return (
    <MotionConfig reducedMotion="user">
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      {/* ===== Baris utama =====
          max-w 1504px = 1440px konten + padding 2x32px, jadi tepi logo
          sejajar dengan tepi konten di bawahnya. */}
      <div className="mx-auto flex h-[72px] w-full max-w-[1504px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          {pengaturan.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pengaturan.logo_url}
              alt={`Logo ${pengaturan.nama_sekolah}`}
              className="h-11 w-11 shrink-0 rounded-2xl border border-slate-200 bg-white object-contain p-1 shadow-sm"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-sm font-black tracking-tight text-white shadow-sm">
              {initials(pengaturan.nama_sekolah)}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-[14px] font-bold leading-tight tracking-tight text-[#14213d] sm:text-[15px]">
              {pengaturan.nama_sekolah}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">
              Sistem Peminjaman Sarpras
            </p>
          </div>
        </Link>

        {/* Menu satu baris: hanya di layar sangat lebar (>= 1400px) */}
        <nav
          className="ml-4 hidden flex-1 items-center gap-1 min-[1400px]:flex"
          aria-label="Menu utama"
          onMouseLeave={() => setHovered(null)}
        >
          {desktopLinks("row1")}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 min-[1400px]:ml-0">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
            <CalendarDays size={15} className="text-blue-600" />
            <span className="hidden sm:inline">Tahun Pelajaran</span>
            <span className="text-slate-900">{pengaturan.tahun_pelajaran}</span>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            className="rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* ===== Baris kedua: menu untuk layar 1024–1399px ===== */}
      <nav
        className="hidden border-t border-slate-200/80 lg:block min-[1400px]:hidden"
        aria-label="Menu utama"
      >
        <div
          className="mx-auto flex w-full max-w-[1504px] items-center gap-1 px-8 py-2"
          onMouseLeave={() => setHovered(null)}
        >
          {desktopLinks("row2")}
        </div>
      </nav>

      {/* ===== Menu mobile / tablet (< 1024px) ===== */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            key="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-slate-200/80 bg-white lg:hidden"
            aria-label="Menu utama"
          >
            <motion.div
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } } }}
              className="space-y-1.5 px-4 pb-4 pt-3"
            >
              {mobileLinks()}
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
    </MotionConfig>
  );
}
