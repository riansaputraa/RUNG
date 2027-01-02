# R30 · Unduhan dan pemasangan

Masuk ke RUNG dan buka **Belajar → Unduhan**. Pilih Bab, Bacaan, atau Audio. Ukuran tampil sebelum mengunduh jika tersedia dari server, dan ukuran aktual tampil setelah selesai. Pilih **Buka unduhan** untuk membuka rak luring. **Hapus unduhan** mengosongkan ruang di perangkat. Jika naskah atau metadata berubah, gunakan **Perbarui unduhan** saat terhubung.

Pasang lewat menu Chrome atau Edge di laptop dan Android. Di Safari iPhone atau iPad, gunakan **Bagikan → Tambah ke Layar Utama**. Tombol **Pasang** muncul saat browser menawarkan pemasangan langsung. [Panduan pemasangan PWA](https://web.dev/learn/pwa/installation-prompt).

Saat koneksi putus, buka RUNG dari ikon aplikasi atau muat ulang alamat RUNG. Layar luring memuat materi pilihan dari perangkat. Unduhan berisi naskah, contoh atau transkrip, ditambah MP3 pilihan untuk audio. Latihan singkat di rak menggunakan cek pemahaman mandiri, kosakata atau dikte. Ketika kembali online, pilih **Buka RUNG online**. Hasil terkirim dan muncul di **Progres → Riwayat sesi** sebagai *Latihan luring*.

## Penyimpanan dan sesi

- Service worker hanya menyimpan layar luring, skrip layar itu, gaya dan ikon publik. Permintaan Supabase, halaman akun, URL callback login, soal tes dan kuncinya tidak masuk cache.
- Unduhan disimpan per akun di IndexedDB. Akses memakai identitas yang terakhir dikonfirmasi saat online dan sesi browser yang masih berlaku. Saat sesi berakhir, sambungkan internet lalu masuk kembali. Keluar dari akun menghapus unduhan di perangkat ini.
- Hasil yang menunggu sinkronisasi memiliki ID unik. RUNG menggabungkannya dengan hasil dari perangkat lain melalui sinkronisasi progres yang sudah ada. Hasil keluar antrean setelah masuk ke penyimpanan progres lokal. Jika sinkronisasi belum selesai, alur konfirmasi keluar berlaku.
- Shell berganti menurut versi berkas dan menghapus cache shell lama saat worker baru aktif. Tutup tab lama jika pembaruan masih menunggu. Unduhan per akun tetap tersedia sampai dihapus, diganti, atau keluar.

`npm run test:r30` memakai Chrome dan akun uji lokal. Tes memeriksa pemasangan, muat ulang ketika offline, audio, hasil yang tampil sekali setelah reconnect, dan akun berbeda. Instalasi pada HP fisik dan Safari masih perlu verifikasi saat rilis.

`node tests/pwa-responsive.mjs` memeriksa lebar 320–1280 px, orientasi mendatar, kedua tema, serta pengaturan akun editor dan pelajar dengan autentikasi simulasi. Untuk menguji gaya cadangan di mesin WebKit, instal browser dengan `npx playwright-core install webkit`, lalu jalankan `node tests/pwa-responsive.mjs --webkit --fallback`. Simulasi menonaktifkan `@scope` dan menjalankan alur nyata di frontend. Instalasi dan keyboard asli tetap perlu dicoba pada perangkat fisik.
