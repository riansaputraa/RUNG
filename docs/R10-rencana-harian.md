# R10 · Rencana harian

Di **Beranda** atau **Progres**, pilih **Rencana harian**. Kamu juga bisa membuka [agenda lokal](http://127.0.0.1:4173/#rencana). Pilih jalur, tekan **Atur**, lalu pilih 15, 30, atau 45 menit. Durasi awalnya 15 menit. Tekan **Simpan rencana** untuk memperbarui agenda.

**Lanjutkan** membuka kegiatan yang sedang berjalan, atau kegiatan pertama yang tersisa. Kamu juga bisa memilih baris kegiatan sendiri. Di tengah latihan, **Simpan & keluar** membawamu kembali ke agenda. Sisa waktu adalah jumlah estimasi kegiatan yang belum selesai. Sebuah latihan yang baru terjawab sebagian tetap memakai estimasi penuh.

## Target pribadi

Waktu, target, dan tanggal ujian tersimpan per jalur di browser yang dipakai. Skor dan tanggal boleh dikosongkan. Saat tanggal diisi, agenda menampilkan jumlah hari menuju ujian sesuai tanggal lokal. Setelah hari ujian, ganti atau hapus tanggal itu lewat **Atur**.

| Jalur | Target yang dapat diisi |
| --- | --- |
| Belajar umum | Akurasi latihan 1–100% |
| TOEFL ITP | 310–677 untuk [Level 1 menurut ETS](https://www.ets.org/toefl/itp/test-content.html) |
| TOEFL iBT | 1–6 dengan kenaikan 0,5 sesuai [skala ETS sejak 21 Januari 2026](https://www.ets.org/toefl/test-takers/ibt/scores/understand-scores.html) |
| IELTS | 1–9 dengan kenaikan 0,5 sesuai [skala band IELTS](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) |

RUNG menampilkan target yang kamu tetapkan. Akurasi latihan tidak dikonversi menjadi prediksi skor ujian. Target jumlah soal per hari di Profil tetap berlaku untuk semua jalur.

## Cara kegiatan dipilih dan dicentang

Agenda mendahulukan review yang jatuh tempo di jalur aktif dan kartu kosakata. Materi mengikuti peta belajar dan latihan mengikuti [saran personal](R09-rekomendasi.md), termasuk kesalahan yang perlu diperbaiki dan hasil tes awal. Bila masih ada waktu, agenda dapat menambahkan tantangan harian, listening, atau materi berikutnya.

- **Materi dan review** mendapat centang setelah kamu memilih **Sudah paham** atau **Perlu diulang**. Memilih pengulangan tetap menjadwalkan review berikutnya.
- **Kosakata** meminta penilaian maksimal tiga kartu dari antrean jatuh tempo. Setelah jumlah itu terpenuhi, kamu bisa kembali ke agenda meski masih ada kartu lain. Membatalkan penilaian pertama hari ini juga membatalkan hitungannya.
- **Latihan** mendapat centang sesudah hasil paket yang bersangkutan tercatat hari itu. Skor rendah tetap dihitung sebagai latihan selesai. Penguasaan materi punya aturan terpisah di [Peta belajar](R05-peta-belajar.md).

Perubahan durasi mempertahankan pekerjaan hari ini. Jika durasi baru terlalu pendek, pekerjaan yang sudah selesai dan melebihi batas ditampilkan di **Juga selesai hari ini**. Pada tanggal lokal berikutnya RUNG menyusun agenda baru saat halaman dibuka. Pengaturan dan riwayat tetap ada.

## Data dan pengujian

`rung.study.v1.plans` di sini berarti properti `plans` di dalam data `rung.study.v1`. Setiap jalur menyimpan `minutes`, `score`, `exam` dan agenda terakhir berisi tanggal, urutan kegiatan dan estimasinya. RUNG menghitung ulang centang dari `days` dan riwayat latihan. Kegiatan yang sama pada dua jalur menggunakan hasil yang sama. Draf tidak disalin ke agenda.

Jalankan `node --test scripts/test-rencana.mjs` untuk menguji batas waktu, target, pergantian hari dan pengubahan durasi. Setelah server lokal berjalan, jalankan `node tests/rencana.mjs` untuk mencoba alur Chrome pada lebar 360 dan 1280 piksel. Keduanya juga tercakup dalam `npm test`.
