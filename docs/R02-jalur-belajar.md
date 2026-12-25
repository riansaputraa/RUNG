# R02 · Jalur belajar RUNG

**Keputusan 25 Desember 2026** — Versi pertama ditujukan untuk pelajar dan mahasiswa yang belajar mandiri lewat HP atau laptop. Mereka bisa membangun dasar bahasa Inggris tanpa tanggal ujian, atau memulai persiapan tes dengan latihan singkat. RUNG membuka **Belajar umum** secara bawaan. **TOEFL ITP Level 1** menjadi prioritas simulasi pertama sesuai rancangan Figma. Simulasi lengkap masuk R12.

## Dari beranda ke latihan

Pilih nama jalur di bagian atas beranda atau buka **Profil belajar → Jalur belajar**. Pilihan ini mengatur langkah awal, urutan materi, dan rekomendasi latihan. Semua materi tetap bisa dibuka dari katalog.

| Jalur | Langkah awal | Cakupan saat ini |
| --- | --- | --- |
| Belajar umum | Buka *Parts of speech* | Grammar dasar, kosakata sehari-hari, idiom dan latihan singkat |
| TOEFL ITP | Kerjakan **Tes mini Structure** berisi 3 soal buatan RUNG | Pembahasan langsung, kesesuaian subjek dan kata kerja, bentuk lampau, serta kalimat pasif |
| TOEFL iBT | Buka *Reading for details* | Dua bacaan dari jalur iBT, tujuan penulis, urutan kejadian, dan latihan kosakata pendukung |
| IELTS | Buka *True, False, Not Given* | Tiga paket reading, mencocokkan judul, fakta dan opini, serta materi deskripsi tren |

**Saat berpindah jalur** — RUNG mengingat pelajaran terakhir setiap jalur di browser yang sama. Jawaban tes yang tertunda disimpan per paket. Catatan dan jadwal review mengikuti materi agar satu pelajaran yang dipakai di dua jalur tetap punya satu riwayat belajar.

**Cara membaca nilai** — Nilai adalah persentase jawaban benar per latihan. Setiap hasil baru bertipe `practice`. Label riwayat mengacu pada paket yang dikerjakan, termasuk untuk hasil lama. Contohnya, saat target aktif TOEFL ITP, menyelesaikan *Tourism New Zealand* menghasilkan entri **Latihan IELTS**. Rata-rata di Progres mencakup semua latihan. Belum ada konversi skor ujian atau hasil simulasi.

## Perbandingan dengan Figma

Pemeriksaan mencakup 25 layar [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=5-3) dan 25 layar [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=5-4). Nomor layar sama di kedua halaman. Tabel ini membandingkan fungsi dan alur. Desain aslinya tetap utuh.

| Layar Figma | Status website | Bukti atau pekerjaan lanjutan |
| --- | --- | --- |
| 01 Beranda | Berfungsi | `#beranda` menawarkan empat jalur. Tes mini tampil di jalur ITP. |
| 02–03 Materi dan detail | Berfungsi | `#belajar`, `#belajar/parts`, dan `#materi` memuat pelajaran, ringkasan, dan rujukan. |
| 04 Pilih latihan | Sebagian | `#bank` menyediakan latihan mandiri. Listening dan simulasi lengkap menyusul di R07 dan R12. |
| 05–07 Tes mini, 08 Hasil, 09 Pembahasan | Berfungsi | `#latihan/itp-structure` memuat tiga soal tanpa login, hasil, serta pembahasan. |
| 10–15 Simulasi, Listening, Structure, Reading, tinjau jawaban, hasil | Desain | R07 dan R12 mencakup audio, waktu per bagian, peninjauan, dan penilaian simulasi. Latihan mandiri tetap terpisah. |
| 16–17 Masuk dan daftar | Desain | R11 mencakup akun dan sinkronisasi. |
| 18–20 Dasbor, riwayat, profil | Sebagian | `#progres` dan Profil belajar menyimpan data lokal. Target mingguan, akun, dan analisis per keterampilan masih perlu dilengkapi. |
| 21–23 Bank soal admin, editor, pengguna | Desain | `#bank` saat ini untuk pelajar. Pengelolaan konten dan akses admin masuk R14. |
| 24 FAQ | Desain | Siapkan bantuan tentang jalur, penyimpanan, dan arti hasil latihan sebelum rilis. |
| 25 Menu navigasi | Berfungsi | Menu desktop dan bilah bawah HP menghubungkan enam bagian utama. |

## Yang perlu ditambahkan ke rancangan

- **Beranda dan profil** — Pemilih empat jalur, tombol melanjutkan tes mini, dan contoh hasil dari jalur lain.
- **Belajar** — Langkah berikutnya per jalur, catatan, penanda materi, dan tautan ke kartu serta soal terkait. R05 akan membedakan status dibaca dan dikuasai.
- **Flashcard dan Review** — Sesi dua arah, kartu pribadi, daftar pengulangan hari ini dan keadaan kosong. R06 akan menambahkan latihan ulang khusus soal yang salah.

## Cara memeriksa ulang

Jalankan [website lokal](../README.md) dan `node tests/jalur.mjs`. Skenario membuka jalur umum, menjawab soal pertama ITP, melihat materi iBT dan IELTS, lalu melanjutkan tes dari soal kedua. Setelah itu, tes memeriksa klasifikasi riwayat lintas jalur dan pemulihan catatan melalui profil.
