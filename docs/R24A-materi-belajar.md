# R24A · Satu daftar materi di Belajar

Audit lokal 30 Desember 2026. Daftar tetap memuat 20 materi dengan ID semula. Penjelasan inti tetap berada di awal materi. **Contoh tambahan** menampilkan contoh dari catatan paket beserta penjelasan yang melengkapi materi. **Baca juga** menghubungkan bagian yang tersebar di beberapa materi. Soal, pilihan jawaban, teks ujian dan penilaian tetap di Bank Soal.

## Pemetaan ringkasan

ID pertama di kolom tujuan dipakai untuk tautan ringkasan lama. Setiap catatan memiliki satu tujuan. Tiap paket memuat tiga catatan.

| Paket lama | ID materi | Isi yang dipadukan |
| --- | --- | --- |
| `parts` | `parts` | Kata ganti, cakupan adverb, preposition dan conjunction |
| `present` | `present` | Kebiasaan, jadwal, negasi dan pertanyaan dengan be |
| `daily-words` | `daily-words` | Keluarga, kondisi tubuh, benda di rumah dan fungsinya |
| `tenses` | `past`, `ongoing`, `future` | Did dan kata kerja dasar, past continuous, urutan waktu dalam bentuk perfect |
| `idioms` | `learning` | Tujuan, kemajuan dan ingatan. Materi `idioms` tetap membahas idiom dan phrasal verbs |
| `affixes` | `affixes` | Makna awalan dan pembentukan kelas kata dengan akhiran |
| `itp-structure` | `present`, `past`, `passive` | Inti subjek sebelum of, penanda waktu lampau, kesesuaian be |
| `toefl-words` † | `context` | Fungsi kata, akibat sebagai petunjuk, penggantian sinonim |
| `tourism` † | `truth` | Padanan kata, informasi yang belum tersedia, cakupan klaim |
| `dinosaurs` † | `toefl-detail`, `toefl-purpose`, `toefl-detail` | Hipotesis, bukti yang menantang, pengecualian |
| `mediterranean` † | `sequence` | Tujuan ekspedisi, urutan temuan, sebab dan akibat |
| `boredom` † | `headings`, `opinions` | Gagasan pokok, rujukan kata ganti, perbedaan kesimpulan |
| `artists` † | `opinions` | Fungsi contoh, perbandingan, penanda pendapat |

† Enam adaptasi hanya tersedia di pratinjau lokal lengkap. Lima di antaranya juga memerlukan `reading.js`. [Indeks materi](../rung/dist/materials.js) mengikuti daftar paket yang tersedia di halaman. Hasilnya 21 contoh pada domain publik dan 39 pada pratinjau lokal lengkap. `phrase`, `sentence`, `idioms` dan `charts` tetap mandiri.

## Sumber dan akses

[Metadata 14 dokumen](../rung/dist/library.js) menggunakan indeks asli. Nomor di bawah ini merujuk ke indeks mulai dari nol. Materi yang sudah mempunyai rujukan mempertahankan sumber dan bagian aslinya.

| Dokumen | Materi |
| --- | --- |
| 0, 1, 2, 3, 4 | Berturut-turut `parts`, `present`, `past`, `present` dan `affixes` |
| 5 | Tujuh materi Grammar. `sentence` mempertahankan rujukan dan PDF RUNG sendiri |
| 6, 7, 8, 9 | `daily-words`, `idioms`, `learning`, serta `context` dan `affixes` |
| 10, 12, 13 | `toefl-detail`, `toefl-purpose` dan ketiga materi TOEFL |
| 11 | Keempat materi IELTS |

Tautan dokumen dan tiga folder hanya muncul bila data Drive lokal tersedia. Audit memeriksa kecocokan tautan dengan metadata yang tersedia. Isi dokumen Drive tidak diimpor atau diverifikasi.

Katalog pengelola saat audit tidak memiliki materi terbit. Untuk setiap terbitan, `document.lesson` memilih materi induk. Judul, teks, sumber, versi, audio dan transkrip ditampilkan di dalam materi itu. Teks yang sama setelah penyeragaman spasi dan huruf besar ditampilkan sekali. Pencarian dapat langsung membuka bagian yang cocok.

## Kompatibilitas

- `#materi` dan `#materi/<kategori>` membuka Belajar beserta filter yang sesuai. `#baca/<paket>` dan `#materi/<kategori>/<paket>` langsung menuju materi. Tautan edisi lama mengutamakan edisi terbit terkini. Jika hanya ada arsip, ID induk bisa dipakai tanpa menayangkan isi arsip. Tautan yang tak dikenali kembali ke daftar.
- Penanda ringkasan `m-` dan pin materi yang sama menghasilkan satu baris di Tersimpan. Keduanya baru dilepas ketika pelajar membatalkan pin. Penanda dokumen `b-` menuju rujukan yang bersangkutan. Penanda latihan `p-` tetap terpisah.
- [Uji Chrome](../tests/materials.mjs) memakai sesi dan katalog simulasi. Jalankan `node tests/materials.mjs` dari akar proyek.
