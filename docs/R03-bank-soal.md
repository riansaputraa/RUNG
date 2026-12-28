# R03 · Bank soal dan drilling

**Pembaruan 28 Desember 2026** — [R21](R21-bank-soal.md) menambah 1.000 variasi. Saat ini tersedia 11.000 soal drilling dari 150 pola. Tabel R03 di bawah mencatat versi awal.

Buka **Bank Soal → Atur drilling** atau [langsung ke latihan lokal](http://127.0.0.1:4173/#drilling). Pilih jalur, topik, tingkat dan 1–100 soal. Satu sesi bisa bertahan di satu tingkat, mengambil semua tingkat secara acak, atau naik dari tingkat termudah. Sesi bertahap membagi jatah ke tingkat yang tersedia sebelum mengurutkannya. Untuk melihat kelimanya dalam satu sesi, pilih sedikitnya lima soal baru.

**Utamakan soal baru** mendahulukan ID yang belum muncul di sesi yang sudah selesai. Jika stok baru kurang, halaman menampilkan jumlah pengulangan. **Ulangi yang salah** mengambil jawaban terakhir yang masih salah untuk filter tersebut. Setelah dijawab benar dan sesi selesai, soal keluar dari daftar ini. Jika hanya satu yang tersedia meski pengguna meminta sepuluh, aplikasi menawarkan satu soal. Tidak ada duplikat dalam satu sesi.

**Simpan & keluar** mempertahankan posisi, jawaban dan urutan soal. Kembali melalui **Lanjut drilling**. Memulai sesi baru saat ada draf memerlukan konfirmasi. Hasil masuk ke **Progres** dan kesalahan ke **Review**. Drilling ikut menghitung target harian dan rata-rata latihan. Jumlah paket selesai khusus untuk paket tetap.

## Periksa semua soal

Jalankan `node scripts/katalog-soal.mjs` dari akar proyek. Buka `tmp/Katalog-Soal-RUNG.html` di browser, pilih filter, lalu klik soal untuk melihat pilihan, kunci dan pembahasan. **Unduh CSV** mengekspor seluruh hasil filter. **Buat draf soal** menyimpan satu berkas JSON di komputer. Penerbitan soal melalui akun pengelola masih masuk R14.

## Cakupan pada 26 Desember 2026

Bank drilling terdiri dari **10.000 variasi berbasis pola**. Ada 100 pola dan 100 konteks kegiatan dari 20 tempat, masing-masing berisi lima kegiatan. Sebagian soal kosakata memakai 100 kartu RUNG sebagai konteks. Pola yang sama bisa muncul lagi dengan kata kerja, objek, tugas, pengecoh atau bukti bacaan yang berbeda. Pengacakan pilihan tidak menghasilkan ID baru. Latihan ini tidak menghasilkan prediksi skor ujian.

| Topik | Sangat mudah | Mudah | Menengah | Sulit | Sangat sulit |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kelas dan bentuk kata | 200 | 200 | 200 | 200 | 200 |
| Subjek dan kata kerja | 200 | 200 | 200 | 200 | 200 |
| Tenses | 200 | 200 | 200 | 200 | 200 |
| Kalimat pasif | 200 | 200 | 200 | 200 | 200 |
| Kosakata dalam konteks | 200 | 200 | 200 | 200 | 200 |
| Reading · Detail | 200 | 200 | 200 | 200 | 200 |
| Reading · Urutan | 200 | 200 | 200 | 200 | 200 |
| Reading · True, False, Not Given | 200 | 200 | 200 | 200 | 200 |
| Reading · Kesimpulan | 200 | 200 | 200 | 200 | 200 |
| Reading · Syarat dan alasan | 200 | 200 | 200 | 200 | 200 |
| **Total unik** | **2.000** | **2.000** | **2.000** | **2.000** | **2.000** |

Tingkat pertama melatih pengenalan kata, pelaku dan tindakan. Berikutnya pelajar melengkapi kalimat, mengikuti urutan, membaca revisi instruksi, lalu membedakan syarat wajib dan cukup atau menilai klaim tentang sebab akibat. Tingkat kesulitan mengikuti rancangan soal. Tingkat ini belum dikalibrasi dengan respons pelajar.

| Jalur | Kelompok soal drilling | Per tingkat | Semua tingkat |
| --- | --- | ---: | ---: |
| Belajar umum | Grammar dan kosakata | 1.000 | 5.000 |
| TOEFL ITP | Grammar, kosakata, empat topik reading umum | 1.800 | 9.000 |
| TOEFL iBT | Kosakata dan empat topik reading umum | 1.000 | 5.000 |
| IELTS | Kosakata dan kelima topik reading | 1.200 | 6.000 |

Satu ID dapat cocok untuk beberapa jalur. Jangan jumlahkan baris jalur. Empat topik reading umum meliputi detail, urutan, kesimpulan, serta syarat dan alasan.

## Paket lama, rujukan dan batas penggunaan

Ada **123 soal tetap dalam 13 paket** di luar 10.000 variasi. Terdapat 30 soal pemula, 53 menengah, dan 40 lanjutan. Tingkat di bawah mengikuti label lama. ID dan nomor halaman rujukan tiap paket ada di `library.js` serta `reading.js`.

| Asal dan jalur | Paket | Jumlah | Status |
| --- | --- | ---: | --- |
| RUNG · Umum, pemula | Simple Present, Everyday Vocabulary, Parts of Speech | 30 | Soal buatan RUNG dengan rujukan materi |
| RUNG · Umum, menengah | Past, Present & Future, Prefixes & Suffixes | 20 | Soal buatan RUNG dengan rujukan materi |
| RUNG · Umum, lanjutan | Idioms for Learning | 10 | Soal buatan RUNG dengan rujukan materi |
| RUNG · TOEFL ITP, menengah | Tes mini Structure | 3 | Orisinal |
| Peterson’s, Master TOEFL Vocabulary · TOEFL, menengah | TOEFL Vocabulary in Context | 10 | Adaptasi, izin publikasi belum terdokumentasi |
| ETS, TOEFL iBT Quick Prep Vol. 2 · iBT | Dinosaurs dan Mediterranean, menengah dan lanjutan | 20 | Adaptasi, izin publikasi belum terdokumentasi |
| Cambridge IELTS 13 · IELTS | Tourism, Boredom dan Artists, satu menengah dan dua lanjutan | 30 | Adaptasi, izin publikasi belum terdokumentasi |

Enam paket adaptasi berada di `reading.js`, khusus pratinjau berkas lokal, localhost dan alamat loopback. Paket ini tidak masuk ke drilling, tantangan harian baru atau rekomendasi. Sebelum menerbitkan website, **keluarkan `reading.js` dan tag skripnya di `index.html` dari salinan rilis**. Filter antarmuka saja masih menyisakan isi berkas statis. Jika paket tidak tersedia, aplikasi menyimpan riwayatnya di browser dan memberi keterangan di Progres. Keempat belas tautan Drive di koleksi adalah rujukan eksternal. Periksa akses dan izin berbagi sebelum rilis. Tidak ada salinan buku yang ditambahkan.

## Menjaga riwayat

- `rung.learn.v1` tetap menyimpan pasangan ID paket dan slot berbasis nol. Awalan `01|` pada baris `present` selalu merujuk ke slot 0 dan ID `present-01`, di mana pun barisnya berada. Pertahankan nomor dan urutan pilihan lama ketika memindahkan soal.
- `rung.drill.v1` menyimpan ID, konfigurasi, jawaban dan posisi sesi. ID seperti `v1/lib/catalog/forms/noun` menunjuk versi, tempat, kata kerja, topik dan pola. `scenarios.js` memberi nomor tetap pada kegiatan dan menautkan kartu lewat ID kelompok dan istilah. Pemilihan pengecoh dan pengurutan opsi tidak bergantung pada posisi baris berkas.
- Pertahankan pembaca versi lama saat mengubah makna pola, kartu, kegiatan atau urutan opsi. Buat versi ID baru untuk soal yang berubah makna. Versi aplikasi sebelum R03 mengabaikan penyimpanan drilling dan masih dapat membaca sesi paket lama.

## Pemeriksaan

Dengan server lokal aktif, jalankan `npm test`. Pemeriksaan cepat tanpa Chrome tersedia lewat `node --test scripts/test-drill.mjs`.

- Seluruh paket lama ditinjau pada tingkat soal. Kunci, pertanyaan, pilihan dan pembahasan 123 soal juga dicocokkan dengan versi sebelum R03.
- Peninjauan variasi dilakukan per pola dan dengan uji otomatis untuk semua ID. Uji membandingkan jawaban dengan bentuk kata, kartu, peran dan kegiatan, serta hubungan klaim dengan bacaan. Uji memeriksa isi pembahasan, rujukan pelajaran dan keunikan gabungan bacaan dan pertanyaan setelah angka, tanda baca dan spasi diabaikan. Pemeriksaan ini belum mencakup penyuntingan manual 10.000 soal satu per satu.
- Uji data membalik urutan sumber, mengambil dua sesi masing-masing 100 soal dari kelompok yang kini memuat 220 soal dan memeriksa prioritas saat hanya tersisa satu soal baru. Chrome menguji simpan, muat ulang, sesi kedua, koreksi kesalahan, peringatan stok, posisi soal lama setelah dipindahkan dan penggunaan tanpa paket adaptasi.
