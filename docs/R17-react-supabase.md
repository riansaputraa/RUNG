# R17 · React dan Supabase

## Jalankan di komputer

Gunakan Node.js 24, npm dan Python 3. Dari akar repo, jalankan `npm ci` sekali, kemudian `npm run start:react`. Buka [RUNG React](http://127.0.0.1:4190/). Untuk membuat berkas produksi saja, jalankan `npm run build`. Hasilnya ada di `tmp/rung-react/`. Server lokal hanya menyajikan folder itu.

Sejak Pra-R25, RUNG memerlukan konfigurasi akun. Tanpa konfigurasi, halaman menampilkan pemberitahuan layanan akun. Prototipe R17A di port 4187 memakai contoh sementara.

**Penting untuk progres tamu** — Alamat 4190 memiliki penyimpanan sendiri. Saat melihat pratinjau, data dari port 4173 tidak otomatis muncul. Begitu website diperbarui pada alamat asal, gunakan browser dan profil yang sama, termasuk protokol, nama host dan port. Jangan hapus data browser. [Uji migrasi](../tests/r17.mjs) mengganti versi di alamat uji yang sama tanpa mengubah penyimpanan secara manual.

## Apa yang berpindah

[Komponen React](../src/ui/) menangani navigasi, Beranda, katalog Belajar, tiga tab Kamus, Bank Soal dan Progres. Tampilan memakai token, ilustrasi dan aturan tata letak dari [R17A](R17A-design-system.md). Target harian mengikuti jumlah soal yang tersimpan. Kalender 30 hari mengikuti aktivitas belajar akun. RUNG membuka mode gelap saat kunjungan pertama. Pilih ikon matahari untuk beralih ke mode terang atau ikon bulan untuk kembali ke mode gelap. RUNG membaca pilihan tersimpan di `rung.theme` sebelum menampilkan halaman. Pilihan ini berlaku per browser dan alamat situs.

Sejak Pra-R25, **Mulai belajar** membuka seluruh materi di **Belajar**. Pilih **Bank Soal** untuk drilling, latihan keterampilan, tryout atau paket soal. **Progres** menampilkan riwayat dan hasil. Tautan lama `#review` mengarah ke Progres dan `#review/kata` mengarah ke Kamus.

[Alur masuk](R11-akun-dan-sinkronisasi.md#setelah-masuk) membawa pelajar ke Beranda saat sesi baru aktif. `npm run test:pra25` memeriksa login wajib, kalender, katalog, Kamus dan penyimpanan progres pada layanan akun lokal sementara.

Router lama tetap mengenali tautan yang dibagikan, termasuk `#kamus/topik/daily` dan `#vocabulary/bab/1`. Peta belajar, isi pelajaran, sesi latihan, pembaca bab, daftar kata pribadi, indeks kamus, grafik dan cetak memakai modul yang sudah diuji sebelumnya. Modul tersebut tetap menggunakan permukaan baca terang pada kedua tema. React melepaskan halaman sebelum latihan atau pembaca mengambil alih. Jika browser belum mengenali CSS `@scope`, RUNG memuat antarmuka lama.

Build memakai daftar berkas publik [R15](R15-uji-sebelum-rilis.md). Berkas bacaan lokal dan tautan Drive pribadi tetap berada di luar build. Riwayat paket yang belum tersedia tetap disimpan.

## Project RUNG · 28 Desember 2026

Build lokal terhubung ke project **RUNG**. URL dan kunci publik disimpan di `.env.local` yang diabaikan Git. Saat diperiksa, belum ada tabel aplikasi, migrasi, ataupun pengguna. Migrasi `r11_progress` dan `r14_content` telah diterapkan sekali melalui konektor Supabase. Riwayat project memberi versi `20261228020830` dan `20261228020834`. Nama dan isi skema sesuai dengan skrip repo, tetapi nomor versi remote berbeda dari awalan berkas lokal. Cocokkan riwayat migrasi sebelum memakai Supabase CLI. Jangan jalankan ulang kedua skrip pada project ini.

Pemeriksaan setelah migrasi menemukan lima tabel. Tiga kebijakan RLS aktif untuk `rung_progress`. Layanan Auth mengembalikan HTTP 200 dengan email aktif. Permintaan tanpa login ke tabel progres ditolak dengan HTTP 401 dan kode PostgreSQL `42501`. Formulir akun tampil dan mode tamu lulus uji pratinjau setelah koneksi.

Pada 29 Desember 2026, [R23](R23-keamanan-data.md) memasang migrasi `r23_access` versi `20261229064227` dan fungsi `rung-delete-account`. Empat peringatan fungsi katalog di Supabase Advisor sudah hilang. Pemeriksaan pengelola tetap berlaku. Satu peringatan tersisa mengenai pemeriksaan kata sandi bocor.

## Masuk dengan kata sandi

Pada layar **Masuk ke RUNG** dan **Daftar ke RUNG**, pilih **Continue with Google** atau gunakan kolom email dan kata sandi. Untuk akun yang sudah masuk di [laptop pada port 4190](http://127.0.0.1:4190/#akun), pilih **Atur kata sandi** bila diperlukan. Ikuti [panduan R11](R11-akun-dan-sinkronisasi.md#masuk-tanpa-meminta-email-setiap-kali) untuk perangkat kedua, pendaftaran dan pemulihan.

## Konfirmasi dan pemulihan

RUNG memakai email untuk mengonfirmasi pendaftaran manual dan mengatur ulang kata sandi. Permintaan masuk tanpa kata sandi lewat email dihapus dari aplikasi pada 29 Desember 2026. Pengaturan pengiriman dan templat di Supabase tetap seperti sebelumnya.

1. Di [Akun dan sinkronisasi](http://127.0.0.1:4190/#akun), pilih **Daftar akun** untuk akun baru atau **Pulihkan akses** bila lupa kata sandi. [Pengiriman bawaan Supabase](https://supabase.com/docs/guides/auth/auth-smtp) dibatasi untuk anggota tim. Untuk pengguna umum, siapkan SMTP sendiri.
2. Di profil browser yang sama, buka pesan terbaru dan pilih tautan konfirmasi atau pemulihan. [Alur PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow) memerlukan data dari browser yang memulai proses. Jangan bagikan tautan atau kode. Jika proyek lain mengirim kode angka, pilih **Emailmu berisi kode?**. Saat pemulihan, isi formulir **Atur kata sandi** yang terbuka dan pilih **Simpan kata sandi**.
3. Setelah kembali ke halaman akun, tunggu **Tersinkron di akun**. Jika ada progres tamu, periksa akun tujuan sebelum memilih [gabungkan atau pisahkan](R11-akun-dan-sinkronisasi.md#coba-di-komputer-ini).

Alamat `127.0.0.1` menunjuk ke perangkat yang membuka tautan. Di HP, gunakan [pratinjau RUNG](https://rung-r17-hp-rung10.vercel.app/).

<a id="uji-privat-di-hp"></a>

## Uji pratinjau di HP

Buka [alamat tetap RUNG](https://rung-r17-hp-rung10.vercel.app/) di browser HP. Pada 30 Desember 2026, alamat ini diperbarui ke [Pra-R25 dengan kalender langsung dan perbaikan logout](https://vercel.com/rung10/rung-r17-preview/E3Lnbk5Y2z4FqRmRN5MrvLYYdoht). Coba [tautan langsung ke Bank Soal](https://rung-r17-hp-rung10.vercel.app/#bank) di jendela privat baru. Tanpa sesi RUNG, halaman harus beralih ke `#akun` tanpa menu belajar atau pilihan tamu. Sesi yang masih valid tetap dapat digunakan. Untuk uji sinkronisasi, gunakan akun RUNG yang sama di kedua perangkat.

Biarkan Beranda terbuka di HP. Di laptop, pilih **Sudah paham** sesudah membaca satu materi. Kalender HP menandai hari ini tanpa perlu memuat ulang. Selesaikan drilling di tanggal yang sama. Keterangan kegiatan bertambah, jumlah hari aktif tetap sama. Keluar dari salah satu perangkat dan pastikan perangkat lain masih dapat membuka progres.

[Pratinjau pertama](https://vercel.com/rung10/rung-r17-preview/FwyGEpCtq26hKf47unmvrc1Mo7TJ) dan [versi dengan perbaikan Tersimpan](https://vercel.com/rung10/rung-r17-preview/H8Hnr1teNLQVTkQKVCLVnwm4QpGa) masih tersedia di alamat masing-masing. Setiap alamat punya sesi masuk dan penyimpanan tamu sendiri. Website lama tetap berjalan di alamat semula.

1. Di laptop, buka [Akun](http://127.0.0.1:4190/#akun) di profil Chrome yang sudah masuk ke RUNG. Periksa email dan pastikan sinkronisasi selesai.
2. Di HP, buka alamat tetap dengan Chrome atau Safari. Di halaman **Akun dan sinkronisasi** (`#akun`), pilih [Continue with Google](R11-akun-dan-sinkronisasi.md#daftar-dan-masuk-dengan-google) dan gunakan akun penguji yang sesuai dengan email di laptop. Jika sudah punya [kata sandi](R11-akun-dan-sinkronisasi.md#masuk-tanpa-meminta-email-setiap-kali), kamu juga bisa mengisi email dan kata sandi langsung lalu menekan **Masuk**.
3. Dari Beranda, buka **Profil belajar** lalu **Akun dan sinkronisasi**. Tunggu **Tersinkron di akun** pada kedua perangkat. Catat status awal penanda *Parts of speech* di laptop, lalu ubah penandanya. Pilih **Sinkronkan sekarang** di halaman akun laptop. Tunggu sampai selesai, lakukan sinkronisasi di HP dan periksa penandanya. Kembalikan penanda ke status awal dari HP, sinkronkan dari HP lalu dari laptop dan periksa hasilnya setelah muat ulang.
4. Buka kelima menu, cari *went* di Kamus dan buka `#kamus/topik/daily`. Lanjutkan latihan dan muat ulang. Cocokkan jawaban, catatan, kata pribadi, posisi hafalan dan riwayat latihan. Periksa progres tamu lama di alamat dan profil browser asal sebelum mengganti versi. Setiap alamat menyimpan data tamu sendiri. Jika ragu, pilih **Tetap pisahkan**.

Pada 29 Desember 2026, Supabase mengizinkan empat alamat kembali, yaitu `http://127.0.0.1:4190/`, dua URL HTTPS pratinjau lama dan satu alamat HTTPS tetap. Semua alamat terdaftar persis dengan garis miring akhir. Site URL tetap `http://localhost:3000`.

Proyek pratinjau tidak terhubung ke GitHub. Untuk memperbaruinya, unggah build ke lingkungan Preview di proyek yang sama. Periksa perlindungan login Vercel, arahkan [alias tetap](https://vercel.com/docs/cli/alias) ke deployment baru dan ulangi pemeriksaan tanpa sesi serta dengan akun pemilik. Selama alamat tetap sama, daftar [alamat kembali Supabase](https://supabase.com/docs/guides/auth/redirect-urls) tidak perlu berubah.

## Aktifkan akun di project tujuan

1. Untuk pemasangan baru, periksa tabel dan riwayat migrasi terlebih dahulu. Terapkan hanya migrasi yang belum terpasang, sesuai urutan [R11 untuk progres](../supabase/migrations/202612260001_r11_progress.sql), [R14 untuk katalog](../supabase/migrations/202612260002_r14_content.sql), [R23 untuk sesi dan penghapusan akun](R23-keamanan-data.md#pemasangan-dan-pemeriksaan), lalu [R24A untuk sinyal kalender privat](../supabase/migrations/202612300001_r24a_activity.sql). Di project RUNG, migrasi terakhir tercatat sebagai `20261230130057_r24a_activity`. Hindari pemasangan ulang berdasarkan perbedaan nomor file.
2. Atur [login lewat email dan penggabungan progres](R11-akun-dan-sinkronisasi.md). Untuk tombol Google, ikuti [konfigurasi OAuth](R11-akun-dan-sinkronisasi.md#konfigurasi-pengelola) dan sertakan `GOOGLE_OAUTH_ENABLED=true` saat build.
3. Jika belum ada, salin [.env.example](../.env.example) menjadi `.env.local` di akar proyek. Dari menu **Connect**, isi `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` dengan URL project dan [publishable key](https://supabase.com/docs/guides/api/api-keys) berawalan `sb_publishable_`. Jangan gunakan password, token CLI, secret key atau `service_role`. Kedua isian ini akan terlihat di browser.
4. Jalankan lagi `npm run build`. Jika server sudah berjalan, muat ulang [Akun dan sinkronisasi](http://127.0.0.1:4190/#akun). Jika belum, jalankan `npm run start:react`. Konfigurasi yang hanya terisi sebagian menghentikan build. Mengisi URL dan kunci tidak menjalankan SQL.
5. Di HP dan laptop, periksa profil tamu sebelum masuk. Tambahkan catatan, buat kata pribadi dan jawab satu latihan. Masuk, pilih penggabungan, tunggu status **Tersinkron di akun**, lalu buka akun yang sama pada perangkat kedua. Pastikan riwayat muncul satu kali, catatan dan jadwal sama. Periksa perubahan luring, pemulihan akses dan pemisahan saat ganti akun.

## Bukti lokal · 28–29 Desember 2026

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run test:r17` | Chrome 360, 390, 757 dan 1280 px. Enam menu, kedua tema, tampilan tanpa blur, tautan lama, pencarian *went*, jadwal Review, catatan, kata pribadi, posisi hafalan, target, draf dan muat ulang. Uji 360 px juga menyimulasikan browser tanpa CSS Scope. |
| `npm run test:r17:links` | Daftar dengan kata sandi, simulasi batas kirim dan alamat tidak diizinkan, login sebelum konfirmasi, kirim ulang dan konfirmasi lewat tautan di tab baru, pembersihan URL, pesan kedaluwarsa serta sinkronisasi dua profil. |
| `npm run test:r17:google` | Simulasi OAuth dengan PKCE lewat sentuhan dan keyboard, luring, pembatalan, kode gagal, sesi akun dan sinkronisasi tanpa email. Mencakup uji One Tap opsional. |
| `npm run test:r17:account` | Kode angka di dua profil Chrome terpisah menggunakan PostgreSQL, Supabase Auth, PostgREST dan email lokal. Masuk, pemulihan, gabung, sinkronisasi, luring, keluar, pergantian akun serta izin pengelola lulus. Lihat [persiapan R11](R11-akun-dan-sinkronisasi.md#menyiapkan-ulang-pengujian). |
| `npm run test:preview` dengan `QA_PREVIEW_URL=http://127.0.0.1:4190/` | Aset, navigasi keyboard, catatan 2.993 karakter, koreksi, pemulihan audio dan riwayat lulus di 360 dan 1280 px. |
| `npm run test:sentence` dengan `QA_URL=http://127.0.0.1:4190/` | Empat ukuran lulus untuk materi R18, dua halaman cetak, PDF, hasil latihan, catatan, Review dan Progres. |
| `npm test` dengan versi lama di 4173 | 51 tes data dan rangkaian browser lulus. |
| [Figma halaman 05](R02-jalur-belajar.md#desain-website-di-figma) | 72 tampilan dan 798 interaksi. Enam menu, tiga tab Kamus, alur akun dan tema terhubung dalam ukuran layar yang sama. |

Tes otomatis di atas menggunakan profil terisolasi dan ukuran layar simulasi. Website lama tetap tersedia. Saat beralih ke produksi, pertahankan salinan build sebelumnya agar dapat dikembalikan pada alamat yang sama.

## Uji akun di laptop

Pada 28 Desember 2026, pengguna masuk melalui email dari proyek Supabase RUNG di Chrome pada port 4190. Supabase mencatat email terverifikasi dan sesi masuk. Halaman akun menampilkan **Tersinkron di akun** setelah memilih **Sinkronkan sekarang** dan kembali setelah muat ulang.

Saat belum ada perubahan, akun baru dapat menampilkan status tersinkron tanpa baris di `rung_progress`. [Fungsi sinkronisasi](../src/account/progress.mjs) hanya menulis saat ada perbedaan. Penanda *Parts of speech* yang awalnya kosong diaktifkan sementara. Penanda tetap terlihat setelah muat ulang dan tercatat di server pada revisi 2. Setelah penanda dikembalikan ke kondisi awal, revisi 3 di server dan tampilan setelah muat ulang sama-sama menunjukkan penanda tidak aktif.

Keenam menu bisa dibuka saat masuk. Kamus menampilkan *go* dengan arti “pergi” untuk pencarian *went*. Alamat lama `#kamus/topik/daily` mengarah ke `#kamus/bab/54` dengan bagian Verb, Noun, Adjective dan Adverb.

Pada 28 Desember 2026, permintaan tanpa sesi Vercel ke Beranda, `react-ui.js` dan `assets/dictionary.json` dialihkan ke Vercel (HTTP 302). Di Chrome yang sudah masuk Vercel, keenam menu dan formulir masuk RUNG terbuka. Pengujian lokal berkas pratinjau dan versi tamu lulus di 360 dan 1280 px, termasuk pemulihan saat `app.js` gagal dimuat.

Pada 29 Desember 2026, pemilik mengonfirmasi uji HP dan laptop berjalan baik. Setelah penyederhanaan formulir, pengujian ulang di Chrome memeriksa build privat dalam kedua tema tanpa mengeluarkan pemilik dari akun. Pendaftaran, pemulihan dan sinkronisasi dua profil diuji dengan Supabase Auth lokal.
