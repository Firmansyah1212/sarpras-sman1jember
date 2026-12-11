"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Modal from "./Modal";

interface Props {
  nama: string;
  onConfirm: (alasan: string) => Promise<void>;
  onClose: () => void;
}

export default function RejectDialog({ nama, onConfirm, onClose }: Props) {
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!alasan.trim()) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onConfirm(alasan.trim());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menolak peminjaman.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      eyebrow="Tolak pengajuan"
      title="Berikan alasan penolakan"
      busy={busy}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={busy} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200/60 disabled:opacity-50">
            Batal
          </button>
          <button type="button" onClick={submit} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60">
            {busy && <Loader2 size={15} className="animate-spin" />}
            Tolak pengajuan
          </button>
        </div>
      }
    >
      <p className="text-sm text-slate-500">
        Alasan ini akan tersimpan untuk pengajuan atas nama <b className="text-slate-800">{nama}</b>.
      </p>
      <textarea
        value={alasan}
        onChange={(e) => {
          setAlasan(e.target.value);
          if (error) setError("");
        }}
        rows={5}
        autoFocus
        placeholder="Contoh: jadwal bentrok dengan kegiatan sekolah."
        className={`mt-4 w-full resize-none rounded-2xl border bg-white p-4 text-sm outline-none transition focus:ring-4 ${
          error ? "border-rose-400 focus:ring-rose-500/10" : "border-slate-200 focus:border-blue-400 focus:ring-blue-500/10"
        }`}
      />
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </Modal>
  );
}
