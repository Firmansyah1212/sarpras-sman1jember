import { getBarangList, getTransaksiList, requireAdminPage } from "@/lib/inventaris";
import InventarisHeader from "@/components/inventaris/InventarisHeader";
import TransaksiManager from "@/components/inventaris/TransaksiManager";
import SetupNotice from "@/components/inventaris/SetupNotice";

export const dynamic = "force-dynamic";

export default async function BarangKeluarPage({
  searchParams,
}: {
  searchParams: Promise<{ barang?: string }> | { barang?: string };
}) {
  await requireAdminPage();
  const sp = await searchParams;

  const [barang, riwayat] = await Promise.all([getBarangList(), getTransaksiList("keluar")]);
  const error = barang.error ?? riwayat.error;

  return (
    <div className="space-y-6">
      <InventarisHeader title="Barang Keluar" subtitle="Catat barang yang keluar untuk mengurangi stok." />
      {error ? (
        <SetupNotice error={error} />
      ) : (
        <TransaksiManager
          jenis="keluar"
          barang={barang.data}
          riwayat={riwayat.data}
          defaultBarangId={sp?.barang}
        />
      )}
    </div>
  );
}
