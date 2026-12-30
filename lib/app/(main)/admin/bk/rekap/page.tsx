import { requireBkPage } from "@/lib/bk-auth";
import { getRekapBulan } from "@/lib/bk";
import { isValidYm } from "@/lib/bk-config";
import { todayWIB } from "@/lib/jadwal";
import BkHeader from "@/components/bk/BkHeader";
import BkAkses from "@/components/bk/BkAkses";
import RekapView from "@/components/bk/RekapView";

export const dynamic = "force-dynamic";

export default async function BkRekapPage({
  searchParams,
}: {
  searchParams?: Promise<{ bulan?: string }> | { bulan?: string };
}) {
  const akses = await requireBkPage("/admin/bk/rekap");
  if (akses.status !== "ok") return <BkAkses akses={akses} />;

  const sp = (await searchParams) ?? {};
  const ym = sp.bulan && isValidYm(sp.bulan) ? sp.bulan : todayWIB().slice(0, 7);
  const rekap = await getRekapBulan(ym);

  return (
    <div className="space-y-6">
      <BkHeader title="Rekap Bulanan" subtitle="Rekap keterlambatan siswa per bulan, per kelas, dan per siswa." />
      {rekap.error !== null ? <BkAkses akses={{ status: "setup", error: rekap.error }} /> : <RekapView rekap={rekap.data} />}
    </div>
  );
}
