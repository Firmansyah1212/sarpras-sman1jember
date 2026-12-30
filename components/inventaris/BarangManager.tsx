"use client";

import Select from "@/components/ui/Select";
import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  PackageMinus,
  PackagePlus,
  Pencil,
  QrCode,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { createBarang, deleteBarang, updateBarang } from "@/lib/actions-inventaris";
import {
  KATEGORI_LABEL,
  SATUAN_OPTIONS,
  formatAngka,
  type Barang,
  type KategoriBarang,
} from "@/lib/inventaris-config";
import StatusBadge from "./StatusBadge";
import BarangQrModal from "./BarangQrModal";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";
const labelClass = "text-xs font-semibold text-slate-600";

interface FormState {
  nama: string;
  kode: string;
  kategori: KategoriBarang;
  satuan: string;
  stok_awal: string;
  stok_minimum: string;
  lokasi: string;
  keterangan: string;
}

const emptyForm: FormState = {
  nama: "",
  kode: "",
  kategori: "inventaris",
  satuan: "unit",
  stok_awal: "0",
  stok_minimum: "0",
  lokasi: "",
  keterangan: "",
};

type Flash = { type: "success" | "error"; message: string } | null;

export default function BarangManager({ barang }: { barang: Barang[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState<"semua" | KategoriBarang>("semua");
  const [modal, setModal] = useState<{ mode: "add" } | { mode: "edit"; barang: Barang } | null>(null);
  const [toDelete, setToDelete] = useState<Barang | null>(null);
  const [qrBarang, setQrBarang] = useState<Barang | null>(null);
  const [flash, setFlash] = useState<Flash>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return barang.filter((b) => {
      if (kategori !== "semua" && b.kategori !== kategori) return false;
      if (!q) return true;
      return (
        b.nama.toLowerCase().includes(q) ||
        (b.kode ?? "").toLowerCase().includes(q) ||
        (b.lokasi ?? "").toLowerCase().includes(q)
      );
    });
  }, [barang, search, kategori]);

  const done = (result: { success: boolean; message: string }) => {
    setFlash({ type: result.success ? "success" : "error", message: result.message });
    if (result.success) router.refresh();
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, kode, atau lokasi barang..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <Select
          value={kategori}
          onChange={(e) => setKategori(e.target.value as "semua" | KategoriBarang)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
        >
          <option value="semua">Semua kategori</option>
          <option value="inventaris">{KATEGORI_LABEL.inventaris}</option>
          <option value="habis_pakai">{KATEGORI_LABEL.habis_pakai}</option>
        </Select>

        <button
          type="button"
          onClick={() => setModal({ mode: "add" })}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={16} /> Tambah Barang
        </button>
      </div>

      {flash && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
            flash.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {flash.type === "success" ? (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          ) : (
            <XCircle size={18} className="mt-0.5 shrink-0" />
          )}
          <span className="flex-1">{flash.message}</span>
          <button type="button" onClick={() => setFlash(null)} aria-label="Tutup" className="opacity-60 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Daftar */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            {barang.length === 0 ? "Belum ada data barang." : "Tidak ada barang yang cocok."}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {barang.length === 0 ? 'Klik "Tambah Barang" untuk mulai mengisi inventaris.' : "Coba ubah kata kunci atau filter."}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Barang</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 text-right font-semibold">Stok</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => (
                  <tr key={b.id} className="transition hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <Link href={`/admin/inventaris/barang/${b.id}`} className="font-semibold text-slate-800 hover:text-blue-600 hover:underline">{b.nama}</Link>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {[b.kode, b.lokasi].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{KATEGORI_LABEL[b.kategori]}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-base font-bold text-slate-900">{formatAngka(b.stok)}</span>{" "}
                      <span className="text-xs text-slate-500">{b.satuan}</span>
                      {b.stok_minimum > 0 && (
                        <p className="text-[11px] text-slate-400">min. {formatAngka(b.stok_minimum)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge barang={b} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <IconLink href={`/admin/inventaris/masuk?barang=${b.id}`} label="Barang masuk" tone="emerald">
                          <PackagePlus size={16} />
                        </IconLink>
                        <IconLink href={`/admin/inventaris/keluar?barang=${b.id}`} label="Barang keluar" tone="rose">
                          <PackageMinus size={16} />
                        </IconLink>
                        <IconButton label="Lihat QR" onClick={() => setQrBarang(b)}>
                          <QrCode size={16} />
                        </IconButton>
                        <IconButton label="Edit" onClick={() => setModal({ mode: "edit", barang: b })}>
                          <Pencil size={16} />
                        </IconButton>
                        <IconButton label="Hapus" tone="rose" onClick={() => setToDelete(b)}>
                          <Trash2 size={16} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* HP */}
          <div className="space-y-3 md:hidden">
            {filtered.map((b) => (
              <div key={b.id} className="rounded-2xl border border-slate-200/80 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/admin/inventaris/barang/${b.id}`} className="font-semibold text-slate-800 hover:text-blue-600 hover:underline">{b.nama}</Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {[b.kode, b.lokasi].filter(Boolean).join(" · ") || KATEGORI_LABEL[b.kategori]}
                    </p>
                  </div>
                  <StatusBadge barang={b} />
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <span className="text-2xl font-bold text-slate-900">{formatAngka(b.stok)}</span>{" "}
                    <span className="text-xs text-slate-500">{b.satuan}</span>
                    <p className="text-[11px] text-slate-400">{KATEGORI_LABEL[b.kategori]}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <IconLink href={`/admin/inventaris/masuk?barang=${b.id}`} label="Barang masuk" tone="emerald">
                      <PackagePlus size={17} />
                    </IconLink>
                    <IconLink href={`/admin/inventaris/keluar?barang=${b.id}`} label="Barang keluar" tone="rose">
                      <PackageMinus size={17} />
                    </IconLink>
                    <IconButton label="Lihat QR" onClick={() => setQrBarang(b)}>
                      <QrCode size={17} />
                    </IconButton>
                    <IconButton label="Edit" onClick={() => setModal({ mode: "edit", barang: b })}>
                      <Pencil size={17} />
                    </IconButton>
                    <IconButton label="Hapus" tone="rose" onClick={() => setToDelete(b)}>
                      <Trash2 size={17} />
                    </IconButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <p className="text-xs text-slate-400">
        Menampilkan {filtered.length} dari {barang.length} barang. Stok diubah lewat menu Barang Masuk dan Barang Keluar.
      </p>

      {modal && (
        <BarangModal
          mode={modal.mode}
          barang={modal.mode === "edit" ? modal.barang : undefined}
          onClose={() => setModal(null)}
          onDone={(r) => {
            done(r);
            if (r.success) setModal(null);
          }}
        />
      )}

      {qrBarang && <BarangQrModal barang={qrBarang} onClose={() => setQrBarang(null)} />}

      {toDelete && (
        <DeleteDialog
          barang={toDelete}
          onClose={() => setToDelete(null)}
          onDone={(r) => {
            done(r);
            setToDelete(null);
          }}
        />
      )}
    </div>
  );
}

/* ---------- tombol kecil ---------- */
const toneClass = {
  slate: "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
  emerald: "text-emerald-600 hover:bg-emerald-50",
  rose: "text-rose-500 hover:bg-rose-50",
} as const;

function IconButton({
  children,
  label,
  onClick,
  tone = "slate",
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  tone?: keyof typeof toneClass;
}) {
  return (
    <button type="button" onClick={onClick} title={label} aria-label={label} className={`rounded-lg p-2 transition ${toneClass[tone]}`}>
      {children}
    </button>
  );
}

function IconLink({
  children,
  label,
  href,
  tone = "slate",
}: {
  children: React.ReactNode;
  label: string;
  href: string;
  tone?: keyof typeof toneClass;
}) {
  return (
    <Link href={href} title={label} aria-label={label} className={`rounded-lg p-2 transition ${toneClass[tone]}`}>
      {children}
    </Link>
  );
}

/* ---------- modal tambah / edit ---------- */
function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#14213d]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function BarangModal({
  mode,
  barang,
  onClose,
  onDone,
}: {
  mode: "add" | "edit";
  barang?: Barang;
  onClose: () => void;
  onDone: (r: { success: boolean; message: string }) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [form, setForm] = useState<FormState>(
    barang
      ? {
          nama: barang.nama,
          kode: barang.kode ?? "",
          kategori: barang.kategori,
          satuan: barang.satuan,
          stok_awal: "0",
          stok_minimum: String(barang.stok_minimum),
          lokasi: barang.lokasi ?? "",
          keterangan: barang.keterangan ?? "",
        }
      : emptyForm
  );

  const set = (key: keyof FormState, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const payload = {
      nama: form.nama,
      kode: form.kode,
      kategori: form.kategori,
      satuan: form.satuan,
      stok_minimum: Number(form.stok_minimum || 0),
      lokasi: form.lokasi,
      keterangan: form.keterangan,
      ...(mode === "add" ? { stok_awal: Number(form.stok_awal || 0) } : {}),
    };

    startTransition(async () => {
      try {
        const result =
          mode === "add" ? await createBarang(payload) : await updateBarang(barang!.id, payload);
        if (result.success) onDone(result);
        else setError(result.message);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      }
    });
  };

  return (
    <ModalShell title={mode === "add" ? "Tambah Barang" : "Edit Barang"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="nama">Nama barang *</label>
          <input id="nama" required maxLength={150} value={form.nama} onChange={(e) => set("nama", e.target.value)} placeholder="Contoh: Proyektor Epson" className={fieldClass} />
        </div>

        <div>
          <p className={labelClass}>Kategori</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {(["inventaris", "habis_pakai"] as KategoriBarang[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => set("kategori", k)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                  form.kategori === k
                    ? "border-blue-500 bg-blue-50 text-blue-700 ring-4 ring-blue-500/10"
                    : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {KATEGORI_LABEL[k]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="kode">Kode (opsional)</label>
            <input id="kode" maxLength={40} value={form.kode} onChange={(e) => set("kode", e.target.value)} placeholder="INV-001" className={fieldClass} />
          </div>
          <div>
            <label className={labelClass} htmlFor="satuan">Satuan</label>
            <input id="satuan" list="satuan-list" maxLength={20} value={form.satuan} onChange={(e) => set("satuan", e.target.value)} className={fieldClass} />
            <datalist id="satuan-list">
              {SATUAN_OPTIONS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {mode === "add" ? (
            <div>
              <label className={labelClass} htmlFor="stok_awal">Stok awal</label>
              <input id="stok_awal" type="number" inputMode="numeric" min={0} step={1} value={form.stok_awal} onChange={(e) => set("stok_awal", e.target.value)} className={fieldClass} />
            </div>
          ) : (
            <div>
              <p className={labelClass}>Stok saat ini</p>
              <p className="mt-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-700">
                {formatAngka(barang!.stok)} {barang!.satuan}
              </p>
            </div>
          )}
          <div>
            <label className={labelClass} htmlFor="stok_minimum">Stok minimum</label>
            <input id="stok_minimum" type="number" inputMode="numeric" min={0} step={1} value={form.stok_minimum} onChange={(e) => set("stok_minimum", e.target.value)} className={fieldClass} />
          </div>
        </div>
        <p className="-mt-2 text-[11px] text-slate-400">
          Barang ditandai &quot;Menipis&quot; jika stok sama dengan atau di bawah stok minimum. Isi 0 untuk menonaktifkan.
        </p>

        <div>
          <label className={labelClass} htmlFor="lokasi">Lokasi penyimpanan</label>
          <input id="lokasi" maxLength={100} value={form.lokasi} onChange={(e) => set("lokasi", e.target.value)} placeholder="Contoh: Gudang Gedung B" className={fieldClass} />
        </div>

        <div>
          <label className={labelClass} htmlFor="keterangan">Keterangan</label>
          <textarea id="keterangan" rows={2} maxLength={300} value={form.keterangan} onChange={(e) => set("keterangan", e.target.value)} className={`${fieldClass} resize-none`} />
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <XCircle size={16} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
            Batal
          </button>
          <button type="submit" disabled={isPending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {isPending && <Loader2 size={16} className="animate-spin" />}
            {isPending ? "Menyimpan..." : mode === "add" ? "Simpan Barang" : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* ---------- konfirmasi hapus ---------- */
function DeleteDialog({
  barang,
  onClose,
  onDone,
}: {
  barang: Barang;
  onClose: () => void;
  onDone: (r: { success: boolean; message: string }) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const confirm = () => {
    startTransition(async () => {
      try {
        onDone(await deleteBarang(barang.id));
      } catch (err) {
        onDone({ success: false, message: err instanceof Error ? err.message : "Terjadi kesalahan." });
      }
    });
  };

  return (
    <ModalShell title="Hapus barang?" onClose={onClose}>
      <p className="text-sm leading-relaxed text-slate-600">
        <b className="text-slate-800">{barang.nama}</b> akan dihapus beserta seluruh riwayat barang masuk dan keluarnya.
        Tindakan ini tidak bisa dibatalkan.
      </p>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
          Batal
        </button>
        <button type="button" onClick={confirm} disabled={isPending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60">
          {isPending && <Loader2 size={16} className="animate-spin" />}
          Ya, hapus
        </button>
      </div>
    </ModalShell>
  );
}
