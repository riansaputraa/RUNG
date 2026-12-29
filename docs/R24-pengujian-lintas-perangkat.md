# R24 · Pengujian lintas perangkat

Pada 29 Desember 2026, RUNG diuji dengan profil tamu baru pada setiap kombinasi. Semua browser dijalankan secara otomatis di laptop Windows 11 Pro, build 26300. Kolom ukuran menunjukkan lebar dan tinggi awal dalam piksel CSS. Tes juga menukar keduanya untuk memeriksa tata letak saat orientasi atau ukuran jendela berubah.

| Profil | Sistem dan browser yang dituju | Lingkungan uji | Ukuran awal | Belajar | ITP |
| --- | --- | --- | --- | --- | --- |
| Pixel 7 | Android 14, Chrome | Emulasi sentuh di Chrome 159.0.8154.108 | 412 × 839 | 5/5 | 139/140 |
| iPhone 15 | iOS 17.5, Safari | Emulasi sentuh di WebKit 27.2 | 393 × 659 | 5/5 | 139/140 |
| iPad Pro 11 | Safari di iPad | Emulasi sentuh di WebKit 27.2 | 834 × 1194 | 5/5 | 139/140 |
| Tablet | Chrome, mode sentuh | Emulasi di Chrome 159.0.8154.108, tanpa OS seluler khusus | 757 × 1024 | 5/5 | 139/140 |
| Laptop | Windows 11, Chrome | Chrome 159.0.8154.108 terpasang, tanpa jendela | 1366 × 768 | 5/5 | 139/140 |
| Laptop | Windows 11, Edge | Edge 159.0.4402.78 terpasang, tanpa jendela | 1280 × 720 | 5/5 | 139/140 |

Nilai di tabel berasal dari jawaban otomatis. Satu jawaban sengaja salah untuk menguji perhitungan dan pembahasan. Setiap sesi mencakup 50 soal Listening, 40 Structure dan 50 Reading. Jam browser dipercepat. Pemutar memakai MP3 asli.

## Cara mengulang

