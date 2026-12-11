"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { clampPage, pageList, pageRange, totalPages } from "@/lib/paginate";

interface Props {
  page: number;
  total: number;
  pageSize: number;
  onPage: (page: number) => void;
}

export default function Pagination({ page, total, pageSize, onPage }: Props) {
  const pages = totalPages(total, pageSize);
  const current = clampPage(page, total, pageSize);
  const { from, to } = pageRange(current, total, pageSize);

  if (total === 0) return null;

  const go = (p: number) => {
    const next = clampPage(p, total, pageSize);
    if (next !== current) onPage(next);
  };

  const nav =
    "inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30";

  return (
    <nav aria-label="Navigasi halaman" className="flex flex-col items-center justify-between gap-3 px-1 py-4 sm:flex-row sm:px-6">
      <p className="text-xs text-slate-500">
        Menampilkan <span className="font-semibold tabular-nums text-slate-800">{from}–{to}</span> dari{" "}
        <span className="font-semibold tabular-nums text-slate-800">{total.toLocaleString("id-ID")}</span> data
      </p>

      {pages > 1 && (
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Halaman sebelumnya" disabled={current === 1} onClick={() => go(current - 1)} className={nav}>
            <ChevronLeft size={18} />
          </button>

          {/* HP: cukup keterangan halaman; layar lebih lebar: nomor halaman */}
          <span className="px-2 text-xs font-medium text-slate-500 sm:hidden">
            Halaman {current} dari {pages}
          </span>
          <div className="hidden items-center gap-1 sm:flex">
            {pageList(current, pages).map((p, i) =>
              p === "…" ? (
                <span key={`gap-${i}`} className="w-6 text-center text-sm text-slate-300">…</span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => go(p)}
                  aria-label={`Halaman ${p}`}
                  aria-current={p === current ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-full px-2 text-sm font-medium tabular-nums transition ${
                    p === current ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {p}
                </button>
              )
            )}
          </div>

          <button type="button" aria-label="Halaman berikutnya" disabled={current === pages} onClick={() => go(current + 1)} className={nav}>
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </nav>
  );
}
