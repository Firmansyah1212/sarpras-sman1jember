"use client";

import { useEffect, useState } from "react";

// Alamat dasar yang dimasukkan ke dalam QR.
// Isi NEXT_PUBLIC_SITE_URL (mis. https://sarpras-sman1jember.vercel.app) agar QR selalu
// mengarah ke website online, apa pun alamat yang sedang dibuka saat mencetak.
export function useBaseUrl(): string {
  const [base, setBase] = useState("");

  useEffect(() => {
    const env = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    setBase(env ? env.replace(/\/+$/, "") : window.location.origin);
  }, []);

  return base;
}

// true jika alamat hanya bisa dibuka dari komputer/jaringan sendiri
export function isLocalBase(base: string): boolean {
  return /localhost|127\.0\.0\.1|\/\/192\.168\.|\/\/10\.|\/\/172\.(1[6-9]|2\d|3[01])\./.test(base);
}
