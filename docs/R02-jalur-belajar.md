# R02 · Jalur belajar RUNG

**Keputusan 25 Desember 2026** — Versi pertama ditujukan untuk pelajar dan mahasiswa yang belajar mandiri lewat HP atau laptop. Mereka bisa membangun dasar bahasa Inggris tanpa tanggal ujian, atau memulai persiapan tes dengan latihan singkat. RUNG membuka **Belajar umum** secara bawaan. **TOEFL ITP Level 1** menjadi prioritas simulasi pertama sesuai rancangan Figma. Simulasi lengkap masuk R12.

## Dari beranda ke latihan

**31 Desember 2026 · R26A** — Drilling 05/19 → Mode Belajar 20 → pembahasan 21 → hasil 22. [Mode Tes 90](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=265-3169) → soal 91 → hasil 92. Sebelum cek penguasaan dan listening, lihat pilihan di layar 87–88. Layar 89 mencontohkan cek dengan timer. Tryout selalu memakai Mode Tes. Progres 06 mencantumkan mode.

**31 Desember 2026 · R26** — Dari Belajar (02), pilih **Grammar** atau **Grammar Book** untuk membuka [indeks 82](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=255-14880). Pilih kolom pencarian untuk melihat contoh hasil (83) lalu [Simple present (84)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=255-15989). **Latihan di Bank Soal** membuka 85 dan **Baca materi** kembali ke 84. **Kamus · study** membuka 86. Layar 40 tetap menampilkan Parts of speech dengan tautan ke indeks. Coba pencarian bebas dan penilaian pada [website](R26-grammar-book.md).

**31 Desember 2026 · Cetak Kamus** — Di prototipe React, pilih **Cetak / PDF** dari Per tema (07) atau bab 54 (13) untuk membuka [78](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=252-8493) atau 79. Dari Kata saya (08), **Simpan kata** membuka contoh daftar (80) lalu **Cetak / PDF** membuka [81](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=252-9898). Gunakan tombol **Kamus** untuk kembali. Dialog cetak tersedia di website.

**30 Desember 2026 · Pra-R25** — Masuk lewat Google atau email dan kata sandi. Setelah masuk, pilih **Mulai belajar** di Beranda untuk melihat seluruh materi. Buka **Bank Soal** untuk drilling, keterampilan, tryout atau paket latihan. **Progres** memuat sesi yang sedang berjalan, hasil dan perkembangan. Kunjungan ke halaman masuk tidak menambah streak.

### Arsip jalur R02

Tabel berikut mencatat pilihan jalur versi awal. Pemilih jalur lama sudah dihapus dari Beranda.

| Jalur | Langkah awal | Cakupan saat ini |
| --- | --- | --- |
| Belajar umum | Buka *Parts of speech* | Grammar dasar, kosakata sehari-hari, idiom dan latihan singkat |
| TOEFL ITP | Kerjakan **Tes mini Structure** berisi 3 soal buatan RUNG | Pembahasan langsung, kesesuaian subjek dan kata kerja, bentuk lampau, serta kalimat pasif |
| TOEFL iBT | Buka *Reading for details* | Dua bacaan dari jalur iBT, tujuan penulis, urutan kejadian, dan latihan kosakata pendukung |
| IELTS | Buka *True, False, Not Given* | Tiga paket reading, mencocokkan judul, fakta dan opini, serta materi deskripsi tren |

**Perilaku versi awal saat berpindah jalur** — RUNG mengingat pelajaran terakhir setiap jalur di browser yang sama. Jawaban tes yang tertunda disimpan per paket. Catatan dan jadwal review mengikuti materi agar satu pelajaran yang dipakai di dua jalur tetap punya satu riwayat belajar.

**Cara membaca nilai** — Nilai adalah persentase jawaban benar per latihan. Label riwayat mengacu pada paket yang dikerjakan, termasuk untuk hasil lama. Contohnya, saat target aktif TOEFL ITP, menyelesaikan *Tourism New Zealand* menghasilkan entri **Latihan IELTS**. Rata-rata di Progres mencakup semua latihan bertipe `practice`. [Simulasi ITP](R12-simulasi-itp.md) tercatat terpisah sebagai `simulation`.

## Desain website di Figma

**2 Januari 2027 · Perapian UI** — Referensi terbaru dimulai dari [Beranda](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=334-2). [Tryout 46](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3263) mempertahankan alamat frame dan menampilkan formulir utama. Prototipe IELTS GT 03 membuka [pilihan jawaban HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=334-1211).

