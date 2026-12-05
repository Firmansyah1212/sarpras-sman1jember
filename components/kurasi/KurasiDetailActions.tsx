"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Trash2, XCircle } from "lucide-react";
import { deleteKurasi, updateKurasiStatus } from "@/lib/actions-kurasi";
import { STATUS_KURASI, STATUS_LABEL, type StatusKurasi } from "@/lib/kurasi-config";

const tone: Record<StatusKurasi, string> = {
  baru: "border-blue-500 bg-blue-50 text-blue-700 ring-blue-500/10",
  diproses: "border-amber-500 bg-amber-50 text-amber-700 ring-amber-500/10",
  diterima: "border-emerald-500 bg-emerald-50 text-emerald-700 ring-emerald-500/10",
  ditolak: "border-rose-500 bg-rose-50 text-rose-700 ring-rose-500/10",
};

export default function KurasiDetailActions({
  id,
  status: initialStatus,
  catatan: initialCatatan,
}: {
  id: string;
  status: StatusKurasi;
  catatan: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<StatusKurasi>(initialStatus);
  const [catatan, setCatatan] = useState(initialCatatan);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [flash, setFlash] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const save = () => {
    setFlash(null);
    startTransition(async () => {
      try {
        const r = await updateKurasiStatus(id, status, catatan);
        setFlash({ type: r.success ? "success" : "error", message: r.message });
        if (r.success) router.refresh();
      } catch (e) {
        setFlash({ type: "error", message: e instanceof Error ? e.message : "Terjadi kesalahan." });
      }
    });
  };

  const remove = () => {
    startTransition(async () => {
      try {
        const r = await deleteKurasi(id);
        if (r.success) {
          router.replace("/admin/kurasi");
          router.refresh();
        } else {
          setFlash({ type: "error", message: r.message });
          setConfirmDelete(false);
        }
      } catch (e) {
        setFlash({ type: "error", message: e instanceof Error ? e.message : "Terjadi kesalahan." });
        setConfirmDelete(false);
      }
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5">
      <h2 className="text-sm font-bold text-[#14213d]">Tindak lanjut</h2>

      <div>
        <p className="text-xs font-semibold text-slate-600">Status</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {STATUS_KURASI.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                status === s ? `${tone[s]} ring-4` : "border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="catatan" className="text-xs font-semibold text-slate-600">
          Catatan admin
        </label>
        <textarea
          id="catatan"
          rows={3}
          maxLength={1000}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Catatan internal, misalnya berkas yang perlu dilengkapi"
          className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
        />
      </div>

      {flash && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
            flash.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {flash.type === "success" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
          {flash.message}
        </div>
      )}

      <button
        type="button"
        onClick={save}
        disabled={isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
      >
        {isPending && !confirmDelete && <Loader2 size={16} className="animate-spin" />}
        Simpan
      </button>

      <div className="border-t border-slate-100 pt-4">
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 size={16} /> Hapus pengajuan
          </button>
        ) : (
          <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
            <p className="text-xs leading-relaxed text-rose-700">
              Pengajuan beserta seluruh berkasnya akan dihapus permanen. Lanjutkan?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
                Batal
              </button>
              <button
                type="button"
                onClick={remove}
                disabled={isPending}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {isPending && <Loader2 size={13} className="animate-spin" />} Ya, hapus
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
