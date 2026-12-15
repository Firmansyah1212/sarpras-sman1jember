import { requireBkPage } from "@/lib/bk-auth";
import { getKelasList, getRiwayatTerbaru } from "@/lib/bk";
import BkHeader from "@/components/bk/BkHeader";
import BkAkses from "@/components/bk/BkAkses";
import KeterlambatanForm from "@/components/bk/KeterlambatanForm";

export const dynamic = "force-dynamic";

export default async function BkInputPage() {
  const akses = await requireBkPage("/admin/bk");
  if (akses.status !== "ok") return <BkAkses akses={akses} />;

  const [kelasList, riwayat] = await Promise.all([getKelasList(), getRiwayatTerbaru(15)]);

  return (
    <div className="space-y-6">
      <BkHeader
        title="Input Keterlambatan"
        subtitle="Catat siswa yang terlambat. Panggilan orang tua mengikuti aturan 3x3 per semester."
      />
      {riwayat.error !== null ? (
        <BkAkses akses={{ status: "setup", error: riwayat.error }} />
      ) : (
        <KeterlambatanForm kelasList={kelasList} riwayat={riwayat.data} />
      )}
    </div>
  );
}