Halaman **05 · React R17** mengikuti [build React](R17-react-supabase.md). Ketiga alur dimulai di layar 09 dalam mode gelap. Sesudah masuk, lihat Beranda di [desktop 1280 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-2923), [tablet 757 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-8433) atau [HP 390 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-13268). Ikon matahari mengaktifkan mode terang. Ikon bulan mengembalikan mode gelap.

Beranda terang tetap tersedia di [desktop 1280 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-2), [tablet 757 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-5852) dan [HP 390 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-11022). Menu aktif terdiri dari 01 Beranda, 02 Belajar, 03 Kamus, 05 Bank Soal dan 06 Progres. Layar 04 Review dan 41 Agenda sudah dihapus. Di layar 03, gunakan tab untuk membuka 07 Per tema dan 08 Kata saya. Setiap bingkai memperlihatkan area awal layar. Gunakan website untuk mencoba aktivitas belajar dan menyimpan progres.

Di layar 01, 39 dan 43, **Mulai belajar** membuka layar 02. Pilih [Parts of speech di layar 40](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-147) dari daftar materi.

Di layar 02 dan 82, **Peta Belajar ↗** membuka layar 67. Tombol sejajar dengan filter pada desktop dan berada di kanan bawah filter pada layar sempit. Buka peta untuk melihat tingkat, kemajuan, dan langkah berikutnya.

**1 Januari 2027 · R30** — Dari Belajar (02), pilih **Unduhan** untuk membuka [katalog dan petunjuk pemasangan (123)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=292-480). **Buka unduhan** menuju [rak luring (124)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=291-4834), lalu **Buka materi** menuju bacaan dan latihan (125). Gunakan **Buka RUNG online** untuk masuk kembali dan menyinkronkan hasil. Lihat [panduan R30](R30-unduhan.md).

**1 Januari 2027 · R31** — Ikon cari membuka [pencarian global (122)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=282-3896). Layar 83 mencontohkan hasil materi, [126](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=295-850) hasil Kamus, 127 catatan pribadi, dan 128 kueri tanpa hasil. Pilih hasil untuk membuka tujuan. Di website, Kembali mengembalikan kueri dan filter. Lihat [panduan R31](R31-pencarian.md).

**1 Januari 2027 · R28** — Di Belajar (02), pilih **Listening Library** (104), lalu **Dengarkan** pada [A Parcel for Sam](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=278-3083) (105). Tombol **Latihan di Bank Soal** dan tautan Listening Library di Paket soal (47) membuka [106 Latihan listening](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=278-11664).

**1 Januari 2027 · R29** — Avatar membuka [Profil belajar 121](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=282-3542). Ikon pengaturan membuka [Tampilan 117](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=282-2126), dengan tab Audio (118), Akun & keamanan (119), dan Privasi & data (120). Ikon cari membuka (122) dengan input yang siap diketik di website. Contoh [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=282-7954) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=282-9806) tersedia di kedua tema. Lihat [panduan pengaturan](R29-pengaturan.md) untuk menyimpan foto atau mengubah preferensi.

**2 Januari 2027 · R29A** — Layar Akun menampilkan email, kata sandi dan tindakan keluar pada alur pelajar. Rute pengelola tersedia di Akun bagi editor. Layar Privasi mengelompokkan sinkronisasi, ekspor progres dan penghapusan akun. Perubahan mengikuti bingkai HP, tablet dan desktop dalam kedua tema. Tautan Tampilan, Audio, Akun dan Progres sudah ditautkan dari bingkai Privasi terkini. [Akun 119](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=282-2834) · [Privasi HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=334-1684) · [Privasi desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=334-9887).

- **Pemahaman** (107) membuka Mode Belajar (108) atau Mode Tes (110). Pilih A di Mode Belajar untuk melihat bukti (109).
- **Dikte** (111) membuka Mode Belajar (112) atau Mode Tes (115). **Cek dikte** menampilkan [koreksi kata](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=278-7433) (113). Prototipe melompat ke contoh hasil (114). Di website, selesaikan semua bagian untuk melihat hasil.
- **A Change of Plans** (88) memiliki contoh Mode Belajar (26), Mode Tes (116) dan pemulihan audio (25 → Coba lagi → 26). **Simpan & keluar** kembali ke daftar latihan listening. Lihat [panduan audio](R28-listening-library.md) untuk aturan putar, dikte dan penyimpanan.

