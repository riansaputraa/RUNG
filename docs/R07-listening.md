# R07 · Latihan listening

Buka **Bank Soal → Paket soal → Mulai listening** atau **Listening Library → A Change of Plans → Pemahaman**. Rute `#latihan/listening` tetap berlaku. Percakapan dasar ini membahas perubahan rencana presentasi Mia dan Ben. Lihat [R28](R28-listening-library.md) untuk dikte, rekaman lain dan aturan Mode Tes.

## Mendengarkan dan memeriksa jawaban

1. Pilih **Mode Belajar**. Putar percakapan dengan kecepatan 0,75×, 1×, 1,25× atau 1,5×. Geser posisi di gelombang suara atau gunakan tombol panah saat kontrol tersebut mendapat fokus. **Dari awal** memutar seluruh percakapan lagi.
2. Buka **Transkrip percakapan** jika perlu. Pilih ucapan Mia atau Ben untuk mendengarkan bagian itu saja. Baris aktif mengikuti audio.
3. Pilih jawaban. Pilihan pertama dicatat dan pembahasan langsung muncul. Tekan **Dengarkan bukti** untuk mendengar cuplikan yang relevan. Pemutaran berhenti sebelum giliran bicara berikutnya.
4. Jika audio gagal dimuat, tekan **Coba lagi**. Tombol ini hanya memuat ulang audio. Pilihan yang belum diperiksa tetap tercentang selama halaman terbuka. Jawaban yang sudah diperiksa tersimpan di browser yang sama.
5. Pilih **Simpan & keluar** untuk kembali nanti. Setelah soal kelima, tekan **Lihat hasil**. Buka kembali pembahasan dari **Progres** atau ulangi soal yang salah dari hasil sesi.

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

Paket ini tersedia sebagai latihan umum. Draf dan riwayat berada di `study.listening` milik akun. Kelima soal mempertahankan ID lama dan terpisah dari variasi drilling.

Kontrol latihan bebas tersedia di materi dan Mode Belajar. [Simulasi TOEFL ITP Level 1](R12-simulasi-itp.md) menggunakan rekaman terpisah yang diputar sekali pada kecepatan normal. RUNG tidak mengubah hasil latihan menjadi skor ujian.

## Pengujian

Jalankan `node --test scripts/test-listening.mjs` lalu `node tests/listening.mjs`. Tes kedua memakai build React lokal dan akun simulasi di Chrome pada lebar 360 dan 1280 px. Tes memutar berkas asli, mencoba kelima cuplikan, memutus pemuatan MP3, memulihkan pilihan dan memeriksa pembahasan di riwayat. Keduanya ikut dijalankan oleh `npm test`.
