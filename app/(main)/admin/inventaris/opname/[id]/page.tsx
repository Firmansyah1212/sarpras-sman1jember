import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdminPage } from "@/lib/inventaris";
import { getOpnameDetail } from "@/lib/opname";
import InventarisHeader from "@/components/inventaris/InventarisHeader";
import OpnameCounter from "@/components/inventaris/OpnameCounter";

export const dynamic = "force-dynamic";

export default async function OpnameDetailPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const { id } = await params;
  await requireAdminPage(`/admin/inventaris/opname/${id}`);

  const detail = await getOpnameDetail(id);
  if (!detail) return notFound();

  return (
    <div className="space-y-6">
      <InventarisHeader title="Stock Opname" />
      <Link
        href="/admin/inventaris/opname"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-600"
      >
        <ArrowLeft size={14} /> Semua stock opname
      </Link>
      {/* key: saat status berubah (selesai) komponen dimuat ulang dengan data terbaru */}
      <OpnameCounter key={detail.opname.status} opname={detail.opname} items={detail.items} />
    </div>
  );
}
