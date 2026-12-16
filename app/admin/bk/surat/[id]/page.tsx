import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireBkPage } from "@/lib/bk-auth";
import { getDataSurat } from "@/lib/bk";
import { getPengaturan } from "@/lib/pengaturan";
import { formatTanggal, labelSemester, labelTanggalPanjang } from "@/lib/bk-config";
import BkAkses from "@/components/bk/BkAkses";
import CetakButton from "@/components/bk/CetakButton";
import NomorSurat from "@/components/bk/NomorSurat";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Surat Panggilan Orang Tua",
  robots: { index: false, follow: false },
};

const KEPALA_SEKOLAH = "Dr. Suryadi, S.Pd., M.Pd.";
const NIP_KEPALA_SEKOLAH = "197309221997031003";

const ORDINAL = ["", "pertama", "kedua", "ketiga"];

// Halaman cetak (tanpa menu dan footer aplikasi). Dibuka dari tab "Panggilan Orang Tua".
export default async function SuratPanggilanPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const { id } = await params;
  const akses = await requireBkPage(`/admin/bk/surat/${id}`);
  if (akses.status !== "ok") {
    return (
      <div className="min-h-screen bg-[#f5f7fb] p-6">
        <BkAkses akses={akses} />
      </div>
    );
  }

  const [data, sekolah] = await Promise.all([getDataSurat(id), getPengaturan()]);
  if (!data) return notFound();

  const { panggilan, siswa, keterlambatan } = data;
  const jam = panggilan.jam ? panggilan.jam.replace(":", ".") : null;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 print:bg-white print:p-0">
      <style>{`@page { size: A4; margin: 15mm; }`}</style>

      <div className="mx-auto mb-4 flex max-w-[210mm] items-center justify-between print:hidden">
        <Link href="/admin/bk/panggilan" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft size={16} /> Kembali
        </Link>
        <CetakButton />
      </div>

      <article className="mx-auto max-w-[210mm] bg-white p-[18mm] text-[11.5pt] leading-relaxed text-slate-900 shadow-sm print:max-w-none print:p-0 print:shadow-none">
        {/* Kop */}
        <header className="flex items-center gap-4 border-b-[3px] border-double border-slate-900 pb-3">
          {sekolah.logo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={sekolah.logo_url} alt="" className="h-20 w-20 shrink-0 object-contain" />
          )}
          <div className="flex-1 text-center">
            <p className="text-[11pt] font-semibold uppercase tracking-wide">Pemerintah Provinsi Jawa Timur · Dinas Pendidikan</p>
            <p className="text-[16pt] font-bold uppercase leading-tight">{sekolah.nama_sekolah}</p>
            {sekolah.alamat_sekolah && <p className="text-[10pt]">{sekolah.alamat_sekolah}</p>}
          </div>
          {sekolah.logo_url && <div className="h-20 w-20 shrink-0" aria-hidden />}
        </header>

        <div className="mt-6 text-center">
          <h1 className="text-[13pt] font-bold uppercase underline underline-offset-4">Surat Panggilan Orang Tua / Wali</h1>
          <NomorSurat label={`Panggilan ${ORDINAL[panggilan.tahap] ?? panggilan.tahap}`} />
        </div>

        <p className="mt-6">Yth. Bapak / Ibu Orang Tua / Wali dari:</p>
        <table className="mt-2 ml-6 text-[11.5pt]">
          <tbody>
            <tr>
              <td className="pr-4 align-top">Nama</td>
              <td className="pr-2 align-top">:</td>
              <td className="font-semibold">{siswa.nama}</td>
            </tr>
            <tr>
              <td className="pr-4 align-top">NIS</td>
              <td className="pr-2 align-top">:</td>
              <td>{siswa.nis}</td>
            </tr>
            <tr>
              <td className="pr-4 align-top">Kelas</td>
              <td className="pr-2 align-top">:</td>
              <td>{siswa.kelas}</td>
            </tr>
          </tbody>
        </table>

        <p className="mt-5 text-justify">
          Dengan hormat, berdasarkan catatan Bimbingan Konseling, putra/putri Bapak/Ibu tercatat terlambat datang ke
          sekolah sebanyak <b>{keterlambatan.length} kali</b> pada semester {labelSemester(panggilan.semester)}, dengan
          rincian sebagai berikut:
        </p>

        <table className="mt-3 w-full border-collapse text-[10.5pt]">
          <thead>
            <tr className="bg-slate-100 print:bg-transparent">
              <th className="border border-slate-700 px-2 py-1 text-center">No</th>
              <th className="border border-slate-700 px-2 py-1 text-left">Tanggal</th>
              <th className="border border-slate-700 px-2 py-1 text-center">Jam datang</th>
              <th className="border border-slate-700 px-2 py-1 text-left">Alasan</th>
            </tr>
          </thead>
          <tbody>
            {keterlambatan.map((k, i) => (
              <tr key={k.id} className="break-inside-avoid">
                <td className="border border-slate-700 px-2 py-1 text-center">{i + 1}</td>
                <td className="border border-slate-700 px-2 py-1">{formatTanggal(k.tanggal)}</td>
                <td className="border border-slate-700 px-2 py-1 text-center">{k.jam_datang}</td>
                <td className="border border-slate-700 px-2 py-1">{k.alasan}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-5 text-justify">
          Sehubungan dengan hal tersebut, kami mengundang Bapak/Ibu untuk hadir dalam pertemuan dengan guru Bimbingan
          Konseling guna membahas dan mencari solusi bersama atas keterlambatan putra/putri Bapak/Ibu, pada:
        </p>

        <table className="mt-2 ml-6 text-[11.5pt]">
          <tbody>
            <tr>
              <td className="pr-4 align-top">Hari / Tanggal</td>
              <td className="pr-2 align-top">:</td>
              <td className="font-semibold">{labelTanggalPanjang(panggilan.tanggal)}</td>
            </tr>
            <tr>
              <td className="pr-4 align-top">Pukul</td>
              <td className="pr-2 align-top">:</td>
              <td className="font-semibold">{jam ? `${jam} WIB` : "........ WIB"}</td>
            </tr>
            <tr>
              <td className="pr-4 align-top">Tempat</td>
              <td className="pr-2 align-top">:</td>
              <td>Ruang Bimbingan Konseling, {sekolah.nama_sekolah}</td>
            </tr>
          </tbody>
        </table>

        <p className="mt-5 text-justify">
          Demikian surat panggilan ini kami sampaikan. Atas perhatian dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.
        </p>

        <div className="mt-10 flex justify-end break-inside-avoid text-[11pt]">
          <div className="w-[75mm] text-center">
            <p>Kepala {sekolah.nama_sekolah},</p>
            <div className="h-20" />
            <p className="font-bold underline underline-offset-2">{KEPALA_SEKOLAH}</p>
            <p>NIP. {NIP_KEPALA_SEKOLAH}</p>
          </div>
        </div>
      </article>
    </div>
  );
}
