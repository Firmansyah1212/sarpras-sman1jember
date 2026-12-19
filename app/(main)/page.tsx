import { redirect } from "next/navigation";
import { getPeran, halamanKhusus } from "@/lib/admin-auth";
import { getPengaturan } from "@/lib/pengaturan";
import { getJadwalPenggunaan } from "@/lib/jadwal";
import { getRingkasanAdmin } from "@/lib/ringkasan-admin";
import { getSemuaPeminjaman, getJadwalAktif } from "@/lib/actions";
import DashHero from "@/components/dash/DashHero";
import AdminAttention from "@/components/dash/AdminAttention";
import ServiceTiles from "@/components/dash/ServiceTiles";
import StatStrip from "@/components/dash/StatStrip";
import HowItWorks from "@/components/dash/HowItWorks";
import SectionHeading from "@/components/dash/SectionHeading";
import PrestasiBeranda from "@/components/dash/PrestasiBeranda";
import { getBerandaPrestasi } from "@/lib/prestasi";
import CekJadwalTanggal from "@/components/CekJadwalTanggal";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Akun BK hanya boleh memakai panel BK; blok "Perlu tindakan" hanya untuk admin
  const { peran } = await getPeran();
  const khusus = halamanKhusus(peran);
  if (khusus) redirect(khusus);
  const isAdmin = peran === "admin" || peran === "penuh";

  const [pengaturan, data, jadwalAktif, jadwal, prestasi] = await Promise.all([
    getPengaturan(),
    getSemuaPeminjaman(),
    getJadwalAktif().catch(() => 0),
    getJadwalPenggunaan(),
    getBerandaPrestasi(),
  ]);

  const total = data.length;
  const menunggu = data.filter((item: any) => item.status === "menunggu").length;
  const disetujui = data.filter((item: any) => item.status === "disetujui").length;
  const ditolak = data.filter((item: any) => item.status === "ditolak").length;

  const ringkasan = isAdmin ? await getRingkasanAdmin() : null;

  return (
    <div className="space-y-14 lg:space-y-16">
      <DashHero namaSekolah={pengaturan.nama_sekolah} tahunPelajaran={pengaturan.tahun_pelajaran} jadwal={jadwal} />

      {ringkasan && <AdminAttention menunggu={menunggu} ringkasan={ringkasan} />}

      <section>
        <SectionHeading title="Apa yang ingin kamu lakukan?" description="Pilih layanan yang kamu butuhkan." />
        <ServiceTiles />
      </section>

      {prestasi && <PrestasiBeranda data={prestasi} />}

      <section id="jadwal" className="scroll-mt-28">
        <SectionHeading
          eyebrow="Jadwal"
          title="Penggunaan sarana dan prasarana"
          description="Pilih tanggal di kalender untuk melihat ruangan apa saja yang digunakan. Titik hijau menandakan ada jadwal."
        />
        <CekJadwalTanggal today={jadwal.today} />
      </section>

      <section>
        <SectionHeading title="Ringkasan peminjaman" description="Gambaran seluruh pengajuan peminjaman yang pernah masuk." />
        <StatStrip total={total} menunggu={menunggu} disetujui={disetujui} ditolak={ditolak} jadwalAktif={jadwalAktif} />
      </section>

      <section>
        <SectionHeading title="Bagaimana cara kerjanya?" />
        <HowItWorks />
      </section>
    </div>
  );
}
