# R21 · Penerapan pola dalam konteks baru

Pada 28 Desember 2026, [Bank Soal](http://127.0.0.1:4190/#bank) memuat **11.000 variasi drilling**. Pilih **Atur drilling → Reading · Urutan → Bertahap → 15 soal**. Selama stok soal baru mencukupi di setiap pola, sesi menampilkan tiga pola per tingkat. Lanjutkan dengan konfigurasi yang sama untuk berlatih memakai konteks lain.

## Peta soal

`npm run audit:drill` membuat `tmp/audit-drill.json` dari indeks yang sama dengan aplikasi. File ini memisahkan `v1`, `v2` dan gabungan. Bagian `cells` memetakan topik dan tingkat, sedangkan `patterns` memuat keterampilan, jumlah tempat, bacaan, pertanyaan, jawaban benar dan himpunan pilihan yang berbeda. Urutan opsi diabaikan saat membandingkan himpunan pilihan.

| Ukuran | R03 (v1) | Tambahan R21 (v2) | Gabungan |
| --- | ---: | ---: | ---: |
| Pola | 100 | 50 | 150 |
| Latar | 20 | 20 | 40 |
| Pola per kombinasi topik dan tingkat | 2 | 1 | 3 |
| Soal per kombinasi topik dan tingkat | 200 | 20 | 220 |
| Grammar | 4.000 | 400 | 4.400 |
| Vocabulary | 1.000 | 100 | 1.100 |
| Reading | 5.000 | 500 | 5.500 |
| Jumlah | 10.000 | 1.000 | 11.000 |

Semua 50 kombinasi awal berisi 200 soal tetapi masing-masing hanya melatih dua pola. Lima pola awal selalu memiliki teks jawaban benar yang sama, yakni `clause`, `each`, `every`, `relative` dan `by`. Sebanyak 17 pola awal dan 15 pola tambahan memakai himpunan opsi tetap, termasuk True, False, Not Given. Seluruh pola tambahan memiliki sedikitnya dua teks jawaban benar di antara 20 latarnya. Sejumlah konstruksi sengaja diulang untuk latihan terarah.

| Topik | Contoh penerapan baru | Kesalahan yang diuji |
| --- | --- | --- |
| Kelas dan bentuk kata | Tujuan dalam kalimat dan infinitif sempurna | Memakai *so that* tanpa klausa |
| Subjek dan kata kerja | *A number of* dan *the number of* | Mengikuti nomina terdekat |
| Tenses | Keinginan tentang masa lampau | Menggunakan present perfect untuk penyesalan lampau |
| Kalimat pasif | Mengubah waktu dan pelaku dalam laporan | Menghilangkan *being* atau *been* |
| Kosakata dalam konteks | Pesan inventaris dan notulen | Menganggap *reservations* selalu berarti pemesanan |
| Reading · Detail | Koreksi jadwal, giliran dan notulen | Memilih tanggal lama atau sesi khusus |
| Reading · Urutan | Pertukaran posisi dan pasangan berurutan | Mengabaikan *immediately* |
| Reading · True, False, Not Given | Jadwal, proposal dan perubahan aturan pencatatan | Menganggap informasi yang hilang sebagai bukti penyangkalan |
| Reading · Kesimpulan | Sampel survei dan perbandingan kelompok | Mengabaikan perubahan jumlah pengguna |
| Reading · Syarat dan alasan | Izin dan pengecualian | Menganggap syarat wajib pasti cukup |

## Sumber, versi dan riwayat

Semua tambahan merupakan [materi orisinal RUNG](../rung/dist/drill-transfer.js). Setiap ID baru menyimpan versi, latar, tindakan, topik dan pola. Contoh `v2/pier/test/order/adjacent` meminta pelajar menentukan giliran kedua di West Pier. Kode versi tampil bersama sumber sesudah jawaban diperiksa. Tiap opsi baru terikat pada alasannya sebelum pengacakan. Setelah **Cek jawaban**, pembahasan menjelaskan kunci lalu alasan setiap pengecoh sesuai huruf yang tampil.

[Pemilih sesi](../rung/dist/drill.js) mengutamakan soal baru, membagi jatah bertahap ke tingkat yang tersedia, memberi giliran pada tiap pola dan mendahulukan pola yang lebih jarang ditemui. Pemilihan juga mencari latar yang belum muncul dalam sesi jika tersedia. Filter **Ulangi yang salah** masih memakai jawaban terakhir. Satu soal bisa masuk ke beberapa jalur. Total per jalur adalah 5.500 umum, 9.900 ITP, 5.500 iBT dan 6.600 IELTS.

Untuk menelusuri soal, jalankan `node scripts/katalog-soal.mjs` lalu buka `tmp/Katalog-Soal-RUNG.html`. Cari `v2/` atau ID lengkap. Ekspor CSV pada semua filter kosong menghasilkan 11.000 baris, termasuk 1.000 baris baru dengan pembahasan per pilihan. Jangan mengubah isi ID yang sudah dipakai dalam riwayat.

## Bukti uji dan tinjauan tingkat

- Pada 28 Desember 2026 seluruh 10.000 ID, teks, bacaan, pilihan, kunci, pembahasan dan rujukan lama cocok dengan [commit sebelum R21](https://github.com/riansaputraa/RUNG/commit/ec5fdd782be0e55de6c982ec9ec17777cb8fbd29). Pengujian 11.000 gabungan bacaan dan pertanyaan mengabaikan perbedaan angka, spasi, tanda baca dan urutan opsi.
- `npm run test:r21` menjalankan [pemeriksaan kunci dan variasi](../scripts/test-drill.mjs) serta [dua sesi Chrome](../tests/r21.mjs). Untuk setiap topik, dua sesi bertahap menghasilkan 30 ID berbeda dengan 15 pola di setiap sesi. Tiga sesi singkat berisi satu soal tingkat menengah menghasilkan tiga pola berbeda.
- Chrome menguji Reading · Urutan pada desktop 1280 px, tablet emulasi 757 px dan HP emulasi 360 serta 390 px. Desktop mengerjakan dua sesi masing-masing 15 soal. Tiga ukuran lain mengerjakan dua sesi masing-masing 3 soal tingkat 5. Total 48 jawaban, termasuk 16 soal baru. Tes membaca fakta pada bacaan baru untuk menentukan kunci dan sengaja memilih satu pengecoh tingkat 5 pada putaran pertama di setiap ukuran untuk menguji pemulihan pilihan, pembahasan dan skor.

| Tingkat rancangan | Benar / percobaan baru | Tugas yang ditinjau |
| --- | ---: | --- |
| 1 · Sangat mudah | 2 / 2 | Mengenali penanda *next* |
| 2 · Mudah | 2 / 2 | Menemukan posisi sebelum yang terakhir |
| 3 · Menengah | 2 / 2 | Menelusuri dua hari ke belakang |
| 4 · Sulit | 2 / 2 | Menerapkan dua perubahan urutan |
| 5 · Sangat sulit | 4 / 8 | Menggabungkan batasan posisi. Empat jawaban salah disengaja |

Keputusan sementara adalah mempertahankan label berdasarkan langkah penalaran. Hasil ini berasal dari simulasi perangkat lunak, sehingga tidak mengukur kesulitan yang dialami pelajar. [Fungsi results](../scripts/audit-drill.mjs) menerima riwayat drilling lengkap dari terbaru ke terlama. Fungsi ini membedakan jumlah percobaan, jawaban pertama dan penerapan pola baru setelah berhasil di pola lain pada topik dan tingkat yang sama. Pada uji di atas, 12 dari 16 percobaan baru memenuhi syarat penerapan dan 11 di antaranya benar. Urutan acak dapat mengubah jumlah yang memenuhi syarat. Kalibrasi empiris memerlukan respons pelajar yang sebenarnya.
