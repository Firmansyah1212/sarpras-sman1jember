PATCH v4 - Modul Prestasi Siswa (kumulatif: sudah termasuk BK v3)

PASANG
1. Ekstrak zip, lalu salin ISINYA ke root proyek (sejajar folder app, lib, components, database). Timpa file yang sama.
   Jangan taruh folder patch di dalam app/.
2. Supabase > SQL Editor: jalankan isi database/prestasi.sql
3. Buat akun login baru di Authentication > Users (email + password), lalu daftarkan:
     insert into public.prestasi_user (user_id, nama)
     select id, 'Operator Prestasi' from auth.users
     where lower(email) = lower('EMAIL_AKUN_PRESTASI')
     on conflict (user_id) do nothing;
4. Deploy. Akun ini hanya melihat menu Prestasi.
   Akun admin penuh (bk_guru.akses_penuh = true) otomatis juga bisa membuka Prestasi.

IMPOR EXCEL (tab Impor)
- Unggah .xlsx/.csv (dari Google Sheets: File > Download > Microsoft Excel). Ada pratinjau, baris guru dilewati, bidang akademik/non-akademik ditebak dari nama lomba dan bisa diubah per baris. Tidak perlu SQL tambahan.

CATATAN
- Satu akun, satu peran. Jangan daftarkan akun yang sama di bk_guru dan prestasi_user.
- Tingkat: Internasional, Nasional, Provinsi, Kabupaten/Kota, Umum.
- Semester dihitung dari tanggal lomba (Jul-Des = Ganjil, Jan-Jun = Genap).

TAMBAHAN: Slider prestasi di beranda
- File baru: components/dash/PrestasiSlider.tsx dan PrestasiBeranda.tsx
- app/(main)/page.tsx: bagian "Kebanggaan sekolah kita" tepat di bawah hero beranda.
- Bagian otomatis tersembunyi bila belum ada prestasi. Tidak perlu SQL baru.
- Nama di beranda: ubah NAMA_DI_BERANDA di lib/prestasi-config.ts menjadi 'singkat' bila ingin disamarkan.

TAMBAHAN: Tombol Login
- "Panel Admin" dihapus dari menu untuk pengunjung; diganti tombol Login di pojok kanan atas (Navbar.tsx, AppLayout.tsx, app/(main)/layout.tsx).
- Setelah login, tombol berubah jadi "Panel" yang menuju panel sesuai peran. Admin tetap punya menu Panel Admin.

TAMBAHAN: Tema "Langit pagi" (Gaya A)
- Latar gradasi langit biru muda; hero memakai foto sekolah (public/hero-sekolah.jpg, versi ringan dari bg_sekolah.jpg).
- Warna biru mengikuti logo sekolah (kobalt #0038f3, biru tua #091a50). Tema emas dan huruf serif dihapus. Tidak perlu install paket baru.
- File yang berubah: tailwind.config.ts, app/globals.css, Navbar, DashHero, SectionHeading, ServiceTiles, kepala panel BK/Prestasi, halaman login.

TAMBAHAN: Navbar transparan yang berubah jadi kaca saat digulir
- Navbar.tsx dan AppLayout.tsx. Di paling atas: hanya logo dan menu menempel di latar. Setelah digulir: bilah kaca biru.

TAMBAHAN: Kotak statistik prestasi di beranda (desain baru)
- components/dash/PrestasiStat.tsx (baru) dan PrestasiBeranda.tsx: kartu total biru dengan angka besar, tiga kartu lain berikon dengan batang porsi dan angka yang menghitung naik saat terlihat.

TAMBAHAN: Kartu angka seragam di seluruh situs
- components/ui/KartuStat.tsx (baru) dipakai oleh StatStrip (beranda), AdminStats (admin), BkStatStrip (BK dan Prestasi), dan PrestasiBeranda. AdminAttention ("Perlu tindakan") ikut dimodernkan.
- components/dash/PrestasiStat.tsx dari paket sebelumnya sudah tidak dipakai: hapus bila ada di proyekmu.

PERBAIKAN: components/ui/stat-util.ts (baru) menampung fungsi bantu kartu angka. Tanpa file ini panel BK error di server (Digest 724437414).

== Halaman Daftar Peminjaman (/daftar) ==
- app/(main)/daftar/DaftarClient.tsx : kartu angka yang bisa diklik untuk menyaring status, filter kaca, daftar bergaya kartu (blok tanggal, garis status, chip ruangan), pagination dan detail baru.
- components/ui/KartuStat.tsx : ditambah dukungan kartu yang bisa diklik (onKlik/aktif).
Salin ke root proyek, timpa file lama.

== Dropdown baru (semua <select>) ==
- components/ui/Select.tsx (baru) : pengganti <select> dengan panel kaca beranimasi, bisa keyboard, ada kolom cari untuk daftar panjang.
- app/globals.css : gaya .sel-trigger dan animasi panel.
- 16 file yang memakai dropdown ikut diubah (hanya nama tag <select> menjadi <Select> dan satu baris import).
Salin ke root proyek, timpa file lama.

== Tanggal, jam, dan bulan baru ==
- components/ui/PemilihWaktu.tsx (baru) : kalender, pemilih jam (roda jam dan menit), dan pemilih bulan bergaya kaca dengan animasi.
- app/globals.css : animasi geser bulan.
- 9 file yang memakai input tanggal/jam/bulan ikut diubah (nama tag dan satu baris import).
Salin ke root proyek, timpa file lama.
