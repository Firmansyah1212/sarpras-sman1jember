"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Download, Loader2 } from "lucide-react";

const CONCURRENCY = 6; // jumlah PDF yang diunduh bersamaan

interface Item {
  url: string;
  filename: string;
}

export default function DownloadProposalButton() {
  const [loading, setLoading] = useState(false);
  const [label, setLabel] = useState("");
  const [percent, setPercent] = useState(0);
  const [note, setNote] = useState<{ type: "error" | "info"; text: string } | null>(null);

  const handleDownload = async () => {
    setLoading(true);
    setPercent(0);
    setNote(null);
    setLabel("Menyiapkan daftar...");

    try {
      // 1. Ambil daftar file dari server
      const res = await fetch("/api/download-proposal", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Gagal mengambil daftar proposal.");
      }

      const { items }: { items: Item[] } = await res.json();

      if (items.length === 0) {
        setNote({ type: "info", text: "Belum ada proposal yang diunggah." });
        return;
      }

      // 2. Unduh PDF beberapa sekaligus
      const zip = new JSZip();
      let done = 0;
      let failed = 0;
      let next = 0;

      const worker = async () => {
        while (next < items.length) {
          const item = items[next++];
          try {
            const r = await fetch(item.url, { cache: "no-store" });
            if (!r.ok) throw new Error(String(r.status));
            zip.file(item.filename, await r.arrayBuffer());
          } catch {
            failed++;
          } finally {
            done++;
            setLabel(`Mengunduh ${done}/${items.length}`);
            setPercent(Math.round((done / items.length) * 90));
          }
        }
      };

      await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, items.length) }, worker)
      );

      if (failed === items.length) {
        throw new Error("Semua file gagal diunduh. Periksa koneksi atau pengaturan bucket proposal.");
      }

      // 3. Susun ZIP (PDF sudah terkompresi, jadi tanpa kompresi agar cepat)
      setLabel("Menyusun ZIP...");
      const blob = await zip.generateAsync(
        { type: "blob", compression: "STORE" },
        (m) => setPercent(90 + Math.round(m.percent / 10))
      );

      // 4. Simpan ke perangkat
      const a = document.createElement("a");
      const objectUrl = URL.createObjectURL(blob);
      a.href = objectUrl;
      a.download = "Proposal_Peminjaman.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);

      setPercent(100);
      setNote(
        failed > 0
          ? { type: "info", text: `${items.length - failed} proposal terunduh, ${failed} file gagal diambil.` }
          : null
      );
    } catch (err) {
      setNote({
        type: "error",
        text: err instanceof Error ? err.message : "Terjadi kesalahan saat mengunduh.",
      });
    } finally {
      setLoading(false);
      setLabel("");
    }
  };

  return (
    <div className="flex w-full flex-col gap-1.5 sm:w-auto">
      <button
        type="button"
        onClick={handleDownload}
        disabled={loading}
        className="relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25 disabled:cursor-wait disabled:hover:bg-emerald-600 sm:w-auto"
      >
        {/* bar progres */}
        {loading && (
          <span
            className="absolute inset-y-0 left-0 bg-emerald-800/40 transition-[width] duration-200"
            style={{ width: `${percent}%` }}
          />
        )}
        <span className="relative inline-flex items-center gap-2">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {loading ? label : "Download Semua Proposal"}
        </span>
      </button>

      {note && (
        <p className={`text-xs ${note.type === "error" ? "text-rose-600" : "text-slate-500"}`}>
          {note.text}
        </p>
      )}
    </div>
  );
}