Jalankan dari akar proyek setelah dependensi terpasang. Untuk seluruh matriks, gunakan Chrome dan Edge yang terpasang serta WebKit dari versi Playwright proyek. Di PowerShell, siapkan WebKit satu kali jika belum tersedia.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location) 'tmp/r24-browsers'
node node_modules/playwright-core/cli.js install webkit
npm.cmd run test:r24
```

Untuk satu atau beberapa profil, jalankan `npm.cmd run test:r24 -- iphone ipad`. Pilihan lain ialah `android`, `tablet`, `laptop` dan `edge`. [Tes R24](../tests/r24.mjs) membuat build React tanpa akun di [server lokal](../tests/r24-server.mjs) yang mendukung permintaan sebagian berkas audio. WebKit di Windows memblokir port 4190. Server memilih port lokal sementara tanpa mengubah alamat kembali login.

Setiap profil menghasilkan tangkapan layar dan `hasil.json` di `tmp/r24-qa/<profil>/`. Chrome dan Edge juga menghasilkan `bab-8.pdf`. Jika halaman masih terbuka saat tes gagal, lihat `gagal.png` dan nama langkah pada log.

## Pemeriksaan tiap profil

1. Buka Beranda dalam mode gelap, ubah nama dan target lewat Profil belajar, lalu putar layar sebelum menyimpan. Periksa enam tautan menu dan nama kontrol pada representasi aksesibilitas halaman. Pada laptop, gunakan Shift+Tab untuk mencapai tautan lewati navigasi dan Enter untuk kembali ke konten.
2. Pilih **Mulai belajar**, tulis catatan di *Parts of speech*, ubah orientasi, tandai materi sudah dipahami dan muat ulang. Selesaikan lima soal lalu temukan catatan yang sama di Review.
3. Buka **Kamus**, pilih **Per tema** dan bab 08. Periksa empat tabel, 25 baris, judul nomor dan keterbacaan baris terakhir di atas menu. Pilih cetak monokrom. Keempat tabel dan 55 pelafalan harus berada di atas catatan kaki pada satu lembar. Periksa media cetak di semua browser serta jumlah halaman PDF di Chrome dan Edge.
4. Buka latihan Listening dari Bank Soal. Putar, ubah orientasi, jeda, simulasikan perpindahan aplikasi, lalu putar ulang. Waktu rekaman yang dijeda harus tetap sama.
5. Jalankan [simulasi ITP](../tests/itp.mjs). Pilih jawaban dan tandai ragu. Setelah 12 detik di latar belakang, timer harus menunjukkan **34:48**. Muat ulang pada detik ke-26 dan pastikan audio, jawaban dan tanda ragu pulih. Periksa bahwa rekaman dapat diputar hingga detik ke-2.089. Tutup bagian Structure lewat konfirmasi. Setelah 97 detik di luar tampilan Reading dan muat ulang, timer harus menunjukkan **53:23**. Selesaikan tes, lalu buka hasil tunggal dari Progres.

## Temuan dan uji ulang

- **Audio gagal dimuat di WebKit.** Sebelum perbaikan, buka latihan Listening dan simulasi ITP. Pemutar menolak MP3 dari alamat `blob:` dengan kode media 4. Kedua pemutar sekarang mencoba berkas langsung sekali bila format blob ditolak. Tombol mulai simulasi menunggu metadata tersedia. Uji ulang memeriksa waktu pemutaran yang bergerak dan pemulihan setelah muat ulang.
- **Bagian terakhir rekaman tidak terjangkau.** WebKit membaca durasi 2.065,652 detik, sedangkan pertanyaan terakhir dimulai pada detik 2.071,243. Uji dengan melompat ke bagian akhir. Penghapusan blok metadata `Info` 192 byte pada MP3 menghasilkan durasi 2.100,048 detik. Semua 87.502 frame suara dipertahankan. Jangan menambahkan kembali blok tersebut saat mengekspor ulang rekaman tanpa memeriksa durasi dan posisi terakhir.
- **Nomor tabel terbelah.** Buka bab pertama di HP dan periksa judul kolom di bagian Noun. Sebelumnya huruf N dan o. berada di dua baris. Uji ulang pada lebar 320, 360, 390, 412, 757, 834, 1051, 1194, 1280 dan 1366 piksel dalam kedua tema menunjukkan judul satu baris. Pemeriksaan cetak tetap terpisah.

Pada [file Figma RUNG](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG), 24 judul nomor diperbaiki. Perbandingan tabel bab pertama mencakup [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=40-5731), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=40-7675) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-4974). Pemeriksaan 24 frame menemukan 76 judul nomor satu baris dan 325 tujuan interaksi yang tetap sama.

## Hasil uji ulang

Keenam kombinasi lulus. Dalam satu pengulangan, WebKit menutup halaman iPad sebelum tombol mulai ujian aktif. Penyebabnya belum diketahui. Menjalankan kembali `npm.cmd run test:r24 -- ipad tablet laptop edge` berhasil. Tiga percobaan tambahan dari latihan Listening sampai soal pertama di profil iPad juga berhasil dengan timer **35:00**.

Enam tes unit audio dan ITP, `npm.cmd run test:r22` dan `npm.cmd run test:preview` di Chrome pada port 4190 lulus. Pengujian versi klasik di 360 dan 1280 piksel juga lulus untuk Kamus 200 bab, pemulihan audio, simulasi lengkap dan sesi yang kehabisan waktu.

## Batas pengujian dan cara memeriksa perangkat fisik

Belum ada hasil manual R24 dari HP atau tablet fisik, Safari asli, printer, TalkBack, VoiceOver maupun NVDA. Tes memeriksa peran, label, fokus dan struktur navigasi. Suara pembaca layar belum dinilai. Perpindahan aplikasi memakai peristiwa `visibilitychange` dan perubahan jam. Sistem operasi yang benar-benar menangguhkan atau menutup aplikasi bisa memberi hasil berbeda.

Untuk uji fisik, gunakan versi R24 melalui HTTPS. Aktifkan pembaca layar, telusuri nama menu, nomor dan arti di Kamus, lalu coba langkah belajar dan ujian di atas. Kunci layar selama 12 detik saat Listening, kembali dan periksa sisa waktu. Catat model, versi OS, browser, kontrol terakhir, hasil yang terdengar, sisa waktu serta cara mengulang bila ada masalah. Gunakan profil uji agar riwayat belajar pribadi tetap terpisah.
