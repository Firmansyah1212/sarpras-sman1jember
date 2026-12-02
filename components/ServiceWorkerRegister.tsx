"use client";

import { useEffect } from "react";

// Mendaftarkan service worker agar website bisa dipasang sebagai aplikasi
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch((err) => {
      console.error("Service worker gagal didaftarkan:", err);
    });
  }, []);

  return null;
}
