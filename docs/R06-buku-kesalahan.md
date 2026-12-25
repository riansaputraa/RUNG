# R06 · Buku kesalahan

Buka **Review → Buku kesalahan → Buka buku** atau [buku lokal](http://127.0.0.1:4173/#kesalahan). Tautannya juga ada di **Progres** di sebelah Riwayat latihan.

## Melatih kembali soal

1. Di **Perlu dilatih**, pilih topik sesuai nama materi atau pertahankan **Semua topik**. Angka pada kedua tab mengikuti pilihan topik.
2. Buka baris soal untuk melihat jawaban salah terakhir, kunci, pembahasan, tautan ke pelajaran, dan riwayat jawaban. Soal reading menyertakan konteks atau teks bacaan.
3. Pilih **Latih soal ini** untuk satu soal atau **Latih yang salah** untuk seluruh soal di halaman aktif. Satu halaman memuat paling banyak 10 soal, diurutkan menurut percobaan terbaru.
4. **Simpan & keluar** mempertahankan urutan, jawaban, dan nomor soal. Kembali dengan **Lanjut latihan**. Jika kamu memilih latihan ulang yang berbeda, Rung meminta konfirmasi sebelum mengganti sesi yang belum selesai.
5. Pilih **Lihat hasil** setelah soal terakhir. Soal yang sudah benar pindah ke **Sudah diperbaiki**. Klik **Jawaban awal** di riwayat soal untuk membuka pembahasan pada percobaan pertama.

## Cara membaca jumlah percobaan

Setiap ID soal hanya muncul sekali. Jumlah percobaan mencakup semua jawaban dari sesi selesai yang tersedia, termasuk paket reguler, tes mini, tantangan harian, drilling, cek penguasaan, dan latihan ulang. Soal yang selalu dijawab benar tidak masuk buku.

| Urutan jawaban untuk ID yang sama | Tempat | Percobaan | Salah |
| --- | --- | ---: | ---: |
| Salah, salah | Perlu dilatih | 2 | 2 |
| Salah, salah, benar | Sudah diperbaiki | 3 | 2 |
| Salah, salah, benar, salah | Perlu dilatih | 4 | 3 |

## Penyimpanan dan uji

`rung.study.v1` menyimpan latihan ulang di `retries.drafts` dan `retries.history`. Buku dibentuk dari riwayat berdasarkan ID yang ditetapkan di R03. Percobaan awal dan skornya tetap tersimpan. Jawaban terbaru ikut menghitung penguasaan materi di R05 dan memperbarui antrean salah pada drilling. Latihan ulang tidak menambah hitungan paket selesai.

Jalankan `node --test scripts/test-kesalahan.mjs` untuk menguji penggabungan percobaan dan rujukan soal. Saat server lokal aktif, `node tests/kesalahan.mjs` memeriksa alur di Chrome termasuk soal bacaan dan pemulihan sesi. Keduanya termasuk dalam `npm test`.
