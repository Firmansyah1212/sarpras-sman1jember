import { requireBkPage } from "@/lib/bk-auth";
import { getDataPanggilan } from "@/lib/bk";
import { SEMESTER_RE, daftarSemester, semesterDari } from "@/lib/bk-config";
import { todayWIB } from "@/lib/jadwal";
import BkHeader from "@/components/bk/BkHeader";
import BkAkses from "@/components/bk/BkAkses";
import PanggilanManager from "@/components/bk/PanggilanManager";

export const dynamic = "force-dynamic";

export default async function BkPanggilanPage({
  searchParams,
}: {
  searchParams?: Promise<{ semester?: string }> | { semester?: string };
}) {
  const akses = await requireBkPage("/admin/bk/panggilan");
  if (akses.status !== "ok") return <BkAkses akses={akses} />;

  const sp = (await searchParams) ?? {};
  const sekarang = semesterDari(todayWIB());
  const options = daftarSemester(sekarang, 6);
  const semester = sp.semester && SEMESTER_RE.test(sp.semester) && options.includes(sp.semester) ? sp.semester : sekarang;

  const data = await getDataPanggilan(semester);

  return (
    <div className="space-y-6">
      <BkHeader
        title="Panggilan Orang Tua"
        subtitle="Aturan 3x3: setelah 3x, 6x, dan 9x terlambat dalam satu tahun ajaran (ganjil + genap), orang tua dipanggil (tahap 1, 2, 3)."
      />
      {data.error !== null ? (
        <BkAkses akses={{ status: "setup", error: data.error }} />
      ) : (
        <PanggilanManager semester={semester} semesterOptions={options} items={data.data.items} />
      )}
    </div>
  );
}
