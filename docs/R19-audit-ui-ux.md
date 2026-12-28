# R19 · Audit UI dan UX

## Pemeriksaan 28 Desember 2026

Audit mencakup enam menu RUNG, pembaca materi, latihan, pembahasan hasil, penanda dan tautan lama. [Build React](R17-react-supabase.md) tetap memakai desain Soft Liquid Glass yang disetujui. Versi lama masih tersedia.

| Area | Temuan | Perbaikan dan cara mengecek |
| --- | --- | --- |
| Beranda dan Progres | Di Progres, tombol pada target harian mengarah kembali ke Progres. | **Lihat progres** di Beranda membuka Progres. **Pilih latihan** pada target di Progres membuka Bank Soal. |
| Belajar dan Review | Materi pertama langsung bertanda *Lanjutkan*. Kembali dari bacaan menghilangkan filter Review. | Cek label **Mulai** pada profil baru. Tulis catatan, pilih **Catatan** di Review, baca materi lalu tekan Kembali. Filter dan catatan tetap tampil. |
| Bank Soal | Ada dua pintasan Drilling. Mengganti kategori dan membuka latihan menghilangkan pencarian. | **Cari paket** memindahkan fokus ke pencarian. Ketik *present*, pilih Grammar, buka Simple Present Tense lalu tekan Kembali. Kata, filter dan fokus kembali ke daftar. **Kosongkan pencarian** tersedia saat hasil kosong. |
| Latihan dan hasil | Keluar sebelum menekan **Cek jawaban** menghapus pilihan. Alamat hasil yang tidak tersedia memunculkan Beranda dengan alamat yang keliru. | Pilih jawaban, keluar, lanjutkan lalu muat ulang. Pilihan tersimpan di draf tanpa menambah skor atau jumlah jawaban. Buka pembahasan dan materi terkait. Hasil yang tidak tersedia menyediakan jalan kembali ke Beranda. |
| Kamus | Berpindah tab bisa mengembalikan Per tema ke bab awal. Menekan tombol contoh sebelum indeks siap tidak menghasilkan jawaban. | [Tautan lama](http://127.0.0.1:4190/#kamus/topik/daily) membuka Bab 54 *My morning*. Periksa Verb, Noun, Adjective dan Adverb, 25 baris dan V1–V3 serta V-ing. Buka Kata saya lalu Per tema. Bab 54 tetap terbuka. Tombol contoh aktif setelah indeks siap. |
| Kegagalan dan pemulihan | Mengulangi pemuatan kamus bisa menghilangkan kata yang sudah diketik. | Tes menahan permintaan indeks, mengetik *went*, lalu menyimulasikan HTTP 503. **Coba lagi** mengembalikan fokus ke pencarian dan menampilkan *go*. Halaman hasil dan pilihan **Sembunyikan arti** ikut dipulihkan ketika kembali dari layar lain. |
| Fokus dan sentuhan | Sejumlah tombol penanda terlalu kecil. Efek tekan mengecilkan menu di tablet. | Periksa fokus pada penanda, filter, tombol ulasan, pencarian dan dialog. Kontrol yang diukur dalam [uji R19](../tests/r19.mjs) berukuran minimal 44 × 44 piksel. Navigasi tidak mengecil saat ditekan. |

Posisi gulir, filter dan pencarian memakai memori tab untuk 100 kunjungan terakhir. Muat ulang memulai riwayat tampilan baru. Draf latihan mengikuti penyimpanan progres RUNG dan tetap tersedia setelah muat ulang.

## Ulangi pengujian

Jalankan `npm run test:r19` dari akar proyek dengan Chrome dan dependensi npm terpasang. Tes membuat build terisolasi di `tmp/r19-qa/site`, memakai profil sementara dan menulis tangkapan layar ke `tmp/r19-qa/`. Tidak ada perubahan pada akun pelajar yang sedang masuk.

| Lingkungan Chrome | Hasil |
| --- | --- |
| Emulasi HP 360 dan 390 px serta tablet 757 px | Sentuhan, keenam menu, tab aktif, tombol kembali, hasil latihan, pencarian, kegagalan dan pemulihan lulus. |
| Desktop 1280 px | Navigasi dengan Enter, pemulihan fokus, pilihan jawaban dan alur Belajar → Bank Soal → Review → Progres lulus. |
| Keempat lebar | Diuji dengan pengurangan gerak. Alur empat menu diulang dalam tema gelap tanpa efek blur. Sampel layar terang, gelap dan tablet dibandingkan dengan [prototipe](R02-jalur-belajar.md#desain-website-di-figma). |

`npm test` lulus dengan 51 tes data dan rangkaian browser versi lama. Tes Listening awal sempat melewati batas waktu. Tes terpisah dan pengulangan seluruh rangkaian lulus. `test:r17:links` memeriksa akun lewat Supabase Auth lokal. `test:preview` memeriksa build terhubung pada port 4190 di 360 dan 1280 px.

Uji sentuh menggunakan emulasi Chrome di laptop. Uji sinkronisasi dengan HP fisik tetap terbuka di R17. Matriks perangkat fisik, Safari dan pembaca layar tercatat di R24.
