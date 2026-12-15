import { AlertTriangle, Lock } from "lucide-react";
import type { AksesBk } from "@/lib/bk-auth";

// Ditampilkan jika akun belum terdaftar sebagai guru BK, atau tabel BK belum dibuat
export default function BkAkses({ akses }: { akses: Exclude<AksesBk, { status: "login" | "ok" }> }) {
  if (akses.status === "bukan_bk") {
    return (
      <div className="mx-auto flex max-w-xl items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
        <Lock size={18} className="mt-0.5 shrink-0 text-slate-500" />
        <div>
          <p className="font-semibold text-slate-900">Menu ini khusus guru BK</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Akun yang sedang login belum terdaftar sebagai guru BK. Minta admin sistem untuk mendaftarkan akun ini
            (tabel <code className="rounded bg-slate-100 px-1">bk_guru</code>), atau login dengan akun BK.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-xl items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
      <AlertTriangle size={18} className="mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold">Modul BK belum siap dipakai</p>
        <p className="mt-1 text-xs leading-relaxed">
          Jalankan file <code className="rounded bg-amber-100 px-1">database/bk-keterlambatan.sql</code> di Supabase SQL
          Editor, lalu daftarkan akun guru BK (petunjuknya ada di bagian atas file itu). Detail:{" "}
          {akses.status === "setup" ? akses.error : ""}
        </p>
      </div>
    </div>
  );
}
