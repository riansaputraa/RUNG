# R22 · Performa Beranda, Kamus dan listening

Pengukuran pada 28 Desember 2026 membandingkan [R21](https://github.com/riansaputraa/RUNG/commit/a79003b289c39da2ebf42446d1560a593993987d) dengan R22 di laptop yang sama. Kamus bisa menampilkan arti *went* ketika 72.104 entri dasar siap. Sebanyak 177.896 kolokasi menyusul. Pencarian yang hanya cocok dengan kolokasi masih memerlukan unduhan kedua.

## Median tiga percobaan

| Ukuran | Pertama R21 | Pertama R22 | Ulang R21 | Ulang R22 |
| --- | ---: | ---: | ---: | ---: |
| Beranda siap (ms) | 1.617 | 1.110 | 1.597 | 357 |
| Hasil *went* → *go* (ms) | 17.960 | 3.856 | 18.121 | 1.039 |
| Kamus lengkap (ms) | 17.964 | 6.451 | 18.124 | 1.508 |
| Audio mulai (ms) | 938 | 496 | 932 | 136 |
| Transfer Beranda (byte) | 1.779.216 | 896.049 | 1.779.216 | 7.446 |
| Transfer seluruh alur (byte) | 23.163.140 | 7.322.172 | 23.163.140 | 9.546 |

Server mengompresi teks saat berkas pertama kali diminta. Pada percobaan pertama setelah server menyala, Beranda R22 membutuhkan 1.850 ms dan audio 1.020 ms. Keduanya lebih lambat daripada dua percobaan berikutnya. Waktu hasil pertama berkisar 3.706–3.943 ms untuk kunjungan pertama R22.

### Cara mengukur

Jalankan `npm run bench:r22` dari akar repo dengan Node, Python dan Chrome. [Skrip pengukuran](../tests/performance.mjs) membuat build React tamu, menjalankan server pratinjau di port lokal sementara dan mencetak hasil tiap kunjungan. Untuk mengulang pengukuran R21, gunakan salinan skrip yang sama di checkout terpisah pada commit di atas.

- Chrome 159.0.8154.108, 1280 × 900, gerak dikurangi. Jaringan disimulasikan lewat Chrome DevTools Protocol dengan unduh 10 Mbps, unggah 2 Mbps dan latensi 65 ms. Server memakai HTTP lokal. Pengukuran tidak mencakup Supabase, hosting publik atau HP fisik.
- Setiap pasangan dimulai dengan profil browser baru. Kunjungan ulang membuka tab baru di profil yang sama sehingga cache HTTP tetap ada. Skrip tidak mencegat permintaan jaringan.
- Beranda dihitung sejak navigasi hingga panel target harian beserta tombolnya tampil. Waktu Kamus dimulai saat membuka `#kamus/cari/went` dan diukur sampai hasil *go* muncul, lalu sampai penghitung mencapai 250.000. Audio dihitung dari pembukaan latihan sampai peristiwa `playing`, dengan tombol putar ditekan begitu aktif.
- Transfer menjumlahkan `transferSize` dari Navigation Timing dan Resource Timing pada alamat uji. Angka ini merupakan estimasi browser termasuk biaya header. Seluruh alur mencakup Beranda, pencarian lengkap dan audio *A Change of Plans*. Angka 9.546 byte bergantung pada cache yang masih tersedia.

## Perilaku dan pemulihan

1. Beranda tidak meminta berkas JSON Kamus atau MP3 latihan. Saat Kamus dibuka, indeks dasar dan tinjauan arti dibaca lebih dahulu. Hasil tetap bisa dipakai ketika frasa dimuat. **Coba lagi** pada pesan frasa meminta ulang hanya berkas kolokasi. Jika draf laporan sedang terbuka, daftar hasil diperbarui setelah laporan ditutup.
2. Saat audio gagal, pilih **Coba lagi** lalu **Putar**. Pemutar mempertahankan posisi dan kecepatan selama soal masih terbuka. Pengguna tetap memegang kendali untuk memulai suara kembali. Aturan rekaman sekali putar simulasi ITP tetap berlaku.
3. [Server pratinjau](../scripts/serve-preview.py) mengirim gzip untuk teks. URL JavaScript dan CSS di HTML React membawa versi berdasarkan isi. Hanya versi yang cocok memperoleh cache panjang. JSON, MP3, gambar dan font dapat dipakai ulang setelah validasi ETag. HTML dan respons gagal memakai `no-store`. Hosting lain perlu menyediakan kompresi dan kebijakan cache yang setara untuk memperoleh manfaat yang sama.

## Bukti uji

`npm run test:r22` memeriksa kompresi, validasi dan penggantian berkas serta memutus unduhan frasa dan MP3. Chrome diuji dengan keyboard dan emulasi sentuh pada 360, 390, 757 dan 1280 px, terang dan gelap, termasuk tampilan tanpa blur. Skenario mencakup penggantian kueri, halaman kedua, laporan yang sedang diketik, dan pencarian *customer satisfaction* setelah percobaan ulang. Simulasi gangguan pemutar pada 12,5 detik mempertahankan kecepatan 0,75× dan opsi B hingga jawaban diperiksa.

`npm test`, `test:dictionary`, `test:r17`, `test:r19`, `test:r20`, `test:r21`, `test:r22` dan uji rilis `tests/release.mjs` dengan server terpisah lulus. [Layar 23–26 di Figma](R02-jalur-belajar.md#desain-website-di-figma) memperlihatkan alur koneksi lambat dan pemulihan.
