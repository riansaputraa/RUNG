# R08 · Tes awal

Buka [Tes awal](http://127.0.0.1:4173/#tes-awal) dari **Beranda**, **Peta belajar** atau **Progres**. Pilih jalur di Beranda terlebih dahulu. Tes berisi enam soal, biasanya sekitar empat menit, tanpa batas waktu.

- **Lewati** menyembunyikan ajakan di Beranda untuk jalur itu. Kamu tetap bisa ikut tes dari Peta belajar atau Progres.
- **Lewati soal** mengosongkan jawaban. Soal tersebut tidak dihitung salah.
- **Simpan & keluar** mempertahankan nomor soal dan pilihan terakhir. Kembali dengan **Lanjut tes**, termasuk setelah berganti jalur atau menutup browser.
- **Lihat hasil** menampilkan saran materi, alasan, rincian tiga keterampilan dan pembahasan. **Lihat di peta** menyorot langkah yang sama. **Buka materi** langsung membuka pelajarannya.
- **Tes ulang** bergantian memakai dua versi soal. Hasil sebelumnya tetap dapat dibandingkan pada halaman hasil. Draf dan riwayat disimpan di browser yang sama, terpisah untuk setiap jalur.

## Cakupan tiap jalur

Setiap bagian memuat dua soal. Nama materi di bawah adalah tujuan yang tersedia di peta jalur tersebut.

| Jalur | Bagian pertama | Bagian kedua | Bagian ketiga |
| --- | --- | --- | --- |
| Belajar umum | Grammar → Simple present | Vocabulary → Everyday vocabulary | Makna dalam bacaan → Words in context |
| TOEFL ITP | Struktur frasa → Noun phrases | Bentuk kata → Prefixes & suffixes | Makna dalam bacaan → Words in context |
| TOEFL iBT | Detail → Reading for details | Tujuan penulis → Author’s purpose | Urutan dan sebab → Sequence & cause |
| IELTS | Bukti dalam teks → True, False, Not Given | Gagasan utama → Matching headings | Deskripsi tren → Describing trends |

Hasil memberi gambaran awal berdasarkan sampel kecil. Tes ini tidak menilai listening, speaking, atau kemampuan menulis bebas. Tidak ada konversi ke skor ujian, band, ataupun level resmi.

## Cara memilih materi

1. Bandingkan hanya bagian yang kedua soalnya dijawab. Jika hanya satu soal dijawab, tampilkan **Belum cukup jawaban**. Jika keduanya dilewati, tampilkan **Belum diuji**.
2. Pilih bagian dengan jawaban benar paling sedikit dari bagian lengkap yang memiliki kesalahan. Jika seri, dahulukan urutan bagian pada tes dan jelaskan alasannya.
3. Bila semua jawaban benar atau belum ada bukti kesulitan yang cukup, gunakan posisi peta belajar tanpa saran tes sebelumnya.
4. Untuk pengguna baru, arahkan tombol belajar ke materi yang disarankan. Posisi bacaan dan cek penguasaan yang sedang dikerjakan tetap diprioritaskan. Saran awal tetap ditandai di peta. Pada jalur ITP, tes mini Structure yang sudah dimulai tetap bisa dilanjutkan.

Tes awal tidak mengisi target soal harian, rata-rata latihan, penguasaan materi, maupun Buku kesalahan. Rincian jawaban tersedia di pembahasan tes. Objek `placement` dalam `rung.study.v1` menyimpan draf, status lewati dan riwayat setiap jalur. Tiap hasil menyimpan ID soal, jawaban, jumlah benar dan terjawab per keterampilan, materi tujuan, alasan, serta waktu.

## Pemeriksaan

[Data tes](../rung/dist/placement.js) menggunakan ID soal orisinal dari paket tetap, cek penguasaan dan drilling, ditambah empat bacaan pendek tentang makna dalam konteks. [Uji data](../scripts/test-placement.mjs) mencakup kedua versi tiap jalur, seri, jawaban kosong dan hasil sempurna. [Uji Chrome](../tests/placement.mjs) memeriksa alur interaktif pada lebar 360 dan 1280 piksel.

Jalankan `node --test scripts/test-placement.mjs` dan `node tests/placement.mjs` dengan [server lokal](../README.md) aktif, atau jalankan `npm test` untuk memeriksa seluruh situs.
