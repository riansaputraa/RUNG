# R13 · Dasbor kemajuan

Buka [Progres belajar](http://127.0.0.1:4173/#progres) setelah menjalankan `npm start`. Di HP, ketuk **Progres** di kanan bawah. Dasbor memakai riwayat di profil yang sedang terbuka.

## Membaca perkembangan

1. Pilih **Latihan**, **Tes awal**, atau **Simulasi**. Untuk latihan dan tes awal, pilih jalur yang ingin diperiksa. Filter dasbor tidak mengubah jalur di profil. Saat dibuka, dasbor menampilkan jalur latihan terakhir atau jalur profil jika riwayat masih kosong.
2. Pilih keterampilan, misalnya Grammar. Pilih **Semua topik** untuk melihat seluruh soal Grammar per sesi atau pilih satu materi seperti *Parts of speech* agar perbandingannya lebih spesifik.
3. Baca grafik dari kiri ke kanan. Grafik memuat hingga lima sesi selesai terbaru yang menguji pilihan itu. Angka di bawah setiap batang menunjukkan jumlah benar dibagi jumlah soal. Ketuk batang latihan atau simulasi untuk melihat hasil lengkap. Buka **Hasil tes awal** pada jalur aktif untuk melihat rinciannya dan tes sebelumnya.
4. Lihat **Latihan berikutnya**. Jika kamu memilih topik, tombolnya menuju latihan topik tersebut. Dalam tampilan semua topik, RUNG mengutamakan topik dengan akurasi terakhir terendah yang masih memiliki kesalahan dan minimal dua jawaban. Jika tidak ada, RUNG menawarkan topik yang belum diuji, lalu topik pertama bila semuanya sudah dicoba. Untuk simulasi, setiap bagian mengarah ke latihan terkait.
5. Atur target untuk jalur aktif lewat [Rencana harian](R10-rencana-harian.md). Target persentase Belajar umum dibandingkan dengan sesi latihan terakhir yang sedang dilihat. Target skor ujian tetap menggunakan skala masing-masing. Target jumlah soal harian tersedia di samping riwayat latihan.

## Contoh

| Sesi *Parts of speech* | Benar | Akurasi | Perubahan |
| --- | --- | --- | --- |
| Pertama | 3/5 | 60% | Belum ada pembanding |
| Kedua | 4/5 | 80% | +20 poin persentase |

Dengan target akurasi 80%, sesi kedua mencapai target. Jika kedua sesi itu satu-satunya latihan, rata-rata semua latihan adalah 70%. Topik yang belum memiliki jawaban tampil sebagai **Belum diuji**. Lima jawaban salah menghasilkan **0%**.

## Asal angka

- **Latihan** mencakup paket, tantangan harian, drilling, cek penguasaan, listening, latihan ulang dan latihan fokus. Dasbor memakai jawaban dari sesi selesai yang masih bisa ditinjau. Dalam paket campuran, setiap topik dan keterampilan hanya menghitung soalnya sendiri. Hasil satu keterampilan menjumlahkan jawaban benar dan jumlah soal dalam sesi itu sebelum menghitung persentase.
- **Jalur** mengikuti filter drilling atau jalur sesi yang tersimpan. Untuk data lama tanpa penanda jalur, RUNG menggunakan format soal atau materi. Cek penguasaan lama mengikuti materi untuk kelima soal, termasuk ketika salah satunya berasal dari paket lain. Materi Grammar dan Vocabulary tanpa penanda khusus masuk Belajar umum.
- **Tes awal** mengikuti jalur tes. Soal yang dilewati tidak masuk pembagi. Jika semua soal suatu topik dilewati, sesi itu tidak menambah titik grafik topik tersebut.
- **Simulasi** saat ini mencakup [TOEFL ITP Level 1](R12-simulasi-itp.md). Pembaginya 50 soal Listening, 40 Structure dan 50 Reading, termasuk soal kosong. Persentase hanya menunjukkan akurasi. Belum ada penyetaraan ke skala skor ITP.
- **Ringkasan semua jalur** memakai rata-rata persentase tiap latihan selesai. Jumlah soal terjawab juga mencakup jawaban latihan yang sudah diperiksa sebelum sesinya selesai. [Peta belajar](R05-peta-belajar.md) menggunakan lima soal berbeda terakhir per topik untuk menilai penguasaan.

Grafik dihitung ulang dari riwayat. Tidak ada salinan nilai tambahan yang perlu disinkronkan. Perubahan dalam poin persentase memakai selisih dua persentase terakhir setelah dibulatkan ke bilangan bulat.

## Pemeriksaan

Jalankan `node --test scripts/test-dashboard.mjs` untuk memeriksa hitungan. Saat server lokal aktif, jalankan `node tests/dashboard.mjs` untuk mencoba dua latihan nyata, memeriksa tautan riwayat dan membandingkan hasil antarjalur di Chrome pada lebar 360 dan 1280 piksel. Kedua pengujian termasuk dalam `npm test`.
