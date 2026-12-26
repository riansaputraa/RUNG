# R15 · Uji sebelum rilis

**26 Desember 2026 · Keputusan — tunda publikasi umum.** Versi tamu siap ditinjau secara lokal. Versi akun telah diuji dengan server dan alamat email contoh. Belum ada publikasi atau perubahan pada layanan produksi.

## Yang perlu diputuskan sebelum rilis

- Catatan repo belum menjelaskan asal dan izin penayangan ilustrasi `london.webp`, `topics.webp`, `profile.svg` dan `rung.svg`. Pemilik aset perlu mencatat asal atau izin pemakaiannya, atau mengganti aset yang belum jelas. Kedua gambar WebP dan kedua SVG masih tampil di pratinjau internal.
- Jika peluncuran mencakup akun, siapkan proyek Supabase tujuan, jalankan migrasi [R11](R11-akun-dan-sinkronisasi.md) dan [R14](R14-pengelolaan-konten.md) yang belum terpasang, lalu periksa pengiriman kode email, pemulihan, pemisahan peran dan sinkronisasi dengan konfigurasi tujuan. Uji ini hanya memakai server sementara di komputer lokal.
- Biarkan paket adaptasi dan tautan Drive di luar paket tayang selama izin membagikannya belum terdokumentasi. Versi pratinjau sudah menerapkan pengecualian ini. Tinjau sumber dan izin setiap materi tambahan di akun pengelola sebelum menerbitkannya.

## Cakupan tinjauan

| Kelompok | Hasil pemeriksaan |
| --- | --- |
| Materi dan latihan | Pratinjau memuat 19 topik, 100 kartu, 63 soal tetap dalam tujuh paket dan 10.000 variasi drilling. Jumlah ini belum termasuk lima soal listening dan 140 soal simulasi ITP. Detail sumber ada di [R03](R03-bank-soal.md). |
| Adaptasi | Enam paket berisi 60 soal adaptasi dari Peterson’s, ETS dan Cambridge tetap ada di sumber pengembangan. `reading.js`, tag pemuat dan isinya dikeluarkan dari paket pratinjau. `itp-reading.js` memuat soal simulasi asli RUNG dan tetap disertakan. |
| Google Drive | Pada 26 Desember 2026, `npm run check:drive` menerima HTTP 200 dari 14 URL dokumen dan tiga URL folder. Pemeriksaan memakai HEAD tanpa akun atau unduhan. Hasil ini hanya memeriksa respons halaman. Akses isi dan izin pembagian belum dikonfirmasi. `drive-links.js` beserta 17 ID Drive tidak ikut dalam pratinjau. Judul dan rujukan halaman tetap tampil. |
| Media | Ketiga MP3 ikut dalam pratinjau. Asal naskah dan suara sintetis dicatat di [R07](R07-listening.md) dan [R12](R12-simulasi-itp.md). Lisensi Plus Jakarta Sans dan Lucide disertakan dalam folder `assets`. |
| Data pelajar | Buka **Profil belajar → Cara RUNG menyimpan data**. Halaman ini menjelaskan penyimpanan di browser, risiko perangkat bersama dan dampak penghapusan data situs. Versi akun juga menjelaskan sinkronisasi, pilihan menggabungkan progres tamu dan keluar dari akun. |
| Isi repo | Daftar berkas Git yang diuji tidak memuat salinan PDF, DOCX, EPUB, arsip ZIP, basis data lokal, `.env.local`, `node_modules`, `tmp` atau hasil build. `.env.example` memuat nama pengaturan. Pemeriksaan terbatas pada daftar berkas kandidat saat ini. |

## Hasil uji

Uji dilakukan di Windows dengan Chrome 159.0.8154.108 melalui Playwright, Node.js 24.12.0 dan Python 3.11.9. Pengujian HP memakai emulasi layar sentuh. Belum ada pengujian pada ponsel fisik atau Safari.

