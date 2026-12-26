# R07 · Latihan listening

Buka **Bank Soal → Mulai listening** atau [langsung ke A Change of Plans](http://127.0.0.1:4173/#latihan/listening). Tautan juga ada di **Beranda → Belajar hari ini**. Paket dasar ini berisi percakapan Mia dan Ben tentang perubahan rencana latihan presentasi.

## Mendengarkan dan memeriksa jawaban

1. Putar percakapan. Pilih kecepatan 0,75×, 1×, 1,25× atau 1,5×. Geser posisi di gelombang suara atau gunakan tombol panah saat kontrol tersebut mendapat fokus. **Dari awal** memutar seluruh percakapan lagi.
2. Buka **Transkrip percakapan** jika perlu. Pilih ucapan Mia atau Ben untuk mendengarkan bagian itu saja. Baris aktif mengikuti audio.
3. Pilih jawaban dan tekan **Cek jawaban**. Baca pembahasan lalu tekan **Dengarkan bukti** untuk mendengar cuplikan yang relevan. Pemutaran berhenti sebelum giliran bicara berikutnya.
4. Jika audio gagal dimuat, tekan **Coba lagi**. Tombol ini hanya memuat ulang audio. Pilihan yang belum diperiksa tetap tercentang selama halaman terbuka. Jawaban yang sudah diperiksa tersimpan di browser yang sama.
5. Pilih **Simpan & keluar** untuk kembali nanti. Setelah soal kelima, tekan **Lihat hasil**. Buka kembali pembahasan dari **Progres** atau latih jawaban yang salah di **Review → Buku kesalahan → Percakapan kampus**.

## Sumber dan penanda waktu

Naskah dan soal orisinal RUNG, 26 Desember 2026. Kedua suara fiktif dibuat dengan OpenAI Sound untuk latihan ini. Rekaman disusun bergantian, jeda dan tempo disesuaikan, lalu volume tiap bagian diseimbangkan. Audio tidak memakai rekaman buku, ujian, atau musik pihak lain. [MP3](../rung/dist/assets/a-change-of-plans.mp3) mono 48 kHz berdurasi 33,626 detik. [Data latihan](../rung/dist/listening.js) memuat enam baris transkrip, kunci, pilihan dan alasan tiap jawaban. Angka waktu di tombol dibulatkan ke bawah, pemutar memakai waktu pecahan detik.

| ID soal | Kunci | Awal cuplikan | Hal yang perlu didengar |
| --- | --- | --- | --- |
| listen-plans-01 | B | 0,00 dtk | Mia menanyakan latihan presentasi |
| listen-plans-02 | A | 4,43 dtk | Perpustakaan tutup lebih awal |
| listen-plans-03 | D | 10,57 dtk | Praktikum Mia selesai pukul tiga |
| listen-plans-04 | C | 16,92 dtk | Lantai dua, di seberang lift |
| listen-plans-05 | C | 28,17 dtk | Ben menegaskan waktu baru saat berpamitan |

## Progres dan jalur ujian

Paket ini tersedia di keempat jalur R02 sebagai latihan umum. Draf dan riwayat berada di `rung.study.v1.listening`. Hasil masuk ke target harian, paket selesai, rata-rata latihan dan Buku Kesalahan. Kelima soal memiliki ID tersendiri dan tidak menambah bukti penguasaan 19 materi ataupun mengubah 10.000 variasi drilling.

Kontrol latihan bebas hanya berlaku untuk `practice`. [Simulasi TOEFL ITP Level 1](R12-simulasi-itp.md) menggunakan rekaman terpisah yang diputar sekali pada kecepatan normal. Simulasi TOEFL iBT dan IELTS belum tersedia. RUNG tidak mengubah hasil latihan menjadi skor ujian.

## Pengujian

Dengan [server lokal](../README.md) aktif, jalankan `node --test scripts/test-listening.mjs` lalu `node tests/listening.mjs`. Tes kedua memakai Chrome dengan emulasi HP sentuh 360 × 800 dan tampilan laptop 1280 × 850. Tes memutar berkas asli, mencoba kelima cuplikan, memutus pemuatan MP3, memulihkan pilihan dan memeriksa riwayat setelah latihan ulang. Keduanya ikut dijalankan oleh `npm test`.
