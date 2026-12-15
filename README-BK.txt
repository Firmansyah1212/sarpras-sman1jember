PATCH FITUR BK: CATATAN KETERLAMBATAN SISWA (ATURAN 3x3)

ISI FITUR (menu "BK Keterlambatan" di navbar admin, alamat /admin/bk)
- Input Keterlambatan : pilih kelas / cari nama atau NIS, isi tanggal, jam datang, alasan.
- Rekap Bulanan       : per bulan, per kelas, per siswa. Bisa unduh CSV dan cetak.
- Panggilan Orang Tua : aturan 3x3 per semester. Terlambat ke-3 / ke-6 / ke-9 = panggilan tahap 1 / 2 / 3.
                        Lebih dari 9x ditandai "perlu tindak lanjut". Jadwalkan panggilan, catat hadir/tidak hadir,
                        cetak surat panggilan.
- Data Siswa          : impor daftar siswa dari Excel (.xlsx) atau CSV. Impor ulang tiap tahun ajaran aman.

FILE BARU : database/bk-keterlambatan.sql, lib/bk*.ts, lib/actions-bk.ts, components/bk/*,
            app/(main)/admin/bk/*, app/admin/bk/surat/[id]/page.tsx
FILE DIUBAH: lib/actions.ts (menutup celah: setujui/tolak/hapus/ubah peminjaman kini wajib login admin)
             components/layout/Navbar.tsx (menambah satu menu)
Tidak ada paket npm baru (memakai jszip yang sudah ada di package.json).

CARA MEMASANG
1. Backup proyek atau buat commit Git.
2. Salin seluruh isi patch ke root proyek, pilih Replace jika diminta.
3. Supabase Dashboard > SQL Editor: jalankan seluruh isi database/bk-keterlambatan.sql satu kali.
4. Buat akun guru BK di Supabase > Authentication > Users (atau pakai akun yang sudah ada), lalu daftarkan
   lewat SQL (contoh ada di bagian atas file SQL):
     insert into public.bk_guru (user_id, nama)
     select id, 'Nama Guru BK' from auth.users where email = 'email.guru@contoh.sch.id'
     on conflict (user_id) do nothing;
   Hanya akun yang terdaftar di bk_guru yang bisa membuka menu BK.
5. Jalankan: npm run build   (lalu npm run dev)
6. Login, buka /admin/bk/siswa, unggah file daftar peserta didik.

CATATAN
- Patch belum bisa diuji dengan "npm run build" oleh pembuatnya (tidak ada node_modules). Logika 3x3 dan pembaca Excel
  sudah diuji dengan file asli, dan tipe TypeScript sudah diperiksa. Jika build error, kirim teks error lengkapnya.
- Kop surat panggilan (/admin/bk/surat/...) memuat baris "Pemerintah Provinsi Jawa Timur - Dinas Pendidikan".
  Sesuaikan di app/admin/bk/surat/[id]/page.tsx bila kop sekolah berbeda. Nomor surat diisi manual setelah dicetak.
