# R23 · Keamanan dan pengelolaan data

## Untuk pelajar

Buka [Akun dan sinkronisasi](https://rung-r17-hp-rung10.vercel.app/#akun) dari profil. Di HP, gulir ke bagian **Progres belajar**.

- Pilih **Sinkronkan sekarang** dan tunggu **Tersinkron di akun** agar perubahan perangkat lain ikut masuk. **Ekspor progres** mengunduh `rung-progres-YYYY-MM-DD.json` dari salinan akun di browser ini. Jika jaringan putus, file bisa lebih lama dari data server. Nilai `pending` menandai perbedaan lokal dari versi yang terakhir tersinkron.
- File berisi waktu ekspor, versi format dan tiga kelompok di `progress`. Bagian `learn` memuat profil dan hasil, `study` mencakup catatan, kosakata serta jadwal Review, dan `drill` menyimpan latihan intensif. File ini tidak menyertakan sesi login, kunci layanan atau progres tamu yang dipisahkan. Lindungi file karena catatan dapat berisi informasi pribadi. Belum ada tombol impor.
- Pada perangkat bersama, gunakan profil browser terpisah, pilih **Tetap pisahkan**, lalu keluar saat selesai. Jika masih ada perubahan lokal, batalkan keluar untuk menyinkronkan atau mengekspor dahulu. Memaksa keluar membuang perubahan yang belum terkirim. Tab lain di browser yang sama ikut kembali ke halaman masuk. Hapus unduhan pribadi dari perangkat bersama setelah memindahkannya ke tempat aman.
- **Hapus akun** menampilkan alamat akun dan akibatnya. **Batal** mengosongkan konfirmasi. Penghapusan permanen memerlukan sesi yang dibuat dalam 15 menit terakhir, teks persis `HAPUS AKUN`, centang persetujuan dan tombol **Hapus akun permanen**. Jika waktunya lewat, keluar dan masuk lagi. Jangan menguji tombol terakhir dengan akun asli.
- Penghapusan menghilangkan akun RUNG, progres server dan hak pengelola terkait. Konten serta riwayat versi katalog tetap ada tanpa referensi ke penyunting yang dihapus. Akun Google, data tamu yang dipisahkan, berkas ekspor dan laporan yang sudah diunduh tetap ada. Perangkat luring bisa menyimpan data sampai RUNG tersambung dan memeriksa sesi. Bersihkan data situs secara manual jika perangkat tak akan tersambung lagi. Tindakan tersebut juga menghapus progres tamu di situs yang sama.

## Batas akses

| Peran | Progres dan ekspor | Laporan arti | Konten |
| --- | --- | --- | --- |
| Tamu | Hanya penyimpanan tamu di browser. Tidak ada akses ke progres server. | Unduh draf JSON lokal. | Materi bawaan. RPC katalog memerlukan login. |
| Pelajar | Baca, buat, ubah serta ekspor progres sendiri. Hapus melalui konfirmasi akun sendiri. | Draf lokal tanpa pengiriman otomatis. | Materi bawaan dan katalog terbit. |
| Pengelola konten | Batas akun sama dengan pelajar. Tidak bisa membuka progres atau menghapus akun orang lain. | Belum ada kotak masuk laporan. | Baca draf, sunting, terbitkan dan arsipkan lewat RPC yang memeriksa keanggotaan. |

Laporan di [Kamus](../rung/dist/word-lookup.js) hanya memuat rincian arti yang dipilih, sumber, versi dan keterangan yang diketik pelapor. Pengiriman dan tindak lanjut masih di R33. Akses operator infrastruktur yang menangani cadangan terpisah dari izin pengelola konten.

## Pemasangan dan pemeriksaan

1. Terapkan migrasi [R11](../supabase/migrations/202612260001_r11_progress.sql), [R14](../supabase/migrations/202612260002_r14_content.sql) dan [R23](../supabase/migrations/202612290001_r23_access.sql) secara berurutan hanya jika belum terpasang. Pada proyek RUNG versi jarak jauh masing-masing `20261228020830`, `20261228020834` dan `20261229064227`. Cocokkan nama dan isinya sebelum memakai CLI.
2. Periksa empat kebijakan pada `public.rung_progress`. Tiga membatasi akses ke pemilik. Kebijakan tambahan mewajibkan sesi aktif. Fungsi publik memakai `SECURITY INVOKER`, hanya peran aplikasi `authenticated` yang mendapat akses di antara tamu dan pengguna. Implementasi berhak khusus berada di `rung_private` dengan `search_path` kosong. Jangan paparkan skema itu ke Data API.
3. Pasang [rung-delete-account](../supabase/functions/rung-delete-account/index.ts) dengan [verifikasi JWT aktif](https://supabase.com/docs/guides/functions/auth-headers). Gunakan [kunci yang disediakan server](https://supabase.com/docs/guides/functions/secrets). Jangan masukkan kunci rahasia ke browser atau log. Fungsi memverifikasi pengguna ke Auth, mencocokkan ID yang ditampilkan, memeriksa sesi asli dan memanggil [penghapusan administratif](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser) hanya untuk ID dari Auth. Verifikasi sesi tetap diperlukan karena [token bisa masih berlaku setelah akun dihapus](https://supabase.com/docs/guides/auth/managing-user-data).
4. Jalankan `npm run build` dan periksa status sinkronisasi setelah login. Untuk uji aman di pratinjau cukup periksa tombol akun. Uji penghapusan hanya di lingkungan sementara. Jika rilis perlu dibatalkan, arahkan pratinjau ke build privat sebelumnya dan nonaktifkan fungsi hapus bila perlu. Pertahankan pembatasan akses serta RLS. Mengembalikan build tidak memulihkan akun.

## Pencadangan dan pemulihan

**Rencana operasi.** Jadwalkan salinan setiap hari pukul 02.00 WIB dan sebelum migrasi berisiko. Simpan setiap salinan selama tujuh hari di penyimpanan terenkripsi di luar proyek dengan akses terbatas. Periksa keberhasilan setiap hari dan latih pemulihan sebulan sekali. Target kehilangan perubahan paling lama 24 jam bergantung pada keberhasilan salinan terakhir. Jadwal ini belum dipasang pada proyek privat. [Panduan Supabase untuk paket gratis](https://supabase.com/docs/guides/platform/backups) menyarankan ekspor rutin ke luar proyek.

1. Operator menyiapkan tujuan privat, kunci enkripsi dan kredensial melalui penyimpanan rahasia. Simpan migrasi dan versi fungsi bersama nomor rilis. Ambil salinan konsisten `public.rung_progress` serta empat tabel `rung_private`, termasuk relasi dan versi konten. Periksa cakupan skema dan simpan jumlah baris, waktu, versi dan checksum terpisah. Jangan menaruh dump di Git, Vercel atau folder web. Ekspor progres per pengguna tidak menggantikan cadangan server.
2. Bila terjadi gangguan, hentikan penulisan terkait dan simpan keadaan terkini. Pilih salinan sehat sebelum insiden dan verifikasi checksum. Pulihkan dahulu ke database kosong yang terisolasi, tanpa email keluar atau klien aplikasi umum. Untuk arsip PostgreSQL format khusus gunakan `pg_restore --exit-on-error --no-owner --dbname=rung_restore <arsip>` pada server uji. Jangan menjalankan pemulihan penuh di database aktif.
3. Cocokkan pemilik dengan daftar akun Auth aktif dan riwayat penghapusan setelah pencadangan. Abaikan akun yang sengaja dihapus. Bila identitas tidak dapat dipastikan, tahan baris itu untuk pemeriksaan. Jangan mengembalikan sesi lama. Pemulihan layanan Auth memerlukan penanganan tersendiri jika direktori akun ikut rusak.
4. Bandingkan revisi, jumlah dan isi catatan `study.notes`, riwayat `learn.history`, `drill.history` dan jadwal `study.memory` termasuk `level` serta `due`. Cek hubungan versi katalog dan hak pengelola terkini. Ulangi uji akses dengan dua pelajar dan satu pengelola. Pulihkan hanya baris yang terverifikasi dan jangan menimpa revisi yang lebih baru. Buka kembali akses setelah pemeriksaan. Catat durasi, selisih dan keputusan tanpa isi data pribadi. Bersihkan salinan uji dan kedaluwarsa.

## Bukti 29 Desember 2026

- `npm run test:r23` memakai [server sementara](../tests/local-account.mjs) dan [tiga akun fiktif](../tests/r23.mjs). PostgreSQL 18, Supabase Auth, PostgREST, SMTP lokal dan Chrome menguji isolasi, ekspor, dua tab, ganti akun, pembatalan, sesi kedaluwarsa untuk penghapusan, penghapusan satu pelajar dan penolakan sesi lamanya. `pg_dump -Fc` dan `pg_restore` memulihkan database contoh ke `rung_restore`. Ketiga payload cocok seluruhnya. Dump berisi Auth fiktif hanya untuk uji ini dan dibersihkan setelahnya.
- `test:r17:account`, `test:r17:links`, `test:r17:google` dan `test:preview` lulus. Pemeriksaan Supabase menunjukkan lima fungsi publik berjalan dengan hak pemanggil. Empat peringatan fungsi katalog hilang. [Pemeriksaan kata sandi bocor](https://supabase.com/docs/guides/auth/password-security) masih nonaktif dan memerlukan paket Pro atau lebih tinggi.
- Fungsi versi 1 aktif dengan verifikasi JWT dan `OPTIONS` memberi 204. [Pratinjau privat](https://vercel.com/rung10/rung-r17-preview/CqrTQh9f9KrTYG6MQdxy4AMn8DAe) menampilkan status tersinkron dan kedua tombol akun. Penghapusan serta pemulihan diuji hanya dengan data fiktif.
