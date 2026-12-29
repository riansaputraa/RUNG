# R11 · Akun dan sinkronisasi

## Coba di komputer ini

Buka [demo akun lokal](http://127.0.0.1:57451/#akun) saat `npm run demo:account` berjalan. Demo memakai Supabase Auth, PostgreSQL, PostgREST dan kotak masuk uji di komputer ini. Demo hanya menerima email uji untuk `satu@example.test` dan `dua@example.test`. Kotak masuk demo bisa dibuka pengguna komputer ini. Gunakan data contoh saja.

1. Pilih **Lanjut sebagai tamu**. Buka materi, buat catatan, lalu selesaikan latihan.
2. Buka **Profil belajar → Masuk atau daftar → Tautan email**. Masukkan `satu@example.test`, pilih **Kirim email masuk**, lalu buka **Kotak masuk uji** di bagian atas. Kembali ke tab pertama, buka **Emailmu berisi kode?**, isi kode dan pilih **Masuk**.
3. Pilih **Gabungkan progres tamu** untuk memindahkan progres ke akun. Salinan tamu dihapus sesudah server mengonfirmasi penyimpanan jika isinya masih sama. **Tetap pisahkan** menyimpan data tamu di browser tanpa mengirimkannya ke akun.
4. Buka demo di profil browser lain atau jendela privat. Pilih **Pulihkan akses** untuk masuk lagi dengan email yang sama. Periksa catatan dan jumlah hasil di **Progres**.
5. Pilih **Profil belajar → Akun dan sinkronisasi → Keluar dari akun**. Masuk sebagai `dua@example.test` untuk memeriksa pemisahan akun.

Port 57451 memiliki penyimpanan terpisah dari [mode tamu di 4173](http://127.0.0.1:4173/). Data di server demo dihapus saat proses dihentikan dengan Ctrl+C. Gunakan profil sementara yang baru jika demo dimulai ulang. Jangan memasukkan email pribadi atau data belajar asli ke demo.

## Daftar dengan email dan kata sandi

1. Di browser yang belum masuk ke RUNG, buka **Profil belajar → Masuk atau daftar → Daftar akun**. Jika sudah punya akun untuk email tersebut, pilih **Masuk**. Gunakan profil browser lain untuk mencoba pendaftaran tanpa keluar dari akun utama.
2. Isi email, kata sandi unik minimal 12 karakter dan ulangi kata sandi. Tekan **Buat akun**. [Supabase Auth](https://supabase.com/docs/reference/javascript/auth-signup) menangani pendaftaran. Kata sandi tidak ikut disimpan dalam progres belajar.
3. Buka tautan konfirmasi terbaru di browser dan profil yang dipakai mendaftar. Jika menerima kode angka, pilih **Emailmu berisi kode?**, masukkan kode lalu tekan **Masuk**. Setelah berhasil, periksa akun tujuan sebelum menggabungkan progres tamu.
4. Jika email belum sampai, cek alamat dan folder spam. Pilih **Kirim ulang konfirmasi** jika perlu. Saat masuk dengan kata sandi sebelum konfirmasi, RUNG membuka kembali langkah ini. Jika batas pengiriman tercapai, tunggu sebelum meminta lagi.

Pada 29 Desember 2026, RUNG masih memakai pengirim bawaan Supabase untuk pengujian internal. Konfirmasi email tetap aktif. Siapkan [SMTP khusus](https://supabase.com/docs/guides/auth/auth-smtp) sebelum mengundang pengguna di luar tim. Simpan kredensial pengirim hanya di pengaturan SMTP Supabase. Uji pendaftaran, konfirmasi dan pemulihan dengan alamat uji di luar tim setelah pengirim aktif.

## Masuk tanpa meminta email setiap kali

1. Di perangkat yang sudah masuk, periksa email pada **Akun dan sinkronisasi**. Tunggu **Tersinkron di akun**. Pilih **Atur kata sandi**, masukkan kata sandi unik minimal 12 karakter dua kali dan pilih **Simpan kata sandi**. Perangkat lain mungkin perlu masuk lagi.
2. Di perangkat kedua buka **Profil belajar → Masuk atau daftar → Kata sandi**. Gunakan email RUNG yang sama dan kata sandi tadi. [Supabase Auth](https://supabase.com/docs/guides/auth/passwords) memeriksa kata sandi. RUNG tidak memasukkannya ke data progres.
3. Jika lupa kata sandi dan semua sesi sudah berakhir, pilih **Pulihkan akses**. Buka tautan di browser yang meminta email, lalu pilih **Atur kata sandi**. Pemulihan memakai tautan masuk untuk akun yang sudah ada.

Bila muncul `over_email_send_rate_limit`, server menolak permintaan email. Hindari mengulang permintaan saat batas masih berlaku. [Layanan email bawaan Supabase](https://supabase.com/docs/guides/auth/auth-smtp) dibatasi untuk anggota tim proyek dan saat ini mengizinkan dua pesan per jam per proyek. Untuk pengguna umum, siapkan SMTP khusus. Konfirmasi alamat tetap aktif.

## Google One Tap opsional

Sebelum mengaktifkan [Google di Supabase Auth](https://supabase.com/docs/guides/auth/social-login/auth-google), siapkan klien Google OAuth jenis Web. Daftarkan origin aplikasi yang dipakai pada **Authorized JavaScript origins** dan alamat callback yang ditampilkan Supabase pada **Authorized redirect URIs**. Isi konfigurasi Google di dashboard Supabase dan pertahankan pemeriksaan nonce. Simpan rahasia klien hanya di dashboard penyedia.

Masukkan Client ID publik ke `GOOGLE_WEB_CLIENT_ID` di `.env.local` lalu bangun ulang. Kosongkan jika penyedia belum siap. Tanpa ID, RUNG tidak memuat skrip Google. Jika tersedia, RUNG menampilkan tombol Google serta meminta One Tap di halaman masuk. Browser dapat membatasi tampilan One Tap. Gunakan akun Google dengan alamat yang sesuai dan periksa progres sebelum memilih penggabungan.

Jalankan `npm run test:r17:google` untuk simulasi klien Google dan respons penolakan dari Supabase. Uji tersebut memeriksa nonce, pergantian metode, dan penanganan kegagalan. Keberhasilan masuk Google dengan akun asli masih perlu diuji setelah konfigurasi.

## Apa yang tersimpan

| Sumber | Data yang ikut ke akun |
| --- | --- |
| `rung.learn.v1` | Nama panggilan, jalur aktif, target soal, penanda, draf dan hasil latihan umum, jumlah soal per hari serta hitungan per sesi |
| `rung.study.v1` | Catatan, materi tersimpan, kata pribadi, ingatan dan tanggal pengulangan, aktivitas harian, posisi baca, antrean kartu, arah dan tema hafalan |
| `rung.study.v1` | Draf dan hasil cek penguasaan, latihan ulang, fokus, listening, tes awal per jalur, durasi, skor sasaran, tanggal ujian dan agenda |
| `rung.drill.v1` | Konfigurasi, posisi, urutan ID soal, jawaban draf dan riwayat drilling |
| Supabase Auth | ID pengguna, email dan sesi masuk. Progres memakai ID pengguna sebagai pemilik. |

`rung.suggestion.v1` hanya menyimpan pilihan saran di tab saat ini. RUNG tidak menyalin sesi masuk, kode email, bank soal, audio atau berkas buku ke data progres. Rata-rata, streak, status penguasaan dan buku kesalahan dihitung kembali dari catatan aktivitas.

## Perubahan luring dan penggabungan

Saat masih masuk dan halaman terbuka, perubahan disimpan di perangkat di bawah `rung.progress.v1.<host>.<id>`. Pesan **Belum tersinkron** menyebut kelompok data yang masih menunggu. Hubungkan kembali perangkat dan biarkan halaman terbuka, atau pilih **Sinkronkan sekarang**. Tunggu **Tersinkron di akun** sebelum menghapus data browser. Meminta email dan masuk memerlukan koneksi. Halaman tidak menyediakan unduhan seluruh situs untuk penggunaan luring.

Setiap akun memiliki satu baris `rung_progress`. Aplikasi membaca revisi terakhir, menggabungkan perubahan dengan salinan yang sudah dikonfirmasi, lalu menyimpan bila nomor revisi masih cocok. Jika perangkat lain sudah menyimpan lebih dahulu, aplikasi membaca ulang dan mengulangi penggabungan.

- Hasil yang memiliki waktu, paket dan urutan soal sama hanya muncul sekali. Sesi lama yang tidak punya rincian jumlah soal per sesi memakai total harian terbesar yang diketahui.
- Jika dua perangkat menyunting catatan yang sama, kedua isi disimpan dalam paragraf terpisah. Hapus bagian yang tidak dibutuhkan setelah meninjau hasilnya.
- ID kata pribadi mengikuti ejaan kata Inggris tanpa membedakan huruf besar. Draf untuk paket yang sama mengutamakan draf dengan jawaban lebih banyak. Satu paket hanya bisa memiliki satu draf aktif.
- Saat membawa data tamu, preferensi yang sudah ada di akun diutamakan. Perubahan biasa yang menyentuh pengaturan sama mengutamakan suntingan lokal. Pada perangkat bersama, pilih **Tetap pisahkan** dan keluar saat selesai.

## Hubungkan proyek Supabase

Mode tamu tetap bisa dibuka dengan Python tanpa proses build. Untuk mengaktifkan halaman akun React dengan proyek daring, gunakan Node.js 24 dan jalankan `npm ci` dari akar proyek.

1. Terapkan [migrasi R11](../supabase/migrations/202612260001_r11_progress.sql) sekali pada proyek yang dipilih. Migrasi memasang [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) untuk membaca dan menulis progres milik pengguna yang sedang masuk. Lanjutkan dengan [migrasi R14](../supabase/migrations/202612260002_r14_content.sql) dan ikuti [panduan pengelola](R14-pengelolaan-konten.md) untuk mengaktifkan katalog terbit.
2. Aktifkan login email di Supabase Auth. Saat memakai tautan bawaan, daftarkan URL dasar website beserta garis miring terakhir di [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls). Buka tautan email di browser dan profil yang meminta tautan. Lihat [contoh R17](R17-react-supabase.md#masuk-lewat-tautan-email). Untuk proyek yang mengirim `{{ .Token }}` lewat [templat kode](../supabase/templates/rung-otp.html), RUNG juga mendukung [verifikasi kode](https://supabase.com/docs/reference/javascript/auth-verifyotp) lewat **Emailmu berisi kode?**.
3. Salin [.env.example](../.env.example) menjadi `.env.local`. Isi URL proyek dan [publishable key](https://supabase.com/docs/guides/api/api-keys) berawalan `sb_publishable_`. Jangan masukkan kunci rahasia, `service_role` atau kata sandi database ke build browser.
4. Jalankan `npm run build:account` untuk menghasilkan folder `build/`. Jika port 4173 belum terpakai, `npm run start:account` membangun lalu menjalankan versi akun. Untuk membaca data tamu lama, gunakan browser, profil dan alamat yang sama dengan versi tamu. Saat menerbitkan, sajikan isi `build/` melalui HTTPS.
5. Ulangi uji gabung, pemulihan, dan ganti akun pada proyek tujuan dengan dua alamat uji yang bisa menerima email. Demo lokal tidak memeriksa pengiriman email publik atau pengaturan proyek daring.

Untuk antarmuka React R17, gunakan pengaturan project yang sama dan [perintah build React](R17-react-supabase.md#aktifkan-akun-di-project-tujuan). Perintah `build:account` di atas tetap membangun antarmuka sebelumnya.

## Menyiapkan ulang pengujian

`npm test` menjalankan [tes penggabungan](../scripts/test-account.mjs) serta tes data dan navigasi sebelumnya. [Tes integrasi akun](../tests/local-account.mjs) dijalankan terpisah karena memerlukan tiga program server lokal.

Untuk Windows x64, gunakan Chrome dan PostgreSQL 18. Tentukan `RUNG_PG_BIN` bila program PostgreSQL ada di luar `C:\Program Files\PostgreSQL\18\bin`. Pengujian membuat basis data tersendiri di direktori sementara dan tidak menggunakan layanan PostgreSQL yang sudah berjalan.

```powershell
npm ci
powershell -NoProfile -File .\scripts\setup-account-test.ps1
npm run test:account
npm run demo:account
```

[Skrip penyiapan](../scripts/setup-account-test.ps1) mengunduh Go, kode Supabase Auth dan PostgREST ke `tmp/r11-server`, memeriksa hash arsip, lalu membangun Auth dengan listener standar Go untuk Windows. Jalankan hanya saat program belum tersedia dan demo tidak sedang aktif. Jika sudah punya `auth.exe` serta `postgrest.exe` yang kompatibel, arahkan `RUNG_TEST_BIN` ke direktorinya. Tes memakai port lokal 57441–57445. Demo memakai 57451–57455.

[Uji browser](../tests/account-browser.mjs) memakai dua profil Chrome terisolasi pada 1280 dan 360 piksel. Ini simulasi dua perangkat di satu komputer. Pengujian mencakup putus koneksi sebelum penggabungan selesai, akses ulang melalui email, sinkronisasi catatan dan target yang berubah di dua profil, pemisahan progres, serta keluar dan ganti akun.