**Reading Corner** di Belajar membuka [93 Daftar bacaan](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=272-2144). Buka *The Last Line* (94), pilih *by heart* (95), lalu simpan ke [96 Kata saya](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=272-3240). Tautan di bawah kutipan membuka bacaan asal. Di website, tekan nomor paragraf untuk menyimpan posisi atau sorot frasa untuk membuka Kamus.

Di **Bank Soal → Paket soal** (47), pilih Reading Corner (97), lalu [98 Pilih mode](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=272-3567). Prototipe mencontohkan satu soal per mode. Pilih B di Mode Belajar (99) untuk melihat [pembahasan dan bukti](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=272-3814) (100), lalu lanjut ke contoh hasil (101). Pilih A di Mode Tes (102) untuk melihat contoh hasil (103). Di website, selesaikan empat soal untuk mendapat hasil sesi. Mode Tes menahan pembahasan sampai sesi selesai.

Kalender Beranda membuka bulan berjalan sesuai waktu setempat. Gunakan panah untuk mundur atau maju, termasuk melintasi pergantian tahun. Tekan nama bulan untuk memilih bulan, isi tahun, lalu pilih **Buka**. Tekan **Hari ini** untuk kembali. Angka tanggal tetap terbaca pada hari aktif. Bingkai menandai hari ini, ikon kecil menunjukkan jenis kegiatan, dan tanggal mendatang tidak dihitung.

**Streak saat ini** menghitung hari belajar berturut-turut. Jika hari ini belum belajar, rentetan sampai kemarin masih berlaku hingga tengah malam setempat. **Terpanjang** menunjukkan rekor sepanjang riwayat akun. **Hari aktif** menghitung tanggal belajar yang berbeda pada bulan yang dipilih. Saat melihat riwayat, pembaruan akun dan pergantian hari tidak memindahkan bulan yang sedang dibaca.

Pada prototipe Figma, layar 01 memakai data contoh. Layar 39 dan 43 menunjukkan akun tanpa aktivitas. Dari ketiganya, panah membuka contoh [64 November 2026](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=234-9904) atau [65 Januari 2027](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=234-10267). Judul membuka [66 Pilih bulan dan tahun](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=234-10630). Gunakan website untuk mencoba tanggal lain dan memasukkan tahun sendiri.

Pilih **Sudah paham** atau **Perlu diulang** setelah membaca, pelajari kosakata, atau selesaikan latihan atau tryout. Angka dan ikon di Beranda diperbarui otomatis. Membuka halaman, masuk akun atau menyimpan draf jawaban tidak menambah hari aktif. Aktivitas lanjutan pada tanggal yang sama tetap dihitung satu hari.

| Pilihan Bank Soal | Layar | Isi |
| --- | --- | --- |
| Drilling | 05, 19–22, 42 | Pilih submateri atau campuran. Di bawah daftar, pilih Tantangan harian, Tes awal, atau Cek penguasaan & hafalan. Lewati tes kembali ke Drilling. |
| Keterampilan | [45 ITP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3104), [48 iBT](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3828), [49 IELTS](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3998) | ITP memakai 53 Structure & Written Expression, 56 Listening dan 57 Reading. iBT memakai 54 dan 58–60. IELTS memakai 55 dan 61–63. |
| Tryout | [46](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3263), 50–52, 166–176 | Paket 01 ITP dan dua panduan lama tetap dapat dibuka. Layar 166–169 menampilkan empat paket ringkas R38. Layar 172–175 menampilkan formulir dengan jumlah soal penuh. [Mode Tes 176](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=329-6659) menunjukkan pemilih kelompok soal. [Hasil 171](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=326-4496) memakai paket ringkas IELTS General Training sebagai contoh. Katalog 46 juga membuka [Formulir 03 dengan Listening diperluas](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=332-131). |
| Paket soal | [47](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3608) | Cari atau saring paket tetap dan audio. Pilih **Mulai listening** untuk membuka layar 25. |

Di website, buka **Drilling → Cek penguasaan & hafalan**, pilih satu dari 25 materi, lalu pilih **Kerjakan 5 soal** atau **Hafalan kata**. Pilih **Uji diri → Buka latihan terbimbing** untuk melihat petunjuk, jawaban dan pembahasan. Prototipe menampilkan pintasan ini dalam keadaan tertutup.

Untuk melihat formulir masuk dalam mode gelap, buka layar 09 di [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=110-520), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=110-1556) atau [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=110-2588).

