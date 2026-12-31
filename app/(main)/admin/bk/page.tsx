import { requireBkPage } from "@/lib/bk-auth";
import { getKelasList, getRingkasanBk, getRiwayatTerbaru } from "@/lib/bk";
import { labelSemester } from "@/lib/bk-config";
import BkHeader from "@/components/bk/BkHeader";
import BkAkses from "@/components/bk/BkAkses";
import KeterlambatanForm from "@/components/bk/KeterlambatanForm";
import { BkStatStrip } from "@/components/bk/ui";

export const dynamic = "force-dynamic";

export default async function BkInputPage() {
  const akses = await requireBkPage("/admin/bk");
  if (akses.status !== "ok") return <BkAkses akses={akses} />;

  const [kelasList, riwayat, ringkasan] = await Promise.all([getKelasList(), getRiwayatTerbaru(15), getRingkasanBk()]);

  return (
    <div className="space-y-6">
      <BkHeader
        title="Catat Keterlambatan"
        subtitle="Catat siswa yang terlambat. Panggilan orang tua mengikuti aturan 3x3 per tahun ajaran (semester ganjil dan genap dijumlahkan)."
      />

      {ringkasan.error === null && (
        <BkStatStrip
          items={[
            { label: "Hari ini", value: ringkasan.data.hariIni, note: "Siswa terlambat", dot: "bg-blue-500" },
            { label: "Bulan ini", value: ringkasan.data.bulanIni, note: "Total keterlambatan", dot: "bg-slate-400" },
            { label: "Tahun ajaran ini", value: ringkasan.data.semesterIni, note: labelSemester(ringkasan.data.semester), dot: "bg-indigo-500" },
            {
              label: "Perlu dijadwalkan",
              value: ringkasan.data.perluPanggilan,
              note: "Panggilan orang tua",
              dot: "bg-amber-500",
              href: "/admin/bk/panggilan",
              highlight: ringkasan.data.perluPanggilan > 0,
            },
            { label: "Tindak lanjut", value: ringkasan.data.tindakLanjut, note: "Lebih dari 9x terlambat", dot: "bg-rose-500", href: "/admin/bk/panggilan" },
          ]}
        />
      )}

      {riwayat.error !== null ? (
        <BkAkses akses={{ status: "setup", error: riwayat.error }} />
      ) : (
        <KeterlambatanForm kelasList={kelasList} riwayat={riwayat.data} />
      )}
    </div>
  );
}
