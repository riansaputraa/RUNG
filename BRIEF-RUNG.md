# RUNG | Brief pengembangan website

**Tujuan produk** — Bantu pelajar menentukan apa yang perlu dipelajari hari ini, berlatih, memahami kesalahan, lalu melihat kemajuannya menuju ujian.

**Prioritas sebelum build** — Kerjakan [R18 Susunan kalimat dan pemilihan predikat](#r18-susunan-kalimat-dan-pemilihan-predikat) terlebih dahulu. Mulai R17 (build website dengan React dan Supabase) setelah materi dan latihan R18 selesai diuji.

**Cara mulai** — Kamu bisa menulis **“Kerjakan R18”**, **“Lanjutkan brief yang belum selesai”**, atau **“Tunjukkan sisa R18”**.

**Sebelum berganti brief** — Codex akan memperbarui checklist, menguji perubahan, lalu melakukan commit dan push ke [GitHub RUNG](https://github.com/riansaputraa/RUNG) di branch `main`. Brief berikutnya dimulai setelah hasil sebelumnya terverifikasi di GitHub.

## Daftar kerja

| Tahap | Urutan yang disarankan |
| --- | --- |
| 1 · Rapikan fondasi | [R01 Satukan website](#r01-satukan-website) → [R02 Tentukan jalur ujian](#r02-tentukan-jalur-ujian) → [R03 Periksa bank soal](#r03-periksa-bank-soal) → [R04 Uji sesi belajar](#r04-uji-sesi-belajar) |
| 2 · Bantu pelajar memperbaiki kesalahan | [R05 Peta belajar](#r05-peta-belajar) → [R06 Buku kesalahan](#r06-buku-kesalahan) → [R07 Latihan listening](#r07-latihan-listening) |
| 3 · Sesuaikan dengan kebutuhan pelajar | [R08 Tes awal](#r08-tes-awal) → [R09 Rekomendasi personal](#r09-rekomendasi-personal) → [R10 Rencana harian](#r10-rencana-harian) |
| 4 · Siapkan pengalaman ujian | [R11 Akun dan sinkronisasi](#r11-akun-dan-sinkronisasi) → [R12 Simulasi ujian](#r12-simulasi-ujian) → [R13 Dasbor kemajuan](#r13-dasbor-kemajuan) |
| 5 · Siapkan peluncuran | [R14 Pengelolaan konten](#r14-pengelolaan-konten) → [R15 Uji sebelum rilis](#r15-uji-sebelum-rilis) |
| Untuk nanti · Vocabulary | [R16 Hafalan kosakata bertingkat dan lembar cetak](#r16-hafalan-kosakata-bertingkat-dan-lembar-cetak) |
| Prioritas sebelum build · Grammar dasar | [R18 Susunan kalimat dan pemilihan predikat](#r18-susunan-kalimat-dan-pemilihan-predikat) |
| Opsional | [O01 Kosakata dari bacaan](#o01-kosakata-dari-bacaan) · [O02 Motivasi belajar](#o02-motivasi-belajar) · [O03 Tutor AI](#o03-tutor-ai) |

**Cara mencatat progres** — Centang `[x]` hanya untuk langkah yang sudah terbukti. Satu brief selesai jika seluruh kotaknya tercentang, termasuk uji terakhir. Tulis hasil uji dan tanggal di bawah brief tersebut. Kalau ada kendala, tambahkan baris **Terhambat** diikuti alasan dan cara membukanya. Jalankan `node scripts/status-brief.mjs` untuk melihat rekap dari checklist ini.

**Catatan awal · 25 Desember 2026** — Acuan desain berada di [Figma RUNG milikmu](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG). Data awal berasal dari folder [Basic English](https://drive.google.com/drive/folders/14Tb6ynJBuz6HXKJ1mlUoRjaEF48gCvz-), [Cara Vocab](https://drive.google.com/drive/folders/1Lnp7r8H_tWiLY7Ik1D4d2oNWJLNMR9Tm) dan [TOEFL–IELTS](https://drive.google.com/drive/folders/1saQydLQu1YPb3onE2UMjUbG84P-8tubS). Centang awal di bawah mencatat temuan dari berkas proyek. Pengujian pengalaman pengguna dicatat terpisah.

## 1 · Rapikan fondasi

### R01 Satukan website

**Hasil yang dicari** — Ada satu versi yang bisa dipakai untuk melanjutkan pengembangan tanpa kehilangan hasil kerja dari percakapan lain.

- [x] Kenali dua lokasi awal. Per 25 Desember 2026, `rung/dist` dan `rung-site/.sites-checkout/dist` sama-sama memuat modul latihan dan belajar. Saat diperiksa, isi `app.js`, `study.js`, `recall.js` dan beberapa berkas tampilan berbeda.
- [x] Bandingkan perubahan terbaru di kedua lokasi. Tentukan folder utama, gabungkan fitur yang masih terpisah, lalu catat cara menjalankan website. Pertahankan salinan awal sampai hasilnya teruji.
- [x] Atur pengabaian Git untuk berkas sementara, hasil ekstraksi buku, dan dependensi lokal. Periksa daftar file yang akan masuk repo, termasuk seluruh kode belajar yang dipakai.
- [x] **Uji** — Dari satu alamat, buka Belajar, Flashcard, Review, Bank Soal, dan Progres. Selesaikan satu soal, muat ulang, lalu pastikan jawaban tetap ada. Pastikan folder `tmp/` tidak ikut dalam daftar perubahan Git.

**25 Desember 2026** — Folder utama adalah [rung/dist](rung/dist/). [Panduan menjalankan website](README.md) memuat alamat lokal dan cara menguji. Kedua salinan awal tersimpan di `tmp/r01-20261225-212943/`. Pemeriksaan `git add --dry-run` mencakup seluruh kode dan aset utama serta mengecualikan berkas lokal. [Uji Chrome](tests/website.mjs) lulus pada lebar 390 dan 1366 piksel untuk lima menu, jawaban dan pembahasan setelah muat ulang, serta pemulihan data pelajaran IELTS setelah perubahan ID.

### R02 Tentukan jalur ujian

**Keputusan produk** — Pelajar dan mahasiswa bisa mulai dari Belajar umum tanpa target ujian. TOEFL ITP menjadi prioritas simulasi pertama sesuai Figma. Jalur persiapannya dimulai dengan tes mini Structure. TOEFL iBT dan IELTS menyediakan materi dan latihan tersendiri. Simulasi penuh masuk R12.

- [x] Catat siapa pengguna pertama, tujuan belajarnya, jenis ujian pertama, dan cakupan versi awal. Sediakan pilihan “Belajar umum” untuk pengguna tanpa target ujian.
- [x] Cocokkan alur di Figma dengan website. Tandai layar yang sudah berfungsi, masih berupa desain, atau perlu ditambahkan untuk belajar dan review.
- [x] **Uji** — Telusuri contoh pengguna yang belajar umum dan pengguna yang mengejar ujian. Keduanya mendapat titik awal yang jelas. Latihan iBT atau IELTS tidak dihitung sebagai hasil simulasi ITP.

**25 Desember 2026** — [Panduan empat jalur](docs/R02-jalur-belajar.md). [Uji jalur](tests/jalur.mjs) di Chrome pada lebar 390 dan 1366 piksel berhasil memulihkan tes mini dari soal kedua dan catatan Belajar umum setelah pindah jalur. Uji di 390 piksel juga memeriksa label riwayat ITP, iBT dan IELTS saat target ITP aktif. Tiga soal Structure baru menambah koleksi menjadi 13 paket dengan 123 soal.

**26 Desember 2026** — [Desain website RUNG di Figma](docs/R02-jalur-belajar.md#desain-website-di-figma) mengikuti tampilan penguin dengan 35 layar per ukuran (757, 1280 dan 390 px). Pemeriksaan Figma memastikan 105 layar tidak saling bertumpuk, 1.561 tautan prototipe mengarah ke layar tujuan dan rancangan lama sudah dihapus dari kanvas. Beranda tiap ukuran memuat Noun phrases dan Review (1). Versi tersimpan di riwayat Figma dengan judul “RUNG • Website belajar dengan penguin”.

### R03 Periksa bank soal

**Hasil yang dicari** — Pelajar bisa berlatih berulang kali pada topik yang sama dengan soal yang bervariasi, mulai dari yang paling sederhana hingga sulit. Setiap soal dapat ditelusuri ke topik, kunci, pembahasan, dan sumber yang tepat.

**Target jangka panjang** — Kembangkan koleksi secara bertahap dari **123 soal dalam 13 paket** setelah R02 hingga **10.000 soal unik dan terverifikasi** di seluruh jalur. Angka ini adalah target total bank soal. Tambahkan paket sesuai kebutuhan topik dan tingkat kesulitan.

- [x] Periksa struktur data awal di `library.js` dan `reading.js`. Ada 14 referensi dan 12 paket berisi 120 soal. Setiap soal punya pilihan yang ditunjuk kunci dan teks pembahasan.
- [x] Beri setiap soal ID tetap, label keterampilan, tingkat, jalur ujian, dan rujukan ke pelajaran yang relevan. Pertahankan kaitan dengan riwayat lama saat urutan soal berubah.
- [x] Tinjau ketepatan kunci dan penjelasan. Bedakan soal buatan sendiri, adaptasi, dan tautan sumber. Catat izin penggunaan dan pisahkan materi yang belum siap ditayangkan.
- [x] **Variasi bertingkat** — Petakan jumlah soal per topik, jalur, dan tingkat. Mulai dengan mengenali satu kata atau pola sederhana, lanjutkan ke penerapan dalam kalimat dan paragraf, lalu gabungkan beberapa petunjuk untuk menarik kesimpulan atau menganalisis kesalahan. Prioritaskan bagian yang masih kekurangan variasi.
- [x] **Perluasan bank soal** — Tambahkan soal per kelompok dengan konteks, bentuk pertanyaan, dan pilihan pengecoh yang beragam. Periksa kunci dan pembahasan sebelum menghitung soal ke target 10.000. Mengacak opsi atau sekadar mengganti nama dan angka tidak dihitung sebagai varian baru.
- [x] **Mode drilling** — Pelajar bisa memilih topik, tingkat kesulitan, dan jumlah soal per sesi. Sediakan pilihan bertahan di satu tingkat atau naik bertahap. Dahulukan soal yang belum pernah dikerjakan dan sediakan pilihan mengulang soal yang salah.
- [x] **Uji** — Periksa seluruh paket untuk ID ganda, kunci tidak valid, dan rujukan putus. Pindahkan satu soal di data uji dan pastikan pembahasan di riwayat masih cocok.
- [x] **Uji drilling** — Jalankan dua sesi pada topik dan tingkat yang sama. Pastikan soal baru diprioritaskan selama persediaan cukup, tidak ada duplikat dalam satu sesi, dan pengguna diberi tahu bila jumlah soal tersedia kurang dari yang diminta.

**25 Desember 2026** — Target 10.000 soal dan mode drilling dicatat untuk dikerjakan nanti.

**26 Desember 2026** — [Bank soal dan drilling](docs/R03-bank-soal.md) memuat 10.000 variasi dari 100 pola dan 100 konteks, terbagi rata ke 10 topik dan 5 tingkat. Kunci dan pembahasan ditinjau per pola, dengan pemeriksaan otomatis untuk seluruh variasi. Belum ada penyuntingan manual satu per satu. Sebanyak 123 soal lama tetap cocok dengan versi R02. Enam paket adaptasi (60 soal) dipisahkan untuk pratinjau lokal sambil menunggu bukti izin publikasi.

**Bukti uji** — `npm test` lulus. [Uji data](scripts/test-drill.mjs) memeriksa kunci, rujukan, keunikan, pengurutan ulang dan dua sesi 100 soal tanpa pengulangan. [Uji Chrome](tests/drilling.mjs) pada 360 dan 1366 piksel meliputi simpan dan lanjut, sesi berikutnya, stok terbatas, ulang salah hingga benar dan tingkat bertahap. Uji tambahan mengonfirmasi riwayat dan draf lama setelah soal dipindah serta akses ke tujuh paket tanpa berkas adaptasi.

**26 Desember 2026 · Pemeriksaan soal** — Salinan lokal `tmp/Katalog-Soal-RUNG.html` menampilkan soal, kunci, dan pembahasan. Di Chrome, ekspor penuh menghasilkan 10.000 ID unik dan ekspor terfilter menghasilkan 200 soal. Formulir lokal menolak kunci yang menunjuk pilihan kosong dan mengunduh draf JSON. Impor dan penerbitan melalui akun admin tetap terbuka di R14.

### R04 Uji sesi belajar

**Hasil yang dicari** — Pelajar bisa membaca materi, mengingat kosakata, berlatih, lalu kembali ke sesi yang tertunda.

- [x] Inventarisasi 19 pelajaran dan 100 kartu dalam 10 kelompok di `lessons.js` dan `vocab.js`. Logika pengulangan di `recall.js` memakai jeda 1, 3, 7, 14, dan 30 hari.
- [x] Periksa kaitan materi, kartu, dan latihan. Untuk materi tanpa paket yang cocok, sediakan langkah berikutnya yang relevan. Uji catatan, simpan materi, dan kartu buatan sendiri.
- [x] **Uji** — Buka Simple Present, tulis catatan, tandai satu kata “Belum hafal” dan satu “Hafal”, lalu keluar di tengah latihan. Sesudah halaman dimuat ulang, periksa catatan, posisi soal, dan antrean review hari ini serta besok.

**25 Desember 2026** — [Uji Chrome](tests/belajar.mjs) pada lebar 360 dan 1280 piksel berhasil memulihkan catatan Simple Present, soal kedua, dan posisi kartu ketiga. Saat tanggal dimajukan sehari, antrean berubah dari satu kata (borrow) menjadi dua (borrow dan lend). Tautan 19 pelajaran, 100 kartu, pembuatan dan penghapusan kartu pribadi, serta penghitungan skor 12 paket sudah diuji. Jalankan `npm test` saat server lokal aktif untuk mengulangi pemeriksaan data dan alur belajar.

## 2 · Bantu pelajar memperbaiki kesalahan

### R05 Peta belajar

**Hasil yang dicari** — Pemula tahu harus mulai dari mana dan dapat melanjutkan tanpa memilih ulang materi setiap kali masuk.

- [x] Susun pelajaran yang tersedia menjadi urutan bertahap. Contoh jalur awal adalah Parts of Speech → Noun Phrases → Simple Present → latihan kalimat.
- [x] Tampilkan tujuan, syarat penguasaan, posisi saat ini, dan tombol “Lanjut belajar”. Bedakan materi yang baru dibaca dari materi yang sudah dikuasai lewat latihan.
- [x] **Uji** — Pengguna baru melihat langkah pertama. Setelah menyelesaikannya dan membuka ulang website, pengguna melihat langkah berikutnya dan tetap bisa mengulang materi sebelumnya.

**25 Desember 2026** — Di Chrome, setelah Parts of Speech ditandai sudah paham dan beranda dimuat ulang, Noun Phrases ditawarkan sebagai pelajaran berikutnya. Parts of Speech tetap dapat dibuka. Saat itu status materi masih berdasarkan penilaian pelajar sendiri.

**26 Desember 2026** — [Peta belajar](docs/R05-peta-belajar.md) menampilkan tujuan, posisi dan tombol “Lanjut belajar” untuk empat jalur. Ada 19 materi dengan cek lima soal. Penilaian diri mencatat bacaan. Penguasaan memerlukan minimal 4 jawaban benar dari 5 soal berbeda terakhir pada materi yang sama dalam sesi selesai.

**Bukti uji** — `npm test` lulus, termasuk 12 tes data. [Uji Chrome](tests/peta.mjs) pada 360 dan 1280 piksel membedakan hasil 3/5 dan 4/5, memulihkan cek tertunda setelah berganti jalur dan memuat ulang, serta membuka ulang materi dengan catatan tetap utuh. Riwayat tantangan harian dan drilling lama mengisi peta tanpa mengubah status baca. [Uji data](scripts/test-peta.mjs) memastikan semua materi bisa diuji tanpa paket adaptasi.

### R06 Buku kesalahan

**Hasil yang dicari** — Pelajar bisa memperbaiki soal yang salah tanpa mengulang seluruh paket.

- [x] Periksa cara “Bahas lagi” memilih percobaan terakhir di `study.js`. Pengelompokan menurut ID soal dan riwayat percobaan kini ada di `mistakes.js`.
- [x] Tambahkan filter topik, jumlah percobaan, tautan ke materi yang sesuai, dan tombol “Latih yang salah”. Simpan hasil latihan ulang tanpa menimpa jawaban awal.
- [x] **Uji** — Salah dua kali pada soal yang sama menghasilkan satu entri. Setelah dijawab benar, soal keluar dari antrean aktif dan riwayatnya tetap bisa dibuka. Uji juga keadaan tanpa kesalahan.

**26 Desember 2026** — [Buku kesalahan](docs/R06-buku-kesalahan.md) bisa dibuka dari Review dan Progres. Pelajar bisa mengulang satu soal atau hingga 10 soal di halaman yang dipilih. Hasil masuk ke riwayat, peta belajar, dan antrean drilling yang sesuai.

**Bukti uji** — `npm test` lulus, termasuk 16 tes data. [Uji Chrome](tests/kesalahan.mjs) pada 360 dan 1280 piksel mengonfirmasi dua jawaban salah menjadi satu entri. Jawaban benar ketiga memindahkannya ke “Sudah diperbaiki” dan skor awal 50% tetap terbaca setelah muat ulang. Uji tambahan mencakup keadaan kosong, sesi campuran dengan bacaan, serta 21 soal dalam tiga halaman dan draf yang tetap utuh saat pergantian sesi dibatalkan.

### R07 Latihan listening

**Hasil yang dicari** — Pelajar dapat mendengar percakapan, menjawab soal, dan menemukan bagian audio yang menjelaskan jawabannya.

- [x] Siapkan satu paket percobaan dengan audio yang boleh digunakan, transkrip, soal, kunci, pembahasan, dan penanda waktu bagian penting.
- [x] Sediakan putar ulang, kontrol kecepatan, dan transkrip untuk latihan. Pisahkan aturan audio simulasi sesuai jalur ujian yang dipilih di R02.
- [x] **Uji** — Coba di HP dan laptop. Putar audio, jawab, lalu dengarkan ulang bagian terkait. Saat audio gagal dimuat, pengguna bisa mencoba lagi tanpa kehilangan jawaban.

**26 Desember 2026** — [A Change of Plans](docs/R07-listening.md) tersedia dari Beranda dan Bank Soal. Rekaman orisinal sekitar 34 detik memiliki enam baris transkrip dan lima soal dengan cuplikan bukti. Keempat jalur memakai mode latihan. Aturan audio simulasi tiap ujian tetap terpisah dan menunggu verifikasi R12.

**Bukti uji** — `npm test` lulus, termasuk 18 tes data. [Uji Chrome](tests/listening.mjs) pada emulasi HP 360 × 800 dan tampilan laptop 1280 × 850 memutar kelima cuplikan, memulihkan audio tanpa kehilangan pilihan atau pembahasan, dan mengulang jawaban salah tanpa mengubah skor awal 80%. Uji tambahan dari berkas lokal pada 390 piksel dengan jalur ITP aktif mencatat hasil sebagai latihan listening dan tidak mengubah penguasaan materi.

## 3 · Sesuaikan dengan kebutuhan pelajar

### R08 Tes awal

**Hasil yang dicari** — Pengguna memperoleh saran awal tanpa harus menjalani simulasi penuh.

- [x] Buat tes singkat yang dapat dilewati. Pilih soal dari beberapa keterampilan yang tersedia di jalur pengguna dan simpan hasil per keterampilan.
- [x] Tampilkan alasan saran awal serta bagian yang belum cukup diuji. Hubungkan hasilnya ke satu titik di peta belajar. Izinkan tes ulang.
- [x] **Uji** — Coba pengguna yang melewati tes, pengguna yang kesulitan grammar, dan pengguna yang kesulitan membaca. Periksa perbedaan langkah pertama. Hasil tes singkat tidak diberi label skor ujian resmi.

**26 Desember 2026** — [Tes awal](docs/R08-tes-awal.md) menyediakan dua versi berisi enam soal untuk tiap jalur. Hasil menjelaskan satu saran materi di peta, mencatat jawaban per keterampilan dan menandai bagian yang kurang diuji. Draf dan riwayat tes tersimpan terpisah per jalur tanpa mengubah penguasaan materi.

**Bukti uji** — `npm test` lulus, termasuk 22 tes data. [Uji Chrome](tests/placement.mjs) pada emulasi HP 360 piksel dan tampilan laptop 1280 piksel memeriksa empat jalur, pemulihan draf dan tes ulang. Di Belajar umum, melewati tes mempertahankan Parts of speech. Dua hasil 4 dari 6 mengarah ke Simple present untuk kesulitan grammar dan Words in context untuk kesulitan membaca. Uji tambahan di 320 piksel memakai papan ketik untuk menyelesaikan tes IELTS tanpa paket adaptasi, dengan semua jawaban benar lalu semua soal dilewati.

### R09 Rekomendasi personal

**Hasil yang dicari** — Seusai latihan, RUNG menawarkan satu tindakan yang relevan dan menjelaskan alasannya.

- [x] Gunakan hasil tes awal, kesalahan terbaru, dan jadwal review. Jika datanya belum cukup, gunakan peta belajar. Sediakan pilihan untuk mengganti rekomendasi.
- [x] Hubungkan saran ke pelajaran dan latihan yang tepat. Contoh untuk kesalahan “She study” adalah materi Simple Present dan latihan perubahan kata kerja untuk subjek tunggal.
- [x] **Uji** — Buat dua riwayat dengan nilai total sama dan kelemahan berbeda. Pastikan sarannya berbeda. Setelah pengguna memperbaiki kelemahannya, perbarui saran.

**26 Desember 2026** — [Saran untukmu](docs/R09-rekomendasi.md) muncul sesudah latihan dan di Beranda. Kartu menjelaskan satu langkah berdasarkan kesalahan aktif dari lima sesi terakhir, jadwal review, hasil tes awal atau posisi peta. Pelajar bisa mengganti saran dan melanjutkan latihan fokus tanpa menimpa draf Buku kesalahan.

**Bukti uji** — `npm test` lulus, termasuk 26 tes data. [Uji Chrome](tests/recommendations.mjs) pada emulasi HP 360 piksel dan tampilan laptop 1280 piksel membedakan dua hasil 50% menjadi Simple present dan Everyday vocabulary. Tiga jawaban benar mengganti saran kata kerja tunggal tanpa mengubah skor awal. Uji juga mencakup pergantian saran, draf, review materi dan kartu, tes awal, serta listening. Uji tambahan di 390 piksel memulihkan teks bacaan lintas jalur dan memeriksa riwayat dengan papan ketik.

### R10 Rencana harian

**Hasil yang dicari** — Pengguna tahu kegiatan hari ini, durasinya, dan apa yang masih tersisa.

- [x] Identifikasi target jumlah soal serta tantangan harian yang sudah tersedia di `app.js`.
- [x] Tambahkan pilihan waktu belajar, target skor sesuai jalur, dan tanggal ujian opsional. Susun agenda dari review yang jatuh tempo, materi, dan latihan prioritas.
- [x] Buat tombol untuk melanjutkan aktivitas. Sinkronkan centang dengan hasil aktual dan tampilkan hitung mundur bila tanggal diisi.
- [x] **Uji** — Untuk pilihan 15 menit, jumlah estimasi kegiatan maksimal 15 menit. Ubah menjadi 30 menit, pastikan pekerjaan yang sudah selesai tetap tercatat. Coba juga tanpa tanggal ujian.

**26 Desember 2026** — [Rencana harian](docs/R10-rencana-harian.md) tersedia di Beranda dan Progres. Pelajar dapat memilih 15, 30 atau 45 menit, mengatur target dan tanggal ujian per jalur, serta melanjutkan kegiatan. Centang mengikuti penilaian materi, kartu dan hasil latihan hari itu.

**Bukti uji** — `npm test` lulus dengan 30 tes data dan seluruh uji Chrome. [Uji R10](tests/rencana.mjs) di 360 dan 1280 piksel memeriksa agenda 15 menit tanpa tanggal, perubahan ke 30 menit dengan centang tetap ada, melanjutkan soal kedua, empat jalur, hitung mundur, pembatalan penilaian kartu dan latihan fokus. Uji tambahan melewati pergantian tahun di zona Asia/Jakarta dan memeriksa lebar 320–1366 piksel.

## 4 · Siapkan pengalaman ujian

### R11 Akun dan sinkronisasi

**Hasil yang dicari** — Pelajar bisa mencoba sebagai tamu, lalu membawa progres ke perangkat lain saat membuat akun.

- [x] Petakan data lokal `rung.learn.v1` dan `rung.study.v1`. Tentukan data akun, riwayat, kartu, catatan, dan target yang perlu disimpan.
- [x] Sediakan masuk, keluar, pemulihan akses, dan pilihan menggabungkan progres tamu. Jelaskan apa yang belum tersimpan saat koneksi terputus.
- [x] **Uji** — Buat catatan dan selesaikan latihan sebagai tamu. Masuk di dua perangkat dan cek data muncul sekali. Setelah berganti akun, data akun pertama tidak tampil.

**26 Desember 2026** — [Pemetaan dan panduan akun](docs/R11-akun-dan-sinkronisasi.md) mencakup tiga penyimpanan lokal termasuk drilling. Halaman akun React memakai kode email Supabase Auth. [Migrasi PostgreSQL](supabase/migrations/202612260001_r11_progress.sql) membatasi akses per pengguna. Data tamu dipindahkan atas pilihan pengguna setelah konfirmasi penyimpanan. Perubahan luring ditandai dan dikirim saat tersambung lagi.

**Bukti uji** — `npm test` lulus dengan 35 tes data dan seluruh uji Chrome. `npm run test:account` lulus menggunakan Supabase Auth, PostgREST, PostgreSQL dan email uji lokal. [Dua profil Chrome terisolasi](tests/account-browser.mjs) menyimulasikan laptop 1280 piksel dan HP 360 piksel. Catatan dan satu hasil latihan tamu muncul sekali. Pengujian juga mencakup luring saat penggabungan, pemulihan akses, perubahan di kedua profil dan pergantian akun. Build akun lulus. Proyek daring, pengiriman email publik dan dua perangkat fisik belum diuji.

### R12 Simulasi ujian

**Hasil yang dicari** — Pengguna bisa mengikuti simulasi sesuai jalur pilihannya dan memahami hasilnya.

- [x] Cocokkan bagian ujian, jumlah soal, waktu, navigasi, audio, dan metode penilaian dengan acuan resmi untuk format yang dipilih. Catat sumber dan tanggal pemeriksaan.
- [x] Bangun halaman petunjuk, timer per bagian, penyimpanan jawaban, penanda ragu, dan konfirmasi akhir sesuai aturan. Tampilkan pembahasan setelah sesi selesai.
- [x] **Uji** — Jalankan satu sesi hingga selesai. Uji juga muat ulang dan waktu habis. Waktu tidak bertambah, hasil hanya tercatat sekali, dan skor latihan dibedakan dari estimasi skor ujian.

**26 Desember 2026** — [Simulasi TOEFL ITP Level 1 dan acuan ETS](docs/R12-simulasi-itp.md) tersedia di Bank Soal dan Beranda ITP. Paket 01 berisi 140 soal orisinal selama 115 menit termasuk audio sintetis sekali putar. Timer tetap berjalan saat halaman ditutup. Pembahasan, jumlah benar dan akurasi ditampilkan setelah sesi selesai. Riwayat terpisah dari latihan. Belum ada estimasi skala ITP karena paket belum melalui penyetaraan statistik.

**Bukti uji** — `npm test` lulus dengan 39 tes data dan seluruh uji Chrome. [Uji simulasi](tests/itp.mjs) di 360 dan 1280 piksel dengan jam dipercepat mencatat 139 dari 140 benar untuk satu jawaban sengaja salah. Uji mencakup kegagalan dan pemulihan MP3, penanda ragu, muat ulang, batas waktu tiga bagian, konfirmasi dan satu hasil per sesi. `npm run test:account` juga lulus untuk pemulihan jawaban, tanda ragu dan batas waktu yang sama di profil Chrome kedua.

### R13 Dasbor kemajuan

**Hasil yang dicari** — Pengguna tahu keterampilan yang berkembang dan topik yang masih perlu latihan.

- [x] Temukan riwayat paket, rerata nilai, dan jumlah jawaban di fungsi `progress()` dalam `app.js`.
- [x] Tampilkan perubahan per keterampilan, jumlah soal yang mendasari persentase, target, dan tautan ke latihan berikutnya. Pisahkan latihan, tes awal, dan simulasi per format.
- [x] **Uji** — Untuk hasil 3 dari 5 lalu 4 dari 5 pada topik yang sama, tampilkan 60% lalu 80%. Topik tanpa data tampil sebagai “Belum diuji”. Cocokkan angka dengan riwayat.

**26 Desember 2026** — [Dasbor kemajuan](docs/R13-dasbor-kemajuan.md) di Progres menampilkan hingga lima sesi terakhir per keterampilan atau topik, jumlah benar, perubahan akurasi, target dan latihan berikutnya. Latihan dan tes awal dapat difilter per jalur. Simulasi TOEFL ITP menampilkan hasil per bagian tanpa konversi ke skor ujian.

**Bukti uji** — [Uji Chrome](tests/dashboard.mjs) di 360 dan 1280 piksel mencocokkan dua sesi Parts of speech dengan riwayat setelah muat ulang. Grafik menampilkan 3/5 lalu 4/5, 60% lalu 80%, kenaikan 20 poin dan target 80% tercapai. Topik kosong menampilkan “Belum diuji”. `npm test` dan `npm run test:account` lulus. Uji ulang 44 tes data mencakup [cek penguasaan lama dengan soal dari dua paket](scripts/test-dashboard.mjs). Tampilan diperiksa pada 11 lebar layar dari 320 sampai 1366 piksel.

## 5 · Siapkan peluncuran

### R14 Pengelolaan konten

**Hasil yang dicari** — Pengelola dapat menambah materi dan soal tanpa menyunting kode website.

- [x] Sediakan akses pengelola, formulir soal dan audio, templat impor, pratinjau, serta status draf, terbit, dan arsip. Simpan sumber serta catatan peninjauan.
- [x] Tampilkan kesalahan impor per baris. Cegah ID ganda dan kunci kosong. Simpan versi soal yang dipakai pada percobaan sebelumnya.
- [x] **Uji** — Impor paket contoh yang berisi satu baris bermasalah. Perbaiki lewat pratinjau dan terbitkan ke lingkungan uji. Pastikan akun pelajar hanya melihat konten terbit dan tidak bisa menyuntingnya.

**26 Desember 2026** — [Kelola konten](docs/R14-pengelolaan-konten.md) tersedia di versi akun melalui React dan Supabase. Pengelola bisa membuat bacaan atau paket soal, menambahkan alamat audio dan transkrip, mengimpor JSON, memeriksa pratinjau, menerbitkan dan mengarsipkan. Sesi menyimpan salinan versi saat dimulai. Demo lokal dijalankan dengan `npm run demo:content`. Penerapan ke proyek daring dilakukan terpisah.

**Bukti uji** — `npm test` lulus dengan 48 tes data dan seluruh uji Chrome. `npm run test:account` lulus di PostgreSQL, Supabase Auth dan PostgREST lokal. [Uji dua akun](tests/content-browser.mjs) di 1280 dan 360 piksel memperbaiki kunci kosong baris kedua, memutar audio, menerbitkan paket dan bacaan mandiri, serta memeriksa penolakan ID ganda dan revisi kedaluwarsa. Server menolak akses draf dan penyuntingan oleh pelajar. Setelah pengarsipan, sesi v4 dapat diselesaikan dengan nilai 100% dan pembahasan v2 tetap menunjukkan 50%.

### R15 Uji sebelum rilis

**Hasil yang dicari** — Tersedia versi yang siap ditinjau dan catatan keputusan rilis.

- [x] Jalankan alur pertama kali masuk → belajar → salah menjawab → review → latihan ulang → progres di HP dan laptop. Periksa navigasi papan ketik, teks panjang, audio, serta keadaan kosong dan gagal memuat.
- [x] Tinjau daftar materi yang boleh ditayangkan, tautan Drive, informasi penyimpanan data, dan isi repo. Catat masalah yang masih menghalangi peluncuran.
- [x] **Uji** — Jalankan versi pratinjau dari salinan bersih, verifikasi alur utama, dan catat cara kembali ke versi sebelumnya. Simpan hasil pengujian dan keputusan siap atau tunda. Publikasi dilakukan terpisah.

**26 Desember 2026** — [Laporan R15 dan cara kembali ke versi sebelumnya](docs/R15-uji-sebelum-rilis.md). **Versi tamu siap secara teknis. Tunda rilis dengan akun** hingga konfigurasi Supabase tujuan diuji. Keempat aset visual dibuat untuk RUNG dan asalnya sudah dicatat. Persetujuan penggunaan aset dan publikasi tetap terpisah. Enam paket adaptasi dan 17 tautan Drive dikeluarkan dari pratinjau.

**Bukti uji** — Dari ekspor Git bersih, `npm run test:preview` lulus di Chrome dengan emulasi layar sentuh 360 piksel dan layar laptop 1280 piksel. Catatan 2.993 karakter, latihan 4/5, koreksi 1/1 dan Progres tetap sesuai setelah muat ulang. Uji mencakup papan ketik, kondisi kosong, kegagalan MP3 dan skrip, serta pemulihan. `npm test` lulus dengan 48 tes data dan seluruh uji Chrome. `npm run test:account` lulus pada layanan lokal. Tidak ada publikasi.

**Uji lanjutan 26 Desember 2026** — Keempat aset lolos pemeriksaan SHA-256 dan 54 berkas ZIP cocok dengan pratinjau. `npm run test:rollback` lulus pada kedua ukuran layar. Saat berpindah R15 → R14 → R15, catatan, draf, skor dan riwayat paket yang tidak lagi ditampilkan tetap tersimpan.

## Untuk nanti · Vocabulary

### R16 Hafalan kosakata bertingkat dan lembar cetak

**Hasil yang dicari** — Pelajar bisa melihat seluruh kosakata RUNG dari yang paling mudah sampai yang paling sulit, menghafal satu kata setiap kali, lalu melanjutkan di kertas dengan urutan yang sama.

- [x] **Semua kosakata** — Satukan kata dan frasa dari semua tema di menu Kamus. Tampilkan arti bahasa Indonesia dan tingkat kesulitan jika tersedia. Sediakan bab dari Pre-basic sampai Advanced dan simpan koleksi pribadi di Kata saya.
- [x] **Hafal satu per satu** — Mulai dari kata pilihan atau posisi terakhir. Tampilkan satu kata, sembunyikan artinya sampai pelajar siap, lalu buka arti dan contoh kalimat. Hubungkan “Sudah hafal” dan “Belum hafal” ke jadwal Review yang ada. Simpan posisi dan tampilkan progres per bab atau koleksi pribadi.
- [x] **Cetak kosakata** — Sediakan pratinjau sebelum mencetak atau menyimpan PDF. Pelajar bisa mencetak satu bab, satu seri, semua bab atau koleksi pribadi. Untuk kata pribadi, sediakan filter kata yang belum hafal. Pertahankan nomor dan urutan kata agar pelajar mudah berpindah antara layar dan kertas.
- [x] **Desain lembar hafalan** — Gunakan A4 tegak dengan judul “Kata saya”, ruang tanggal, dan nomor halaman untuk koleksi pribadi. Gunakan huruf yang jelas, aksen ungu khas RUNG yang hemat tinta, serta garis tipis antarkata. Letakkan kata Inggris di kiri dan arti di kanan agar kolom arti bisa ditutup atau dilipat saat menguji ingatan. Sediakan kotak centang “Hafal” dan ruang untuk menulis. Ulangi kepala tabel di tiap halaman dan jaga setiap entri tetap utuh.
- [x] **Uji** — Cocokkan isi Kamus dengan kata dari semua bab dan pelajaran. Berhenti di tengah sesi, buka kembali, lalu pastikan posisi dan status hafalan tersimpan. Coba cetak daftar beberapa halaman dalam warna dan hitam putih. Pastikan urutan sesuai pilihan, teks panjang tidak terpotong, dan kolom arti bisa ditutup tanpa menutupi kata Inggris.

- [x] **Lembar per tema dan kamus** — Gabungkan Verb (V1, V2, V3, V-ing), Noun, Adjective dan Adverb pada satu lembar per bab. Tampilkan arti dan pelafalan, lalu perluas sumber Inggris–Indonesia.
- [x] **Perluasan tema dan pencarian** — Sediakan ratusan bab dari Pre-basic sampai Advanced. Uji setiap kata dan frasa dari bab, kartu dan skenario latihan di kamus dari kedua arah.
- [x] **Target 250.000 kata dan frasa Inggris unik** — Tinjau padanan bermakna ganda, lalu masukkan sumber dwibahasa tambahan yang boleh dibagikan. Hitung hanya entri baru setelah duplikat dan bentuk turunan dipisahkan.
- [x] **Kamus di menu utama** — Ganti Flashcard dengan Kamus di HP dan desktop. Buka Cari arti secara langsung dan sediakan Per tema serta Kata saya. Pertahankan kata pribadi, progres hafalan, jadwal Review dan akses dari tautan lama.

**27 Desember 2026 · Figma** — [Panduan 75 layar per ukuran](docs/R02-jalur-belajar.md#desain-website-di-figma) sesuai [website tamu 8a64a15](https://github.com/riansaputraa/RUNG/commit/8a64a15e8a04611da2b1474772a4eda7c1562976). Pemeriksaan pada 390, 757 dan 1280 px mencakup 225 layar tanpa tumpang tindih, 3.353 tujuan klik, menu Kamus dan contoh tautan materi ke bab 26, 42, 45 dan 54. Prototipe menggunakan data contoh. Versi tersimpan di riwayat Figma dengan judul “RUNG • Kamus dan alur belajar hingga R16”.

**27 Desember 2026 · Perbaikan Per tema** — Tautan Kamus dari materi dan latihan membuka lembar bab. Sepuluh tautan topik lama juga mengarah ke bab terkait, termasuk `#kamus/topik/daily` ke bab 54. Latihan 10 kata tetap tersedia di Belajar dengan posisi tersendiri. [Uji Kamus](tests/vocabulary.mjs) lulus pada 360 dan 1280 piksel untuk keempat kelompok kata, tautan cetak, posisi *remind* di kata ke-10 saat 0 kata hafal, dan pengulangan sesi. Uji Belajar, pratinjau dan sinkronisasi dua perangkat juga lulus.

**27 Desember 2026 · Penyederhanaan Kamus** — Sesuai permintaan pengguna, hapus Daftar A1–C2 dari navigasi dan pratinjau cetak. Tautan daftar lama membuka Cari arti. Label kesulitan tetap tersedia per kata. `npm run test:vocabulary -- --pdf` dan `npm run test:workbook` lulus pada 360 dan 1280 piksel, termasuk tiga tab, 200 bab, cetak kata pribadi, tautan lama dan Review. `npm run test:account` dan `npm run test:preview` lulus. Setelah dimuat ulang, tab Kamus tetap di bab 7 dengan tombol Lanjut hafalan.

**27 Desember 2026 · Navigasi** — [Kamus](docs/R16-kamus.md) menggantikan halaman Flashcard. `npm test` dan `npm run test:account` lulus, termasuk navigasi pada layar kecil dan besar, pengalihan tautan lama, simpan dan hapus kata pribadi, Review lintas hari serta sinkronisasi dua perangkat. Uji pratinjau, kosakata, lembar tematik dan kamus juga lulus. Chrome memeriksa 15.238 pencarian materi pada masing-masing lebar 360 dan 1280 piksel.

**27 Desember 2026** — [Kamus](docs/R16-kamus.md) memuat 250.000 entri Inggris unik, terdiri dari 41.658 kata dan 208.342 frasa. Ada 220.849 padanan Indonesia dan 33.051 bentuk turunan tambahan yang bisa dicari. Sebanyak 177.896 kolokasi dari Wikimedia, WikiMatrix dan ParaCrawl diberi label otomatis beserta sumbernya. Ada 138 contoh per arti, termasuk untuk *bank*, *lie* dan *make sense*. Padanan otomatis belum seluruhnya ditinjau manual.

**Bukti uji kamus** — `npm run test:dictionary` lulus untuk 355.792 pencarian kolokasi dua arah, pemisahan bentuk turunan dan 138 contoh. `npm test` lulus. Setelah penyaringan akhir, `npm run test:preview`, `npm run test:workbook` dan `npm run test:account` lulus. Chrome pada lebar 360 dan 1280 piksel memeriksa kembali 15.238 pencarian materi per ukuran. Saat berkas kolokasi gagal dimuat, 72.104 entri dasar tetap tersedia. Tombol Coba lagi memulihkan indeks penuh.

**Bukti perluasan** — Dari 200 bab tersedia 40 bab per tingkat, 5.000 baris latihan dengan 2.420 kata dan frasa Inggris berbeda, serta 11.000 pelafalan. Pada 360 dan 1280 piksel, `npm run test:workbook -- --pdf` lulus dengan 15.238 pemeriksaan pencarian per ukuran, mencakup semua bab, 100 kartu, 100 situasi latihan dan contoh pelajaran. Kedua PDF berisi 200 halaman A4 mendatar. `npm run test:preview` dan `npm run test:account` lulus.

**26 Desember 2026** — [Hafalan kosakata dan lembar cetak](docs/R16-hafalan-kosakata.md) awalnya tersedia dari Flashcard dan Belajar. Ada 100 kartu dari 10 tema dengan perkiraan tingkat RUNG dari A1 sampai C2. Kata pribadi berada di “Belum ditentukan”. Penilaian terhubung ke Review, posisi tersimpan per pilihan tingkat.

**Tambahan 26 Desember 2026** — 50 bab, 1.250 entri tematik, 1.208 bentuk Inggris berbeda dan 2.750 pelafalan. Kamus menghubungkan 38.085 kelompok makna Inggris–Indonesia. `npm run test:workbook -- --pdf` lulus pada 360 dan 1280 piksel. Kedua PDF memuat 50 halaman A4 mendatar, masing-masing dengan empat kelompok kata lengkap. Uji akun lokal melanjutkan hafalan bab pertama di perangkat kedua.

**Bukti uji** — `npm test` lulus dengan 50 tes data dan rangkaian Chrome. Pada lebar 360 dan 1280 piksel, `npm run test:vocabulary` memeriksa pencarian, posisi terakhir, penilaian, Review dan filter cetak. `npm run test:account` memverifikasi kelanjutan sesi di perangkat kedua pada Supabase lokal. Dua PDF A4 masing-masing 9 halaman, warna dan hitam putih, cocok dengan semua nomor, kata dan arti. Garis lipat memisahkan kedua kolom. Uji kartu pribadi 70 dan 100 karakter lulus. Pengujian cetak memakai PDF, tanpa printer fisik.

## Prioritas sebelum build · Grammar dasar

### R18 Susunan kalimat dan pemilihan predikat

**Letak materi** — Belajar → Belajar umum → Grammar. Sisipkan setelah *Noun phrases* dan sebelum *Simple present* di [Peta belajar R05](docs/R05-peta-belajar.md). Pelajar mulai dengan menyusun kalimat, kemudian mempelajari tiap tense lebih dalam di materi yang sudah ada.

**Hasil yang dicari** — Dari satu situasi, pelajar bisa menentukan siapa atau apa yang dibicarakan, memilih predikat sesuai makna dan waktu, lalu mengubah pernyataan menjadi pertanyaan. Gunakan [rancangan materi dari dua lembar catatan](docs/R18-susunan-kalimat.md) sebagai acuan.

- [x] Petakan isi kedua lembar ke Grammar dasar. Siapkan pola, contoh, tabel dan draf cek penguasaan.
- [ ] **Susunan kalimat** — Tambahkan pelajaran setelah *Noun phrases*. Bahas subjek, predikat, objek, pelengkap, keterangan, pernyataan, pertanyaan ya/tidak, serta pertanyaan yang menanyakan subjek atau unsur lain.
- [ ] **Pemilihan predikat** — Pandu pelajar memilih kosakata, membedakan *be* + pelengkap dari verba utama, menentukan aktif atau pasif jika sesuai, lalu memilih waktu, bentuk kata kerja, dan kata bantu. Tautkan bentuk V1, V2, V3, dan V-ing ke Kamus.
- [ ] **Tabel perbandingan** — Sajikan empat pola *be* dan enam pasang pola aktif–pasif beserta situasi dan contoh. Hubungkan dengan materi *Simple present*, *Simple past & present perfect*, *Future forms*, *Present continuous*, dan *Passive voice*. Jelaskan *present perfect continuous* serta bentuk pasifnya yang jarang dipakai.
- [ ] **Latihan** — Masukkan lima soal berbeda dengan kunci dan pembahasan. Gunakan aturan penguasaan R05 dan hubungkan hasilnya ke Review, Buku kesalahan, dan Progres.
- [ ] **Uji** — Dari *Noun phrases*, buka materi baru lalu lanjut ke *Simple present*. Cek perbedaan *Who called you?* dan *Who did you call?*, perubahan aktif ke pasif dengan waktu yang sama, serta penggunaan *do/does/did*. Uji skor 4/5 dan pemulihan catatan serta progres setelah muat ulang. Periksa tabel di HP, tablet, dan desktop, lalu sinkronkan layar dan tautan prototipe Figma yang berubah.

**27 Desember 2026 · Perencanaan** — Kedua lembar catatan sudah dipetakan ke [rancangan R18](docs/R18-susunan-kalimat.md) dan dicocokkan dengan [urutan materi](rung/dist/lessons.js). Draf mencakup empat pola *be*, enam pasangan aktif–pasif, dan lima soal beserta pembahasan. Hasil `node scripts/status-brief.mjs --daftar` menempatkan R18 sebagai pekerjaan berikutnya. Materi belum dipasang di website.

## Opsional · Setelah alur utama stabil

### O01 Kosakata dari bacaan

- [ ] Izinkan pelajar menyorot kata atau frasa, melihat arti sesuai konteks, menandai soal, dan menyimpan kutipan ke kartu pribadi beserta sumbernya.
- [ ] **Uji** — Simpan “by heart” dua kali. Hanya satu kartu baru muncul. Buka kembali konteks asal dan pastikan posisi membaca tetap tersimpan.

### O02 Motivasi belajar

- [ ] Kembangkan catatan hari aktif yang sudah ada dengan pencapaian dan target mingguan. Jadikan papan peringkat serta pengingat untuk pelajar sebagai pilihan pribadi.
- [ ] **Uji** — Mengulang pemuatan hasil tidak menambah poin. Pengguna yang tidak ikut peringkat tetap bisa mengakses semua materi dan tidak muncul di daftar publik.

### O03 Tutor AI

- [ ] Mulai dari satu fungsi “Jelaskan lagi” berdasarkan soal, kunci, dan sumber yang telah ditinjau. Jelaskan data yang dipakai. Catat speaking dan writing sebagai kemungkinan perluasan.
- [ ] **Uji** — Bandingkan penjelasan dengan kunci yang telah diperiksa. Bila referensi kurang atau layanan gagal, pembahasan asli tetap tersedia dan nilai tidak berubah.
