"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarDays, FilePlus2, ShieldCheck, Settings, X, ArrowUpRight } from "lucide-react";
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

function initials(nama: string) {
  return nama.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "SP";
}

interface SidebarProps { isOpen: boolean; onClose: () => void; pengaturan: Pengaturan; isAdmin: boolean; }

export default function Sidebar({ isOpen, onClose, pengaturan, isAdmin }: SidebarProps) {
  const pathname = usePathname();
  const allMenus = isAdmin ? [...menus, ...adminMenus] : menus;
  return (
    <>
      {isOpen && <button aria-label="Tutup navigasi" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[278px] flex-col bg-[#111d35] text-white shadow-2xl shadow-slate-950/10 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[92px] items-center justify-between border-b border-white/10 px-6">
          <Link href="/" onClick={onClose} className="flex min-w-0 items-center gap-3">
            {pengaturan.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pengaturan.logo_url} alt={`Logo ${pengaturan.nama_sekolah}`} className="h-11 w-11 shrink-0 rounded-2xl bg-white/95 object-contain p-1 shadow-lg shadow-blue-950/30" />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-500 text-sm font-black tracking-tight shadow-lg shadow-blue-950/30">{initials(pengaturan.nama_sekolah)}</div>
            )}
            <div className="min-w-0">
              <p className="line-clamp-2 text-[14px] font-bold leading-tight tracking-tight">{pengaturan.nama_sekolah}</p>
              <p className="mt-1 text-[10px] font-semibold tracking-[.16em] text-slate-400">SI-SARPRAS</p>
            </div>
          </Link>
          <button onClick={onClose} aria-label="Tutup sidebar" className="ml-2 shrink-0 rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"><X size={19} /></button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Menu utama</p>
          <nav className="space-y-1.5">
            {allMenus.map((menu) => {
              const Icon = menu.icon;
              const exactOnly = menu.href === "/" || menu.href === "/admin"; // /admin tidak aktif saat di /admin/pengaturan
              const active = exactOnly ? pathname === menu.href : pathname === menu.href || pathname.startsWith(menu.href + "/");
              return (
                <Link key={menu.href} href={menu.href} onClick={onClose} className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all ${active ? "bg-blue-500 text-white shadow-lg shadow-blue-950/30" : "text-slate-400 hover:bg-white/[.06] hover:text-white"}`}>
                  <Icon size={18} className={active ? "text-white" : "text-slate-500 group-hover:text-blue-300"} />
                  <span>{menu.title}</span>
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-white/10 bg-white/[.05] p-4">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300"><ShieldCheck size={16} /></div>
            <p className="text-xs font-bold text-white">Layanan Sarana Sekolah</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">Kelola pengajuan dan jadwal peminjaman dalam satu sistem.</p>
            <Link href="/daftar" onClick={onClose} className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-300 hover:text-blue-200">Lihat jadwal <ArrowUpRight size={13} /></Link>
          </div>
          <p className="mt-5 text-center text-[10px] font-medium tracking-wide text-slate-600">© {new Date().getFullYear()} {pengaturan.nama_sekolah.toUpperCase()}</p>
        </div>
      </aside>
    </>
  );
}
