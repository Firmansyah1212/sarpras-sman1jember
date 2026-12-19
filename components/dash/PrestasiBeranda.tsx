import { Trophy } from "lucide-react";
import type { BerandaPrestasi } from "@/lib/prestasi";
import SectionHeading from "./SectionHeading";
import PrestasiSlider from "./PrestasiSlider";

// Tampilan (tanpa akses data) supaya mudah dipratinjau
export function PrestasiBerandaView({ data }: { data: BerandaPrestasi }) {
  const { rekap } = data;
  const nasionalKeAtas = (rekap.perTingkat.find((t) => t.tingkat === "nasional")?.sel.total ?? 0) + (rekap.perTingkat.find((t) => t.tingkat === "internasional")?.sel.total ?? 0);
  const stats = [
    { label: "Total prestasi", value: rekap.total, dot: "bg-blue-500" },
    { label: "Akademik", value: rekap.akademik, dot: "bg-sky-500" },
    { label: "Non-akademik", value: rekap.nonAkademik, dot: "bg-violet-500" },
    { label: "Nasional & internasional", value: nasionalKeAtas, dot: "bg-amber-500" },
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

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white p-5 sm:p-6">
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className={`h-2 w-2 rounded-full ${s.dot}`} />
              {s.label}
            </p>
            <p className="mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight text-slate-900">{s.value.toLocaleString("id-ID")}</p>
          </div>
        ))}
      </div>

      <PrestasiSlider kartu={data.kartu} />
    </section>
  );
}

export default PrestasiBerandaView;
