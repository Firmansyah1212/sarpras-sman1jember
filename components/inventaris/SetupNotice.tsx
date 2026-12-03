import { AlertTriangle } from "lucide-react";

// Tampil jika tabel inventaris belum dibuat / query gagal
export default function SetupNotice({ error }: { error: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
      <AlertTriangle size={18} className="mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold">Data inventaris belum bisa dimuat.</p>
        <p className="mt-1 text-xs leading-relaxed">
          Pastikan file <code className="rounded bg-amber-100 px-1">supabase/inventaris.sql</code> sudah dijalankan di
          Supabase SQL Editor. Detail: {error}
        </p>
      </div>
    </div>
  );
}
