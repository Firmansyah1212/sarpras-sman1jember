"use client";

import { Tanggal } from "@/components/ui/PemilihWaktu";
import Select from "@/components/ui/Select";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, PackageMinus, PackagePlus, Search, XCircle } from "lucide-react";
import { catatTransaksi } from "@/lib/actions-inventaris";
import {
  KATEGORI_LABEL,
  MAX_JUMLAH,
  formatAngka,
  formatTanggal,
  type Barang,
  type JenisTransaksi,
  type Transaksi,
} from "@/lib/inventaris-config";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";
const labelClass = "text-xs font-semibold text-slate-600";

function todayLocal() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

interface Props {
  jenis: JenisTransaksi;
  barang: Barang[];
  riwayat: Transaksi[];
  defaultBarangId?: string;
}

export default function TransaksiManager({ jenis, barang, riwayat, defaultBarangId }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isMasuk = jenis === "masuk";

  const [barangId, setBarangId] = useState(
    defaultBarangId && barang.some((b) => b.id === defaultBarangId) ? defaultBarangId : ""
  );
  const [jumlah, setJumlah] = useState("");
  const [tanggal, setTanggal] = useState(""); // diisi di useEffect agar tidak beda dengan server
  const [pihak, setPihak] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    setTanggal(todayLocal());
  }, []);

  const selected = barang.find((b) => b.id === barangId);
  const jumlahNum = Number.parseInt(jumlah, 10);
  const jumlahValid = Number.isInteger(jumlahNum) && jumlahNum > 0 && jumlahNum <= MAX_JUMLAH;
  const melebihiStok = !isMasuk && !!selected && jumlahValid && jumlahNum > selected.stok;
  const stokSetelah =
    selected && jumlahValid ? (isMasuk ? selected.stok + jumlahNum : selected.stok - jumlahNum) : null;

  const canSubmit = !!selected && jumlahValid && !melebihiStok && !!tanggal && !isPending;

  const grouped = useMemo(
    () => ({
      inventaris: barang.filter((b) => b.kategori === "inventaris"),
      habis_pakai: barang.filter((b) => b.kategori === "habis_pakai"),
    }),
    [barang]
  );

  const filteredRiwayat = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = q
      ? riwayat.filter(
          (r) =>
            (r.barang?.nama ?? "").toLowerCase().includes(q) ||
            (r.pihak ?? "").toLowerCase().includes(q) ||
            (r.keterangan ?? "").toLowerCase().includes(q)
        )
      : riwayat;
    return rows.slice(0, 100);
  }, [riwayat, search]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !selected) return;
    setStatus(null);

    startTransition(async () => {
      try {
        const result = await catatTransaksi({
          barang_id: selected.id,
          jenis,
          jumlah: jumlahNum,
          tanggal,
          pihak,
          keterangan,
        });
        setStatus({ type: result.success ? "success" : "error", message: result.message });
        if (result.success) {
          setJumlah("");
          setPihak("");
          setKeterangan("");
          router.refresh();
        }
      } catch (err) {
        setStatus({ type: "error", message: err instanceof Error ? err.message : "Terjadi kesalahan." });
      }
    });
  };

  const accent = isMasuk
    ? { button: "bg-emerald-600 hover:bg-emerald-700", chip: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "bg-emerald-100 text-emerald-600" }
    : { button: "bg-rose-600 hover:bg-rose-700", chip: "bg-rose-50 text-rose-700 border-rose-200", icon: "bg-rose-100 text-rose-600" };

  const Icon = isMasuk ? PackagePlus : PackageMinus;

  const optionLabel = (b: Barang) =>
    `${b.nama} — stok ${formatAngka(b.stok)} ${b.satuan}${!isMasuk && b.stok === 0 ? " (habis)" : ""}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      {/* ===== Form ===== */}
      <form onSubmit={submit} className="h-fit space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 lg:sticky lg:top-[100px]">
        <div className="flex items-center gap-3">
          <span className={`rounded-xl p-2.5 ${accent.icon}`}>
            <Icon size={18} />
          </span>
          <h2 className="text-sm font-bold text-[#14213d]">
            {isMasuk ? "Catat Barang Masuk" : "Catat Barang Keluar"}
          </h2>
        </div>

        <div>
          <label className={labelClass} htmlFor="barang">Barang *</label>
          <Select id="barang" required value={barangId} onChange={(e) => setBarangId(e.target.value)} className={fieldClass}>
            <option value="">{barang.length === 0 ? "Belum ada barang" : "Pilih barang..."}</option>
            {(["inventaris", "habis_pakai"] as const).map(
              (k) =>
                grouped[k].length > 0 && (
                  <optgroup key={k} label={KATEGORI_LABEL[k]}>
                    {grouped[k].map((b) => (
                      <option key={b.id} value={b.id} disabled={!isMasuk && b.stok === 0}>
                        {optionLabel(b)}
                      </option>
                    ))}
                  </optgroup>
                )
            )}
          </Select>
          {barang.length === 0 && (
            <p className="mt-1.5 text-xs text-slate-500">Tambahkan barang dulu di menu Data Barang.</p>
          )}
        </div>

        {selected && (
          <div className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm ${accent.chip}`}>
            <span>Stok saat ini</span>
            <b>
              {formatAngka(selected.stok)} {selected.satuan}
            </b>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="jumlah">Jumlah *</label>
            <input
              id="jumlah"
              required
              type="number"
              inputMode="numeric"
              min={1}
              max={!isMasuk && selected ? selected.stok : MAX_JUMLAH}
              step={1}
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              placeholder="0"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="tanggal">Tanggal *</label>
            <Tanggal id="tanggal" required value={tanggal} onChange={(e) => setTanggal(e.target.value)} className={fieldClass} />
          </div>
        </div>

        {melebihiStok && selected && (
          <p className="text-xs font-medium text-rose-600">
            Jumlah melebihi stok. Maksimal {formatAngka(selected.stok)} {selected.satuan}.
          </p>
        )}
        {stokSetelah !== null && !melebihiStok && selected && (
          <p className="text-xs text-slate-500">
            Stok setelah dicatat:{" "}
            <b className="text-slate-800">
              {formatAngka(stokSetelah)} {selected.satuan}
            </b>
          </p>
        )}

        <div>
          <label className={labelClass} htmlFor="pihak">
            {isMasuk ? "Sumber / supplier (opsional)" : "Penerima / digunakan oleh (opsional)"}
          </label>
          <input
            id="pihak"
            maxLength={150}
            value={pihak}
            onChange={(e) => setPihak(e.target.value)}
            placeholder={isMasuk ? "Contoh: Toko Maju Jaya / Hibah" : "Contoh: Bu Rina / Kelas XI IPA 2"}
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="keterangan">
            {isMasuk ? "Keterangan (opsional)" : "Keperluan (opsional)"}
          </label>
          <textarea
            id="keterangan"
            rows={2}
            maxLength={300}
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            className={`${fieldClass} resize-none`}
          />
        </div>

        {status && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${
              status.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
            ) : (
              <XCircle size={17} className="mt-0.5 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${accent.button}`}
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? "Menyimpan..." : isMasuk ? "Simpan Barang Masuk" : "Simpan Barang Keluar"}
        </button>
      </form>

      {/* ===== Riwayat ===== */}
      <section className="min-w-0 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-bold text-[#14213d]">
            Riwayat {isMasuk ? "Barang Masuk" : "Barang Keluar"}
          </h2>
          <div className="relative sm:w-64">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari barang atau keterangan..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
        </div>

        {filteredRiwayat.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            {riwayat.length === 0 ? "Belum ada riwayat tercatat." : "Tidak ada riwayat yang cocok."}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            <ul className="divide-y divide-slate-100">
              {filteredRiwayat.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{r.barang?.nama ?? "Barang dihapus"}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatTanggal(r.tanggal)}
                      {r.pihak ? ` · ${r.pihak}` : ""}
                    </p>
                    {r.keterangan && <p className="mt-1 text-xs text-slate-400">{r.keterangan}</p>}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className={`text-sm font-bold ${r.jenis === "masuk" ? "text-emerald-600" : "text-rose-600"}`}>
                      {r.jenis === "masuk" ? "+" : "−"}
                      {formatAngka(r.jumlah)} {r.barang?.satuan ?? ""}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      stok {formatAngka(r.stok_sebelum)} → {formatAngka(r.stok_sesudah)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {riwayat.length > 100 && !search && (
          <p className="text-xs text-slate-400">Menampilkan 100 riwayat terbaru.</p>
        )}
      </section>
    </div>
  );
}
