PATCH FITUR PENGATURAN IDENTITAS SEKOLAH

Isi fitur:
- Halaman /admin/pengaturan
- Ubah nama sekolah, alamat, dan tahun pelajaran
- Unggah logo PNG/JPG/WEBP maksimal 2 MB
- Nama sekolah dan tahun pelajaran otomatis tampil di sidebar, navbar, dan footer
- Default tetap SMA Negeri 1 Jember dan 2026/2027

CARA MEMASANG
1. Backup project terlebih dahulu atau buat commit Git.
2. Ekstrak ZIP patch ini.
3. Salin seluruh folder/file di dalam patch ke root project Si-Sarpras, pilih Replace jika diminta.
   Struktur folder app/, components/, lib/, database/ harus menyatu dengan folder project.
4. Buka Supabase Dashboard > SQL Editor.
5. Buka file database/school-settings.sql, salin seluruh isinya, lalu jalankan sekali.
6. Jalankan project:
   npm run dev -- -p 3001
7. Login sebagai akun admin, lalu buka:
   http://localhost:3001/admin/pengaturan

CATATAN KEAMANAN
- Upload logo dan penyimpanan pengaturan memeriksa sesi login di server.
- Kunci SUPABASE_SERVICE_ROLE_KEY tetap hanya di environment server. Jangan pernah menaruhnya di file NEXT_PUBLIC atau membagikannya.
- Implementasi ini mengikuti mekanisme autentikasi yang sudah ada di project: setiap akun Supabase yang berhasil login dianggap dapat membuka panel admin. Jika aplikasi memiliki lebih dari satu jenis akun, pembatasan role admin khusus perlu ditambahkan.
- Setiap sekolah yang memasang aplikasi pada database Supabase terpisah akan memiliki pengaturan identitas masing-masing.

PENTING
Patch dibuat berdasarkan struktur ZIP project yang diunggah. Setelah pemasangan, jalankan build untuk memastikan:
  npm run build
Jika ada error, kirim teks error lengkap (jangan kirim file .env atau kunci rahasia).
