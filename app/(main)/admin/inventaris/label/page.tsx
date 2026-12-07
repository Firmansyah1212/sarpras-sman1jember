import { requireAdminPage, getBarangList } from "@/lib/inventaris";
import { getPengaturan } from "@/lib/pengaturan";
import InventarisHeader from "@/components/inventaris/InventarisHeader";
import LabelPrinter from "@/components/inventaris/LabelPrinter";
import SetupNotice from "@/components/inventaris/SetupNotice";

export const dynamic = "force-dynamic";

export default async function LabelPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }> | { ids?: string };
}) {
  await requireAdminPage();
  const sp = await searchParams;

  const [{ data, error }, pengaturan] = await Promise.all([getBarangList(), getPengaturan()]);
  const initialIds = (sp?.ids ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 200);

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <InventarisHeader
          title="Label QR Barang"
          subtitle="Pilih barang, lalu cetak label QR untuk ditempel pada barang. Pindai QR untuk membuka halaman barang."
        />
      </div>
      {error ? (
        <SetupNotice error={error} />
      ) : (
        <LabelPrinter barang={data} sekolah={pengaturan.nama_sekolah} initialIds={initialIds} />
      )}
    </div>
  );
}
