# R09 · Rekomendasi personal

Buka **Saran untukmu** di halaman hasil atau di bagian **Belajar hari ini** pada [Beranda](http://127.0.0.1:4173/#beranda). Kartu menampilkan satu langkah, sumber saran, dan alasan pemilihannya. Saat membuka hasil lama, kamu melihat saran berdasarkan progres terkini. Jawaban dan persentase pada hasil lama tetap sama.

- **Latih soal** membuka satu sampai tiga soal yang berfokus pada kesalahanmu. **Baca materi** membuka pelajaran terkait. Pada latihan listening, pemutar dan transkrip ikut tersedia.
- **Simpan & keluar** memungkinkan kamu melanjutkan latihan fokus di Beranda. Setiap materi memiliki draf tersendiri. Draf Buku kesalahan dan drilling tetap terpisah.
- **Ganti saran** menampilkan pilihan berikutnya tanpa mengubah jawaban atau menandai aktivitas selesai. Pilihan bertahan di tab yang sama saat halaman dimuat ulang. Saran dihitung ulang saat jalur, hasil latihan, hasil tes awal, antrean review, atau posisi peta berubah.

## Cara memilih langkah

1. Lanjutkan latihan fokus yang belum selesai.
2. Cari kesalahan aktif dari lima sesi latihan selesai terbaru. Gunakan jawaban terkini per ID, termasuk jika koreksi dilakukan lewat mode latihan lain. Dahulukan materi dengan kesalahan paling baru. Jika waktunya sama, pertimbangkan jumlah soal yang belum diperbaiki, jadwal review dan saran tes awal.
3. Tawarkan materi yang perlu diulang di jalur aktif, lalu kartu kosakata yang sudah jatuh tempo. Tombol review materi membuka bagian **Coba ingat**.
4. Gunakan hasil tes awal untuk bagian yang kedua soalnya terjawab tetapi belum semuanya benar. Utamakan bagian dengan jumlah benar paling rendah. Latihan yang sudah selesai pada materi itu menggantikan sinyal tes awal. Hasil asli tetap bisa dilihat di **Progres**.
5. Saat informasi belum cukup, pilih langkah di peta belajar. Dahulukan cek penguasaan yang tertunda dan hindari langsung mengulang materi yang baru dijawab benar jika ada langkah lain.

Di Beranda, saran materi mengikuti jalur aktif. Halaman hasil juga dapat menawarkan perbaikan soal dari sesi terbaru yang dikerjakan di luar jalur. Latihan listening tersedia untuk semua jalur. Kesalahan yang lebih lama tetap bisa ditemukan di [Buku kesalahan](R06-buku-kesalahan.md).

## Contoh dua hasil 50%

Jika dua pelajar masing-masing menjawab satu dari dua soal dengan benar, saran mengikuti soal yang masih salah.

| Jawaban yang keliru | Materi | Langkah |
| --- | --- | --- |
| Memilih *study* untuk “Maya ___ English every morning.” | Simple present | Ulangi soal, lalu latih bentuk tunggal seperti *carries* dan *teaches*. |
| Memilih *niece* untuk “My mother’s sister is my ___.” | Everyday vocabulary | Ulangi soal hubungan keluarga. |

Soal dengan *doesn’t* tidak dimasukkan ke latihan akhiran kata kerja tunggal. Sesudah *doesn’t*, kata kerja memakai bentuk dasar.

## Data dan pemeriksaan

[Aturan saran](../rung/dist/recommendations.js) membaca hasil tersimpan di browser. [Tampilan](../rung/dist/recommendation-view.js) menyimpan pilihan sementara di `sessionStorage` dengan kunci `rung.suggestion.v1`. Latihan fokus memakai `retries.drafts` dan `retries.history` di `rung.study.v1` dengan ID `fokus-<materi>`. Hasil masuk ke Progres, penguasaan materi dan Buku kesalahan melalui mekanisme latihan yang sudah ada.

Jalankan `node --test scripts/test-recommendations.mjs` untuk memeriksa pengurutan dan pemilihan soal. Dengan [server lokal](../README.md) aktif, jalankan `node tests/recommendations.mjs` untuk memeriksa kartu, latihan fokus, koreksi, tes awal dan review di Chrome. Keduanya termasuk dalam `npm test`.
