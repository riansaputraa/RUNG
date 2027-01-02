# R38 · Simulasi ujian lanjutan

## Acuan format

Diperiksa 2 Januari 2027. Rujukan eksternal di bawah dipakai untuk struktur ujian dan penilaian. Soal, situasi, tabel, bacaan, dan naskah audio baru ditulis untuk RUNG.

| Ujian | Acuan resmi | Soal/tugas dan durasi bagian resmi |
| --- | --- | --- |
| TOEFL ITP Level 1 | [ETS: Test Content](https://www.ets.org/toefl/itp/test-content.html), [R12](R12-simulasi-itp.md) | Listening 50/35 menit, Structure and Written Expression 40/25 menit, Reading 50/55 menit. Level 1 tidak memasukkan Speaking di ketiga bagian ini. |
| TOEFL iBT sejak 21 Januari 2026 | [ETS: Test Content](https://www.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026), [Writing](https://www.ets.org/toefl/test-takers/ibt/about/content/writing.html), [Speaking](https://www.ets.org/toefl/test-takers/ibt/about/content/speaking.html) | Baseline Reading 50/30 menit, Listening 47/29 menit, Writing 12/23 menit, Speaking 11/8 menit. Jumlah dan durasi tes resmi bisa berubah mengikuti adaptasi. |
| IELTS Academic | [IELTS Academic](https://ielts.org/take-a-test/test-types/ielts-academic-test), [Writing Task 1 dan 2](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing/) | Listening 40 soal (sekitar 30 menit), Reading 40/60 menit, Writing 2/60 menit, Speaking 3 bagian/11–14 menit. Task 1 menjelaskan informasi visual. Task 2 berbobot dua kali dalam penilaian resmi. |
| IELTS General Training | [IELTS General Training](https://ielts.org/take-a-test/test-types/ielts-general-training-test), [Writing Task 1 dan 2](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-writing/) | Listening dan Speaking memakai bentuk yang sama dengan Academic. Reading memakai situasi sosial, kerja, dan bacaan umum yang lebih panjang. Writing Task 1 berupa surat. Task 2 berbobot dua kali dalam penilaian resmi. |

Pada rute IELTS RUNG, jawaban diketik di layar dan rekaman Listening diputar sekali. Naskah audio memasukkan 120 detik untuk memeriksa jawaban. Timer bagian berakhir ketika waktu rekaman itu habis setelah audio dimulai, atau ketika jatah bagian habis terlebih dahulu. Tidak ada fase transfer kertas. [British Council Indonesia](https://www.britishcouncilfoundation.id/en/exam/ielts/dates-fees-locations) · [IDP: IELTS on computer](https://ielts.idp.com/prepare/article-how-computer-delivered-ielts-works)

## Cakupan lokal

| Rute | Isi | Durasi maksimum per bagian, sesuai urutan |
| --- | --- | --- |
| Bank Soal → Tryout → TOEFL ITP Level 1 Paket 01 | Paket R12, 140 soal, tetap tersedia | 35 / 25 / 55 menit |
| Paket 02 | 10 Listening (A/B/C), 16 Structure & Written Expression, 5 Reading | 7 / 12 / 8 menit |
| iBT Formulir 01 | 12 Reading, 10 Listening, 12 Writing, 11 Speaking. Formulir tetap nonadaptif | 12 / 10 / 23 / 8 menit |
| Academic Formulir 01 | 20 Listening, 16 Reading, 2 Writing dengan tabel orisinal dan esai, 3 giliran Speaking | 12 / 28 / 60 / 12 menit |
| General Training Formulir 01 | 20 Listening, 15 Reading, 2 Writing dengan surat dan esai, 3 giliran Speaking | 12 / 28 / 60 / 12 menit |

Keempat paket baru berlabel **Paket latihan ringkas**. iBT mencakup contoh Complete the Words, Read in Daily Life, Read an Academic Passage, Choose a Response, Conversation, Announcement, Academic Talk, Build a Sentence, Write an Email, Academic Discussion, Listen and Repeat, dan Take an Interview. Bentuk antarmukanya disederhanakan dan belum meniru alur adaptif atau pewaktuan tiap tugas resmi. IELTS Academic dan General Training berbagi Listening/Speaking yang ditulis untuk R38. Reading/Writing dan riwayatnya terpisah. Rute panduan eksternal lama tetap tersedia.

## Formulir dengan jumlah soal penuh

| Formulir baru | Soal/tugas per bagian | Batas menit per bagian |
| --- | --- | --- |
| ITP Level 1 · Paket 02 Lengkap | 50 Listening (30 A, 10 B, 10 C), 40 Structure & Written Expression (15 + 25), 50 Reading | 35 / 25 / 55 |
| iBT · Formulir 02 Lengkap | 50 Reading (20 Complete the Words, 12 Daily Life, 18 Academic Passage), 47 Listening (14 Response, 15 Conversation, 9 Announcement, 9 Academic Talk), 12 Writing, 11 Speaking | 30 / 29 / 23 / 8 |
| IELTS Academic · Formulir 02 Lengkap | 40 Listening, 40 Reading (14/13/13 untuk tiga bacaan), 2 Writing (tabel dan esai), 3 bagian Speaking | Maks. 30 / 60 / 60 / 12 |
| IELTS General Training · Formulir 02 Lengkap | 40 Listening, 40 Reading (13/13/14 untuk tiga bagian), 2 Writing (surat dan esai), 3 bagian Speaking | Maks. 30 / 60 / 60 / 12 |

Keempat formulir punya ID dan versi tersendiri. Materi ringkas yang dipakai sebagai subset dikembangkan dengan dialog, pengumuman, kuliah pendek, bacaan tambahan, dan soal baru di [ITP](../src/ui/itp-full.mjs), [iBT](../src/ui/ibt-full.mjs), dan [IELTS](../src/ui/ielts-full.mjs). Formulir iBT memakai soal tetap dan memakai kembali tugas Writing/Speaking orisinal yang sudah tersedia. Academic dan General Training berbagi Listening dan Speaking, dengan konten dan hasil terpisah untuk Reading dan Writing.

Audio sintetis paket lengkap diputar berurutan dalam satu trek per format. Durasi rekaman termasuk jeda jawaban adalah ITP 24:41, iBT 21:16, dan IELTS 11:09. Untuk IELTS, 2 menit pemeriksaan jawaban sudah masuk dalam rekaman dan waktu Listening berhenti pada akhir trek. Panjang materi audio dan pembagian waktu per tugas berbeda dari ujian resmi. Speaking IELTS memberi satu menit persiapan dan hitungan dua menit untuk giliran panjang. RUNG belum memiliki kalibrasi, uji keterpahaman oleh penilai independen, atau pengujian perangkat fisik untuk paket ini.

## Provenance aset dan hasil

**IELTS Formulir 03 · Listening diperluas.** Academic dan General Training punya ID baru. Formulir 02 dan hasilnya tetap dapat dibuka. Empat bagian tetap berisi 40 soal, dengan percakapan layanan, pengumuman kunjungan, diskusi proyek, dan paparan penelitian yang memiliki konteks tambahan. Sekitar 859 kata orisinal menambah durasi dari 11:09 menjadi 15:38. Naskah lama yang menjadi bukti jawaban tetap utuh dan berurutan. Rekaman hanya diputar sekali dengan pemulihan berdasarkan waktu sesi dan sudah mencakup dua menit pemeriksaan jawaban di layar. Durasi masih di bawah acuan IELTS sekitar 30 menit. [Naskah tambahan](../src/ui/ielts-listening-context.mjs) · [Figma Formulir 03](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=332-131)

- [Sumber penulisan](../src/ui/mock-content.mjs) memuat semua bacaan, opsi, kunci, alasan, tugas terbuka, dan naskah baru. Setiap soal objektif punya alasan atau bukti. Situasi dan angka pada tabel adalah materi latihan fiktif, bukan klaim faktual.
- Seluruh aset `mock-*.mp3` adalah ucapan sintesis dari teks RUNG, diproduksi dengan [Kokoro v1.0](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (MIT), dan [skrip lokal](../scripts/render-mock-exam.py). Profil yang dipakai `af_heart` dan `bf_emma`. Dua aset Listen and Repeat awal berasal dari R37 dan memakai naskah orisinal RUNG serta generator yang sama. Build membawa MP3 keluaran sintesis. Bobot model tidak disertakan. Tidak ada audio ujian yang disalin.
- Mode Tes menampilkan skor mentah soal objektif per bagian. Tugas tulis dan lisan diberi panduan telaah mandiri setelah selesai. Tugas lisan dijawab langsung dan hanya menyimpan status dijawab. Teks jawaban dan hasil tersimpan dalam progres akun. Bank Soal tidak mengirim isinya sebagai telemetri admin. Belum ada skor terkalibrasi, band IELTS, atau konversi skor TOEFL.
- Timer memakai batas waktu absolut dan terus berjalan saat tab tertutup. Selama Listening, pengguna bisa melanjutkan audio pada posisi waktu berjalan setelah memuat ulang. Tidak ada kontrol pengulangan. Kunci dan naskah diungkap oleh layar hasil setelah semua bagian tertutup. Aset dan kunci tersedia untuk build klien latihan sehingga implementasi ini bukan pengawas ujian.
- Pertahankan formulir yang sudah dipakai untuk membaca riwayatnya. Saat menambah atau mengganti susunan item setelah rilis, gunakan ID formulir baru dan biarkan form lama bisa dibaca dari Progres.

## Bukti dan pekerjaan tersisa

`RUNG_IELTS_EXPANDED_ONLY=1` dengan `npm run test:r38:full` lulus tujuh tes model dan dua sesi Chrome untuk Formulir 03. Chrome mengukur MP3 938,0 detik dan memeriksa pemutaran, pemulihan audio dan jawaban, kedaluwarsa bagian, hasil unik setelah login ulang, dan isolasi akun. Build React lulus.

`npm run test:r38` memeriksa validitas kunci dan opsi, bukti pembahasan, tenggat, deduplikasi, dan merge progres. Chrome menguji keempat paket dari Bank Soal dengan Auth/PostgREST/PostgreSQL sementara. Jalur mencakup pemutaran MP3, lanjut dari posisi audio setelah reload, simpan jawaban, penyelesaian empat sesi, simulasi kedaluwarsa tiga bagian, lima hasil unik, pemisahan akun, login wajib pada rute langsung, serta lebar 320/390/757/1280 pada dua tema. Bukti ini tidak mencakup kalibrasi kesulitan, validasi oleh penilai manusia, atau perangkat fisik.

Jumlah per bagian sudah memenuhi kuota pada tabel. Lanjutkan dari [matriks R26A](R26A-audit-ujian.md) untuk menguji kesetaraan panjang audio, susunan waktu per tugas, tingkat, serta pengecoh dengan penilai independen. Riwayat peserta paket ringkas tetap memakai versi awalnya.
