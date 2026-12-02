import Link from "next/link";
import { CalendarDays, FilePlus2, ListChecks, ArrowUpRight } from "lucide-react";
import { cardThemes, type CardTheme } from "./cardThemes";

const actions: {
  href: string;
  title: string;
  desc: string;
  icon: typeof FilePlus2;
  theme: CardTheme;
  tag: string;
}[] = [
  { href: "/pinjam", title: "Ajukan Peminjaman", desc: "Buat pengajuan penggunaan fasilitas sekolah.", icon: FilePlus2, theme: "blue", tag: "PENGAJUAN" },
  { href: "/daftar", title: "Daftar Peminjaman", desc: "Lihat data dan status permohonan.", icon: ListChecks, theme: "violet", tag: "DATA" },
  { href: "/daftar", title: "Jadwal Penggunaan", desc: "Periksa jadwal pemakaian ruangan.", icon: CalendarDays, theme: "teal", tag: "JADWAL" },
];

export default function QuickAction() {
  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Akses cepat</p><h2 className="mt-1 text-lg font-bold tracking-tight text-[#14213d]">Apa yang ingin kamu lakukan?</h2></div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {actions.map(({ href, title, desc, icon: Icon, theme, tag }) => {
          const t = cardThemes[theme];
          return (
            <Link
              key={title}
              href={href}
              className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl border bg-gradient-to-br via-white to-white p-4 shadow-[0_5px_24px_rgba(16,24,40,.025)] transition-all hover:-translate-y-0.5 hover:shadow-lg sm:p-5 ${t.card}`}
            >
              <span className={`absolute inset-y-4 left-0 w-[3px] rounded-r-full ${t.bar}`} />
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition-transform group-hover:scale-105 group-hover:-rotate-3 ${t.solid}`}><Icon size={21} /></div>
              <div className="min-w-0 flex-1"><p className={`text-[9px] font-bold tracking-[.16em] ${t.label}`}>{tag}</p><h3 className="mt-1 text-sm font-bold text-slate-800">{title}</h3><p className="mt-1 text-[11px] leading-relaxed text-slate-500">{desc}</p></div>
              <ArrowUpRight size={17} className={`shrink-0 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${t.arrow}`} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
