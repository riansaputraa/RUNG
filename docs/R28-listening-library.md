# R28 · Listening Library

Diperiksa 1 Januari 2027. Masuk ke RUNG lalu pilih **Belajar → Listening Library**. Pilih rekaman, putar seluruh audio atau tekan waktu pada transkrip untuk mengulang satu bagian. **Latihan di Bank Soal** menempatkan rekaman yang dipilih di urutan pertama. Jalur lain tersedia di **Bank Soal → Paket soal → Listening Library**.

## Katalog dan asal rekaman

| Rekaman | Konteks dan tingkat RUNG | Suara sintetis | Durasi | Dikte | Kunci pemahaman |
| --- | --- | --- | ---: | ---: | --- |
| [A Parcel for Sam](../rung/dist/assets/listen-parcel.mp3) | Percakapan di kantor pos · Dasar | UK · Sam dan Jo | 23,701 dtk | 6 | B D A C |
| [A Different Stop](../rung/dist/assets/listen-shuttle.mp3) | Pengumuman bus kampus · Dasar | US · Nora | 18,571 dtk | 5 | C A D B |
| [Room for an Interview](../rung/dist/assets/listen-interview.mp3) | Percakapan tentang wawancara · Menengah | US · Leo dan Rae | 26,816 dtk | 6 | B D C A |
| [Measuring a Cooler Street](../rung/dist/assets/listen-canopy.mp3) | Monolog tentang metode penelitian · Lanjut | UK · Alex | 32,949 dtk | 7 | C B A D |
| [A Change of Plans](../rung/dist/assets/a-change-of-plans.mp3) | Percakapan tentang presentasi · Dasar | Mia dan Ben | 33,626 dtk | 6 | B A D C C |

