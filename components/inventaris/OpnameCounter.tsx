"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Download,
  Loader2,
  ScanLine,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { batalkanOpname, selesaikanOpname, simpanHitungOpname } from "@/lib/actions-opname";
import { LINGKUP_LABEL, parseBarangId, type Opname, type OpnameItem } from "@/lib/opname-config";
import { MAX_JUMLAH, KATEGORI_LABEL, formatAngka, formatTanggal } from "@/lib/inventaris-config";
import QrScannerModal from "./QrScannerModal";

interface Row extends OpnameItem {
  input: string; // isi kolom jumlah fisik
  note: string; // isi kolom catatan
  saving: boolean;
  error: string;
}

type Filter = "semua" | "belum" | "selisih";

const selisihOf = (r: { stok_fisik: number | null; stok_sistem: number }) =>
  r.stok_fisik === null ? null : r.stok_fisik - r.stok_sistem;

function SelisihBadge({ value }: { value: number | null }) {
  if (value === null) return <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">Belum</span>;
  if (value === 0) return <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">Sesuai</span>;
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${value > 0 ? "border-blue-200 bg-blue-50 text-blue-700" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
      {value > 0 ? "+" : "−"}
      {formatAngka(Math.abs(value))}
    </span>
  );
}

export default function OpnameCounter({ opname, items }: { opname: Opname; items: OpnameItem[] }) {
  const router = useRouter();
  const running = opname.status === "berjalan";
  const [isPending, startTransition] = useTransition();

  const [rows, setRows] = useState<Row[]>(() =>
    items.map((i) => ({
      ...i,
      input: i.stok_fisik === null ? "" : String(i.stok_fisik),
      note: i.catatan ?? "",
      saving: false,
      error: "",
    }))
  );
  const [filter, setFilter] = useState<Filter>("semua");
  const [search, setSearch] = useState("");
  const [scanning, setScanning] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [confirm, setConfirm] = useState<"selesai" | "batal" | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const patch = (barangId: string, p: Partial<Row>) =>
    setRows((list) => list.map((r) => (r.barang_id === barangId ? { ...r, ...p } : r)));

  const stats = useMemo(() => {
    let dihitung = 0;
    let selisih = 0;
    for (const r of rows) {
      if (r.stok_fisik !== null) {
        dihitung++;
        if (r.stok_fisik !== r.stok_sistem) selisih++;
      }
    }
    return { total: rows.length, dihitung, belum: rows.length - dihitung, selisih };
  }, [rows]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "belum" && r.stok_fisik !== null) return false;
      if (filter === "selisih" && (r.stok_fisik === null || r.stok_fisik === r.stok_sistem)) return false;
      if (!q) return true;
      return (
        (r.barang?.nama ?? "").toLowerCase().includes(q) ||
        (r.barang?.kode ?? "").toLowerCase().includes(q) ||
        (r.barang?.lokasi ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, filter, search]);

  /* ---------- simpan satu baris ---------- */
  const persist = async (row: Row, inputValue: string, noteValue: string) => {
    const text = inputValue.trim();
    const fisik = text === "" ? null : Number(text);

    if (fisik !== null && (!Number.isInteger(fisik) || fisik < 0 || fisik > MAX_JUMLAH)) {
      patch(row.barang_id, { error: "Isi bilangan bulat 0 atau lebih." });
      return;
    }
    if (fisik === row.stok_fisik && noteValue.trim() === (row.catatan ?? "")) {
      patch(row.barang_id, { error: "" });
      return;
    }

    patch(row.barang_id, { saving: true, error: "" });
    try {
      const r = await simpanHitungOpname({
        opname_id: opname.id,
        barang_id: row.barang_id,
        stok_fisik: fisik,
        catatan: noteValue,
      });
      if (r.success) patch(row.barang_id, { saving: false, stok_fisik: fisik, catatan: noteValue.trim() || null, error: "" });
      else patch(row.barang_id, { saving: false, error: r.message });
    } catch (e) {
      patch(row.barang_id, { saving: false, error: e instanceof Error ? e.message : "Gagal menyimpan." });
    }
  };

  const markMatch = (row: Row) => {
    const v = String(row.stok_sistem);
    patch(row.barang_id, { input: v });
    persist(row, v, row.note);
  };

  /* ---------- hasil pindai QR ---------- */
  const onScan = (text: string) => {
    setScanning(false);
    const id = parseBarangId(text);
    const row = id ? rows.find((r) => r.barang_id === id) : undefined;

    if (!row) {
      setFlash({ type: "error", message: "QR terbaca, tetapi barangnya tidak ada di stock opname ini." });
      return;
    }

    setFlash(null);
    setFilter("semua");
    setSearch("");
    setHighlight(row.barang_id);
    setTimeout(() => {
      document.getElementById(`row-${row.barang_id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      inputRefs.current[row.barang_id]?.focus();
      inputRefs.current[row.barang_id]?.select();
    }, 120);
    setTimeout(() => setHighlight((h) => (h === row.barang_id ? null : h)), 3500);
  };

  /* ---------- selesai / batal ---------- */
  const finish = () => {
    startTransition(async () => {
      try {
        const r = await selesaikanOpname(opname.id);
        setConfirm(null);
        if (r.success) {
          router.refresh();
        } else {
          setFlash({ type: "error", message: r.message });
        }
      } catch (e) {
        setConfirm(null);
        setFlash({ type: "error", message: e instanceof Error ? e.message : "Terjadi kesalahan." });
      }
    });
  };

  const cancel = () => {
    startTransition(async () => {
      try {
        const r = await batalkanOpname(opname.id);
        if (r.success) {
          router.replace("/admin/inventaris/opname");
          router.refresh();
        } else {
          setConfirm(null);
          setFlash({ type: "error", message: r.message });
        }
      } catch (e) {
        setConfirm(null);
        setFlash({ type: "error", message: e instanceof Error ? e.message : "Terjadi kesalahan." });
      }
    });
  };

  /* ---------- ekspor CSV (opname selesai) ---------- */
  const exportCsv = () => {
    const esc = (v: unknown) => {
      const s = String(v ?? "");
      return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
    };
    const header = ["Barang", "Kode", "Lokasi", "Satuan", "Stok Sistem", "Stok Fisik", "Selisih", "Disesuaikan", "Catatan"].map(esc).join(",");
    const body = rows.map((r) => {
      const s = selisihOf(r);
      return [
        r.barang?.nama, r.barang?.kode, r.barang?.lokasi, r.barang?.satuan,
        r.stok_sistem, r.stok_fisik ?? "", s ?? "", r.stok_disesuaikan ? "Ya" : "Tidak", r.catatan ?? "",
      ].map(esc).join(",");
    });
    const blob = new Blob(["\uFEFF" + [header, ...body].join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stock-opname-${opname.tanggal}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const pct = stats.total ? Math.round((stats.dihitung / stats.total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* ===== Ringkasan ===== */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[#14213d]">{opname.judul}</h2>
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${running ? "border-amber-200 bg-amber-50 text-amber-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
                {running ? "Berjalan" : "Selesai"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatTanggal(opname.tanggal)} · {LINGKUP_LABEL[opname.lingkup]}
            </p>
            {opname.catatan && <p className="mt-1 text-xs text-slate-400">{opname.catatan}</p>}
          </div>

          {running ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setConfirm("batal")} className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50">
                <Trash2 size={14} /> Batalkan
              </button>
              <button type="button" onClick={() => setConfirm("selesai")} disabled={stats.dihitung === 0} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
                <Check size={14} /> Selesaikan Opname
              </button>
            </div>
          ) : (
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700">
              <Download size={14} /> Ekspor CSV
            </button>
          )}
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-blue-500 transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Total barang", value: stats.total, tone: "text-slate-800" },
            { label: "Sudah dihitung", value: stats.dihitung, tone: "text-blue-600" },
            { label: "Belum dihitung", value: stats.belum, tone: "text-amber-600" },
            { label: "Ada selisih", value: stats.selisih, tone: "text-rose-600" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] text-slate-500">{s.label}</p>
              <p className={`text-lg font-bold ${s.tone}`}>{formatAngka(s.value)}</p>
            </div>
          ))}
        </div>
      </div>

      {flash && (
        <div role="status" className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${flash.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
          {flash.type === "success" ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <XCircle size={18} className="mt-0.5 shrink-0" />}
          <span className="flex-1">{flash.message}</span>
          <button type="button" onClick={() => setFlash(null)} aria-label="Tutup" className="opacity-60 hover:opacity-100"><X size={16} /></button>
        </div>
      )}

      {/* ===== Alat bantu ===== */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, kode, atau lokasi..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
        <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
          {([["semua", "Semua"], ["belum", "Belum dihitung"], ["selisih", "Ada selisih"]] as [Filter, string][]).map(([k, label]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === k ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
              {label}
            </button>
          ))}
        </div>
        {running && (
          <button type="button" onClick={() => setScanning(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700">
            <ScanLine size={16} /> Pindai QR
          </button>
        )}
      </div>

      {/* ===== Daftar barang ===== */}
      {shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Tidak ada barang yang cocok dengan filter.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          {shown.map((r) => {
            const selisih = selisihOf(r);
            const needsNote = running && selisih !== null && selisih !== 0;
            return (
              <li key={r.id} id={`row-${r.barang_id}`} className={`p-4 transition-colors duration-500 ${highlight === r.barang_id ? "bg-amber-50" : ""}`}>
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                  <div className="min-w-0 md:flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{r.barang?.nama ?? "Barang dihapus"}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {[r.barang?.kode, r.barang?.lokasi].filter(Boolean).join(" · ") || (r.barang ? KATEGORI_LABEL[r.barang.kategori] : "")}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-16 text-center">
                      <p className="text-[10px] uppercase tracking-wide text-slate-400">Sistem</p>
                      <p className="text-sm font-bold text-slate-700">
                        {formatAngka(r.stok_sistem)} <span className="text-[10px] font-normal text-slate-400">{r.barang?.satuan}</span>
                      </p>
                    </div>

                    {running ? (
                      <div className="flex items-center gap-1.5">
                        <div>
                          <p className="text-center text-[10px] uppercase tracking-wide text-slate-400">Fisik</p>
                          <input
                            ref={(el) => {
                              inputRefs.current[r.barang_id] = el;
                            }}
                            type="number"
                            inputMode="numeric"
                            min={0}
                            step={1}
                            value={r.input}
                            aria-label={`Jumlah fisik ${r.barang?.nama ?? ""}`}
                            onChange={(e) => patch(r.barang_id, { input: e.target.value, error: "" })}
                            onBlur={() => persist(r, r.input, r.note)}
                            onKeyDown={(e) => e.key === "Enter" && (e.currentTarget.blur())}
                            className={`w-24 rounded-xl border bg-white px-3 py-2 text-center text-sm font-bold text-slate-900 outline-none transition focus:ring-4 ${r.error ? "border-rose-400 focus:ring-rose-500/10" : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/10"}`}
                          />
                        </div>
                        <button type="button" onClick={() => markMatch(r)} title="Jumlah fisik sama dengan sistem" className="mt-4 rounded-lg border border-slate-200 px-2.5 py-2 text-[11px] font-semibold text-slate-500 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700">
                          = Sesuai
                        </button>
                        <span className="mt-4 flex h-5 w-5 items-center justify-center">
                          {r.saving && <Loader2 size={14} className="animate-spin text-blue-500" />}
                        </span>
                      </div>
                    ) : (
                      <div className="w-16 text-center">
                        <p className="text-[10px] uppercase tracking-wide text-slate-400">Fisik</p>
                        <p className="text-sm font-bold text-slate-900">{r.stok_fisik === null ? "—" : formatAngka(r.stok_fisik)}</p>
                      </div>
                    )}

                    <div className="w-16 text-right">
                      <SelisihBadge value={selisih} />
                    </div>
                  </div>
                </div>

                {r.error && <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{r.error}</p>}

                {running && needsNote && (
                  <input
                    value={r.note}
                    maxLength={200}
                    onChange={(e) => patch(r.barang_id, { note: e.target.value })}
                    onBlur={() => persist(r, r.input, r.note)}
                    placeholder="Alasan selisih (opsional), mis. rusak / hilang / belum dicatat"
                    className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                )}
                {!running && r.catatan && <p className="mt-2 text-xs text-slate-500">Catatan: {r.catatan}</p>}
                {!running && r.stok_disesuaikan && <p className="mt-1 text-[11px] font-semibold text-blue-600">Stok sudah disesuaikan ke hasil hitung fisik.</p>}
              </li>
            );
          })}
        </ul>
      )}

      {scanning && <QrScannerModal onResult={onScan} onClose={() => setScanning(false)} />}

      {/* ===== Konfirmasi ===== */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm" onMouseDown={() => !isPending && setConfirm(null)}>
          <div role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            {confirm === "selesai" ? (
              <>
                <h3 className="text-base font-bold text-[#14213d]">Selesaikan stock opname?</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                  <li><b className="text-slate-800">{stats.dihitung}</b> barang sudah dihitung.</li>
                  <li>
                    Stok <b className="text-rose-600">{stats.selisih}</b> barang yang berselisih akan <b>diubah mengikuti hasil hitung fisik</b>, dan dicatat di riwayat barang masuk/keluar.
                  </li>
                  {stats.belum > 0 && <li><b className="text-amber-600">{stats.belum}</b> barang belum dihitung, stoknya tidak diubah.</li>}
                </ul>
                <p className="mt-3 text-xs text-slate-400">Setelah selesai, hasil hitung tidak bisa diubah lagi.</p>
              </>
            ) : (
              <>
                <h3 className="text-base font-bold text-[#14213d]">Batalkan stock opname?</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">Semua hasil hitung pada opname ini akan dihapus. Stok barang tidak berubah.</p>
              </>
            )}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setConfirm(null)} disabled={isPending} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
                Kembali
              </button>
              <button
                type="button"
                onClick={confirm === "selesai" ? finish : cancel}
                disabled={isPending}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${confirm === "selesai" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}`}
              >
                {isPending && <Loader2 size={16} className="animate-spin" />}
                {confirm === "selesai" ? "Ya, selesaikan" : "Ya, batalkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