Layar 09–12 memperlihatkan alur akun dalam mode terang di [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=110-2), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=110-1042) dan [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=110-2074). Pilih **Masuk** di layar 09 untuk melihat Beranda setelah masuk di layar 39 pada [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-8), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-2654) atau [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-5530). Dari sana, pilih ikon profil untuk melihat [akun pelajar di layar 31](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=135-818), lalu **Atur kata sandi** untuk membuka [layar 32](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=135-941). Tombol Google, kolom, teks dan tombol aksi mengikuti tema yang dipilih.

**Pulihkan akses** membuka layar 11. **Kirim email pemulihan** membuka layar 10. Jika proyek menggunakan kode, **Emailmu berisi kode?** membuka [layar 29](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=135-548) dan **Verifikasi kode** menuju layar 32. Layar 30 memperlihatkan [batas pengiriman email pemulihan](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=135-682). Layar 12 memuat pesan jika tautan konfirmasi atau pemulihan gagal.

Tombol **Continue with Google** pada layar 09 dan 33 membuka Beranda di layar 39. Jika perangkat masih menyimpan progres tamu dari versi lama, gunakan layar 43. Di [layar 43](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-1070), pilih **Mulai belajar** atau **Atur progres tamu yang tersimpan di perangkat ini**. Kedua pilihan progres di [layar 44](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-1209) membawa pelajar ke layar 31. Di website, [pemilihan akun berlangsung di Google](R11-akun-dan-sinkronisasi.md#daftar-dan-masuk-dengan-google).

Pada layar 31 dan 32, **Hapus akun** membuka konfirmasi R23 di layar 37 pada [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=156-8), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=156-235) atau [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=156-462). Pilih kolom atau persetujuan untuk menampilkan [contoh yang sudah terisi di layar 38](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=158-8). **Batal** kembali ke layar 31. Di prototipe, konfirmasi terakhir hanya membuka layar 09. Di website, [ekspor progres dan penghapusan](R23-keamanan-data.md) berlaku pada akun yang sedang masuk.

Pada layar 09 dan 12, **Daftar akun** membuka layar 33 di [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=141-8), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=141-1052) atau [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=141-2096). **Buat akun** membuka layar 34. Coba **Kirim ulang konfirmasi** untuk melihat layar 35 atau **Emailmu berisi kode?** untuk membuka layar 36. **Konfirmasi email** di layar 36 membuka Beranda di layar 39. **Kembali ke masuk** mengarah ke layar 09. Gunakan [panduan R11](R11-akun-dan-sinkronisasi.md#daftar-dengan-email-dan-kata-sandi) untuk uji pendaftaran di website.

[Audit R19](R19-audit-ui-ux.md) memperbarui halaman 05 di file yang sama. Pencarian paket sekarang tersedia di layar 47. Layar 13 menampilkan Bab 54 dari tautan lama di [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=114-2882), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=114-9997) dan [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=114-16057). Di [layar 14](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=114-16366), tekan **Coba lagi** untuk melihat hasil *went* di layar 03. Figma memakai data contoh. Coba pencarian bebas, tombol Kembali dan penyimpanan draf di website.

[R20](R20-akurasi-kamus.md) memperbarui layar 03 di halaman 05. Pilih **bank** untuk membandingkan dua arti di layar 15 pada [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=118-255), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=118-3085) atau [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=118-5925). Tekan **Laporkan arti** untuk membuka layar 16 (bank) atau 17 (tepi sungai). Layar 18 memuat draf untuk *go* dari pencarian *went*. **Tutup** kembali ke hasil asal. Gunakan website untuk mengisi dan mengunduh draf.

Di [Bank Soal](https://rung-r17-hp-rung10.vercel.app/#bank/drill), pilih satu dari sepuluh submateri untuk langsung mengerjakan soal. **Campuran semua materi** memulai sepuluh soal, satu dari setiap submateri. **Atur sesi** di layar 19 bersifat opsional. Sebelum mulai, kamu bisa mengubah tingkat kesulitan dan jumlah soal dari 1 sampai 100.

Di prototipe, coba **Urutan** pada layar 05 atau buka **Atur sesi** di [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=123-2), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=123-1536) atau [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=123-3008). **Urutan** dan **Campuran semua materi** menggunakan contoh satu soal yang sama di Figma. Website memilih soal sesuai sesi. Di layar 20, pilih **Cek jawaban**. Di layar 21, pilih **Lihat hasil** untuk membuka pembahasan di layar 22. **Pilih latihan berikutnya** kembali ke layar 05. Untuk membaca ulang pembahasan, pilih hasil sesi di **Progres**. Tautan lama Buku Kesalahan juga membuka Progres.

