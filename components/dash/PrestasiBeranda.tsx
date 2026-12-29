import { Trophy } from "lucide-react";
import type { BerandaPrestasi } from "@/lib/prestasi";
import SectionHeading from "./SectionHeading";
import PrestasiSlider from "./PrestasiSlider";
import PrestasiStat, { type ItemStat } from "./PrestasiStat";

// Tampilan (tanpa akses data) supaya mudah dipratinjau
export function PrestasiBerandaView({ data }: { data: BerandaPrestasi }) {
  const { rekap } = data;
  const nasionalKeAtas = (rekap.perTingkat.find((t) => t.tingkat === "nasional")?.sel.total ?? 0) + (rekap.perTingkat.find((t) => t.tingkat === "internasional")?.sel.total ?? 0);
  const persen = (n: number) => (rekap.total > 0 ? Math.round((n / rekap.total) * 100) : 0);
  const stats: ItemStat[] = [
    { kunci: "total", label: "Total prestasi", nilai: rekap.total, persen: 100 },
    { kunci: "akademik", label: "Akademik", nilai: rekap.akademik, persen: persen(rekap.akademik) },
    { kunci: "nonAkademik", label: "Non-akademik", nilai: rekap.nonAkademik, persen: persen(rekap.nonAkademik) },
    { kunci: "nasional", label: "Nasional & internasional", nilai: nasionalKeAtas, persen: persen(nasionalKeAtas) },
  ];

  return (
    <section id="prestasi" className="scroll-mt-28">
      <SectionHeading
        eyebrow="Prestasi"
        title="Kebanggaan sekolah kita"
        description={`Sorotan prestasi siswa tahun ajaran ${data.tahunAjaran}. Geser untuk melihat lebih banyak.`}
        action={
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
            <Trophy size={13} className="text-amber-500" />
            {rekap.total.toLocaleString("id-ID")} prestasi
          </span>
        }
      />

      <PrestasiStat items={stats} tahunAjaran={data.tahunAjaran} />

      <PrestasiSlider kartu={data.kartu} />
    </section>
  );
}

export default PrestasiBerandaView;
