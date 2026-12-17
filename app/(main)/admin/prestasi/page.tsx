import Link from "next/link";
import { ArrowRight, Inbox } from "lucide-react";
import { requirePrestasiPage } from "@/lib/prestasi-auth";
import { getPrestasiTerbaru, getRingkasanPrestasi } from "@/lib/prestasi";
import { formatTanggal, labelSemester } from "@/lib/bk-config";
import PrestasiHeader from "@/components/prestasi/PrestasiHeader";
import PrestasiAkses from "@/components/prestasi/PrestasiAkses";
import PrestasiForm from "@/components/prestasi/PrestasiForm";
import { LencanaBidang, LencanaCapaian, LencanaTingkat } from "@/components/prestasi/Lencana";
import { BkStatStrip, NoBadge, Panel } from "@/components/bk/ui";

export const dynamic = "force-dynamic";

export default async function PrestasiInputPage() {
  const akses = await requirePrestasiPage("/admin/prestasi");
  if (akses.status !== "ok") return <PrestasiAkses akses={akses} />;

  const [ringkasan, terbaru] = await Promise.all([getRingkasanPrestasi(), getPrestasiTerbaru(10)]);
  const tingkat = (t: string) => (ringkasan.error === null ? ringkasan.data.rekap.perTingkat.find((x) => x.tingkat === t)?.sel.total ?? 0 : 0);

  return (
    <div className="space-y-6">
      <PrestasiHeader title="Catat Prestasi" subtitle="Daftarkan prestasi akademik dan non-akademik siswa. Rekap bulanan dan semester dihitung otomatis." />

      {ringkasan.error === null && (
        <BkStatStrip
          items={[
            { label: "Total semester ini", value: ringkasan.data.rekap.total, note: labelSemester(ringkasan.data.semester), dot: "bg-blue-500" },
            { label: "Akademik", value: ringkasan.data.rekap.akademik, note: "Prestasi akademik", dot: "bg-sky-500" },
            { label: "Non-akademik", value: ringkasan.data.rekap.nonAkademik, note: "Prestasi non-akademik", dot: "bg-violet-500" },
            { label: "Nasional", value: tingkat("nasional"), note: "Tingkat nasional", dot: "bg-amber-500" },
            { label: "Internasional", value: tingkat("internasional"), note: "Tingkat internasional", dot: "bg-rose-500" },
          ]}
        />
      )}

      {ringkasan.error !== null || terbaru.error !== null ? (
        <PrestasiAkses akses={{ status: "setup", error: ringkasan.error ?? terbaru.error ?? "" }} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:items-start">
          <PrestasiForm />

          <Panel
            title="Prestasi terbaru"
            description={`${terbaru.data.length} catatan terakhir.`}
            action={
              <Link href="/admin/prestasi/daftar" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:gap-2.5">
                Lihat semua <ArrowRight size={13} />
              </Link>
            }
          >
            {terbaru.data.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
                <Inbox size={22} className="mx-auto text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-600">Belum ada prestasi tercatat</p>
                <p className="mt-0.5 text-xs text-slate-400">Prestasi yang disimpan akan muncul di sini.</p>
              </div>
            ) : (
              <ol className="divide-y divide-slate-100">
                {terbaru.data.map((p, i) => (
                  <li key={p.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                    <NoBadge n={i + 1} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800">{p.nama}</p>
                      <p className="mt-0.5 break-words text-[12px] leading-snug text-slate-500">{p.nama_lomba}</p>
                      {p.penyelenggara && <p className="mt-0.5 text-[11px] text-slate-400">{p.penyelenggara}</p>}
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Kelas {p.kelas} · {formatTanggal(p.tanggal_lomba)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <LencanaCapaian capaian={p.capaian} />
                        <LencanaBidang bidang={p.bidang} />
                        <LencanaTingkat tingkat={p.tingkat} />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