| Pemeriksaan | Hasil |
| --- | --- |
| Salinan bersih | Ekspor `git archive` ke direktori sementara baru, lalu `npm ci`. Salinan final untuk uji pratinjau memuat 119 berkas sumber sebelum laporan ini ditambahkan. Paket tamu berisi 54 berkas, 14.009.920 byte. ZIP lokal diperiksa terhadap seluruh 54 berkas keluaran. |
| [Alur utama](../tests/release.mjs) | Lulus di 360 × 800 dan 1280 × 850 dari profil kosong. Pelajar membuka Parts of speech, menyimpan catatan sepanjang 2.993 karakter, menjawab 4/5 dengan benar, membuka Review dan memperbaiki soal yang sama. Sesudah muat ulang, riwayat tetap menunjukkan 80% dan 100% secara terpisah. |
| Papan ketik dan tampilan | Tautan lewati navigasi memindahkan fokus tanpa mengubah materi. Enter, Escape, Tab, spasi, dan panah digunakan untuk profil dan jawaban. Catatan panjang tetap utuh di Review. Tidak ada pelebaran halaman pada titik yang diperiksa. |
| Kosong dan gagal memuat | Tersimpan kosong, pencarian tanpa hasil dan kategori IELTS tanpa paket tetap memiliki jalan keluar. Uji menahan MP3, memeriksa jawaban yang masih tersimpan, lalu mencoba lagi. Ketika `app.js` gagal dimuat, tombol Muat ulang memulihkan halaman dan riwayat. |
| Isolasi pratinjau | Permintaan langsung ke `reading.js` dan `drive-links.js` menghasilkan 404. Alur tamu tidak membuat permintaan ke situs lain. |
| Perbaikan server | Pada percobaan awal dengan server bawaan Python, beberapa skrip tidak termuat saat memuat ulang halaman laptop. Setelah server pratinjau menggunakan antrean koneksi lebih besar dan koneksi persisten, kedua alur lulus. Sepuluh muat ulang tambahan per lebar layar mempertahankan catatan dan 140 butir ITP tanpa kegagalan permintaan. |
| Regresi | `npm test` lulus dengan 48 tes data dan rangkaian Chrome. `npm run test:account` lulus pada paket akun tersaring dengan PostgreSQL, Supabase Auth dan PostgREST lokal. Uji meliputi dua perangkat, mode luring, halaman data, konflik revisi dan penolakan akses pengelola untuk pelajar. Setelah itu hanya perintah dan server pratinjau lokal yang berubah. |

## Menjalankan ulang

Dari salinan Git bersih, pasang dependensi dan jalankan server pratinjau di terminal pertama.

```powershell
npm ci
npm run preview
```

Buka [pratinjau tamu](http://127.0.0.1:4175/#beranda). Dari terminal kedua, jalankan `npm run test:preview`. Pengujian sengaja meminta dua berkas yang dikecualikan dan memicu kegagalan terkontrol pada audio dan skrip. Server hanya mendengarkan di komputer ini.

- `npm run build:preview` menghasilkan `tmp/rung-preview/`. [Pembuat pratinjau](../scripts/build-preview.mjs) menyalin hanya skrip dan gaya pada halaman yang sudah disaring serta aset yang didaftarkan. Bila folder tujuan memuat berkas lain, gunakan salinan kerja baru.
- `npm run build:preview:account` memakai konfigurasi Supabase dari `.env.local` dan menghasilkan `tmp/rung-preview-account/`. Untuk pengujian lokal terisolasi gunakan `npm run test:account` sesuai [penyiapan server uji](R11-akun-dan-sinkronisasi.md#menyiapkan-ulang-pengujian).
- `npm start` dan `npm run build:account` tetap untuk pengembangan. Folder `rung/dist/` dan `build/` bisa memuat bahan peninjauan lokal. Hindari menerbitkan kedua folder tersebut atau seluruh repo.
- `npm test` memerlukan server pengembangan di port 4173. Gunakan `npm run check:drive` untuk mengulang pemeriksaan respons tautan secara terpisah.

## Kembali ke versi sebelumnya

1. Untuk menghentikan pratinjau, tekan Ctrl+C di terminal server. Progres pada port 4175 tersimpan terpisah dari port 4173.
2. Untuk membandingkan dengan [R14](https://github.com/riansaputraa/RUNG/commit/2695136777a0deb1e8717b5f5b3402180b40014e), jalankan perintah berikut dari akar repo. Salinan ini hanya untuk pemeriksaan lokal karena memuat materi adaptasi lama.

```powershell
git worktree add --detach ../RUNG-R14-review 2695136777a0deb1e8717b5f5b3402180b40014e
python -m http.server 4176 --bind 127.0.0.1 --directory ../RUNG-R14-review/rung/dist
```

3. Untuk rilis mendatang, catat commit dan simpan paket tayang yang telah disetujui sebelum menggantinya. Bila alur utama gagal, kembalikan layanan ke paket tayang sebelumnya pada domain yang sama. Bila belum ada versi tayang, tarik kandidat dari layanan publik. Pertahankan penyimpanan browser dan basis data. R15 tidak menambah migrasi.
4. Periksa kembali pembukaan materi, satu jawaban, riwayat dan pemulihan progres. Untuk versi akun, periksa pula masuk dan sinkronisasi. Bila materi lama tidak tersedia, pertahankan riwayat yang belum dapat ditinjau.
