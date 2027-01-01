import { requireBkPage } from "@/lib/bk-auth";
import { getStatSiswa } from "@/lib/bk";
import BkHeader from "@/components/bk/BkHeader";
import BkAkses from "@/components/bk/BkAkses";
import SiswaImpor from "@/components/bk/SiswaImpor";
import KenaikanKelas from "@/components/bk/KenaikanKelas";

export const dynamic = "force-dynamic";

export default async function BkSiswaPage() {
  const akses = await requireBkPage("/admin/bk/siswa");
  if (akses.status !== "ok") return <BkAkses akses={akses} />;

  const stat = await getStatSiswa();

  return (
    <div className="space-y-6">
      <BkHeader title="Data Siswa" subtitle="Impor daftar siswa dari Excel. Diulang tiap tahun ajaran saat kenaikan kelas." />
      {stat.error !== null ? (
        <BkAkses akses={{ status: "setup", error: stat.error }} />
      ) : (
        <>
          <SiswaImpor stat={stat.data} />
          <KenaikanKelas />
        </>
      )}
    </div>
  );
}
