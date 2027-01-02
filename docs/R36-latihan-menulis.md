# R36 · Latihan menulis

Buka **Bank Soal → Paket soal → Latihan menulis**. Sepuluh tugas orisinal meliputi kalimat, paragraf dan esai. Setiap tugas punya instruksi, contoh yang ditulis untuk RUNG, serta panduan peninjauan mandiri.

- Draf tersimpan di perangkat saat mengetik dan memakai sinkronisasi progres akun yang sudah ada. Draf dari tugas berbeda disimpan terpisah.
- Pilih **Tinjau tulisan** untuk melihat saran berbasis pola. Saran membedakan tata bahasa, pilihan kata, dan struktur. Tombol **Terima saran** mengganti satu bagian saja. **Tolak saran** mempertahankan teks. **Batalkan tindakan terakhir** mengembalikan tindakan tersebut selama teks belum diedit lagi.
- **Simpan versi** mencatat keadaan tulisan saat itu. **Bandingkan versi** memperlihatkan versi terpilih dan tulisan saat ini. RUNG mempertahankan versi awal serta hingga sebelas versi terbaru per sesi. Dua perangkat yang menyunting bersamaan memakai dokumen terakhir yang tersimpan, dengan teks dan revisi dipilih bersama.
- **Selesaikan latihan** menyimpan satu hasil di Progres. Hasil memuat jumlah kata, peninjauan mandiri, dan tulisan yang bisa dibuka kembali. Autosave dan peninjauan draf tidak membuat entri riwayat.
- Tulisan dan revisi berada di payload progres milik akun dengan RLS pemilik. Statistik admin tidak menerima teks tulisan atau saran. Mesin saran berjalan lokal di browser. Tidak ada perubahan skema produksi.

## Pemetaan format

| Tugas | Panduan latihan |
| --- | --- |
| TOEFL iBT · Build a Sentence | Periksa urutan potongan, kelengkapan dan makna kalimat. Pembahasan memuat satu contoh susunan yang valid. |
| TOEFL iBT · Write an Email | Periksa tujuan komunikasi, detail yang diperlukan, permintaan atau tindakan yang jelas, serta nada terhadap penerima. |
| TOEFL iBT · Write for an Academic Discussion | Periksa kontribusi terhadap diskusi, pengembangan alasan atau contoh, dan bahasa yang dapat dipahami. |
| IELTS Academic · Task 1 | Latihan memakai tabel orisinal. Periksa overview, pemilihan data pendukung, ketepatan angka dan perbandingan. |
| IELTS General Training · Task 1 | Periksa tujuan surat, tiga poin permintaan tugas, nada terhadap penerima dan kaitan antarparagraf. |
| IELTS Academic dan General Training · Task 2 | Periksa posisi, tanggapan terhadap semua bagian pertanyaan, alasan, contoh, keterpaduan, serta bahasa. Kedua jalur memakai tugas RUNG yang berbeda. |

IELTS memakai minimum 150 kata pada Task 1 dan 250 pada Task 2. Task 2 berbobot dua kali Task 1 pada penilaian resmi. RUNG menampilkan jumlah kata dan panduan tanpa menghitung band. Simulasi lengkap masuk R38. [ETS Writing](https://www.ets.org/toefl/test-takers/ibt/about/content/writing.html) · [Rubrik ETS](https://www.ets.org/pdfs/toefl/writing-rubrics.pdf) · [IELTS Academic](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing/) · [IELTS General Training](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-writing/)

## Pemeriksaan terhadap contoh resmi

Panduan dibandingkan dengan komentar penilai yang diterbitkan penyelenggara pada 2 Januari 2027. Contoh dan jawaban kandidat dari rujukan tetap di situs sumber.

- **ETS Email dan Discussion.** Contoh email bernilai 4 mengomunikasikan permintaan yang dapat dipahami, dengan kekurangan verba yang memengaruhi penilaian. Panduan RUNG memisahkan tindakan yang diminta dari pemeriksaan bahasa. Contoh diskusi bernilai 5 mendukung pendapat dengan pengembangan yang relevan meski masih memiliki kesalahan mekanis. Panduan memeriksa kontribusi, dukungan, dan keterbacaan secara terpisah. [ETS contoh dan komentar email, hlm. 15](https://www.ca.ets.org/pdfs/toefl/toefl-ibt-test-overview.pdf#page=15) · [ETS contoh diskusi](https://www.eu.ets.org/toefl/transcript/writing-for-an-academic-discussion-task.html)
- **IELTS Academic.** Penilai mengapresiasi overview pada Task 1 contoh pertama sekaligus mencatat bahwa sebagian deskripsi belum ditopang data. Tugas RUNG meminta pemeriksaan keduanya. Komentar Task 2 membedakan posisi yang jelas dari seberapa baik alasan dikembangkan dan diurutkan. [Komentar penilai Academic, hlm. 2–5](https://ielts.org/cdn/computer-delivered-sample-tests-academic-writing/ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf)
- **IELTS General Training.** Penilai mengenali tujuan yang jelas pada surat contoh, tetapi meminta detail tambahan untuk salah satu poin. Panduan memeriksa tujuan dan kelengkapan poin secara terpisah, serta menyertakan nada sesuai kriteria format. Komentar Task 2 membedakan relevansi ide dari kedalaman pengembangannya. [Komentar penilai General Training, hlm. 2–3](https://ielts.org/cdn/computer-delivered-sample-tests-general-training-writing/ielts-general-training-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf)

Verifikasi tersebut memeriksa kesesuaian panduan. RUNG tidak menjalankan penilaian ulang atas teks kandidat atau mengeluarkan band dari jumlah kesalahan tata bahasa.

## Uji ulang

`npm run test:r36` memakai Chrome, PostgreSQL, Auth dan PostgREST lokal. Tes memeriksa draf yang pulih persis, perbaikan `are → is`, tolak dan batal, perbandingan, hasil tunggal pada dua browser, penolakan akses akun lain, serta tampilan tiga tugas dengan empat lebar dan dua tema.