RUNG membuat naskah, soal dan audio untuk dipakai dalam materi serta latihan ini. Semua tokoh dan situasi adalah ilustrasi. Tidak ada rekaman ujian, sampel suara individu yang diunggah, musik, atau kutipan bank soal eksternal. Empat rekaman baru dibuat di perangkat lokal dengan [Kokoro v1.0](https://huggingface.co/hexgrad/Kokoro-82M) (model Apache 2.0) melalui [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (kode MIT). Lisensi tersebut merujuk pada model dan alat. Build hanya membawa hasil MP3, teks dan penanda waktu. Rekaman [R07](R07-listening.md) memakai OpenAI Sound dan mempertahankan ID aslinya.

Label UK dan US mengikuti [daftar suara Kokoro](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md), bahasa sintesis dan pemeriksaan dengar. Profil `bm_george` dan `bf_emma` memakai `en-gb`. Profil `am_michael` dan `af_heart` memakai `en-us`. R07 tidak diberi label aksen. Belum ada penilaian fonetik oleh ahli atau sertifikasi tingkat.

[Naskah dan soal](../src/ui/listening-texts.json) mencantumkan penutur, indeks baris bukti dan indeks kunci mulai dari nol. [Render lokal](../scripts/render-listening.py) memisahkan ucapan dengan hening 0,24 detik di tiap sisi. [Awal baris](../src/ui/listening-times.json) dihitung dari jumlah sampel PCM 24 kHz. Pemutaran berhenti di awal baris berikutnya atau akhir audio. Angka tampilan dibulatkan ke detik, pemutar tetap memakai pecahan detik.

Jika perlu membuat ulang MP3, jalankan `python scripts/render-listening.py --model-dir tmp/r12-tts` dengan `kokoro-v1.0.int8.onnx`, `voices-v1.0.bin` dan pustaka Python `kokoro-onnx`, `onnxruntime`, `numpy`, `soundfile` serta `imageio-ffmpeg` yang sudah dipasang. Dengarkan ulang setiap hasil dan cocokkan transkrip sebelum memperbarui aset. Build biasa memakai MP3 tersimpan.

## Aturan belajar dan tes

- Di **Belajar**, tersedia transkrip, putar ulang, penggeser waktu dan kecepatan 0,75×, 1×, 1,25× atau 1,5×. Posisi dengar dan kecepatan tersimpan per rekaman dan akun. Membuka pemutar tidak menghasilkan skor.
- Di **Mode Belajar**, jawaban pemahaman pertama langsung dibahas. Untuk dikte, ketik ucapan dan pilih **Cek dikte**. Transkrip dikte baru muncul setelah jawaban dikirim. Kata yang perlu dihapus dicoret dan kata yang perlu ditambahkan digarisbawahi. Gunakan **Dengarkan bukti** untuk mengulang bagian terkait.
- Dikte memakai kecocokan urutan kata per bagian. Huruf besar, tanda baca dan spasi berlebih diabaikan. Tulis angka dengan huruf. Satu bagian yang seluruh katanya cocok dihitung benar. Dikte kosong saat tes dihitung terlewat.
- Di **Mode Tes**, timer RUNG memberi satu menit per soal atau bagian, termasuk saat keluar dari halaman. Rekaman pemahaman diputar sekali per sesi, dikte sekali per bagian, pada 1×. Jeda dan lanjut mempertahankan posisi. Geser, putar ulang, pengaturan laju, transkrip, bukti dan kunci ditahan sampai sesi selesai. Setelah selesai, buka **Progres** untuk melihat kembali hasil beserta mode. Pengulangan kesalahan memakai Mode Belajar.
- Bila pemuatan MP3 gagal, pilih **Coba lagi**. Audio yang sudah dimuat bisa diputar saat jaringan terputus. Draf disimpan di perangkat dan dikirim saat koneksi pulih. Membuka website dari nol atau mengambil berkas yang belum dimuat tetap memerlukan koneksi.

## Batas latihan ujian

Kelima paket ini adalah latihan pemahaman dan dikte umum. Durasi dan persentase benar hanya berlaku dalam RUNG. [Audit R26A](R26A-audit-ujian.md) memisahkan latihan dari format tes.

| Format | Acuan dan batas penggunaan |
| --- | --- |
| [TOEFL ITP Level 1](https://www.ets.org/s/toefl-itp/l1v3_ebook/itp-practice-test-level-1-volume-3-ebook.pdf#page=66) | Percakapan dan paparan dapat dipakai untuk melatih detail dan gagasan utama. Simulasi ITP R12 memakai rekaman, penanda soal, satu kali pemutaran dan timer sendiri. |
| [TOEFL iBT sejak Januari 2026](https://www.eu.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026) | Percakapan, pengumuman dan paparan akademik melatih sebagian bentuk tugas. Library tidak mereplikasi tugas respons singkat, adaptivitas, durasi atau penskoran iBT. Aturan simulasi tetap dikelola terpisah. |
| [IELTS Listening](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening) | Konteks sosial dan akademik serta variasi penutur membantu latihan. Ujian menggunakan empat bagian yang masing-masing didengar sekali. Dikte RUNG berdiri sendiri dan tidak menghasilkan band IELTS. |

## Pemeriksaan ulang

- `npm run test:r28` memeriksa berkas, waktu, 30 baris, 21 kunci, pemutaran bukti, gangguan pemuatan, mode, waktu habis, hasil dan 120 tampilan di Chrome.
- `npm run test:r28:account` memakai PostgreSQL, Auth dan PostgREST lokal. Dua akun uji terpisah. Draf luring, posisi, laju dan satu hasil berpindah antara lebar 390 dan 1280 px. Akun kedua mulai dari posisi nol dan 1×.
- `node tests/listening.mjs` menguji lagi lima cuplikan R07, pemulihan dan riwayat. `npm run test:r27` dan `npm run test:r27:account` memeriksa akses Reading Corner serta koleksi akun setelah perubahan layar bersama.
- [Prototipe](R02-jalur-belajar.md#desain-website-di-figma) mencontohkan navigasi. Gunakan website untuk memutar audio dan mengerjakan soal.
