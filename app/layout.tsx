import type { Metadata, Viewport } from "next";
// Tiga huruf dengan peran berbeda. Dipasang lewat paket npm (@fontsource-variable), jadi berkas hurufnya
// ikut tersimpan di proyek dan tidak perlu mengunduh apa pun dari Google saat build maupun saat dibuka.
//  - Plus Jakarta Sans : judul dan angka besar
//  - Inter             : isi, formulir, tabel
//  - JetBrains Mono    : kode barang dan label QR
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "Sistem Informasi SMA Negeri 1 Jember",
  description: "Layanan peminjaman sarana prasarana, inventaris, dan kurasi prestasi",
  applicationName: "Sistem Informasi SMAN 1 Jember",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "SI SMAN 1",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="font-sans">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
