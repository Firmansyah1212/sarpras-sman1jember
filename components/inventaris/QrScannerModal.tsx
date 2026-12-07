"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Loader2, X } from "lucide-react";

interface Props {
  title?: string;
  onResult: (text: string) => void;
  onClose: () => void;
}

export default function QrScannerModal({ title = "Pindai QR barang", onResult, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onResultRef = useRef(onResult);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;

    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };

    const tick = () => {
      if (stopped) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
        const scale = Math.min(1, 640 / video.videoWidth);
        const w = Math.round(video.videoWidth * scale);
        const h = Math.round(video.videoHeight * scale);
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, w, h);
          const img = ctx.getImageData(0, 0, w, h);
          const code = jsQR(img.data, w, h, { inversionAttempts: "dontInvert" });
          if (code && code.data) {
            stop();
            onResultRef.current(code.data);
            return;
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Kamera tidak tersedia. Pemindaian membutuhkan alamat https:// (atau localhost) dan browser yang mendukung kamera.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setReady(true);
        tick();
      } catch (e) {
        const name = e instanceof DOMException ? e.name : "";
        setError(
          name === "NotAllowedError"
            ? "Izin kamera ditolak. Izinkan akses kamera di pengaturan browser, lalu coba lagi."
            : name === "NotFoundError"
            ? "Kamera tidak ditemukan di perangkat ini."
            : "Kamera tidak bisa dibuka. Pastikan tidak sedang dipakai aplikasi lain."
        );
      }
    })();

    return stop;
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-sm font-bold text-[#14213d]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        {error ? (
          <p role="alert" className="px-5 pb-6 text-sm leading-relaxed text-rose-600">
            {error}
          </p>
        ) : (
          <div className="relative aspect-square bg-slate-900">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center text-white/80">
                <Loader2 className="animate-spin" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-white/80 shadow-[0_0_0_999px_rgba(15,23,42,.45)]" />
          </div>
        )}

        {!error && (
          <p className="px-5 py-3 text-center text-xs text-slate-500">Arahkan kamera ke QR pada label barang.</p>
        )}
      </div>
    </div>
  );
}
