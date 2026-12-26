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

**Cara membaca nilai** — Nilai adalah persentase jawaban benar per latihan. Label riwayat mengacu pada paket yang dikerjakan, termasuk untuk hasil lama. Contohnya, saat target aktif TOEFL ITP, menyelesaikan *Tourism New Zealand* menghasilkan entri **Latihan IELTS**. Rata-rata di Progres mencakup semua latihan bertipe `practice`. [Simulasi ITP](R12-simulasi-itp.md) tercatat terpisah sebagai `simulation`.

## Desain website di Figma

Di [Mulai di sini](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=42-72), pilih ukuran layar untuk membuka beranda. Ketiga halaman memakai nomor layar yang sama.

- [Tablet 757 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=39-72) menampilkan dua baris navigasi dan dua kolom kategori seperti gambar acuan.
- [Desktop 1280 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=39-2103) menampilkan empat kategori dalam satu baris.
- [HP 390 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=39-1009) menempatkan navigasi di bagian bawah layar.

| Alur | Nomor layar di setiap ukuran | Cara melihat contoh |
| --- | --- | --- |
| Beranda dan jalur | 01, 02, 16–18, 25 | Layar 01 melanjutkan Noun phrases dengan satu review. Layar 25 menunjukkan kunjungan pertama. Pilih jalur di 02. |
| Belajar | 03–05, 32–34 | Buka daftar materi, pustaka, atau contoh pelajaran umum, TOEFL iBT, dan IELTS. |
| Flashcard dan Review | 06–10, 30, 35 | Buka arti kata, daftar kata dan kartu pribadi. Dari Review, buka kartu yang perlu diulang. |
| Bank soal | 11, 12, 19, 31 | Lihat daftar paket, ringkasan Structure, bacaan IELTS dan pengaturan drilling. |
| Tes mini TOEFL ITP | 13 → 14 → 26 → 27 → 28 → 29 → 15 | Pilih **Cek jawaban**, lalu **Soal berikutnya** atau **Lihat hasil**. Contoh ini menunjukkan dua jawaban benar dari tiga soal. |
| Progres dan pengaturan | 20–24 | Lihat riwayat, pencarian, simpanan, profil dan target harian. |

Prototipe memperagakan contoh navigasi dengan data tetap. Gunakan website untuk menguji perhitungan nilai, jawaban yang berbeda dan pemulihan progres. Latihan listening (R07), akun (R11), simulasi penuh (R12) dan pengelolaan konten (R14) tetap tercatat terpisah di [brief](../BRIEF-RUNG.md).

## Cara memeriksa ulang

Jalankan [website lokal](../README.md) dan `node tests/jalur.mjs`. Skenario membuka jalur umum, menjawab soal pertama ITP, melihat materi iBT dan IELTS, lalu melanjutkan tes dari soal kedua. Setelah itu, tes memeriksa klasifikasi riwayat lintas jalur dan pemulihan catatan melalui profil.
