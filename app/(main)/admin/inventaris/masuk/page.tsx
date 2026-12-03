import { getBarangList, getTransaksiList, requireAdminPage } from "@/lib/inventaris";
import InventarisHeader from "@/components/inventaris/InventarisHeader";
import TransaksiManager from "@/components/inventaris/TransaksiManager";
import SetupNotice from "@/components/inventaris/SetupNotice";

export const dynamic = "force-dynamic";

export default async function BarangMasukPage({
  searchParams,
}: {
  searchParams: Promise<{ barang?: string }> | { barang?: string };
}) {
  await requireAdminPage();
  const sp = await searchParams;

  const [barang, riwayat] = await Promise.all([getBarangList(), getTransaksiList("masuk")]);
  const error = barang.error ?? riwayat.error;

  return (
    <div className="space-y-6">
      <InventarisHeader title="Barang Masuk" subtitle="Catat barang yang masuk untuk menambah stok." />
      {error ? (
        <SetupNotice error={error} />
      ) : (
        <TransaksiManager
          jenis="masuk"
          barang={barang.data}
          riwayat={riwayat.data}
          defaultBarangId={sp?.barang}
        />
      )}
    </div>
  );
}
