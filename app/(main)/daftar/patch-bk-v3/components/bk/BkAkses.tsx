import { AlertTriangle, Lock } from "lucide-react";
import type { AksesBk } from "@/lib/bk-auth";

// Ditampilkan jika akun belum terdaftar sebagai guru BK, atau tabel BK belum dibuat
export default function BkAkses({ akses }: { akses: Exclude<AksesBk, { status: "login" | "ok" }> }) {
  if (akses.status === "bukan_bk") {
    return (
      <div className="mx-auto flex max-w-xl items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <Lock size={18} />
        </span>
        <div>
          <p className="text-base font-semibold tracking-tight text-slate-900">Menu ini khusus guru BK</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Akun yang sedang login belum terdaftar sebagai guru BK. Minta admin sistem mendaftarkan akun ini (tabel{" "}
            <code className="rounded bg-slate-100 px-1 text-xs">bk_guru</code>), atau login dengan akun BK.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-xl items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
        <AlertTriangle size={18} />
      </span>
      <div>
        <p className="text-base font-semibold tracking-tight text-amber-900">Modul BK belum siap dipakai</p>
        <p className="mt-1 text-sm leading-relaxed text-amber-800">
          Jalankan file <code className="rounded bg-amber-100 px-1 text-xs">database/bk-keterlambatan.sql</code> di Supabase SQL
          Editor, lalu daftarkan akun guru BK (petunjuknya ada di bagian atas file itu).
          {akses.status === "setup" && akses.error ? ` Detail: ${akses.error}` : ""}
        </p>
      </div>
    </div>
  );
}
