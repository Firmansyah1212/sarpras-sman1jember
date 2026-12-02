// Service worker minimal untuk Si-Sarpras.
// Tidak menyimpan cache apa pun, jadi data peminjaman selalu terbaru.
// Hanya menampilkan pesan sederhana jika HP sedang tidak ada internet.

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;

  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(
          `<!doctype html><html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tidak ada koneksi</title>
<style>body{font-family:system-ui,sans-serif;background:#f5f7fb;color:#14213d;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px;text-align:center}
h1{font-size:20px;margin:0 0 8px}p{margin:0 0 20px;color:#64748b;font-size:14px}
button{background:#2563eb;color:#fff;border:0;border-radius:12px;padding:12px 22px;font-weight:600;font-size:14px}</style></head>
<body><div><h1>Tidak ada koneksi internet</h1>
<p>Si-Sarpras membutuhkan internet untuk menampilkan data peminjaman.</p>
<button onclick="location.reload()">Coba lagi</button></div></body></html>`,
          {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          }
        )
    )
  );
});
