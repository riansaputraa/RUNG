# R12 · Simulasi TOEFL ITP Level 1

Buka [Simulasi TOEFL ITP](http://127.0.0.1:4173/#simulasi) dari **Bank Soal** atau **Beranda** jalur TOEFL ITP. Pilih **Cek suara**, sesuaikan volume, lalu tunggu hingga rekaman siap. Tekan **Mulai simulasi** saat punya waktu untuk tiga bagian. Paket 01 memakai soal asli RUNG. Tes mini Structure, tes awal dan latihan listening tetap tersedia secara terpisah.

## Format dan sumber

Acuan diperiksa pada **26 Desember 2026**. RUNG mengikuti [format Level 1 dari ETS](https://www.ets.org/toefl/itp/test-content.html) untuk tiga bagian pilihan ganda. Tes Speaking tidak disertakan.

| Bagian | Soal | Menit | Rentang skala ETS |
| --- | ---: | ---: | ---: |
| Listening Comprehension | 50 | 35 | 31–68 |
| Structure and Written Expression | 40 | 25 | 31–68 |
| Reading Comprehension | 50 | 55 | 31–67 |
| **Total** | **140** | **115** | **310–677** |

[Handbook peserta ETS, halaman 6–7 dan 22–27](https://www.ets.org/pdfs/toefl-itp-test-taker-handbook.pdf) menjelaskan urutan bagian, pilihan tunggal, kesempatan mencatat saat Listening, aturan audio tanpa pengulangan, perpindahan bagian dan contoh bentuk soal. Jawaban benar memperoleh poin tanpa pengurangan untuk tebakan salah. Peserta boleh meninjau soal Reading selagi masih mengerjakan bagian itu. Bagian terdahulu tidak dibuka kembali.

## Cara kerja di RUNG

- **Listening** memutar satu [rekaman 35 menit](../rung/dist/assets/itp-01.mp3) berukuran sekitar 12,6 MB. Pilihan muncul saat nomor dimulai. Percakapan dan pertanyaan hanya diperdengarkan. Paket ini memuat 30 dialog singkat, dua percakapan panjang dengan empat pertanyaan masing-masing, dan tiga paparan dengan empat pertanyaan masing-masing. Ada jeda untuk menjawab setiap nomor.
- **Structure** berisi 15 kalimat rumpang dan 25 kalimat dengan empat bagian bergaris bawah. Untuk jenis kedua, pilih bagian yang harus diperbaiki. **Reading** berisi lima bacaan dengan sepuluh soal per bacaan.
- **Navigasi** mengikuti keputusan antarmuka RUNG. Saat Listening, kamu dapat meninjau pilihan nomor yang sudah dimulai tanpa memutar ulang audio. Saat rekaman masuk nomor baru, tampilan mengikutinya. Untuk dua bagian berikutnya, pilih nomor mana pun di bagian aktif. Gunakan **Ragu** untuk menandai atau membatalkan penanda. Sebelum menutup bagian, periksa jumlah jawaban kosong dan tanda ragu.
- **Waktu** berjalan terus setelah mulai, termasuk saat pindah tab atau menutup halaman. Jika audio diblokir browser, tekan **Lanjutkan audio**. Rekaman mengikuti posisi waktu saat ini. Audio yang lewat ketika koneksi bermasalah tidak diulang. Simulasi memakai jam perangkat. Ini alat belajar mandiri tanpa pengawasan ujian.
- **Pindah bagian** terjadi otomatis saat waktu habis. Menutup bagian lebih awal memulai waktu bagian berikutnya tanpa memindahkan sisa menit. Konfirmasi akhir hanya meminta keputusan selama waktu masih ada. Hasil, transkrip, kunci dan alasan jawaban tersedia setelah sesi berakhir.
- **Progres** menampilkan riwayat simulasi sendiri. Draf di `rung.learn.v1` pada `itpExam.draft` menyimpan waktu mulai, batas akhir, bagian, nomor, jawaban dan penanda. Saat selesai, hasil masuk ke `itpExam.history` sekali per waktu mulai. [Versi akun](R11-akun-dan-sinkronisasi.md) juga menyinkronkan data ini. Hindari mengerjakan satu sesi secara bersamaan di dua perangkat.

## Cara membaca hasil

Setiap jawaban benar bernilai satu. Salah dan kosong bernilai nol dan ditampilkan terpisah. Akurasi dibulatkan dari jumlah benar dibagi 140. Contohnya, 98 jawaban benar menghasilkan akurasi 70%. Nilai ini tidak masuk ke rata-rata latihan, target soal harian atau status penguasaan materi.

**Estimasi skor ITP belum tersedia untuk Paket 01.** Menurut [ETS, halaman 11](https://www.ets.org/pdfs/toefl-itp-test-taker-handbook.pdf#page=11), setiap skor mentah melalui penyetaraan statistik. Jumlah tiga skor skala dikalikan 10/3 untuk memperoleh skor total. [Panduan penskoran tes latihan ETS](https://www.ets.org/s/toefl-itp/l1v3_ebook/itp-practice-test-level-1-volume-3-ebook.pdf#page=143) juga menjelaskan bahwa tabel konversi disusun untuk versi soal tertentu. RUNG belum memiliki data penyetaraan untuk paket ini sehingga tidak memakai tabel milik paket lain atau mengubah persentase menjadi angka 310–677.

## Materi dan pemeriksaan

[Naskah Listening](../rung/dist/itp-listening.js), [soal Structure](../rung/dist/itp-structure.js), [bacaan](../rung/dist/itp-reading.js), opsi dan pembahasan ditulis khusus untuk RUNG. Rekaman berupa suara sintetis bahasa Inggris yang dibuat secara lokal dengan [Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx) versi model 1.0. Tidak ada rekaman ETS, musik atau cuplikan buku. [Penanda waktu](../rung/dist/itp-cues.js) berisi awal tiap nomor dan akhir pertanyaannya dalam detik. Jika mengganti naskah audio, perbarui rekaman dan penanda waktu bersamaan. Gunakan ID paket baru untuk perubahan yang akan mengubah kunci atau urutan soal riwayat lama.

- `node --test scripts/test-itp.mjs` memeriksa 140 ID dan kunci, jumlah opsi, pembagian waktu, batas rekaman, navigasi, penyatuan draf, serta waktu habis.
- `node tests/itp.mjs` memakai dua ukuran Chrome dan jam browser yang dipercepat. Uji mengisi 140 jawaban melalui kontrol antarmuka dengan satu kesalahan, memeriksa hasil 139/140, memulihkan halaman dan memeriksa sesi lain yang kehabisan waktu. Pemutaran memakai MP3 asli. Pengujian otomatis ini tidak mencakup mendengarkan setiap kalimat secara manual selama 115 menit.
- `npm run test:account` menggunakan server lokal R11 untuk memeriksa perpindahan draf antarprofil serta pergantian akun.
