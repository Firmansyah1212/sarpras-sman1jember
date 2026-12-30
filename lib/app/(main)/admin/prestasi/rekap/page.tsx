import { requirePrestasiPage } from "@/lib/prestasi-auth";
import { getRekapBulan, getRekapSemester, getRekapTahun, pilihanSemester, pilihanTahun } from "@/lib/prestasi";
import { isTahunValid } from "@/lib/prestasi-config";
import { SEMESTER_RE, isValidYm, semesterDari } from "@/lib/bk-config";
import { todayWIB } from "@/lib/jadwal";
import PrestasiHeader from "@/components/prestasi/PrestasiHeader";
import PrestasiAkses from "@/components/prestasi/PrestasiAkses";
import PrestasiRekap from "@/components/prestasi/PrestasiRekap";

export const dynamic = "force-dynamic";

type SP = { mode?: string; bulan?: string; semester?: string; tahun?: string };

export default async function PrestasiRekapPage({ searchParams }: { searchParams?: Promise<SP> | SP }) {
  const akses = await requirePrestasiPage("/admin/prestasi/rekap");
  if (akses.status !== "ok") return <PrestasiAkses akses={akses} />;

  const sp = (await searchParams) ?? {};
  const hariIni = todayWIB();
  const pilihan = pilihanSemester();

  let hasil;
  let semesterList = pilihan;
  const tahunList = pilihanTahun();
  if (sp.mode === "semester") {
    const semester = sp.semester && SEMESTER_RE.test(sp.semester) ? sp.semester : semesterDari(hariIni);
    if (!pilihan.includes(semester)) semesterList = [semester, ...pilihan];
    hasil = await getRekapSemester(semester);
  } else if (sp.mode === "tahun") {
    const tahun = sp.tahun && isTahunValid(sp.tahun) ? sp.tahun : tahunList.kalender[0];
    hasil = await getRekapTahun(tahun);
  } else {
    const ym = sp.bulan && isValidYm(sp.bulan) ? sp.bulan : hariIni.slice(0, 7);
    hasil = await getRekapBulan(ym);
  }

  return (
    <div className="space-y-6">
      <PrestasiHeader title="Rekap Prestasi" subtitle="Rekap otomatis per bulan, semester, dan tahun, dipisah akademik dan non-akademik." />
      {hasil.error !== null ? <PrestasiAkses akses={{ status: "setup", error: hasil.error }} /> : <PrestasiRekap data={hasil.data} semesterList={semesterList} tahunList={tahunList} />}
    </div>
  );
}
