import Link from "next/link";
import { CheckCircle2, ClipboardCheck, Clock3, PackageX, Trophy, TriangleAlert } from "lucide-react";
import type { RingkasanAdmin } from "@/lib/ringkasan-admin";

interface Item {
  label: string;
  count: number;
  href: string;
  icon: typeof Clock3;
  tone: "amber" | "rose" | "blue";
}

const tone = {
  amber: { on: "border-amber-200 bg-amber-50/70", icon: "bg-amber-100 text-amber-600", num: "text-amber-700" },
  rose: { on: "border-rose-200 bg-rose-50/70", icon: "bg-rose-100 text-rose-600", num: "text-rose-700" },
  blue: { on: "border-blue-200 bg-blue-50/70", icon: "bg-blue-100 text-blue-600", num: "text-blue-700" },
} as const;

export default function AdminAttention({ menunggu, ringkasan }: { menunggu: number; ringkasan: RingkasanAdmin }) {
  const items: Item[] = [
    { label: "Peminjaman menunggu persetujuan", count: menunggu, href: "/admin", icon: Clock3, tone: "amber" },
  ];
  if (ringkasan.kurasiBaru !== null) {
    items.push({ label: "Pengajuan kurasi baru", count: ringkasan.kurasiBaru, href: "/admin/kurasi", icon: Trophy, tone: "blue" });
  }
  if (ringkasan.stokHabis !== null) {
    items.push({ label: "Barang habis pakai: stok habis", count: ringkasan.stokHabis, href: "/admin/inventaris/habis-pakai", icon: PackageX, tone: "rose" });
  }
  if (ringkasan.stokMenipis !== null) {
    items.push({ label: "Barang habis pakai: stok menipis", count: ringkasan.stokMenipis, href: "/admin/inventaris/habis-pakai", icon: TriangleAlert, tone: "amber" });
  }
  if (ringkasan.opnameBerjalan !== null && ringkasan.opnameBerjalan > 0) {
    items.push({ label: "Stock opname sedang berjalan", count: ringkasan.opnameBerjalan, href: "/admin/inventaris/opname", icon: ClipboardCheck, tone: "blue" });
  }

  const perluTindakan = items.filter((i) => i.count > 0).length;

  return (
    <section aria-label="Perlu tindakan" className="rounded-3xl border border-white bg-white/75 p-5 shadow-[0_14px_40px_-24px_rgba(11,27,77,.4)] backdrop-blur-md sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-slate-900">Perlu tindakan</h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Khusus admin
          </span>
        </div>
        {perluTindakan === 0 && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
            <CheckCircle2 size={14} /> Semua beres
          </span>
        )}
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {items.map((it) => {
          const on = it.count > 0;
          const t = tone[it.tone];
          const Icon = it.icon;
          return (
            <li key={it.label}>
              <Link
                href={it.href}
                className={`group flex h-full items-center gap-3 rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-22px_rgba(11,27,77,.5)] ${
                  on ? t.on : "border-white bg-white/60 hover:bg-white"
                }`}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${on ? t.icon : "bg-slate-100 text-slate-400"}`}>
                  <Icon size={17} />
                </span>
                <span className="min-w-0">
                  <span className={`block text-2xl font-bold leading-none tabular-nums tracking-tight ${on ? t.num : "text-slate-400"}`}>
                    {it.count}
                  </span>
                  <span className="mt-1.5 block text-xs leading-tight text-slate-500">{it.label}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
