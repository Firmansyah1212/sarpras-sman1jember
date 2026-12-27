import type { Config } from "tailwindcss";
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Plus Jakarta Sans sudah cukup rapat; nilai bawaan tracking-tight (-0.025em) membuat spasi antarkata nyaris hilang
      letterSpacing: {
        tight: "-0.011em",
      },
      fontFamily: {
        sans: ["'Inter Variable'", "Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        display: ["'Plus Jakarta Sans Variable'", "Plus Jakarta Sans", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        mono: ["'JetBrains Mono Variable'", "JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      colors: {
        // Biru diambil dari logo sekolah: kobalt #0038f3 dan biru tua #091a50
        blue: {"50":"#eef3ff","100":"#dde7ff","200":"#bccfff","300":"#8eaeff","400":"#5a84ff","500":"#2a5cff","600":"#0038f3","700":"#0a2fc4","800":"#0b2596","900":"#091a50","950":"#060f33"},
        // Tinta teks bernuansa biru tua
        slate: {"50":"#f8fafc","100":"#f1f5f9","200":"#e2e8f0","300":"#cbd5e1","400":"#94a3b8","500":"#64748b","600":"#475569","700":"#334155","800":"#1b2a5c","900":"#0b1b4d","950":"#060f33"},
        primary: {"50":"#eff6ff","100":"#dbeafe","200":"#bfdbfe","300":"#93c5fd","400":"#60a5fa","500":"#3b82f6","600":"#2563eb","700":"#1d4ed8","800":"#1e40af","900":"#1e3a8a"}
      }
    },
  },
  plugins: [],
};
export default config;
