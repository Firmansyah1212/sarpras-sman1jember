import { requirePrestasiPage } from "@/lib/prestasi-auth";
import { getDaftarSemester, pilihanSemester } from "@/lib/prestasi";
import { SEMESTER_RE } from "@/lib/bk-config";
import PrestasiHeader from "@/components/prestasi/PrestasiHeader";
import PrestasiAkses from "@/components/prestasi/PrestasiAkses";
import PrestasiDaftar from "@/components/prestasi/PrestasiDaftar";

export const dynamic = "force-dynamic";

export default async function PrestasiDaftarPage({
  searchParams,
}: {
  searchParams?: Promise<{ semester?: string }> | { semester?: string };
}) {
  const akses = await requirePrestasiPage("/admin/prestasi/daftar");
  if (akses.status !== "ok") return <PrestasiAkses akses={akses} />;

  const sp = (await searchParams) ?? {};
  const pilihan = pilihanSemester();
  const semester = sp.semester && SEMESTER_RE.test(sp.semester) ? sp.semester : pilihan[0];
  // Semester dari alamat tetap ditampilkan di pilihan walau lebih lama dari daftar bawaan
  const semesterList = pilihan.includes(semester) ? pilihan : [semester, ...pilihan];
  const hasil = await getDaftarSemester(semester);

  return (
    <div className="space-y-6">
      <PrestasiHeader title="Daftar Prestasi" subtitle="Seluruh prestasi siswa per semester. Cari, ubah, atau hapus data di sini." />
      {hasil.error !== null ? (
        <PrestasiAkses akses={{ status: "setup", error: hasil.error }} />
      ) : (
        <PrestasiDaftar semester={semester} semesterList={semesterList} items={hasil.data.items} />
      )}
    </div>
  );
}
