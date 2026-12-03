import { getBarangList, requireAdminPage } from "@/lib/inventaris";
import InventarisHeader from "@/components/inventaris/InventarisHeader";
import BarangManager from "@/components/inventaris/BarangManager";
import SetupNotice from "@/components/inventaris/SetupNotice";

export const dynamic = "force-dynamic";

export default async function InventarisPage() {
  await requireAdminPage();
  const { data, error } = await getBarangList();

  return (
    <div className="space-y-6">
      <InventarisHeader title="Data Barang" subtitle="Daftar seluruh barang inventaris dan barang habis pakai." />
      {error ? <SetupNotice error={error} /> : <BarangManager barang={data} />}
    </div>
  );
}
