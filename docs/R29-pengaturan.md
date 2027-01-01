# R29 · Profil dan pengaturan

Buka avatar pada header untuk mengganti foto atau nama panggilan. Tinjau foto sebelum memilih **Simpan**. RUNG menerima JPG, PNG dan WebP hingga 5 MB, lalu membuat foto persegi 256 px. Tombol **Hapus foto** mengembalikan avatar standar setelah disimpan.

Ikon roda gigi pada **Profil belajar** membuka **Pengaturan**. **Akun & keamanan** berisi email, kata sandi dan keluar. **Privasi & data** berisi sinkronisasi, ekspor progres dan konfirmasi penghapusan akun. Target harian dan daftar tersimpan tetap tersedia di tempatnya.

Pengaturan **Tampilan** mempunyai pratinjau teks dan menyimpan pilihan terang, gelap, atau mengikuti perangkat. Pilihan ukuran dan jarak berlaku di layar pembelajaran. Cetak menggunakan tata letak A4. Animasi dapat dimatikan dan juga mengikuti preferensi pengurangan gerak perangkat. Pengaturan **Audio** memilih aksen pelafalan perangkat dan laju awal Listening Library. Jika aksen pilihan tidak tersedia, pemutar pelafalan mencoba suara bahasa Inggris yang tersedia. Penyesuaian laju langsung pada rekaman tetap tersimpan untuk rekaman tersebut. Mode Tes dan Tryout memakai aturan pemutarannya sendiri.

## Penyimpanan dan urutan rilis

Pengaturan tamu berlaku di perangkat ini. Preferensi akun dan revisi foto mengikuti sinkronisasi progres yang sudah ada. Foto disimpan pada satu objek JPEG per pemilik di bucket privat `rung-avatars`. RUNG memuat foto melalui sesi akun. Penggantian memperbarui objek yang sama. Penghapusan memanggil Storage API. Kebijakan PostgreSQL membatasi baca, sisip, ubah dan hapus ke jalur yang persis cocok dengan ID akun. Rujukan [kontrol Storage](https://supabase.com/docs/guides/storage/security/access-control) dan [penghapusan objek](https://supabase.com/docs/guides/storage/management/delete-objects).

Saat rilis, terapkan [migrasi R29](../supabase/migrations/202701010001_r29_avatars.sql), lalu terbitkan versi terbaru fungsi `rung-delete-account` sebelum build frontend. Fungsi membersihkan foto melalui Storage API sebelum penghapusan Auth. Jika Storage gagal, fungsi menghentikan penghapusan agar dapat dicoba ulang. [Ketentuan penghapusan pengguna Supabase](https://supabase.com/docs/guides/auth/managing-user-data#deleting-users).

`npm run test:r29` menggunakan Auth dan PostgREST lokal dengan akun sekali pakai. Pengujian memakai API Storage tiruan di loopback yang menerapkan migrasi dan kebijakan nyata di PostgreSQL lokal. `npm run test:r23` menguji penghapusan akun dan foto melalui API yang sama. `node tests/settings-motion.mjs` menguji navigasi, fokus, animasi dan tombol cetak di Chrome. Sebelum aktivasi produksi, uji Storage Supabase asli dengan akun uji terpisah.
