# R11 · Akun dan sinkronisasi

## Coba di komputer ini

Buka [demo akun lokal](http://127.0.0.1:57451/#akun) saat `npm run demo:account` berjalan. Demo memakai Supabase Auth, PostgreSQL, PostgREST dan kotak masuk uji di komputer ini. Demo hanya menerima email uji untuk `satu@example.test` dan `dua@example.test`. Kotak masuk demo bisa dibuka pengguna komputer ini. Gunakan data contoh saja.

1. Pilih **Lanjut sebagai tamu**. Buka materi, buat catatan, lalu selesaikan latihan.
2. Buka **Profil belajar → Masuk atau daftar → Daftar akun**. Gunakan `satu@example.test` dan kata sandi khusus demo minimal 12 karakter. Pilih **Buat akun**, lalu buka **Kotak masuk uji** di bagian atas. Kembali ke tab pertama, buka **Emailmu berisi kode?**, isi kode dan pilih **Konfirmasi email**.
3. Dari Beranda, buka **Profil belajar**, lalu **Akun dan sinkronisasi**. Pilih **Gabungkan progres tamu** untuk memindahkan progres ke akun. Salinan tamu dihapus sesudah server mengonfirmasi penyimpanan jika isinya masih sama. **Tetap pisahkan** menyimpan data tamu di browser tanpa mengirimkannya ke akun.
4. Buka demo di profil browser lain atau jendela privat. Masukkan email dan kata sandi tadi, lalu pilih **Masuk**. Periksa catatan dan jumlah hasil di **Progres**.
5. Pilih **Profil belajar → Akun dan sinkronisasi → Keluar dari akun**. Ulangi pendaftaran dengan `dua@example.test` untuk memeriksa pemisahan akun.

Port 57451 memiliki penyimpanan terpisah dari [mode tamu di 4173](http://127.0.0.1:4173/). Data di server demo dihapus saat proses dihentikan dengan Ctrl+C. Gunakan profil sementara yang baru jika demo dimulai ulang. Jangan memasukkan email pribadi atau data belajar asli ke demo.

## Setelah masuk

RUNG membuka **Beranda** sekali saat sesi baru aktif. Jika pendaftaran membutuhkan konfirmasi, selesaikan konfirmasi terlebih dahulu. Saat memulihkan kata sandi, RUNG tetap membuka pengaturan sandi. Kamu bisa memuat ulang materi tanpa kehilangan halaman yang sedang dibaca.

Dalam versi React, pilih **Mulai belajar** atau **Lanjut belajar**. Jika ada progres tamu, kamu bisa langsung belajar dan memutuskan nanti. Pilih **Gabungkan atau pisahkan** di Beranda atau buka **Profil belajar** lalu **Akun dan sinkronisasi**. Periksa email tujuan sebelum menggabungkan data.

## Daftar dengan email dan kata sandi

1. Di browser yang belum masuk ke RUNG, buka **Profil belajar → Masuk atau daftar → Daftar akun**. Jika sudah punya akun untuk email tersebut, pilih **Masuk**. Gunakan profil browser lain untuk mencoba pendaftaran tanpa keluar dari akun utama.
2. Isi email, kata sandi unik minimal 12 karakter dan ulangi kata sandi. Tekan **Buat akun**. [Supabase Auth](https://supabase.com/docs/reference/javascript/auth-signup) menangani pendaftaran. Kata sandi tidak ikut disimpan dalam progres belajar.
3. Buka tautan konfirmasi terbaru di browser dan profil yang dipakai mendaftar. Jika menerima kode angka, pilih **Emailmu berisi kode?**, masukkan kode lalu tekan **Konfirmasi email**. Setelah berhasil, periksa akun tujuan sebelum menggabungkan progres tamu.
4. Jika email belum sampai, cek alamat dan folder spam. Pilih **Kirim ulang konfirmasi** jika perlu. Saat masuk dengan kata sandi sebelum konfirmasi, RUNG membuka kembali langkah ini. Jika batas pengiriman tercapai, tunggu sebelum meminta lagi.

Pada 29 Desember 2026, RUNG masih memakai pengirim bawaan Supabase untuk pengujian internal. Konfirmasi email tetap aktif. Siapkan [SMTP khusus](https://supabase.com/docs/guides/auth/auth-smtp) sebelum mengundang pengguna di luar tim. Simpan kredensial pengirim hanya di pengaturan SMTP Supabase. Uji pendaftaran, konfirmasi dan pemulihan dengan alamat uji di luar tim setelah pengirim aktif.

## Masuk tanpa meminta email setiap kali

1. Di perangkat yang sudah masuk, periksa email pada **Akun dan sinkronisasi**. Tunggu **Tersinkron di akun**. Pilih **Atur kata sandi**, masukkan kata sandi unik minimal 12 karakter dua kali dan pilih **Simpan kata sandi**. Perangkat lain mungkin perlu masuk lagi.
2. Di perangkat kedua buka **Profil belajar → Masuk atau daftar**. Isi email dan kata sandi lalu pilih **Masuk**. [Supabase Auth](https://supabase.com/docs/guides/auth/passwords) memeriksa kata sandi. RUNG tidak memasukkannya ke data progres.
3. Jika lupa kata sandi, pilih **Pulihkan akses → Kirim email pemulihan**. Buka [tautan pemulihan](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail) di profil browser yang meminta email. Bila menerima kode, buka **Emailmu berisi kode?** dan pilih **Verifikasi kode**. Masukkan kata sandi baru dua kali di **Atur kata sandi**, lalu tekan **Simpan kata sandi**.

Bila muncul `over_email_send_rate_limit`, server menolak permintaan email. Hindari mengulang permintaan saat batas masih berlaku. [Layanan email bawaan Supabase](https://supabase.com/docs/guides/auth/auth-smtp) dibatasi untuk anggota tim proyek dan saat ini mengizinkan dua pesan per jam per proyek. Untuk pengguna umum, siapkan SMTP khusus. Konfirmasi alamat tetap aktif.

## Daftar dan masuk dengan Google

1. Buka **Profil belajar → Masuk atau daftar** dan tekan **Continue with Google**. Tombol yang sama tersedia di **Daftar akun**. Kamu bisa melewati kolom email dan kata sandi.
2. Pilih akun Google yang dipakai untuk belajar. Pada penggunaan pertama, periksa izin yang diminta Google. Nama tujuan bisa berupa domain proyek Supabase RUNG. Jalur ini tidak mengirim tautan lewat email.
3. Jika sebelumnya sudah memakai RUNG, pilih alamat yang sama dengan email akun RUNG yang terverifikasi. [Supabase dapat menghubungkan identitas secara otomatis](https://supabase.com/docs/guides/auth/auth-identity-linking). Pastikan alamat dan progres yang muncul sesuai sebelum memilih **Gabungkan progres tamu**. Jika ragu, pilih **Tetap pisahkan**.
4. Setelah tiba di Beranda, buka **Profil belajar** lalu **Akun dan sinkronisasi** untuk memeriksa status **Tersinkron di akun**. Jika membatalkan atau muncul pesan gagal, coba kembali dari halaman akun. Login kata sandi tetap tersedia.

### Konfigurasi pengelola

Pada 29 Desember 2026, klien web **RUNG Web** berada dalam mode **Testing** di Google Auth Platform. Akun pemilik terdaftar sebagai penguji. Di Google Cloud, masukkan callback proyek dari panel [Google di Supabase Auth](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) ke **Authorized redirect URIs**. Isi Client ID dan Client Secret di panel tersebut. Pertahankan pemeriksaan nonce dan syarat alamat email. Jangan menyalin rahasia ke berkas aplikasi, log atau repositori.

Daftarkan URL dasar setiap website yang dipercaya di **Redirect URLs** Supabase dengan garis miring akhir. Atur `GOOGLE_OAUTH_ENABLED=true` di `.env.local` lalu jalankan `npm run build`. RUNG menggunakan OAuth dengan PKCE di tab yang sama dan menghapus parameter callback dari alamat browser. Untuk menonaktifkan tombol, matikan opsi ini dan kosongkan `GOOGLE_WEB_CLIENT_ID` sebelum membangun ulang.

### Google One Tap opsional

Untuk build One Tap, nonaktifkan `GOOGLE_OAUTH_ENABLED`, tambahkan origin aplikasi pada **Authorized JavaScript origins** di Google Cloud, lalu isi `GOOGLE_WEB_CLIENT_ID` dengan Client ID publik dan bangun ulang. Hanya mode ini yang memuat skrip Google Identity Services. Browser dapat membatasi tampilan One Tap.

`npm run test:r17:google` menyimulasikan pengalihan, pembatalan, kode gagal, sesi berhasil, sinkronisasi serta penolakan token One Tap dan verifikasi nonce. Login akhir dengan akun penguji asli perlu diperiksa langsung di perangkat tujuan.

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

Lihat [panduan R23](R23-keamanan-data.md) untuk mengekspor progres, keluar dari perangkat bersama atau menghapus akun sendiri.

Saat masih masuk dan halaman terbuka, perubahan disimpan di perangkat di bawah `rung.progress.v1.<host>.<id>`. Pesan **Belum tersinkron** menyebut kelompok data yang masih menunggu. Hubungkan kembali perangkat dan biarkan halaman terbuka, atau pilih **Sinkronkan sekarang**. Tunggu **Tersinkron di akun** sebelum menghapus data browser. Meminta email dan masuk memerlukan koneksi. Halaman tidak menyediakan unduhan seluruh situs untuk penggunaan luring.

Setiap akun memiliki satu baris `rung_progress`. Aplikasi membaca revisi terakhir, menggabungkan perubahan dengan salinan yang sudah dikonfirmasi, lalu menyimpan bila nomor revisi masih cocok. Jika perangkat lain sudah menyimpan lebih dahulu, aplikasi membaca ulang dan mengulangi penggabungan.

- Hasil yang memiliki waktu, paket dan urutan soal sama hanya muncul sekali. Sesi lama yang tidak punya rincian jumlah soal per sesi memakai total harian terbesar yang diketahui.
- Jika dua perangkat menyunting catatan yang sama, kedua isi disimpan dalam paragraf terpisah. Hapus bagian yang tidak dibutuhkan setelah meninjau hasilnya.
- ID kata pribadi mengikuti ejaan kata Inggris tanpa membedakan huruf besar. Draf untuk paket yang sama mengutamakan draf dengan jawaban lebih banyak. Satu paket hanya bisa memiliki satu draf aktif.
- Saat membawa data tamu, preferensi yang sudah ada di akun diutamakan. Perubahan biasa yang menyentuh pengaturan sama mengutamakan suntingan lokal. Pada perangkat bersama, pilih **Tetap pisahkan** dan keluar saat selesai.

## Hubungkan proyek Supabase

Mode tamu tetap bisa dibuka dengan Python tanpa proses build. Untuk mengaktifkan halaman akun React dengan proyek daring, gunakan Node.js 24 dan jalankan `npm ci` dari akar proyek.

1. Terapkan [migrasi R11](../supabase/migrations/202612260001_r11_progress.sql) sekali pada proyek yang dipilih. Migrasi memasang [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) untuk membaca dan menulis progres milik pengguna yang sedang masuk. Lanjutkan dengan [migrasi R14](../supabase/migrations/202612260002_r14_content.sql) dan [pemasangan R23](R23-keamanan-data.md#pemasangan-dan-pemeriksaan) untuk pemeriksaan sesi serta fungsi hapus akun. Ikuti [panduan pengelola](R14-pengelolaan-konten.md) untuk mengaktifkan katalog terbit.
2. Aktifkan email dan kata sandi di Supabase Auth. Daftarkan URL dasar website beserta garis miring terakhir di [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls). Lihat [konfirmasi dan pemulihan R17](R17-react-supabase.md#konfirmasi-dan-pemulihan). Untuk proyek yang mengirim `{{ .Token }}` lewat [templat kode](../supabase/templates/rung-otp.html), RUNG juga mendukung [verifikasi kode](https://supabase.com/docs/reference/javascript/auth-verifyotp) saat konfirmasi pendaftaran dan pemulihan kata sandi.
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
