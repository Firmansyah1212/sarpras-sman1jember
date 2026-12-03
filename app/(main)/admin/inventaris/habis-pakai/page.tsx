import Link from "next/link";
import { AlertTriangle, Boxes, PackageMinus, PackagePlus, PackageX } from "lucide-react";
import { getBarangList, requireAdminPage } from "@/lib/inventaris";
import { formatAngka, statusStok, type Barang } from "@/lib/inventaris-config";
import InventarisHeader from "@/components/inventaris/InventarisHeader";
import SetupNotice from "@/components/inventaris/SetupNotice";
import StatusBadge from "@/components/inventaris/StatusBadge";
import StatsCard from "@/components/StatsCard";

export const dynamic = "force-dynamic";

const order = { habis: 0, menipis: 1, aman: 2 } as const;

function barColor(b: Barang) {
  const s = statusStok(b);
  return s === "habis" ? "bg-rose-500" : s === "menipis" ? "bg-amber-500" : "bg-emerald-500";
}

// Lebar bar: stok dibanding dua kali stok minimum (atau stok itu sendiri jika minimum belum diisi)
function barPercent(b: Barang) {
  const target = Math.max(b.stok_minimum * 2, b.stok, 1);
  return Math.min(100, Math.round((b.stok / target) * 100));
}

export default async function HabisPakaiPage() {
  await requireAdminPage();
  const { data, error } = await getBarangList();

  const items = data
    .filter((b) => b.kategori === "habis_pakai")
    .sort((a, b) => order[statusStok(a)] - order[statusStok(b)] || a.nama.localeCompare(b.nama));

  const menipis = items.filter((b) => statusStok(b) === "menipis").length;
  const habis = items.filter((b) => statusStok(b) === "habis").length;

  return (
    <div className="space-y-6">
      <InventarisHeader
        title="Stok Barang Habis Pakai"
        subtitle="Pantau persediaan barang habis pakai. Barang yang habis atau menipis tampil paling atas."
      />

      {error ? (
        <SetupNotice error={error} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatsCard title="Jenis Barang" value={items.length} icon={<Boxes size={20} />} theme="blue" />
            <StatsCard title="Stok Menipis" value={menipis} icon={<AlertTriangle size={20} />} theme="amber" />
            <StatsCard title="Stok Habis" value={habis} icon={<PackageX size={20} />} theme="rose" />
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">Belum ada barang habis pakai.</p>
              <p className="mt-1 text-xs text-slate-500">
                Tambahkan barang dengan kategori &quot;Habis Pakai&quot; di menu{" "}
                <Link href="/admin/inventaris" className="font-semibold text-blue-600 hover:underline">
                  Data Barang
                </Link>
                .
              </p>
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {items.map((b) => (
                <li key={b.id} className="rounded-2xl border border-slate-200/80 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{b.nama}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {[b.kode, b.lokasi].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </div>
                    <StatusBadge barang={b} />
                  </div>

                  <div className="mt-4 flex items-end justify-between">
                    <p>
                      <span className="text-2xl font-bold text-slate-900">{formatAngka(b.stok)}</span>{" "}
                      <span className="text-xs text-slate-500">{b.satuan}</span>
                    </p>
                    {b.stok_minimum > 0 && (
                      <p className="text-[11px] text-slate-400">min. {formatAngka(b.stok_minimum)}</p>
                    )}
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full transition-all ${barColor(b)}`} style={{ width: `${barPercent(b)}%` }} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link
                      href={`/admin/inventaris/masuk?barang=${b.id}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <PackagePlus size={14} /> Masuk
                    </Link>
                    <Link
                      href={`/admin/inventaris/keluar?barang=${b.id}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <PackageMinus size={14} /> Keluar
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
