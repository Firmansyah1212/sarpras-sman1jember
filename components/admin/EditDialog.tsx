"use client";

import { Jam, Tanggal } from "@/components/ui/PemilihWaktu";
import Select from "@/components/ui/Select";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Modal from "./Modal";

interface Props {
  item: any;
  onSave: (form: FormData) => Promise<void>;
  onClose: () => void;
}

const field =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10";
const label = "text-xs font-medium text-slate-600";

export default function EditDialog({ item, onSave, onClose }: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSave(new FormData(e.currentTarget));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan perubahan.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      eyebrow="Ubah data"
      title="Edit peminjaman"
      busy={busy}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={busy} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200/60 disabled:opacity-50">
            Batal
          </button>
          <button type="submit" form="form-edit-peminjaman" disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
            {busy && <Loader2 size={15} className="animate-spin" />}
            Simpan perubahan
          </button>
        </div>
      }
    >
      <form id="form-edit-peminjaman" onSubmit={submit} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        <div>
          <label className={label}>Nama peminjam</label>
          <input name="nama" defaultValue={item.nama ?? ""} required className={field} />
        </div>

        <div>
          <label className={label}>Asal pemohon</label>
          <input name="asal_pemohon" defaultValue={item.kelas ?? ""} required placeholder="Contoh: Guru, OSIS, Siswa Kelas X.1" className={field} />
        </div>

        <div>
          <label className={label}>Ruangan / tempat dipinjam</label>
          <Select name="ruangan" defaultValue={item.ruangan ?? ""} required className={field}>
            <option value="">Pilih tempat</option>

            <optgroup label="Fasilitas">
              <option>Aula Pratama</option>
              <option>Aula Madya</option>
              <option>Aula Jarkasi</option>
              <option>Lab Komputer 1</option>
              <option>Lab Komputer 2</option>
              <option>Lab Komputer 3</option>
              <option>Lapangan</option>
              <option>Ruang Rapat</option>
            </optgroup>

            <optgroup label="Kelas X">
              {Array.from({ length: 11 }, (_, i) => (
                <option key={i + 1}>X.{i + 1}</option>
              ))}
            </optgroup>

            <optgroup label="Kelas XI dan XII">
              <option>XI Humaniora</option>
              <option>XII Humaniora</option>
              <option>XI Kesehatan 1</option>
              <option>XI Kesehatan 2</option>
              <option>XI Kesehatan 3</option>
              <option>XII Kesehatan 1</option>
              <option>XII Kesehatan 2</option>
              <option>XII Kesehatan 3</option>
              <option>XI Teknik 1</option>
              <option>XI Teknik 2</option>
              <option>XII Teknik 1</option>
              <option>XII Teknik 2</option>
              <option>XII Teknik 3</option>
              <option>XI IPA 1</option>
              <option>XI IPA 2</option>
              <option>XI IPA 3</option>
              <option>XII IPA 1</option>
              <option>XII IPA 2</option>
              <option>XI IPS 1</option>
              <option>XI IPS 2</option>
              <option>XII IPS 1</option>
              <option>XII IPS 2</option>
            </optgroup>
          </Select>
        </div>

        <div>
          <label className={label}>Tanggal</label>
          <Tanggal name="tanggal" defaultValue={item.tanggal ?? ""} required className={field} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label}>Jam mulai</label>
            <Jam name="jam_mulai" defaultValue={item.jam_mulai?.slice(0, 5) ?? ""} required className={field} />
          </div>
          <div>
            <label className={label}>Jam selesai</label>
            <Jam name="jam_selesai" defaultValue={item.jam_selesai?.slice(0, 5) ?? ""} required className={field} />
          </div>
        </div>

        <div>
          <label className={label}>Keperluan</label>
          <textarea name="keperluan" defaultValue={item.keperluan ?? ""} rows={4} required className={`${field} resize-none`} />
        </div>

        <input type="hidden" name="file_url" value={item.file_url ?? ""} readOnly />
      </form>
    </Modal>
  );
}
