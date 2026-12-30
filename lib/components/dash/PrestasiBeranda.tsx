import { Trophy } from "lucide-react";
import type { BerandaPrestasi } from "@/lib/prestasi";
import SectionHeading from "./SectionHeading";
import PrestasiSlider from "./PrestasiSlider";
import KartuStat, { type ItemKartuStat } from "@/components/ui/KartuStat";

// Tampilan (tanpa akses data) supaya mudah dipratinjau
export function PrestasiBerandaView({ data }: { data: BerandaPrestasi }) {
  const { rekap } = data;
  const nasionalKeAtas = (rekap.perTingkat.find((t) => t.tingkat === "nasional")?.sel.total ?? 0) + (rekap.perTingkat.find((t) => t.tingkat === "internasional")?.sel.total ?? 0);
  const persen = (n: number) => (rekap.total > 0 ? Math.round((n / rekap.total) * 100) : 0);
  const stats: ItemKartuStat[] = [
    { label: "Total prestasi", nilai: rekap.total, ikon: "piala", pil: `TA ${data.tahunAjaran}`, utama: true },
    { label: "Akademik", nilai: rekap.akademik, ikon: "akademik", nada: "sky", persen: persen(rekap.akademik) },
    { label: "Non-akademik", nilai: rekap.nonAkademik, ikon: "nonAkademik", nada: "violet", persen: persen(rekap.nonAkademik) },
    { label: "Nasional & internasional", nilai: nasionalKeAtas, ikon: "nasional", nada: "amber", persen: persen(nasionalKeAtas) },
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

      <KartuStat className="mb-6" items={stats} />

      <PrestasiSlider kartu={data.kartu} />
    </section>
  );
}

export default PrestasiBerandaView;
