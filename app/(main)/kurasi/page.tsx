import { Info, Trophy } from "lucide-react";
import KurasiForm from "@/components/kurasi/KurasiForm";

export const metadata = {
  title: "Ajukan Kurasi Prestasi",
};

export default function KurasiPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
          <Trophy size={20} />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Prestasi siswa</p>
          <h1 className="text-lg font-bold tracking-tight text-[#14213d]">Ajukan Kurasi Prestasi</h1>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-900">
        <Info size={18} className="mt-0.5 shrink-0 text-blue-600" />
        <div className="space-y-1 text-xs leading-relaxed">
          <p className="font-semibold">Siapkan dulu sebelum mengisi:</p>
          <p>
            Pas foto resmi 4x6, sertifikat, SK atau daftar pemenang, foto saat lomba, juknis lomba, serta bukti
            pendukung ajang. Semua bukti berupa <b>PDF</b> (foto bisa digabung dalam satu PDF) atau berupa tautan,
            misalnya Google Drive. Khusus <b>pas foto wajib berformat PNG</b>.
          </p>
        </div>
      </div>

      <KurasiForm />
    </div>
  );
}
