import { requireBkPage } from "@/lib/bk-auth";
import { getDaftarJurusan } from "@/lib/bk-jurusan";
import BkHeader from "@/components/bk/BkHeader";
import BkAkses from "@/components/bk/BkAkses";
import JurusanBk from "@/components/bk/JurusanBk";

export const dynamic = "force-dynamic";

export default async function BkJurusanPage() {
  const akses = await requireBkPage("/admin/bk/jurusan");
  if (akses.status !== "ok") return <BkAkses akses={akses} />;

  const { data, error } = await getDaftarJurusan();

  return (
    <div className="space-y-6">
      <BkHeader title="Penjurusan Kelas XI" subtitle="Lihat jurusan siswa hasil penjurusan. Data hanya dibaca; pengisiannya dilakukan admin." />
      {error ? <BkAkses akses={{ status: "setup", error }} /> : <JurusanBk data={data} />}
    </div>
  );
}
