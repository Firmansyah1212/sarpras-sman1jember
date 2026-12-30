// Fungsi bantu kartu angka. Sengaja BUKAN file "use client" supaya bisa dipanggil dari komponen server.
export type Nada = "slate" | "blue" | "sky" | "violet" | "amber" | "emerald" | "rose";

// Menebak warna dari kelas titik lama, mis. "bg-amber-500"
export function nadaDariKelas(kelas: string): Nada {
  if (/amber|yellow|orange/.test(kelas)) return "amber";
  if (/emerald|green|teal/.test(kelas)) return "emerald";
  if (/rose|red|pink/.test(kelas)) return "rose";
  if (/violet|purple|indigo/.test(kelas)) return "violet";
  if (/sky|cyan/.test(kelas)) return "sky";
  if (/blue/.test(kelas)) return "blue";
  return "slate";
}