[R22](R22-performa.md) menampilkan hasil awal *went* di [layar 23](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=127-2). Coba layar 24 di [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=127-259), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=127-2416) atau [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=127-4577) untuk melihat gangguan unduhan frasa. **Coba lagi** membuka Kamus lengkap di layar 03. Di layar 47, tersedia **Mulai listening**. Lihat [contoh audio terputus](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=127-4838) di layar 25. **Coba lagi** membuka layar 26 dengan posisi audio dan pilihan B tetap sama. Gunakan website untuk memutar suara.

Layar 27 menampilkan **Tersimpan** di [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=131-2), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=131-814) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=131-1654). Di tablet dan desktop, gunakan ikon penanda di navigasi atas.

Layar 02 **Belajar** di [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-13723), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-6312) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-3391) menyatukan materi dan rujukan. Layar 28 Pustaka sudah dihapus. Pilih **Parts of speech** untuk membuka [layar 40](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-7235). **Daftar materi** kembali ke 02 dan **Kamus · 8 tema** membuka daftar lembar kosakata bab ini. Coba pencarian, **Contoh tambahan**, **Rujukan materi** dan penanda di website. Lihat [pemetaan materi dan tautan lama](R24A-materi-belajar.md).

**31 Desember 2026 · R25** — Dari 02 pilih **Peta belajar**. Layar [67](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-2394) hingga [71](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-3838) mewakili lima tingkat. Dari 40 pilih **Latihan di Bank Soal** untuk membuka [72](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-4199). Lihat [pembahasan terbimbing](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-4493) atau [cek lima soal](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-5617). Layar [75](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-5911) dan [76](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-6034) mencontohkan hasil mengulang dan lanjut. Layar [77](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-6157) menunjukkan saran tes awal. Coba penilaian dan pemulihan draf di website. Lihat [urutan dan aturan penguasaan](R25-kurikulum.md).

## Arsip rancangan sebelum Pra-R25

