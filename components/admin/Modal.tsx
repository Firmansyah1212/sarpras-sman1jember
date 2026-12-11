"use client";

import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  busy?: boolean; // saat true, Esc dan klik di luar tidak menutup
}

const width = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl" } as const;

// Jendela dialog bergaya lembar: latar buram, sudut membulat besar, di HP muncul dari bawah
export default function Modal({ open, onClose, title, eyebrow, children, footer, size = "md", busy = false }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, busy, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={() => !busy && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={`flex max-h-[92vh] w-full ${width[size]} flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_30px_80px_rgba(15,23,42,.28)] sm:rounded-[28px]`}
      >
        <header className="flex items-start justify-between gap-4 px-6 pb-3 pt-6">
          <div className="min-w-0">
            {eyebrow && <p className="text-xs font-semibold text-blue-600">{eyebrow}</p>}
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Tutup"
            className="-mr-2 -mt-1 rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 pb-6 pt-2">{children}</div>

        {footer && <footer className="border-t border-slate-100 bg-slate-50/70 px-6 py-4">{footer}</footer>}
      </section>
    </div>
  );
}
