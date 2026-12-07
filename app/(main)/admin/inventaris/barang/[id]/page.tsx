import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, PackageMinus, PackagePlus } from "lucide-react";
import { requireAdminPage } from "@/lib/inventaris";
import { getBarangDetail } from "@/lib/opname";
import { KATEGORI_LABEL, formatAngka, formatTanggal } from "@/lib/inventaris-config";
import InventarisHeader from "@/components/inventaris/InventarisHeader";
import StatusBadge from "@/components/inventaris/StatusBadge";
import BarangQrCard from "@/components/inventaris/BarangQrCard";

export const dynamic = "force-dynamic";

export default async function BarangDetailPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const { id } = await params;
  // Jika QR dipindai saat belum login, setelah login kembali ke halaman ini
  await requireAdminPage(`/admin/inventaris/barang/${id}`);

  const detail = await getBarangDetail(id);
  if (!detail) return notFound();
  const { barang, riwayat } = detail;

  return (
    <div className="space-y-6">
      <InventarisHeader title="Detail Barang" />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold tracking-tight text-[#14213d]">{barang.nama}</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {[barang.kode, KATEGORI_LABEL[barang.kategori]].filter(Boolean).join(" · ")}
                </p>
              </div>
              <StatusBadge barang={barang} />
            </div>

            <div className="mt-5 flex items-end gap-2">
              <span className="text-4xl font-bold tracking-tight text-slate-900">{formatAngka(barang.stok)}</span>
              <span className="pb-1 text-sm text-slate-500">{barang.satuan}</span>
              {barang.stok_minimum > 0 && (
                <span className="pb-1 pl-2 text-xs text-slate-400">minimum {formatAngka(barang.stok_minimum)}</span>
              )}
            </div>

            {barang.lokasi && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin size={14} className="text-slate-400" /> {barang.lokasi}
              </p>
            )}
            {barang.keterangan && <p className="mt-2 text-sm text-slate-500">{barang.keterangan}</p>}

            <div className="mt-5 grid grid-cols-2 gap-2 sm:max-w-sm">
              <Link
                href={`/admin/inventaris/masuk?barang=${barang.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
              >
                <PackagePlus size={16} /> Barang masuk
              </Link>
              <Link
                href={`/admin/inventaris/keluar?barang=${barang.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <PackageMinus size={16} /> Barang keluar
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <h3 className="text-sm font-bold text-[#14213d]">Riwayat terakhir</h3>
            {riwayat.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada riwayat barang masuk atau keluar.</p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {riwayat.map((r) => (
                  <li key={r.id} className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{r.jenis === "masuk" ? "Barang masuk" : "Barang keluar"}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatTanggal(r.tanggal)}
                        {r.pihak ? ` · ${r.pihak}` : ""}
                      </p>
                      {r.keterangan && <p className="mt-0.5 text-xs text-slate-400">{r.keterangan}</p>}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className={`text-sm font-bold ${r.jenis === "masuk" ? "text-emerald-600" : "text-rose-600"}`}>
                        {r.jenis === "masuk" ? "+" : "−"}
                        {formatAngka(r.jumlah)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        stok {formatAngka(r.stok_sebelum)} → {formatAngka(r.stok_sesudah)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="h-fit lg:sticky lg:top-[100px]">
          <BarangQrCard id={barang.id} nama={barang.nama} />
        </aside>
      </div>
    </div>
  );
}
