PATCH FITUR BK (VERSI 2): KETERLAMBATAN SISWA 3x3 + PEMISAHAN AKUN BK

Versi 2 sudah memuat semua file versi 1. Cukup pasang zip ini (tidak perlu pasang versi 1 lagi).

ATURAN AKSES BARU
- Akun yang terdaftar di tabel bk_guru = AKUN BK. Akun BK hanya melihat menu "Panel BK" dan hanya bisa membuka /admin/bk.
  Halaman dan aksi sarpras, inventaris, kurasi, dan pengaturan sekolah menolak akun BK
  (dialihkan ke /admin/bk, dan semua aksi server di sisi server ikut menolak).
- Akun login lain (tidak ada di bk_guru) = admin biasa. Menu BK tidak tampil untuk admin biasa.
- Jika satu orang perlu dua peran, buat dua akun terpisah.
- Halaman publik (ajukan peminjaman, daftar, kurasi siswa, layar lobi) tetap terbuka untuk umum.

CARA MEMASANG
1. Backup proyek atau buat commit Git.
2. Salin seluruh isi zip ke root proyek, pilih Replace jika diminta.
3. Supabase > SQL Editor: jalankan database/bk-keterlambatan.sql (jika belum) dan daftarkan akun BK:
     insert into public.bk_guru (user_id, nama)
     select id, 'Guru BK' from auth.users where lower(email) = lower('email.bk@contoh.com')
     on conflict (user_id) do nothing;
   Pastikan: select * from public.bk_guru;  menghasilkan 1 baris.
4. npm run build, lalu deploy.
5. Uji: login akun BK -> hanya menu "Panel BK", buka /admin atau /admin/inventaris -> kembali ke /admin/bk.
        login akun admin -> menu sarpras/inventaris/kurasi/pengaturan seperti biasa, tanpa menu BK.

FILE BARU : lib/admin-auth.ts (pemeriksaan peran), database/bk-keterlambatan.sql, lib/bk*.ts, lib/actions-bk.ts,
            components/bk/*, app/(main)/admin/bk/*, app/admin/bk/surat/[id]/page.tsx
FILE DIUBAH: lib/actions.ts, lib/actions-pengaturan.ts, lib/actions-inventaris.ts, lib/actions-opname.ts,
             lib/actions-kurasi.ts, lib/inventaris.ts, app/(main)/layout.tsx, app/(main)/page.tsx,
             app/(main)/admin/page.tsx, app/(main)/admin/pengaturan/{page,actions}.ts(x),
             app/api/download-proposal/route.ts, components/layout/{Navbar,AppLayout}.tsx
Jika tabel bk_guru belum dibuat, aplikasi berperilaku seperti sebelumnya (semua akun login = admin).
Tidak ada paket npm baru.

CATATAN
- Belum diuji dengan "npm run build" oleh pembuatnya (tidak ada node_modules). Tipe TypeScript sudah diperiksa;
  jika build error, kirim teks error lengkapnya.
- Kop surat panggilan memuat "Pemerintah Provinsi Jawa Timur - Dinas Pendidikan"; sesuaikan di
  app/admin/bk/surat/[id]/page.tsx bila perlu.

=== v3: Redesain tampilan panel BK ===
- Gaya mirip dashboard (kartu bulat, hero gradasi, tab segmented ala iOS).
- Semua daftar/riwayat kini bernomor dan tabelnya dirapikan.
- File baru: components/bk/ui.tsx (komponen bersama).
- lib/bk.ts: tambahan getRingkasanBk() untuk ringkasan di halaman Input.
- Tidak ada perubahan SQL. Salin file ke proyek (timpa), lalu deploy.
- Surat panggilan: nomor surat bisa diisi guru BK di layar (kosong = titik-titik), tanda tangan hanya Kepala Sekolah. File baru: components/bk/NomorSurat.tsx
- PENTING: ekstrak zip lalu salin ISINYA ke root proyek (sejajar folder app, lib, components). Jangan taruh folder patch di dalam app/.
- Akses penuh: kolom baru bk_guru.akses_penuh. Akun dengan akses_penuh = true bisa sarpras, inventaris, kurasi, pengaturan DAN panel BK. SQL ada di balasan chat / database/bk-keterlambatan.sql.
