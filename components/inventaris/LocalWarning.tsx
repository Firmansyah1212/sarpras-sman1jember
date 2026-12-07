import { AlertTriangle } from "lucide-react";

export default function LocalWarning() {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-800 print:hidden">
      <AlertTriangle size={16} className="mt-0.5 shrink-0" />
      <p>
        <b>Perhatian:</b> kamu membuka halaman ini lewat alamat lokal (localhost). QR yang tercetak akan mengarah ke alamat
        itu dan <b>tidak bisa dipindai</b> dari perangkat lain. Buka halaman ini dari alamat website online sebelum
        mencetak, atau isi <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_SITE_URL</code> di pengaturan proyek.
      </p>
    </div>
  );
}