Halaman **04** menyimpan [prototipe R17A yang disetujui](R17A-design-system.md#figma). Nomor berikut merujuk ke versi lama dan tidak berlaku untuk halaman 05.

Di [Mulai di sini](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=42-72), pilih ukuran layar untuk membuka beranda. Ketiga halaman memakai nomor yang sama untuk 102 layar. Buka **Present** dari layar 01 untuk mencoba navigasi.

- [Tablet 757 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=39-72) menampilkan dua baris navigasi dan dua kolom kategori.
- [Desktop 1280 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=39-2103) menampilkan empat kategori dalam satu baris.
- [HP 390 px](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=39-1009) menempatkan navigasi di bagian bawah layar.

| Alur | Nomor layar di setiap ukuran | Contoh yang bisa dilihat |
| --- | --- | --- |
| Beranda dan jalur | 01, 02, 16–18, 25 | Lanjutkan Noun phrases di langkah kedua. Buka pilihan empat jalur atau lihat kunjungan pertama di layar 25. |
| Belajar | 03–05, 32–34, 36, 64, 81–84 | Daftar materi, pustaka, peta belajar dan materi terkait Grammar. |
| [Susunan kalimat](R18-susunan-kalimat.md) | 76–78 | Dari langkah ketiga atau tombol di bawah *Noun phrases*, buka Susunan, Pola waktu, dan Pertanyaan. Di ketiga layar, **Cetak** membuka pratinjau PDF di prototipe dan dialog cetak di website. **Unduh PDF** menyimpan [dua halaman A4](R18-susunan-kalimat.md#7-cetak-dan-unduh-pdf). Lanjut ke *Simple present* di layar 64. |
| Hafalan dari materi | 48–49, 66–67, 91–92 | Latih 10 kata dari Parts of speech, Noun phrases atau Susunan kalimat. Posisi latihan terpisah dari hafalan bab di Kamus. |
| Cek penguasaan | 68–69, 79–80, 93–101 | Lihat contoh soal Noun phrases. Untuk Susunan kalimat, ikuti **Cek jawaban** dan **Soal berikutnya** sampai hasil 4/5. Prototipe memperlihatkan contoh kesalahan pada soal keempat. |
| Kamus | 06–09, 75, 85–90 | Dari layar 76–77, buka *careful*, *check*, *write*, *wrote*, *written* atau *writing*. Pilih contoh **went** di Cari arti untuk melihat kata dasar **go**. Buka Per tema atau Kata saya. |
| Bab tematik | 43, 65, 73–74, 102 | Buka bab 49 dari Passive voice, bab 54 dari Simple present, bab 26 dari Noun phrases, bab 45 dari Reading for details atau bab 42 dari True, False, Not Given. |
| Cetak dan hafalan per bab | 44, 52–54, 62–63 | Pratinjau A4 dan contoh hafalan bab 01 serta bab 54. |
| Review dan Buku kesalahan | 10, 30, 35, 37, 71–72 | Ulangi kosakata atau lihat contoh latihan ulang untuk jawaban salah. |
| Tes awal | 39, 40, 57–61, 50 | Ikuti enam soal dan lihat saran materi di layar 50. |
| Rencana harian | 38, 70 | Bandingkan rencana 15 menit dan 30 menit dengan contoh target serta tanggal ujian. |
| Bank soal | 11, 12, 19, 31, 55 | Katalog, ringkasan Structure, bacaan IELTS, pengaturan dan contoh soal drilling. |
| Tes mini TOEFL ITP | 13 → 14 → 26 → 27 → 28 → 29 → 15 | Pilih **Cek jawaban**, lalu **Soal berikutnya** atau **Lihat hasil**. |
| Listening dan simulasi | 41–42, 51, 56 | Petunjuk simulasi, contoh bagian Listening, latihan A Change of Plans dan pembahasan. |
| Progres dan pengaturan | 20–24, 45–47 | Dasbor, pencarian, simpanan, profil, target harian, serta keterangan akun, data dan akses pengelola pada versi tamu. |

**Pembaruan 27 Desember 2026** — Buka contoh R18 untuk [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=76-20713), [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=76-8126) atau [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=76-33044). Prototipe memakai contoh data dari [website versi tamu](../rung/dist). Gunakan website untuk mencoba semua bab, memasukkan jawaban sendiri, memutar audio, mencetak dan menyimpan progres. Alur masuk dan penyuntingan konten dengan hak pengelola tersedia di [versi akun](R11-akun-dan-sinkronisasi.md).

## Cara memeriksa ulang

Jalankan [website lokal](../README.md). Gunakan `npm run test:pra25` untuk alur akun dan navigasi, `npm run test:pra25 -- --history` untuk memeriksa pencatatan dua sesi, dan `npm run test:r24` untuk enam profil perangkat. Tes membuat layanan akun lokal sementara.

**2 Januari 2027 · R32** — Dari Kamus pilih [Kata Saya (96)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=272-3240), lalu sunting makna (129) atau buka [pratinjau impor (130)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=300-2407). Tautan kutipan kembali ke Reading Corner.

**2 Januari 2027 · R33** — Dari [laporan arti (16)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=118-7611) atau [laporan audio (131)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=302-1678), buka nomor penerimaan (132) dan [Laporan saya (133)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=302-2092). Pengelola dapat membuka Kelola laporan (134). Layar ada untuk HP, tablet dan desktop dalam dua tema.

**2 Januari 2027 · R34** — [Dasbor pengelola (135)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=307-8) membuka Laporan (136), Tinjauan (137) dan Konten (138). Keempat layar memakai data uji dan tersedia untuk HP, tablet, dan desktop pada dua tema.

**2 Januari 2027 · R35** — Dari Belajar (02) atau Peta belajar (67–71), buka [Pelafalan (139)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=311-8) dan contoh vokal (140). Dari Paket soal (47), pilih [Latihan pelafalan (141)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=311-926), lalu mode (142). Mode Belajar (143) menuju hasil 144, Mode Tes (149) menuju hasil 150, dan keduanya menuju Progres (06). Prototipe memakai paket Pasangan bunyi sebagai contoh. Audio dan rekam-bandingkan tersedia pada build website.

**2 Januari 2027 · R36** — Paket soal (47) menuju [Latihan menulis (151)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=319-8). Dari draf (152) buka [Tinjau dan bandingkan (153)](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=319-408), lalu terima (158), tolak (159), atau batalkan koreksi. Hasil (154) terhubung ke Progres (157). Format data Academic (156), email TOEFL (160), dan surat General Training (161) punya panduan masing-masing. Semua layar tersedia pada tiga ukuran dan dua tema.
