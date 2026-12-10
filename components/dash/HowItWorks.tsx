import { CalendarCheck, ClipboardCheck, Send } from "lucide-react";

const steps = [
  { icon: Send, title: "Ajukan", desc: "Isi formulir pengajuan dan unggah proposal atau bukti pendukungnya." },
  { icon: ClipboardCheck, title: "Diperiksa admin", desc: "Pihak sekolah memeriksa pengajuanmu, lalu menyetujui atau menolaknya." },
  { icon: CalendarCheck, title: "Masuk jadwal", desc: "Peminjaman yang disetujui langsung tampil di kalender jadwal untuk semua orang." },
];

export default function HowItWorks() {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {steps.map(({ icon: Icon, title, desc }, i) => (
        <li key={title} className="relative rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
              {i + 1}
            </span>
            <Icon size={18} className="text-slate-400" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{desc}</p>
        </li>
      ))}
    </ol>
  );
}
