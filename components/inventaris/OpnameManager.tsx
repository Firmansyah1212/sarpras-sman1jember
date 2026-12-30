"use client";

import { Tanggal } from "@/components/ui/PemilihWaktu";
import Select from "@/components/ui/Select";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2, Plus, X, XCircle } from "lucide-react";
import { mulaiOpname } from "@/lib/actions-opname";
import { LINGKUP_LABEL, type LingkupOpname, type OpnameRingkasan } from "@/lib/opname-config";
import { formatTanggal } from "@/lib/inventaris-config";

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function todayLocal() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

export default function OpnameManager({ list }: { list: OpnameRingkasan[] }) {
  const [open, setOpen] = useState(false);
  const running = list.find((o) => o.status === "berjalan");

  return (
    <div className="space-y-4">
      {running && (
        <Link
          href={`/admin/inventaris/opname/${running.id}`}
          className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 transition hover:bg-amber-100/70"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-amber-800">Ada stock opname yang sedang berjalan</p>
            <p className="mt-0.5 truncate text-xs text-amber-700">
              {running.judul} · {running.dihitung}/{running.total} barang dihitung
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-800">
            Lanjutkan <ChevronRight size={15} />
          </span>
        </Link>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={!!running}
          title={running ? "Selesaikan opname yang berjalan dulu" : undefined}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} /> Mulai Opname Baru
        </button>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">Belum ada stock opname.</p>
          <p className="mt-1 text-xs text-slate-500">Stock opname adalah pencocokan stok di sistem dengan hasil hitung fisik di lapangan.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          {list.map((o) => {
            const pct = o.total ? Math.round((o.dihitung / o.total) * 100) : 0;
            return (
              <li key={o.id}>
                <Link href={`/admin/inventaris/opname/${o.id}`} className="group flex items-center gap-4 p-4 transition hover:bg-slate-50/70">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-800">{o.judul}</p>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          o.status === "berjalan" ? "border-amber-200 bg-amber-50 text-amber-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {o.status === "berjalan" ? "Berjalan" : "Selesai"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatTanggal(o.tanggal)} · {LINGKUP_LABEL[o.lingkup]}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-500" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {o.dihitung}/{o.total} dihitung · {o.selisih} selisih
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {open && <StartModal onClose={() => setOpen(false)} />}
    </div>
  );
}

function StartModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [judul, setJudul] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [lingkup, setLingkup] = useState<LingkupOpname>("semua");
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const d = new Date();
    setJudul(`Stock Opname ${BULAN[d.getMonth()]} ${d.getFullYear()}`);
    setTanggal(todayLocal());
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      try {
        const r = await mulaiOpname({ judul, tanggal, lingkup, catatan });
        if (r.success && r.id) {
          router.push(`/admin/inventaris/opname/${r.id}`);
          router.refresh();
        } else {
          setError(r.message);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <form
        onSubmit={submit}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Mulai stock opname"
        className="max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#14213d]">Mulai Stock Opname</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        <p className="rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">
          Sistem mencatat stok semua barang saat ini sebagai pembanding. Setelah itu kamu menghitung barang secara fisik
          dan mengisi jumlahnya. Stok baru berubah ketika opname diselesaikan.
        </p>

        <div>
          <label htmlFor="judul" className="text-xs font-semibold text-slate-600">Judul *</label>
          <input id="judul" required maxLength={150} value={judul} onChange={(e) => setJudul(e.target.value)} className={fieldClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="tgl" className="text-xs font-semibold text-slate-600">Tanggal *</label>
            <Tanggal id="tgl" required value={tanggal} onChange={(e) => setTanggal(e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="lingkup" className="text-xs font-semibold text-slate-600">Lingkup</label>
            <Select id="lingkup" value={lingkup} onChange={(e) => setLingkup(e.target.value as LingkupOpname)} className={fieldClass}>
              {(Object.keys(LINGKUP_LABEL) as LingkupOpname[]).map((k) => (
                <option key={k} value={k}>{LINGKUP_LABEL[k]}</option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <label htmlFor="catatan" className="text-xs font-semibold text-slate-600">Catatan (opsional)</label>
          <textarea id="catatan" rows={2} maxLength={300} value={catatan} onChange={(e) => setCatatan(e.target.value)} className={`${fieldClass} resize-none`} />
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <XCircle size={16} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
            Batal
          </button>
          <button type="submit" disabled={isPending || !tanggal} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
            {isPending && <Loader2 size={16} className="animate-spin" />}
            Mulai Opname
          </button>
        </div>
      </form>
    </div>
  );
}
