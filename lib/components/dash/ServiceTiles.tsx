import Link from "next/link";
import { ArrowUpRight, CalendarDays, FilePlus2, Trophy } from "lucide-react";

const tiles = [
  {
    href: "/pinjam",
    icon: FilePlus2,
    title: "Peminjaman sarpras",
    desc: "Ajukan pemakaian ruangan atau fasilitas sekolah lengkap dengan proposal. Statusnya bisa dipantau kapan saja.",
    cta: "Ajukan peminjaman",
  },
  {
    href: "/kurasi",
    icon: Trophy,
    title: "Kurasi prestasi",
    desc: "Punya prestasi lomba? Isi data dan unggah buktinya untuk dikurasi oleh pihak sekolah.",
    cta: "Ajukan kurasi",
  },
  {
    href: "/daftar",
    icon: CalendarDays,
    title: "Daftar & jadwal",
    desc: "Lihat daftar pengajuan beserta statusnya, dan cek ruangan mana yang sedang dipakai.",
    cta: "Lihat daftar",
  },
];

export default function ServiceTiles() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {tiles.map(({ href, icon: Icon, title, desc, cta }) => (
        <Link
          key={href}
          href={href}
          className="group flex flex-col rounded-2xl border border-white bg-white/70 p-6 shadow-[0_14px_40px_-22px_rgba(11,27,77,.35)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white/90 hover:shadow-[0_22px_48px_-22px_rgba(0,56,243,.4)]"
        >
          <div className="flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-blue-600 transition group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
              <Icon size={20} />
            </span>
            <ArrowUpRight size={18} className="text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600" />
          </div>
          <h3 className="mt-5 text-base font-semibold tracking-tight text-slate-900">{title}</h3>
          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-500">{desc}</p>
          <p className="mt-5 text-sm font-semibold text-blue-600">{cta}</p>
        </Link>
      ))}
    </div>
  );
}
