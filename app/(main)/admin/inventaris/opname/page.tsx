import { requireAdminPage } from "@/lib/inventaris";
import { getOpnameList } from "@/lib/opname";
import InventarisHeader from "@/components/inventaris/InventarisHeader";
import OpnameManager from "@/components/inventaris/OpnameManager";

export const dynamic = "force-dynamic";

export default async function OpnamePage() {
  await requireAdminPage();
  const { data, error } = await getOpnameList();

  return (
    <div className="space-y-6">
      <InventarisHeader
        title="Stock Opname"
        subtitle="Cocokkan stok di sistem dengan hasil hitung fisik barang di lapangan."
      />
      {error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-semibold">Data stock opname belum bisa dimuat.</p>
          <p className="mt-1 text-xs leading-relaxed">
            Pastikan file <code className="rounded bg-amber-100 px-1">supabase/opname.sql</code> sudah dijalankan di
            Supabase SQL Editor (setelah <code className="rounded bg-amber-100 px-1">inventaris.sql</code>). Detail: {error}
          </p>
        </div>
      ) : (
        <OpnameManager list={data} />
      )}
    </div>
  );
}
