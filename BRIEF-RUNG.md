# RUNG | Brief pengembangan website

**Tujuan produk** — Bantu pelajar menentukan apa yang perlu dipelajari hari ini, berlatih, memahami kesalahan, lalu melihat kemajuannya menuju ujian.

**Prioritas berikutnya** — [R37 Speaking Practice](#r37-speaking-practice).

**Cara mulai** — Kamu bisa menulis **“Kerjakan R37”**, **“Lanjutkan brief yang belum selesai”**, atau **“Tunjukkan sisa R37”**.

**Sebelum berganti brief** — Codex akan memperbarui checklist, menguji perubahan, lalu melakukan commit dan push ke [GitHub RUNG](https://github.com/riansaputraa/RUNG) di branch `main`. Brief berikutnya dimulai setelah hasil sebelumnya terverifikasi di GitHub.

## Daftar kerja

| Tahap | Urutan yang disarankan |
| --- | --- |
| 1 · Rapikan fondasi | [R01 Satukan website](#r01-satukan-website) → [R02 Tentukan jalur ujian](#r02-tentukan-jalur-ujian) → [R03 Periksa bank soal](#r03-periksa-bank-soal) → [R04 Uji sesi belajar](#r04-uji-sesi-belajar) |
| 2 · Bantu pelajar memperbaiki kesalahan | [R05 Peta belajar](#r05-peta-belajar) → [R06 Buku kesalahan](#r06-buku-kesalahan) → [R07 Latihan listening](#r07-latihan-listening) |
| 3 · Sesuaikan dengan kebutuhan pelajar | [R08 Tes awal](#r08-tes-awal) → [R09 Rekomendasi personal](#r09-rekomendasi-personal) → [R10 Rencana harian](#r10-rencana-harian) |
| 4 · Siapkan pengalaman ujian | [R11 Akun dan sinkronisasi](#r11-akun-dan-sinkronisasi) → [R12 Simulasi ujian](#r12-simulasi-ujian) → [R13 Dasbor kemajuan](#r13-dasbor-kemajuan) |
| 5 · Siapkan peluncuran | [R14 Pengelolaan konten](#r14-pengelolaan-konten) → [R15 Uji sebelum rilis](#r15-uji-sebelum-rilis) |
| 6 · Kamus dan kosakata | [R16 Hafalan kosakata bertingkat dan lembar cetak](#r16-hafalan-kosakata-bertingkat-dan-lembar-cetak) |
| Prioritas sebelum build · Grammar dasar | [R18 Susunan kalimat dan pemilihan predikat](#r18-susunan-kalimat-dan-pemilihan-predikat) |
| Desain sebelum migrasi | [R17A Design System & Liquid Glass UI](#r17a-design-system--liquid-glass-ui) |
| Prioritas 1 · Migrasi setelah R17A | [R17 Bangun website dengan React dan Supabase](#r17-bangun-website-dengan-react-dan-supabase) |
| Prioritas 2 · Kualitas dan keandalan | [R19 Audit UI dan UX](#r19-audit-ui-dan-ux) → [R20 Validasi akurasi Kamus](#r20-validasi-akurasi-kamus) → [R21 Penyempurnaan bank soal](#r21-penyempurnaan-bank-soal) → [R22 Optimalisasi performa](#r22-optimalisasi-performa) → [R23 Keamanan dan pengelolaan data](#r23-keamanan-dan-pengelolaan-data) → [R23A Beranda ringkas dan alur setelah masuk](#r23a-beranda-ringkas-dan-alur-setelah-masuk) → [R24 Pengujian lintas perangkat](#r24-pengujian-lintas-perangkat) |
| Audit sebelum R25 | [R24A Pra-R25 · Audit akses dan alur belajar](#r24a-pra-r25--audit-akses-dan-alur-belajar) |
| Prioritas 3 · Materi pembelajaran | [R25 Kurikulum bahasa Inggris lengkap](#r25-kurikulum-bahasa-inggris-lengkap) → [R26 Grammar Book](#r26-grammar-book) → [R26A Audit standar TOEFL & IELTS](#r26a-audit-standar-toefl--ielts) → [R27 Reading Corner](#r27-reading-corner) → [R28 Listening Library](#r28-listening-library) |
| Prioritas 4 · Kenyamanan dan pengelolaan | [R29 Mode gelap dan personalisasi](#r29-mode-gelap-dan-personalisasi) → [R30 Mode offline dan PWA](#r30-mode-offline-dan-pwa) → [R31 Pencarian global](#r31-pencarian-global) → [R32 Kamus personal lanjutan](#r32-kamus-personal-lanjutan) → [R33 Masukan dan pelaporan bug](#r33-masukan-dan-pelaporan-bug) → [R34 Dasbor admin lanjutan](#r34-dasbor-admin-lanjutan) |
| Prioritas 5 · Praktik dan ujian | [R35 Pronunciation Practice](#r35-pronunciation-practice) → [R36 Writing Practice](#r36-writing-practice) → [R37 Speaking Practice](#r37-speaking-practice) → [R38 Simulasi ujian lanjutan](#r38-simulasi-ujian-lanjutan) |
| Prioritas 6 · Rilis | [R39 Persiapan peluncuran publik](#r39-persiapan-peluncuran-publik) |
| Opsional | [O02 Motivasi belajar](#o02-motivasi-belajar) · [O03 Tutor AI](#o03-tutor-ai) |

**Urutan kerja · 28 Desember 2026** — Ikuti urutan tabel dari atas ke bawah. Setelah Grammar dasar R18, kerjakan desain R17A sebelum migrasi R17. Sebanyak 21 usulan baru diberi kode R19–R39 sesuai prioritas pengerjaan. [O01 Kosakata dari bacaan](#o01-kosakata-dari-bacaan) masuk ke jalur utama di R27 dan R32. Kedua brief tersebut mencatat progresnya.

**Navigasi sejak Pra-R25** — Setelah masuk, gunakan lima menu utama **Beranda, Belajar, Kamus, Bank Soal, dan Progres**. Tempatkan materi di Belajar dan latihan di Bank Soal. Riwayat tetap tersedia di Progres. Rujukan lama ke Review bersifat historis.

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

**Urutan pengembangan** — Materi [R18](#r18-susunan-kalimat-dan-pemilihan-predikat) sudah tersedia di versi yang disatukan. [R17](#r17-bangun-website-dengan-react-dan-supabase) mencakup migrasi bertahap ke React dan Supabase.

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

**Teknologi** — Gunakan Supabase Auth untuk akun dan PostgreSQL di Supabase untuk menyimpan progres. Ikuti [keputusan teknologi R17](#r17-bangun-website-dengan-react-dan-supabase).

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

## 6 · Kamus dan kosakata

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

**Hasil yang dicari** — Dari satu situasi, pelajar bisa menentukan siapa atau apa yang dibicarakan, memilih predikat sesuai makna dan waktu, lalu mengubah pernyataan menjadi pertanyaan. Gunakan [materi dari dua lembar catatan](docs/R18-susunan-kalimat.md) sebagai acuan.

- [x] Petakan isi kedua lembar ke Grammar dasar. Siapkan pola, contoh, tabel dan draf cek penguasaan.
- [x] **Susunan kalimat** — Tambahkan pelajaran setelah *Noun phrases*. Bahas subjek, predikat, objek, pelengkap, keterangan, pernyataan, pertanyaan ya/tidak, serta pertanyaan yang menanyakan subjek atau unsur lain.
- [x] **Pemilihan predikat** — Pandu pelajar memilih kosakata, membedakan *be* + pelengkap dari verba utama, menentukan aktif atau pasif jika sesuai, lalu memilih waktu, bentuk kata kerja, dan kata bantu. Tautkan bentuk V1, V2, V3, dan V-ing ke Kamus.
- [x] **Tabel perbandingan** — Sajikan empat pola *be* dan enam pasang pola aktif–pasif beserta situasi dan contoh. Hubungkan dengan materi *Simple present*, *Simple past & present perfect*, *Future forms*, *Present continuous*, dan *Passive voice*. Jelaskan *present perfect continuous* serta bentuk pasifnya yang jarang dipakai.
- [x] **Cetak dan unduh PDF** — Khusus R18, sediakan kedua tombol di Susunan, Pola waktu, dan Pertanyaan. Dari tab mana pun, gabungkan materi kedua lembar menjadi dua halaman A4 tanpa navigasi, catatan pribadi, progres, atau latihan.
- [x] **Latihan** — Masukkan lima soal berbeda dengan kunci dan pembahasan. Gunakan aturan penguasaan R05 dan hubungkan hasilnya ke Review, Buku kesalahan, dan Progres.
- [x] **Uji** — Dari *Noun phrases*, buka materi baru lalu lanjut ke *Simple present*. Cek perbedaan *Who called you?* dan *Who did you call?*, perubahan aktif ke pasif dengan waktu yang sama, serta penggunaan *do/does/did*. Uji skor 4/5 dan pemulihan catatan serta progres setelah muat ulang. Periksa tabel di HP, tablet, dan desktop, lalu sinkronkan layar dan tautan prototipe Figma yang berubah.

**27 Desember 2026 · Perencanaan** — Kedua lembar catatan sudah dipetakan ke [rancangan R18](docs/R18-susunan-kalimat.md) dan dicocokkan dengan [urutan materi](rung/dist/lessons.js). Draf mencakup empat pola *be*, enam pasangan aktif–pasif, dan lima soal beserta pembahasan.

**27 Desember 2026 · Website dan pengujian** — [Pelajaran R18](http://127.0.0.1:4177/#belajar/sentence) menjadi langkah 3 dari 13 di Belajar umum. [Uji Chrome](tests/sentence.mjs) lulus pada 360, 390, 757, dan 1280 px, termasuk lima soal berbeda, hasil 4/5, pemulihan catatan dan pemeriksaan Review, Buku kesalahan serta Progres. `npm test`, `npm run test:account` dan `npm run test:preview` lulus. Lihat [rincian uji](docs/R18-susunan-kalimat.md#6-bukti-uji-27-desember-2026).

**27 Desember 2026 · Figma** — [Layar 76–102](docs/R02-jalur-belajar.md#desain-website-di-figma) memuat tiga bagian, Kamus, pelajaran terkait, contoh lima soal dan [hasil 4/5](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=82-8271). Pemeriksaan per ukuran menemukan 102 layar tanpa tumpang tindih. Seluruh 517 tautan yang diperiksa pada layar 03, 04, 36 dan 76–102 memiliki tujuan di halaman yang sama. Tautan dari *Noun phrases* kini membuka [Susunan](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=76-8126).

**27 Desember 2026 · Cetak R18** — [PDF dua halaman A4](rung/dist/assets/RUNG-Susunan-Kalimat.pdf) tersedia dari [ketiga tab](http://127.0.0.1:4173/#belajar/sentence). `npm run test:sentence` lulus pada 360, 390, 757, dan 1280 px di website, pratinjau tamu dan pratinjau versi akun dalam mode tamu. `npm run test:preview` juga lulus. Teks hasil cetak cocok dengan unduhan dan tata letaknya diperiksa dalam warna serta hitam putih. [Layar Figma 76–78](docs/R02-jalur-belajar.md#desain-website-di-figma) sudah dibandingkan dengan website di tiga ukuran. Seluruh 18 tautan baru mengarah ke pratinjau atau unduhan PDF sesuai tombolnya. Lihat [cara mencetak dan memperbarui PDF](docs/R18-susunan-kalimat.md#7-cetak-dan-unduh-pdf).

**28 Desember 2026 · Uji ulang** — Saat `npm test`, 51 tes data dan seluruh rangkaian Chrome sebelum Kamus lulus. Uji Kamus terakhir melaporkan `listeningPlayer is not defined`. Tanpa perubahan kode, `npm run test:workbook` kemudian lulus pada 360 dan 1280 px di server terpisah dan di server awal.

## Desain sebelum migrasi

### R17A Design System & Liquid Glass UI

**Hasil yang dicari** — Pertahankan karakter RUNG dengan warna ungu, logo buku dan penguin. Gunakan efek kaca untuk memperjelas navigasi dan pengelompokan konten. Jaga agar teks, soal, arti kata dan pilihan jawaban tetap terbaca. Gunakan data contoh terpisah dari akun, kata pribadi dan progres pengguna.

- [x] Pasang skill affectUI dan periksa panduan tema serta komponen yang relevan.
- [x] Buat, pasang di proyek dan validasi skill `rung-ui-design` agar rancangan berikutnya konsisten.
- [x] Tetapkan warna, tipografi, lapisan kaca, jarak, fokus, gerak, tampilan gelap serta alternatif tanpa blur dan gerak.
- [x] Buat prototipe Beranda, Kamus dan Belajar yang bisa dicoba di HP, tablet dan desktop. Pertahankan enam menu utama dan tiga tab Kamus.
- [x] Sinkronkan layar dan tautan prototipe ke halaman terpisah di Figma RUNG. Pertahankan acuan website lama.
- [x] Uji keterbacaan, navigasi, fokus, gerak dan performa di layar kecil. Catat kondisi pengujian.
- [x] Tinjau Beranda, Kamus dan Belajar bersama pengguna. Catat persetujuan atau revisinya sebelum memulai R17.

**28 Desember 2026 · Prototipe siap ditinjau** — [Panduan R17A dan bukti uji](docs/R17A-design-system.md) mencatat pemasangan affectUI serta [rung-ui-design](.agents/skills/rung-ui-design/SKILL.md). Keduanya lulus validasi. Buka [Beranda](http://127.0.0.1:4187/), [Belajar](http://127.0.0.1:4187/#belajar) dan [Kamus](http://127.0.0.1:4187/#kamus) dengan `npm run preview:r17a`. Prototipe memakai data sementara. R17 belum dimulai.

**28 Desember 2026 · Uji dan Figma** — `npm run test:r17a` lulus di Chrome pada 360, 390, 757 dan 1280 px, dengan emulasi sentuhan pada tiga lebar pertama. Rasio kontras terendah dari sampel teks sebesar 4,94 banding 1. [Halaman Figma R17A](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=101-8) memiliki satu panduan, 60 layar dan 660 tujuan klik yang sudah diperiksa.

**28 Desember 2026 · Persetujuan** — Pengguna menyetujui desain Soft Liquid Glass untuk R17 dan meminta diberi kabar ketika koneksi ke proyek Supabase miliknya diperlukan. Gunakan tampilan yang disetujui dengan data belajar pengguna, tanpa menyalin profil atau progres contoh.

## Prioritas 1 · Migrasi setelah R17A

### R17 Bangun website dengan React dan Supabase

**Prasyarat terpenuhi** — Desain [R17A](#r17a-design-system--liquid-glass-ui) disetujui dan materi [R18](#r18-susunan-kalimat-dan-pemilihan-predikat) sudah diuji. Pertahankan materi baru, posisi di peta belajar, dan hasil latihannya saat migrasi.

**Keputusan · 25 Desember 2026** — Pengguna memilih **React** untuk frontend dan **Supabase** untuk backend RUNG.

**Hasil yang dicari** — Pelajar bisa memakai website baru tanpa kehilangan catatan, jawaban, atau jadwal review dari [versi R01](#r01-satukan-website).

- [x] Siapkan proyek React. Catat cara menjalankan website secara lokal dan membuat build produksi.
- [x] Pindahkan Beranda, Belajar, Kamus, Review, Bank Soal, dan Progres dari `rung/dist` ke komponen React secara bertahap. Pertahankan mode tamu, data lokal lama, dan ketiga tab Kamus di [R16](#r16-hafalan-kosakata-bertingkat-dan-lembar-cetak) yaitu Cari arti, Per tema, dan Kata saya.
- [x] Hubungkan aplikasi React ke Supabase Auth dan skema PostgreSQL untuk data belajar. Gunakan alur akun dan sinkronisasi yang sudah diuji di [R11](#r11-akun-dan-sinkronisasi).
- [x] **Uji** — Jalankan hasil build produksi di HP dan laptop. Buka keenam menu dengan data tamu lama. Cari kata, buka bab dari tautan lama, lanjutkan latihan, lalu muat ulang. Cocokkan jawaban, catatan, kata pribadi, posisi hafalan, dan jadwal Review. Uji sinkronisasi lintas perangkat mengikuti R11 sebelum mengganti versi lama.

**28 Desember 2026 · Migrasi bertahap** — [Panduan R17](docs/R17-react-supabase.md) dan [pratinjau React](http://127.0.0.1:4190/) tersedia. Enam menu menggunakan data asli dan mempertahankan pembaca, sesi, cetak serta grafik lama. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) memuat 48 tampilan. Perbandingan desktop, tablet dan HP serta pemeriksaan 470 interaksi lulus. Versi sebelumnya masih tersedia.

**28 Desember 2026 · Bukti uji** — `npm test` lulus dengan 51 tes data dan uji browser. `test:r17` dan `test:sentence` lulus pada 360, 390, 757 dan 1280 px, termasuk pemulihan data tamu setelah berganti build pada alamat yang sama. `test:r17:account` lulus dengan Auth, PostgreSQL, email lokal dan dua profil Chrome terisolasi. Migrasi R11 dan R14 sudah terpasang di Supabase RUNG. Auth email aktif, akses tamu ke progres ditolak dan `test:preview` lulus pada build terhubung di 360 dan 1280 px.

**28 Desember 2026 · Tautan masuk** — Alamat kembali `http://127.0.0.1:4190/` sudah terdaftar di Supabase RUNG dengan persetujuan pengguna. Kedua templat email bawaan tetap digunakan. `test:r17:links` lulus dengan Supabase Auth lokal untuk pendaftaran, login di tab baru, pemulihan, pesan kegagalan, gabung progres dan sinkronisasi dua profil. `test:r17:account`, `test:account` dan `test:preview` juga lulus. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) kini memuat 72 layar dan 798 interaksi terverifikasi.

**28 Desember 2026 · Uji akun di laptop** — Pengguna berhasil masuk lewat email. Chrome menampilkan **Tersinkron di akun** setelah sinkronisasi manual dan muat ulang. Pemeriksaan di Supabase RUNG mengonfirmasi email terverifikasi serta penyimpanan dan penghapusan penanda uji *Parts of speech*. Keenam menu terbuka, pencarian *went* menemukan *go* (pergi), dan `#kamus/topik/daily` membuka Bab 54 dengan empat kelas kata. [Bukti dan sisa uji](docs/R17-react-supabase.md#uji-akun-di-laptop).

**28 Desember 2026 · Pratinjau privat untuk HP** — [Pratinjau R17 di Vercel](docs/R17-react-supabase.md#uji-privat-di-hp) siap. Supabase menerima satu URL HTTPS tambahan dan tetap mengizinkan port 4190. Tanpa sesi Vercel, Beranda, kode React dan data Kamus dialihkan ke login. Di Chrome pemilik, enam menu dan formulir masuk terbuka. Uji lokal berkas pratinjau dan versi tamu lulus pada 360 dan 1280 px, termasuk pemulihan saat skrip gagal dimuat.

**28 Desember 2026 · Uji HP** — Foto pengguna memperlihatkan *Parts of Speech* di Tersimpan pada pratinjau pertama. [Pratinjau privat terbaru](docs/R17-react-supabase.md#uji-privat-di-hp) memuat perbaikan R19. Supabase menampilkan tiga alamat kembali setelah penambahan URL persis pratinjau baru. Kedua pratinjau dan port 4190 tetap tersedia.

**29 Desember 2026 · Masuk dengan kata sandi** — Log Supabase mencatat tujuh respons HTTP 429 dengan `over_email_send_rate_limit`. [Akun di port 4190](http://127.0.0.1:4190/#akun) menampilkan **Tersinkron di akun** dan **Atur kata sandi**. [Panduan R11](docs/R11-akun-dan-sinkronisasi.md#masuk-tanpa-meminta-email-setiap-kali) menjelaskan masuk tanpa email berulang. Tes `test:r17:account`, `test:r17:links` dan `test:account` lulus dengan layanan lokal, termasuk simulasi 429, sandi salah, masuk di profil lain dan pemulihan catatan. Tes R17 dan pratinjau juga lulus. `test:r17:google` lulus dengan simulasi. Google One Tap menunggu konfigurasi OAuth. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) mempertahankan alamat layar 09–12 dan menambah 29–32. Pemeriksaan 192 bingkai dan 2.390 interaksi lulus.

**29 Desember 2026 · Alamat tetap untuk HP** — [Pratinjau privat](docs/R17-react-supabase.md#uji-privat-di-hp) memakai build `abca1cb`. Sebanyak 73 berkas cocok dengan build lokal. Beranda, kode React dan data Kamus mengembalikan HTTP 302 ke login Vercel tanpa sesi. Di Chrome pemilik, formulir **Kata sandi** terbuka dan bisa beralih ke **Tautan email** lalu kembali. Supabase menampilkan empat alamat kembali termasuk satu alamat tetap baru. Site URL tidak berubah.

**29 Desember 2026 · Pemulihan port 4190** — Setelah server pratinjau dimulai ulang, halaman utama, `react-ui.js` dan `react-ui.css` mengembalikan HTTP 200 dan cocok dengan build lokal. [Akun di Chrome laptop](http://127.0.0.1:4190/#akun) tetap **Tersinkron di akun**. Formulir **Atur kata sandi** terbuka tanpa perlu meminta email baru. Kata sandi diisi dan disimpan sendiri oleh pengguna.

**29 Desember 2026 · Pendaftaran dengan kata sandi** — [Pratinjau privat](docs/R17-react-supabase.md#uji-privat-di-hp) memakai alamat tetap yang sama. Chrome menampilkan **Daftar akun** dan tiga kolom formulir. Uji lokal `test:r17:links`, `test:r17:account` dan `test:account` lulus, termasuk konfirmasi lewat tautan dan kode, kirim ulang, penolakan alamat, batas kirim, serta login di profil lain. `test:r17`, `test:preview` dan simulasi Google lulus. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) mempertahankan layar 09 dan 12, menambah layar 33–36 dan mencocokkan tampilan HP, tablet dan desktop dengan website. Pemeriksaan 216 bingkai dan 2.712 interaksi lulus.

**29 Desember 2026 · Daftar dan masuk dengan Google** — [Google OAuth](docs/R11-akun-dan-sinkronisasi.md#daftar-dan-masuk-dengan-google) aktif di Supabase RUNG. Google Cloud dalam mode pengujian dengan akun pemilik terdaftar, tanpa mengaktifkan billing. Di [pratinjau privat tetap](docs/R17-react-supabase.md#uji-privat-di-hp), kedua tombol membuka pemilih akun Google dan bisa kembali ke formulir. Tanpa sesi Vercel, Beranda, kode React dan Kamus mengarah ke login Vercel (302). Uji `test:r17:google` dengan simulasi PKCE, `test:r17:links`, `test:r17:account`, `test:account`, `test:r17` dan `test:preview` lulus. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) mempertahankan alamat layar 09, 12 dan 33. Tampilan HP, tablet dan desktop dibandingkan dengan website. Pemeriksaan 216 bingkai dan 2.730 interaksi lulus, termasuk 18 tombol Google ke layar 31.

**29 Desember 2026 · Uji perangkat** — Pemilik mengonfirmasi uji di HP dan laptop berjalan baik. Uji otomatis `test:r17` mencakup data tamu lama, enam menu, tautan lama dan muat ulang pada 360, 390, 757 dan 1280 px. Uji sinkronisasi dua profil di Supabase Auth lokal lulus. Website lama tetap tersedia.

**29 Desember 2026 · Dua cara masuk dan daftar** — [Pratinjau privat](docs/R17-react-supabase.md#uji-privat-di-hp) menyediakan Google serta email dengan kata sandi. Konfirmasi pendaftaran dan pemulihan kata sandi tetap tersedia. Di Chrome, kedua tema menampilkan formulir tanpa pilihan tautan masuk. `test:r17:google`, `test:r17:account`, `test:r17:links`, `test:account` dan `test:preview` lulus. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) mempertahankan alamat layar 09–12 dan 29–36. Sebanyak 72 tampilan akun disesuaikan, hasil HP, tablet dan desktop dibandingkan dengan website, dan 2.706 interaksi di 216 bingkai diperiksa tanpa tujuan rusak.

**Catatan rilis** — Untuk [R39](#r39-persiapan-peluncuran-publik), Google masih dalam mode pengujian. [Konfirmasi dan pemulihan lewat email di luar tim](docs/R11-akun-dan-sinkronisasi.md#daftar-dengan-email-dan-kata-sandi) memerlukan SMTP khusus dan uji pengiriman nyata.

## Prioritas 2 · Kualitas dan keandalan

### R19 Audit UI dan UX

**Hasil yang dicari** — Dari halaman mana pun, pelajar tahu posisinya, tindakan berikutnya, dan cara kembali tanpa kehilangan pekerjaan.

- [x] Telusuri enam menu, tautan dari materi dan hasil latihan, serta alamat lama. Catat layar ganda, tujuan yang keliru, dan tombol yang tidak merespons.
- [x] Samakan label, ikon, ukuran teks, jarak, dan perilaku tombol. Sediakan tampilan saat memuat, kosong, gagal, dan berhasil. Periksa fokus papan ketik dan keterbacaan di HP.
- [x] **Uji** — Buka `#kamus/topik/daily` dari tautan lama. Pastikan Per tema membuka lembar bab lengkap, tab aktif sesuai isi, dan tombol kembali bekerja. Ulangi alur Belajar → Bank Soal → Review → Progres di HP dan laptop.

**28 Desember 2026 · Audit dan perbaikan** — [Catatan R19](docs/R19-audit-ui-ux.md) memuat temuan dan cara mengujinya. Pencarian, tab, filter Review, posisi bab dan fokus kembali saat menelusuri riwayat. Pilihan sebelum **Cek jawaban** tersimpan sebagai draf. [Tes R19](tests/r19.mjs) lulus di Chrome desktop 1280 px serta emulasi sentuh HP 360 dan 390 px dan tablet 757 px. Tautan lama membuka Bab 54 lengkap, dan kegagalan HTTP 503 dapat dipulihkan tanpa mengetik ulang. Uji perangkat fisik tetap di R17 dan R24.

**28 Desember 2026 · Regresi dan desain** — `npm test` lulus dengan 51 tes data dan rangkaian browser. `test:r17`, `test:r17:links` dan `test:preview` lulus. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) mempertahankan tautan 72 layar dan menambah 12 tampilan Bab 54 dan kegagalan Kamus. Pemeriksaan 84 layar dan 960 interaksi lulus, termasuk **Cari paket** serta **Coba lagi** di tiga ukuran dan dua tema.

**28 Desember 2026 · Gulir pratinjau** — Aturan pemotongan konten kini hanya berlaku mendatar. Di Beranda port 4190, roda mouse dan Page Down mencapai bagian bawah sejauh 709 piksel dan bisa kembali ke atas, termasuk setelah menutup pencarian. `test:r19` menguji gulir Beranda dan Bank Soal dengan roda mouse serta simulasi sentuh. Tes R19 dan R17A lulus pada 360, 390, 757 dan 1280 px. Gulir diaktifkan di 52 bingkai tambahan pada [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma). Pemeriksaan 156 bingkai dan 1.778 interaksi lulus.

**28 Desember 2026 · Tersimpan dan Pustaka materi** — [Tes R19](tests/r19.mjs) mereproduksi jarak tepi 0 px di HP. Setelah perbaikan, R17 dan R19 lulus di 360, 390, 757 dan 1280 px. Uji lokal berkas Vercel lulus di 360 dan 1280 px. Di pratinjau privat pada lebar 412 px, kedua panel memiliki jarak kiri dan kanan 16 px tanpa gulir mendatar. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) memuat 12 tampilan tambahan dengan jarak yang sama seperti website pada tiga ukuran dan dua tema. Pemeriksaan 168 bingkai dan 2.018 interaksi lulus.

### R20 Validasi akurasi Kamus

**Hasil yang dicari** — Pelajar bisa memilih padanan sesuai konteks dan mengetahui arti mana yang sudah ditinjau.

- [x] Gunakan [cakupan data R16](docs/R16-kamus.md) untuk menyusun sampel per sumber dan kelas kata. Dahulukan frasa otomatis, kata bermakna ganda, dan istilah yang sering dipakai dalam materi.
- [x] Tinjau arti dan contoh dua bahasa. Catat sumber, status tinjauan, peninjau, dan alasan koreksi per arti. Sediakan tombol **Laporkan arti** yang membawa kata, arti, dan sumber ke alur laporan R33.
- [x] **Uji** — Bandingkan arti *bank* dalam *river bank* dan *bank account*, lalu cek *lie* serta *make sense* dari kedua bahasa. Catat jumlah sampel, kesalahan per kategori, dan hasil pemeriksaan ulang setelah koreksi.

**28 Desember 2026 · Tinjauan** — [Audit R20](docs/R20-akurasi-kamus.md) mencakup 133 arti dari 57 kelompok, termasuk 37 frasa otomatis. Codex (AI) mengoreksi 23 arti atau contoh. Hasil uji `npm run test:r20` mencakup 273 pencarian, tampilan seluruh contoh, status per arti, privasi dan isi draf laporan. Peninjauan ini belum mencakup keseluruhan 250.000 entri atau validasi ahli bahasa.

**28 Desember 2026 · Regresi dan desain** — `test:dictionary`, `test:workbook`, `test:r17` dan `test:r19` lulus. Tes rilis lulus pada build baru dengan server terpisah karena port 4175 masih menyajikan versi 19 materi. [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) mempertahankan enam tautan layar 03 dan menambah layar 15–18. Pemeriksaan 108 layar dan 1.192 interaksi lulus. Perbandingan dengan Chrome mencakup desktop, tablet dan HP emulasi dalam dua tema.

### R21 Penyempurnaan bank soal

**Hasil yang dicari** — Pelajar yang menguasai suatu pola juga mampu menerapkannya dalam situasi baru.

- [x] Petakan [10.000 variasi drilling R03](docs/R03-bank-soal.md) menurut pola, konteks, tingkat, dan keterampilan. Cari kelompok yang berulang atau kekurangan soal.
- [x] Tambah pola pertanyaan, bacaan, dan pilihan pengecoh berdasarkan kesalahan umum. Jelaskan alasan jawaban benar dan letak kesalahan tiap pengecoh. Simpan versi soal dan sumbernya.
- [x] **Uji** — Bandingkan dua sesi pada topik yang sama. Periksa keragaman pola, ketepatan kunci, dan pembahasan. Coba soal baru pada keterampilan yang sama dan tinjau label tingkat berdasarkan hasil beserta jumlah percobaan.

**28 Desember 2026 · Pemetaan dan perluasan** — [Audit R21](docs/R21-bank-soal.md) menemukan dua pola di setiap kombinasi topik dan tingkat R03. Sebanyak 50 pola baru pada 20 latar menambah 1.000 soal dengan pembahasan tiap opsi. Katalog dan CSV memuat 11.000 variasi. Seluruh isi dan kunci 10.000 ID lama cocok dengan commit `ec5fdd7`.

**28 Desember 2026 · Pengujian** — `npm run test:r21` memeriksa kunci 1.000 soal dan dua sesi 15 pola per topik tanpa duplikasi ID. Tes Chrome pada 360, 390, 757 dan 1280 px mencatat 48 jawaban simulasi termasuk 16 soal baru dengan empat kesalahan disengaja. Label tingkat tetap berdasarkan rancangan dan belum dikalibrasi dengan pelajar. Rangkaian browser `npm test`, 55 tes data, `test:r17`, `test:r19`, `test:r20` dan tes rilis dengan server terpisah lulus.

**28 Desember 2026 · Desain** — [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) mempertahankan enam layar Bank Soal dan menambah alur 19–22. Pembahasan dan tombol dibandingkan dengan website desktop, tablet dan HP emulasi. Pemeriksaan 132 layar dan 1.436 interaksi lulus.

### R22 Optimalisasi performa

**Hasil yang dicari** — Beranda, pencarian Kamus, dan audio cepat digunakan, termasuk saat koneksi lambat.

- [x] Ukur waktu sampai halaman bisa dipakai, waktu hasil pencarian pertama, waktu mulai audio, dan ukuran unduhan pada kunjungan pertama serta kunjungan ulang.
- [x] Muat data sesuai kebutuhan. Tampilkan hasil kamus dasar sambil memuat frasa tambahan, simpan aset yang bisa digunakan kembali, dan sediakan percobaan ulang saat unduhan gagal.
- [x] **Uji** — Ulangi pengukuran pada perangkat dan jaringan yang sama. Bandingkan hasil sebelum dan sesudah. Putuskan unduhan frasa atau audio lalu pulihkan tanpa kehilangan kueri, jawaban, atau posisi belajar.

**28 Desember 2026 · Performa** — [Pengukuran R22](docs/R22-performa.md) membandingkan tiga pasang kunjungan di Chrome, build React tamu dan simulasi unduh 10 Mbps. Median kunjungan pertama turun dari 1.617 ke 1.110 ms untuk Beranda, 17.960 ke 3.856 ms untuk hasil *went* dan 938 ke 496 ms untuk audio. Transfer seluruh alur turun dari 23,16 ke 7,32 MB pada kunjungan pertama dan menjadi 9.546 byte pada kunjungan ulang.

**28 Desember 2026 · Pemulihan** — `test:r22` menguji cache dan gangguan unduhan di empat lebar layar dan dua tema. Kamus tetap melayani 72.104 entri dasar dan mencapai 250.000 entri setelah frasa pulih. Kueri, halaman, laporan, pilihan jawaban dan posisi audio tetap terjaga. Sebanyak 55 tes data, rangkaian browser `npm test`, tes Kamus, R17, R19–R22 dan uji rilis terpisah lulus.

**28 Desember 2026 · Desain** — [Figma halaman 05](docs/R02-jalur-belajar.md#desain-website-di-figma) menambah layar 23–26 dalam dua tema untuk desktop, tablet dan HP emulasi. Tampilan dibandingkan dengan website. Pemeriksaan 156 layar dan 1.778 interaksi lulus, termasuk 18 tujuan tombol **Coba lagi**.

### R23 Keamanan dan pengelolaan data

**Hasil yang dicari** — Pelajar mengendalikan data akunnya dan pengelola dapat memulihkan data saat terjadi gangguan.

- [x] Petakan akses tamu, pelajar, dan pengelola pada data belajar, laporan, serta konten. Periksa aturan akses Supabase dan pemisahan akun di perangkat bersama.
- [x] Sediakan ekspor progres, penjelasan dampak penghapusan akun, dan konfirmasi sebelum menghapus. Dokumentasikan jadwal pencadangan, masa simpan, serta langkah pemulihan.
- [x] **Uji** — Pakai dua akun uji dan satu pengelola di lingkungan terpisah. Periksa batas akses, ekspor, keluar, dan penghapusan akun uji. Pulihkan cadangan ke lingkungan uji dan cocokkan catatan, riwayat, serta jadwal Review.

**29 Desember 2026** — [Panduan akses dan pemulihan](docs/R23-keamanan-data.md). `npm run test:r23` lulus dengan dua pelajar dan satu pengelola lokal. Ekspor, dua tab, ganti akun, batas sesi 15 menit dan hapus satu pelajar uji terverifikasi. `pg_restore` ke database baru menghasilkan catatan, riwayat dan jadwal Review yang sama. Jadwal pencadangan dan retensi tujuh hari sudah didokumentasikan. Otomatisasi cadangan proyek privat belum dipasang.

**Pemasangan 29 Desember 2026** — Supabase `r23_access` dan `rung-delete-account` v1 aktif setelah uji lokal. Empat peringatan fungsi katalog hilang. Pemeriksaan kata sandi bocor masih nonaktif. [Pratinjau tetap privat](https://rung-r17-hp-rung10.vercel.app/#akun) menampilkan status tersinkron dan tombol akun. Uji R17 akun, tautan konfirmasi, Google serta pratinjau 360 dan 1280 px lulus. Akun asli tidak dihapus.

**Figma 29 Desember 2026** — [Layar 31–32 dan 37–38](docs/R02-jalur-belajar.md#desain-website-di-figma) diselaraskan dengan website untuk HP, tablet dan desktop pada dua tema. Perbandingan visual serta 102 interaksi diperiksa. Audit halaman 05 mencatat 228 bingkai, 2.870 interaksi dan nol tujuan navigasi putus.

**Akses berbagi 29 Desember 2026** — Saat diperiksa kembali, [alamat tetap R23](https://rung-r17-hp-rung10.vercel.app/) sudah bisa dibuka tanpa akun Vercel. Halaman, skrip React dan Kamus merespons HTTP 200 tanpa sesi. Uji tamu di Chrome pada 360 dan 1280 piksel lulus, termasuk catatan, Review, audio dan muat ulang. Uji awal melewati batas delapan detik saat memuat ulang. Uji ulang memakai batas 45 detik di salinan tes sementara. Status ini berlaku untuk pratinjau. Keputusan rilis R39 tetap terbuka.

### R23A Beranda ringkas dan alur setelah masuk

**Hasil yang dicari** — Pengunjung baru langsung tahu harus mulai dari mana. Setelah daftar atau masuk, pelajar tiba di Beranda dan bisa langsung belajar.

- [x] Tampilkan satu langkah utama tanpa perlu menggulir. Untuk pemula, beri judul materi pertama, penjelasan singkat dan tombol **Mulai belajar**. Untuk pelajar lama, tampilkan **Lanjut belajar** sesuai jalur dan progres terakhir.
- [x] Ringkas target dan agenda. Pindahkan rincian, daftar materi serta paket latihan ke menu terkait. Pertahankan enam menu utama dan akses ke tes awal tanpa menumpuk tombol di Beranda.
- [x] Setelah daftar atau masuk lewat Google maupun email dan kata sandi, arahkan ke `#beranda` sekali saat sesi aktif. Tunggu konfirmasi email bila perlu. Pertahankan pemulihan sandi, pesan gagal dan akses **Akun dan sinkronisasi** dari profil. Tawarkan pilihan gabung atau pisahkan progres tamu tanpa menghalangi belajar.
- [x] **Uji** — Uji daftar, masuk, batal dan lanjut belajar pada ukuran HP, tablet dan desktop. Pastikan muat ulang tidak mengalihkan halaman lain, progres tetap utuh dan tautan prototipe Figma sesuai.

**29 Desember 2026** — [Pratinjau publik R23A](https://rung-r17-hp-rung10.vercel.app/#beranda) diperbarui di [Vercel](https://vercel.com/rung10/rung-r17-preview/J6MLQcsdQhYRkcws4Z6cawhEbw5z). Di Beranda React, **Mulai belajar** membuka *Parts of speech* pada jalur umum. **Lanjut belajar** mengikuti progres. Target dan agenda diringkas. Daftar materi, kata hari ini dan saran ada di Belajar. Paket latihan tersedia di Bank Soal.

**Uji otomatis** — [R23A](tests/r23a.mjs) lulus di Chrome pada 360, 390, 757 dan 1280 px dalam tema terang dan gelap. R17, R19, R22 dan R23 lulus. Uji akun Supabase lokal dan simulasi Google mencakup konfirmasi, pembatalan, pemulihan sandi, pengalihan sekali, muat ulang serta pemisahan dan penggabungan progres tamu. Membuka Beranda tidak menulis ulang agenda. Riwayat berformat lama yang tidak dapat dibaca tetap tersimpan dan bisa diekspor. Uji perjalanan belajar di Vercel lulus pada 360, 757 dan 1280 px setelah batas tunggu dinaikkan sementara dari 8 ke 45 detik untuk pengujian jaringan. Ukuran layar diuji melalui emulasi.

**Figma** — [Panduan layar](docs/R02-jalur-belajar.md#desain-website-di-figma) diperbarui. Layar 01 dan 02 mempertahankan tautan lama. Layar 39–44 memuat Beranda setelah masuk, materi, agenda, tes awal dan pilihan progres tamu. Beranda dibandingkan dengan website pada HP, tablet dan desktop. Pemeriksaan ulang 294 tautan prototipe R23A dan enam menu lulus untuk kedua tema.

**29 Desember 2026 · Tema bawaan** — [Versi terbaru di Vercel](https://vercel.com/rung10/rung-r17-preview/D4fNQ8nC7tZ8BkLewgPNaqJJ8Ghc) membuka mode gelap saat belum ada pilihan. Uji Chrome lokal dan di [alamat tetap](https://rung-r17-hp-rung10.vercel.app/) lulus pada lebar 360, 390, 757 dan 1280 px dengan preferensi sistem terang. Pilihan terang dan gelap bertahan setelah berpindah halaman dan memuat ulang. R17, simulasi Google, R19–R22 dan R23A lulus. Beranda gelap dibandingkan dengan [Figma](docs/R02-jalur-belajar.md#desain-website-di-figma) untuk HP, tablet dan desktop. Seluruh 19 titik awal prototipe memakai mode gelap. Semua 264 tombol tema mengarah ke layar yang sama dalam tema lainnya.

**29 Desember 2026 · Penutupan** — Pemilik menyetujui penutupan R23A dan kelanjutan ke R24. Pengamatan pengguna baru memulai materi tanpa arahan tidak lagi menjadi syarat penutupan. Hasil pengamatan tersebut belum dilaporkan.

### R24 Pengujian lintas perangkat

**Hasil yang dicari** — Alur utama dapat dipakai dengan sentuhan, papan ketik, dan pembaca layar pada berbagai ukuran perangkat.

- [x] Susun daftar perangkat, sistem operasi, dan browser. Cakup HP Android dengan Chrome, iPhone dengan Safari, tablet, dan laptop. Bedakan hasil perangkat fisik dari emulasi.
- [x] Periksa navigasi, formulir, tabel Kamus, audio, cetak, dan timer ketika orientasi berubah atau aplikasi berpindah ke latar belakang.
- [x] **Uji** — Selesaikan satu alur belajar dan satu sesi ujian per kombinasi yang diuji. Catat hasil, bagian yang belum diuji, serta langkah mengulang masalah. Uji kembali setelah perbaikan.

**29 Desember 2026 · [Hasil R24](docs/R24-pengujian-lintas-perangkat.md)** — Enam profil [uji otomatis](tests/r24.mjs) menuntaskan *Parts of speech* dan simulasi ITP 140 soal. Pemutaran MP3 di WebKit, akses rekaman hingga soal terakhir dan judul nomor Kamus diperbaiki dan diuji ulang. Satu sesi WebKit di profil iPad sempat tertutup. Pengulangan berhasil. HP dan tablet memakai emulasi. Perpindahan aplikasi disimulasikan. Pengujian manual di perangkat seluler, Safari asli, pembaca layar dan printer belum dilakukan.

**Figma** — Tabel bab pertama dibandingkan dengan website untuk [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=40-5731), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=40-7675) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-4974). Sebanyak 24 judul nomor dirapikan. Semua 325 tujuan interaksi pada 24 frame tetap sama.

### R24A Pra-R25 · Audit akses dan alur belajar

**Lingkup** — Audit lokal sebelum R25, dilanjutkan dengan pembaruan pratinjau Vercel atas permintaan pemilik. Akun, penyimpanan progres dan alamat kembali Supabase dipertahankan. Pemilik kemudian menyetujui migrasi khusus kalender langsung di Supabase RUNG. Rilis memakai build lokal tanpa push GitHub.

- [x] Wajibkan login pada semua rute aplikasi. Pertahankan Google dan email dengan kata sandi. Setelah berhasil masuk, buka Beranda.
- [x] Tampilkan kalender aktivitas belajar per akun dan arahkan **Mulai belajar** ke seluruh materi. Hilangkan pilihan jalur dari Beranda.
- [x] Pisahkan materi di Belajar dari latihan di Bank Soal. Hapus menu Review dan alihkan tautan lama ke Progres atau Kamus tanpa menghapus riwayat.
- [x] Pertahankan posisi tab Kamus saat tombol cetak muncul atau hilang.
- [x] Pertahankan 11.000 ID drilling dan sediakan pilihan submateri, campuran, keterampilan tunggal serta tryout. ITP Level 1 memuat Listening, Structure & Written Expression dan Reading.
- [x] Catat tanggal, jenis, materi atau keterampilan, hasil dan status per akun. Periksa draf, riwayat setelah masuk ulang dan pemisahan dua akun.
- [x] Pastikan satu drilling submateri dan satu Reading mandiri muncul masing-masing sekali di Progres setelah muat ulang.
- [x] Sinkronkan prototipe HP, tablet dan desktop dalam dua tema. Periksa lima menu, alur masuk, tab Kamus dan pilihan ujian.
- [x] Pasang Pra-R25 di alamat tetap Vercel dan verifikasi login wajib pada halaman awal serta tautan langsung.
- [x] Perbaiki ilustrasi Beranda yang terpotong di tablet. Tampilkan tanggal bulat, ikon kegiatan, penanda mingguan dan api pada kalender dalam kedua tema.
- [x] Sejajarkan kartu pada setiap baris Belajar. Pertahankan satu kolom di layar kecil dan gunakan lebar penuh saat satu kategori dipilih.
- [x] Buka drilling langsung dari daftar submateri atau campuran. Letakkan pembahasan di hasil sesi dan arahkan tautan lama Buku Kesalahan ke Progres.
- [x] Satukan Pustaka dan ringkasan ke Belajar secara lokal. Pertahankan isi unik, rujukan, filter, tautan lama, penanda, catatan, status baca dan riwayat.
- [x] Samakan tema Paket soal dengan Bank Soal dan satukan akses latihan harian, tes awal, cek penguasaan serta hafalan di Drilling.
- [x] Perbarui pratinjau tetap dengan revisi Belajar dan Bank Soal. Periksa versi tanpa sesi dan navigasi dengan sesi RUNG aktif.
- [x] Uji kalender langsung per akun di lingkungan lokal, termasuk sesi terpisah dengan layanan Realtime simulasi, pergantian hari dan rekor terpanjang.
- [x] Pasang kanal privat di Supabase dan kalender di alamat tetap Vercel. Uji sinkronisasi lintas browser dan verifikasi pencabutan sesi QA di server.
- [x] Ganti batas 30 hari dengan kalender bulanan. Sediakan panah lintas tahun, pilihan bulan dan tahun, serta tombol **Hari ini**. Uji riwayat lama, tahun kabisat dan pembaruan saat melihat bulan lain.

**30 Desember 2026 · Bukti lokal** — Build React lulus. [Tes Pra-R25](tests/pra25.mjs) memeriksa sembilan URL sebelum masuk, delapan kombinasi tema dan ukuran, delapan sesi dan catatan yang pulih setelah masuk ulang serta 140 jawaban ITP. Login saja menghasilkan nol hari aktif. Menandai materi dibaca menghasilkan satu hari aktif. [Uji lintas perangkat](tests/r24.mjs) lulus pada enam profil Chrome, WebKit dan Edge, termasuk audio, orientasi dan cetak. Log lokal tersimpan di `tmp/build25final.log`, `tmp/p25test5.log` dan `tmp/r24afinal.log`.

**30 Desember 2026 · Riwayat** — `npm run test:pra25 -- --history` lulus dengan akun sementara. Drilling *Kelas dan bentuk kata* dan Reading ITP mandiri masing-masing menghasilkan satu baris lengkap dengan status dan nilai, termasuk setelah muat ulang dan masuk kembali. Dua sesi pada tanggal yang sama dihitung sebagai satu hari aktif. Tautan `#review` membuka Progres dan `#review/kata` membuka Kamus. Konfirmasi Reading diuji lewat papan ketik setelah klik otomatis pada dialog HP tidak stabil. Bukti tersimpan di `tmp/p25-history-final.log`. Login Google diuji dengan simulasi. Pengujian ini tidak memakai akun produksi atau HP fisik.

**30 Desember 2026 · Sebelum deploy** — Chrome tanpa sesi masih bisa membuka Beranda, Parts of speech, Bank Soal dan Progres pada versi lama Vercel. Versi lokal `1dcb4fa` mengarahkan semua alamat tersebut ke `#akun`. Pemeriksaan lokal memakai port sementara karena 4190 tidak merespons dan restart diblokir.

**30 Desember 2026 · Setelah deploy** — [Alamat tetap RUNG](https://rung-r17-hp-rung10.vercel.app/) mengarah ke [deployment Pra-R25](https://vercel.com/rung10/rung-r17-preview/HS2XocvGygGDptjgLzRnAFQeFibL) di proyek `rung-r17-preview`. Vercel melaporkan status Ready. Sebanyak 54 referensi aset serta isi `app.js`, `react-ui.js` dan `react-ui.css` cocok dengan build lokal. Di Chrome tanpa sesi pada 390 dan 1280 px, masing-masing 12 rute termasuk [Bank Soal](https://rung-r17-hp-rung10.vercel.app/#bank), materi, simulasi, Progres dan admin mengarah ke `#akun`. Sesudah muat ulang, opsi Google dan email tersedia, formulir daftar dapat dibuka, menu belajar dan akses tamu tidak tampil. Satu pemuatan Progres sempat melewati 15 detik lalu lulus saat pengujian diulang. Tiga tautan langsung di tab baru juga terkunci saat terdapat data tamu uji. Data tersebut tetap utuh. Login akun asli dan HP fisik belum diuji pada deployment ini. Lihat [panduan uji HP](docs/R17-react-supabase.md#uji-pratinjau-di-hp) dan log lokal `tmp/pra25-gate-alias.log`.

**Batas simulasi** — TOEFL iBT memakai [Practice Test 1 dari ETS](https://www.ets.org/pdfs/toefl/toefl-ibt-full-length-practice-test-1.pdf) dengan soal tetap dan naskah Listening. Paket ini berisi 40 butir Reading dan 34 Listening. [Format ujian iBT](https://www.ets.org/toefl/test-takers/ibt/about/content.html) memberi jumlah acuan 50 dan 47. [IELTS Academic](https://ielts.org/take-a-test/test-types/ielts-academic-test) memakai [latihan British Council](https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic). Keduanya menggunakan soal di sumber luar, waktu acuan, lembar jawaban dan evaluasi mandiri atau pendamping. RUNG tidak meniru adaptivitas iBT atau menerbitkan skor resmi.

**Figma** — [Panduan layar](docs/R02-jalur-belajar.md#desain-website-di-figma) mencatat alur terbaru. Perbandingan visual meliputi [Beranda HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-13268), [Kamus tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-10385) dan [keterampilan ITP desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-12169). Layar Review dan Agenda telah dikeluarkan dari prototipe aktif.

**30 Desember 2026 · Revisi Beranda** — Gambar penguin kini mengisi sisi kanan kartu tablet. Kalender membedakan streak saat ini dari jumlah hari aktif. Ikon mengikuti catatan materi, kosakata, jawaban soal dan latihan ujian per akun. Masuk saja tidak menambah streak. [Beranda di alamat tetap](https://rung-r17-hp-rung10.vercel.app/#beranda) memakai [pratinjau yang diperbarui](https://vercel.com/rung10/rung-r17-preview/8e3ea8EWBaxe7Lv7opTA2YY8k1Kh).

- Build dan `npm run test:pra25` lulus. Hasilnya mencakup 12 kombinasi layar dan tema, dua akun terpisah, delapan sesi yang pulih dan 140 jawaban ITP. Simulasi 6 Desember–4 Januari pada 11 lebar layar dari 320 hingga 1280 px menampilkan enam baris minggu, 30 tanggal, 22 hari aktif dan streak lima hari tanpa luapan horizontal. Lihat `tmp/streak-pra.log` dan `tmp/streak-year.log`.
- Di Vercel, 54 referensi aset cocok. Dua belas rute tanpa sesi tetap meminta login pada 390 dan 1280 px. Beranda dengan data uji tampil pada 390, 918 dan 1280 px. Satu percobaan melewati 9,5 detik lalu lulus saat diulang. Berkas logo yang permintaannya sempat dibatalkan saat pindah halaman merespons HTTP 200 dan cocok dengan build. Lihat `tmp/streak-gate-alias.log` dan `tmp/streak-live2.log`. Belum diuji di HP fisik dengan akun asli.
- Sebanyak 18 bingkai Figma untuk layar 01, 39 dan 43 diperbarui. Perbandingan dengan website mencakup [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-13268), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-5852) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-2923). Seluruh tombol **Mulai belajar** tetap membuka layar 02 dan keenam tautan progres tamu tetap membuka layar 44.

**30 Desember 2026 · Grid Belajar** — [Halaman Belajar](https://rung-r17-hp-rung10.vercel.app/#belajar) memakai [pratinjau terbaru](https://vercel.com/rung10/rung-r17-preview/4qEhdKNrsc3ZsH8Z9XqPPzqEmUoe). Di lebar 1280 px, kartu Grammar dan Vocabulary sama tinggi pada 718 px, TOEFL dan IELTS pada 425 px. Semua 20 materi tetap ada. Build dan [tes Pra-R25](tests/pra25.mjs) lulus. Uji tambahan tanpa blur mencakup 10 lebar layar dari 320 hingga 1440 px dalam dua tema. Lihat `tmp/gridfix-pra.log` dan `tmp/gridfix-noblur.log`.

Di Vercel, 12 rute tetap meminta login tanpa sesi. Dengan sesi simulasi, grid lulus pada 390, 918 dan 1280 px dalam dua tema. Kelima filter dan tautan materi pertama berfungsi. Pengujian memakai Chrome dengan simulasi sentuh dan papan ketik. Belum diuji di HP fisik dengan akun asli. Lihat `tmp/gridfix-gate-alias.log` dan `tmp/gridfix-live.log`. Enam layar 02 di Figma sudah memuat semua materi. Perbandingan mencakup [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-13723), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-6312) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-3391). Tautan Pustaka dan Parts of speech tetap menuju layar 28 dan 40.

**30 Desember 2026 · Drilling sekali klik** — [Bank Soal](https://rung-r17-hp-rung10.vercel.app/#bank/drill) memakai [pratinjau terbaru](https://vercel.com/rung10/rung-r17-preview/EMJqSTxT8yKbKDTBsGM9np3cK1Ye). Sepuluh submateri masing-masing memuat 1.100 variasi. Sesi bawaan berisi 10 soal bertahap. Campuran mengambil satu soal dari tiap submateri untuk sesi standar. **Atur sesi** bersifat opsional. Hasil menampilkan pilihan, jawaban yang tepat dan alasan untuk tiap soal, termasuk jawaban benar. Progres tetap memuat riwayat dan draf lama.

- [Tes Pra-R25](tests/pra25.mjs) memeriksa 11.000 ID, pembatalan penggantian draf, dua sesi dan pembahasan 20 jawaban setelah muat ulang. Uji riwayat memeriksa satu hasil drilling dan satu Reading ITP setelah masuk ulang. Ketiga belas tes unit drilling dan riwayat lulus. Pengujian antarmuka lama dengan akun simulasi juga memeriksa tautan lama, latihan ulang yang belum selesai, audio dan bukti jawaban Listening. Lihat `tmp/quickdrill-test.log`, `tmp/quickdrill-history.log`, `tmp/quickdrill-unit.log`, `tmp/quickdrill-classic2.log` dan `tmp/quickdrill-listen.log`.
- Chrome menguji tampilan lokal pada tujuh lebar 320–1280 px dalam dua tema tanpa blur. Di Vercel, 54 referensi aset cocok dan 12 rute tanpa sesi tetap meminta login. Uji sesi simulasi mencakup 390, 805 dan 1280 px, 10 submateri, 100 soal campuran unik tingkat menengah, pembahasan dan pembukaan ulang melalui Progres. Belum diuji pada HP fisik dengan akun asli. Lihat `tmp/quickdrill-qa.log`, `tmp/quickdrill-gate-alias.log` dan `tmp/quickdrill-live.log`.
- [Panduan prototipe](docs/R02-jalur-belajar.md#desain-website-di-figma) memuat alur terbaru. Sebanyak 30 bingkai Figma untuk layar 05 dan 19–22 diperbarui, dengan 108 tujuan klik di ukuran dan tema yang sesuai. Perbandingan mencakup [Bank Soal HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-14486), [pengaturan tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=123-1536) dan [hasil desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=123-1299). Figma menggunakan satu contoh Reading untuk mendemonstrasikan alur kedua jenis sesi.

**30 Desember 2026 · Belajar dan Pustaka disatukan secara lokal** — [Pemetaan](docs/R24A-materi-belajar.md) mencakup 20 materi, 13 ringkasan paket, 14 dokumen dan tiga folder. Penjelasan yang berulang dipadukan dengan materi induk. Contoh dan rujukan dapat dicari. Latihan tetap di Bank Soal. Tidak ada perubahan pada database atau Vercel.

- Build React dan [uji Chrome](tests/materials.mjs) lulus. Pada simulasi domain publik ada 21 contoh unik dan tanpa tautan Drive. Pratinjau lokal lengkap memuat 39 contoh unik, 14 tautan dokumen dan tiga folder. Uji memeriksa kelima menu, empat filter, alamat lama, pencarian, penanda, status baca, catatan dan riwayat setelah muat ulang pada lebar 360, 390, 757 dan 1280 px. Bukti di `tmp/materials-qa.log`. Supabase belum memuat materi pengelola terbit. Revisi, audio dan transkrip diuji dengan data sementara. Isi Drive, akun asli dan HP fisik belum diuji.
- [Panduan Figma](docs/R02-jalur-belajar.md#desain-website-di-figma) diperbarui. Dua belas bingkai layar 02 dan 40 disinkronkan dari website dalam dua tema. Perbandingan mencakup [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-13723), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-6312) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-7235). Seluruh 18 tujuan klik konten sesuai ukuran dan tema. Enam bingkai layar 28 dihapus setelah dipastikan tidak ada lagi tautan masuk.

**30 Desember 2026 · Bank Soal** — Paket soal mengikuti tema aktif. Daftar, audio, pencarian, filter, penanda dan hasil kosong memakai warna kaca RUNG. Tampilan soal dan cetak tidak diubah. Drilling menyediakan satu pemilih 20 materi untuk cek lima soal, pembahasan singkat dan hafalan dari 10 tema. Delapan materi memakai 40 soal cek khusus, sisanya mengambil soal dari paket atau drilling. Tantangan harian memilih 10 soal dari paket tetap berdasarkan tanggal. Tes awal menyarankan materi sesuai jalur.

- Build dan [uji Chrome](tests/bank-catalog.mjs) lulus di 360, 390, 757 dan 1280 px, terang serta gelap. Uji memakai sesi simulasi, sentuhan atau papan ketik, pengurangan gerak dan tampilan tanpa blur di layar kecil. Cakupan mencakup 11.000 variasi, keempat mode, pencarian, penanda, audio, alamat lama, draf harian dan tes awal, hafalan, cek penguasaan dan satu hasil di Progres setelah muat ulang. Log di `tmp/packs-qa.log`.
- [Panduan layar](docs/R02-jalur-belajar.md#desain-website-di-figma) dan prototipe disinkronkan. Sebanyak 18 bingkai layar 05, 19 dan 47 diperbarui, enam layar 42 kembali ke Drilling dan 114 tujuan klik diverifikasi. Perbandingan dengan website mencakup [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3608), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-5779) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-4260).

**30 Desember 2026 · Verifikasi Vercel** — [Pratinjau tetap](https://rung-r17-hp-rung10.vercel.app/#bank/paket) mengarah ke [deployment JU1WucA4cEqR2PnRARMPXS6AZRAF](https://vercel.com/rung10/rung-r17-preview/JU1WucA4cEqR2PnRARMPXS6AZRAF) dari build `9fc4797` termasuk `da41658`. HTTP 200, 55 referensi aset cocok. Ikon RUNG yang sempat batal dimuat saat berpindah halaman diuji ulang, HTTP 200 dan isinya identik dengan build.

- Pada 390 dan 1280 px, sembilan rute langsung tanpa sesi mengarah ke halaman masuk. Uji dua tema dengan sesi simulasi pada aset live mencakup pencarian, penanda, audio, draf dan hasil cek penguasaan. Log lokal `tmp/packs-gate-alias.log` dan `tmp/packs-live.log`.
- Setelah muat ulang di browser dengan akun aktif, [Belajar](https://rung-r17-hp-rung10.vercel.app/#belajar) menampilkan kolom pencarian dan empat kategori. [Drilling](https://rung-r17-hp-rung10.vercel.app/#bank/drill) memuat pintasan ringkas. Paket soal menampilkan delapan paket termasuk audio tanpa panel tambahan. Tidak ada latihan yang dikerjakan di akun asli. HP fisik belum diuji untuk revisi ini.

**30 Desember 2026 · Kalender langsung Pra-R25, lokal** — Beranda memperbarui ikon dan jumlah hari aktif dalam 30 hari, streak saat ini serta rekor sepanjang riwayat akun. Perhitungan memakai tanggal lokal. Rentetan yang berakhir kemarin tetap berlaku sampai tengah malam. Catatan lama yang hanya berisi jumlah jawaban harian dipertahankan. Untuk sesi baru, draf dan jawaban sementara belum dihitung.

- [Uji Chrome](tests/activity.mjs) lewat `npm run test:activity` memakai Auth, PostgREST dan PostgreSQL lokal sementara. Dua tab dan dua sesi browser terpisah memeriksa baca materi, drilling, Reading ITP, penyelesaian tryout iBT terpandu, satu hari untuk beberapa aktivitas, notifikasi berulang, sambung ulang, muat ulang, keluar akun dan ganti pengguna. Jam simulasi Jakarta melewati tengah malam dengan rekor lama 34 hari. Build dan 10 tes unit akun serta ITP lulus. Log di `tmp/live-activity.log`, `tmp/rtbuild.log` dan `tmp/rt-unit.log`.
- [Migrasi lokal](supabase/migrations/202612300001_r24a_activity.sql) mengirim hanya nomor revisi pada kanal privat per akun. [Pengujian RLS](tests/activity-realtime.sql) memakai tabel pengganti dan sesi Auth lokal. Pemilik dapat membaca sinyal. Topik salah, sesi tidak aktif dan akun lain tidak dapat membacanya. Beranda hanya berlangganan saat terlihat dan memeriksa revisi ketika tersambung kembali.
- Uji visual terang dan gelap di 320, 360, 390, 757 dan 1280 px. [Panduan layar](docs/R02-jalur-belajar.md#desain-website-di-figma) serta 18 bingkai Figma untuk layar 01, 39 dan 43 diperbarui. Posisi angka dan 24 tujuan klik diperiksa pada [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-13268), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-8433) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-2923).
- Untuk tes lokal, WebSocket Realtime disimulasikan menggunakan keluaran pemicu SQL. Uji terhubung dicatat di bawah.

**30 Desember 2026 · Kalender langsung di Supabase dan Vercel** — [Beranda RUNG](https://rung-r17-hp-rung10.vercel.app/#beranda) memakai [deployment final](https://vercel.com/rung10/rung-r17-preview/E3Lnbk5Y2z4FqRmRN5MrvLYYdoht) dari `1357166` dengan perbaikan logout. Tidak ada perubahan desain setelah sinkronisasi Figma.

- [Migrasi](supabase/migrations/202612300001_r24a_activity.sql) tercatat sebagai `20261230130057_r24a_activity` di Supabase RUNG. Pemicu memeriksa pemilik. RLS tetap aktif. Pemilik dengan sesi aktif dapat membaca dua sinyal privat berisi nomor revisi dan ID pesan. Topik lain dan sesi tidak aktif menerima nol. Hak akses publik tidak berubah. Advisor keamanan tidak menunjukkan temuan baru.
- Pada [deployment awal](https://vercel.com/rung10/rung-r17-preview/9JitiZdRidfGQd5bCLLxZy8hKSsy), dua sesi QA di Chrome desktop dan browser terpisah berukuran 390 × 844 menguji kedua arah tanpa memuat ulang. Masuk dan membuka materi menghasilkan nol hari. **Sudah paham** di desktop mengubah kalender HP menjadi 1 dari 30 hari. Drilling di HP menambahkan keterangan latihan di desktop setelah melihat hasil. Setelah muat ulang, streak, rekor, dan jumlah hari aktif tetap satu. Pada versi final, **Perlu diulang** juga langsung mengaktifkan kalender di browser kedua. HP fisik belum diuji.
- Uji awal menemukan muat ulang saat keluar bisa membatalkan permintaan logout. [Perbaikan](src/account/session.mjs) menunggu permintaan selesai. [Uji regresi](tests/activity.mjs) lulus. Pada versi final dua permintaan logout berstatus HTTP 204. Jumlah sesi QA kedua di server turun dari 2 ke 1 lalu 0. Sesi desktop tetap aktif setelah HP keluar. Kedua browser menolak akses langsung ke Beranda setelah keluar.
- Dua akun QA sintetis tetap terpisah dari pengguna asli. Akun uji pertama diblokir 24 jam dan hanya dua sesi uji lamanya yang diberi waktu kedaluwarsa langsung. RLS memastikan sesi tersebut tidak dapat membaca progres atau sinyal. Kedua akun QA berakhir dengan nol sesi aktif. Tidak ada progres pengguna asli yang diubah untuk tes.
- Alamat tetap mengembalikan HTTP 200. Seluruh 55 referensi aset cocok. Ikon yang batal dimuat saat perpindahan rute diperiksa terpisah dan identik. Sembilan rute tanpa login pada 390 dan 1280 px mengarah ke Akun. Beranda dengan sesi aktif memuat tiga statistik. Log lokal `tmp/rt-ship-logout.log`, `tmp/rt-final-check.log` dan `tmp/rt-final-gate-alias.log`.

**31 Desember 2026 · Kalender bulanan di [Beranda RUNG](https://rung-r17-hp-rung10.vercel.app/#beranda)**

- Kalender membuka bulan berjalan menurut waktu setempat. **Hari aktif** mengikuti bulan yang dipilih, sementara streak saat ini dan rekor memakai seluruh riwayat akun. Tanggal mendatang tidak menambah aktivitas. Tidak ada migrasi atau perubahan riwayat pengguna.
- `npm run build` dan [`npm run test:activity`](tests/activity.mjs) lulus. Dalam uji dua sesi lokal dengan simulasi Realtime, tanggal 29 Februari 2024 langsung aktif di layar HP tanpa berpindah bulan. Uji meliputi Februari 1900, 2000, 2024, 2100 dan 2400, pergantian tahun, penyegaran, isolasi akun dan rekor 34 hari. Saat jam uji Jakarta melewati 31 Desember ke 1 Januari, kalender mengikuti bulan baru atau tetap pada riwayat yang dipilih. Log lokal `tmp/month-test.log` dan `tmp/month-clock.log`.
- Dua tema pada tujuh lebar 320–1280 px lulus 112 pemeriksaan tata letak. [Prototipe Beranda](docs/R02-jalur-belajar.md#desain-website-di-figma) memuat contoh bulan sebelumnya, berikutnya dan pemilih bulan pada layar 64–66. Perbandingan 72 frame desktop, tablet dan HP serta 348 tujuan klik di Figma lulus.
- [Deployment Vercel](https://vercel.com/rung10/rung-r17-preview/CsiC3R8URgYqB8jZznQUkVE2pAVu) siap. Di alamat tetap, Chrome membuka Januari 2027 dari Desember 2026, menampilkan 29 tanggal pada Februari 2024, lalu kembali dengan **Hari ini**. Pada lebar efektif 390 px, November menampilkan 30 tanggal tanpa luapan horizontal. Sembilan rute tanpa sesi tetap menuju Akun di 390 dan 1280 px. Uji HP memakai emulasi. Sinkronisasi bulan lama diuji lokal, tanpa menulis aktivitas pada akun live. Log lokal `tmp/month-fig.log`, `tmp/month-check.log` dan `tmp/month-gate2-alias.log`.

## Prioritas 3 · Materi pembelajaran

### R25 Kurikulum bahasa Inggris lengkap

**Hasil yang dicari** — Pelajar bisa mengikuti jalur dari Pre-basic hingga Advanced dengan tujuan dan ukuran penguasaan yang jelas.

- [x] Petakan materi R05, bab Kamus, dan Grammar dasar R18 ke setiap tingkat. Tentukan urutan, prasyarat, tujuan, dan materi yang masih kurang.
- [x] Lengkapi setiap bab dengan penjelasan, contoh, latihan terbimbing, dan evaluasi mandiri. Hubungkan hasil ke Peta belajar, pembahasan di akhir sesi, dan rekomendasi berikutnya.
- [x] **Uji** — Telusuri jalur pemula dan pelajar yang sudah mengikuti tes awal. Coba hasil di bawah dan di atas syarat penguasaan. Periksa saran mengulang, akses bab berikutnya, dan pemulihan posisi.

**31 Desember 2026 · R25** — [Peta belajar](docs/R25-kurikulum.md) mengurutkan 20 materi lama dan 5 bab baru dari Pre-basic sampai Advanced. Setiap bab menautkan 8 tema Kamus, latihan terbimbing dan cek 5 soal di Bank Soal. Seluruh 200 tema tercakup satu kali. Ada 25 soal baru dengan pembahasan. Progres dan draf memakai penyimpanan per akun yang sudah ada.

**Bukti uji** — Build dan 58 uji unit lulus. `npm run test:r25` memakai dua akun lokal terpisah. Draf kembali ke soal kedua setelah masuk ulang, 3/5 menyarankan ulang, 4/5 lanjut ke Noun phrases. Tes awal mengarah ke Simple present tanpa meluluskan bab. Hasil 5/5 mengarah ke Present continuous. Tautan lama, pembahasan, riwayat dan pemulihan posisi lulus. Uji materi, katalog dan Pra-R25 mempertahankan 11.000 variasi drilling serta simulasi ITP 140 soal.

**31 Desember 2026 · Kamus** — Cari arti, Per tema dan Kata saya mengikuti tema layar. `npm run test:kamus-theme` lulus di Chrome pada 360, 390, 757 dan 1280 px dalam mode gelap dan terang. Posisi tab, pencarian “bank”, formulir laporan, simpan, filter kosong dan pindah bab lulus. Dua jenis PDF tetap putih pada delapan kombinasi. Uji memakai simulasi layar dan sesi terisolasi.

**Desain** — [Panduan layar](docs/R02-jalur-belajar.md#desain-website-di-figma) diperbarui. Figma HP, tablet dan desktop dua tema mencakup 78 frame R25 (02, 40, 67–77) dan 66 frame Kamus. Pemeriksaan mencakup 888 tujuan interaksi R25 dan 954 di Kamus. Contoh tampilan dibandingkan dengan website, termasuk [Peta belajar](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=242-2394) dan [Kamus](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-15057).

**31 Desember 2026 · Rilis** — Build `3e16432` terpasang di [alamat RUNG yang sama](https://rung-r17-hp-rung10.vercel.app/) melalui [Vercel Preview](https://vercel.com/rung10/rung-r17-preview/CXGewamHdjQ49LgAuvkHbohwvzV4) tanpa migrasi. HTTP 200, 56 referensi aset dan isi empat berkas data Kamus cocok dengan build. Dalam keadaan keluar, 12 rute mengarah ke login pada 390 dan 1280 px. Di website live dengan layanan akun disimulasikan, kelima tingkat, 25 bab, contoh latihan terbimbing, ketiga tab Kamus, 250.000 entri, pencarian, simpan dan dua jenis PDF lulus pada 390 px gelap dan 1280 px terang. Tidak ada penulisan ke akun asli atau pengujian HP fisik.

**Catatan performa** — Waktu unduh Kamus bervariasi. Satu sesi desktop melewati batas 100 detik. Pada uji ulang Chrome tanpa QUIC, data utama selesai pada detik ke-24 dan frasa tambahan pada detik ke-45 sejak awal sesi. Penyebab keterlambatan belum terisolasi.

**31 Desember 2026 · Revisi pratinjau cetak Kamus** — Kontrol mengikuti tema. Judul, pengaturan, keterangan dan kertas memiliki batas kiri dan kanan yang sama. Pada lebar 390 px, isi kini berjarak 32 px dari kedua sisi layar. `npm run test:kamus-theme` lulus di Chrome untuk lebar 320, 360, 390, 430, 757 dan 1280 px dalam dua tema. Pengukuran mencakup bab 1, 54, 200 dan Kata saya. Sebanyak 24 PDF satu halaman diuji ukuran dan orientasi A4-nya. [Figma layar 78–81](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=252-8493) mencakup 24 frame, 78 sambungan baru dan 268 interaksi terperiksa. Uji lokal memakai simulasi sentuh dan keyboard. Cetak fisik belum diuji.

### R26 Grammar Book

**Hasil yang dicari** — Pelajar dapat mencari satu aturan tata bahasa dan melihat kapan serta bagaimana memakainya.

- [x] Sediakan indeks di Belajar untuk susunan kalimat, kelas kata, tenses, kalimat aktif dan pasif, serta topik lanjutan. Gunakan materi R18 dan R25 sebagai rujukan bersama.
- [x] Tampilkan rumus, contoh positif, negatif, dan interogatif, arti Indonesia, serta kesalahan umum dan perbaikannya. Tautkan ke Kamus dan latihan yang tepat.
- [x] **Uji** — Cari *simple present*, bandingkan *She studies* dan *Does she study?*, lalu buka latihan dan kembali ke aturan yang sama. Periksa contoh dan tabel di layar sempit.

**31 Desember 2026 · R26** — [Grammar Book](docs/R26-grammar-book.md) memakai tab Grammar di Belajar. Keempat kelompok memakai 12 ID pelajaran lama, termasuk Susunan kalimat R18. Tersedia 18 pola, 54 contoh dengan arti Indonesia dan 12 koreksi. Tautan ke Kamus dan latihan memakai alur R25. Tidak ada perubahan basis data.

**Bukti uji lokal** — `npm run test:r25` mencakup [uji Grammar Book](tests/grammar-book.mjs) dengan dua akun lokal terpisah. Pencarian *simple present* dan *Does she study?*, latihan, kembali ke aturan, Kamus dan pencatatan satu hasil di Progres lulus. Chrome diuji dalam dua tema pada lebar 320, 360, 390, 430, 757 dan 1280 px. Semua tabel diperiksa di 320 dan 1280 px. PDF R18 tetap dua halaman. Semua 12 tautan kata membuka hasil Kamus. `node tests/materials.mjs` dan 12 uji Belajar serta Peta belajar lulus. Layar HP memakai simulasi sentuh, belum diuji di HP fisik.

**Desain dan build** — [Panduan alur React](docs/R02-jalur-belajar.md#dari-beranda-ke-latihan) dan [Figma](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=255-14880) sinkron untuk HP, tablet dan desktop di dua tema. Layar 02 dan 40 mempertahankan ID lama. Layar 82–86 mencontohkan pencarian dan latihan. Dari 42 frame, 550 interaksi terperiksa termasuk 192 sambungan yang disetel. Build lokal di port 4190 memberi HTTP 200 dan HTML sesuai hasil build.

**31 Desember 2026 · R26, tema dan tata letak** — Di versi sebelumnya, panel *Parts of speech* dan *Simulasi TOEFL ITP* berwarna putih dalam mode gelap. [Aturan layar](src/ui/modules.css) menyamakan warna materi, catatan, soal, audio, jawaban, pembahasan, hasil, dialog dan pesan status dengan tema aktif. Batas kiri dan kanan halaman mengikuti header. Aturan hanya berlaku di layar, kertas A4 tetap putih.

**Bukti regresi** — [Uji Chrome](tests/theme-layout.mjs) lulus 552 pemeriksaan tampilan dan geometri termasuk 25 materi, alur soal, pemuatan, hasil kosong, kegagalan audio dan katalog. Matriks utama memakai 320, 360, 390, 430, 757 dan 1280 px di kedua tema. Kasus tambahan memakai 390 dan 1280 px. Lulus juga `materials`, `bank-catalog`, `test:pra25` (11.000 ID, 140 jawaban ITP, dua akun lokal), `test:r25`, `test:kamus-theme` dan `npm run build`. HP diuji lewat simulasi sentuh di Chrome.

**31 Desember 2026 · Rilis R26** — [Pratinjau](https://rung-r17-preview-c574unt0k-rung10.vercel.app/) dan [alamat tetap](https://rung-r17-hp-rung10.vercel.app/) memakai `183919d` termasuk Grammar Book `d11bbbd` dan pratinjau A4 `28e0917`. HTTP 200, 56 versi aset dan isi delapan berkas inti cocok. Uji awal pratinjau sempat *timeout*, uji ulang 5 rute dan 12 rute per lebar di alamat tetap lulus tanpa sesi. Dua sesi Chrome terisolasi 390/1280 px memakai aset live dan respons akun lokal. Pada *Parts of speech* dan ITP, panel putih berubah menjadi `rgba(29,32,59,.97)` di tema gelap. Sebanyak 88 pemeriksaan tampilan live lulus. Tidak menguji kredensial produksi maupun HP fisik.

**Figma** — 17 layar × 3 ukuran × 2 tema diperbarui pada frame lama. 264 interaksi diperiksa, termasuk [Parts of speech](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=169-1468) dan [Simulasi ITP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=188-2090). Keduanya dibandingkan dengan tampilan Chrome. Nomor dan alur tetap.

### R26A Audit standar TOEFL & IELTS

**Hasil yang dicari** — Pelajar tahu perbedaan latihan umum, latihan keterampilan dan simulasi, serta kapan jawaban akan dibahas. Hasil belajar terbantu terpisah dari hasil tes.

- [x] Catat acuan resmi ETS ITP, iBT sejak Januari 2026, IELTS Academic dan General Training beserta rubrik, keterampilan, tugas, tingkat, waktu, jumlah, skor dan aturan audio.
- [x] Petakan seluruh materi dan 11.000 variasi ke latihan umum atau jenis tugas yang relevan. Periksa sumber, izin, batas R15 dan konten eksternal. Prioritaskan kesenjangan untuk R27, R28 dan R35–R38.
- [x] Validasi seluruh variasi secara otomatis. Selesaikan sampel berlapis per jenis dan templat tanpa melihat kunci. Periksa pembahasan, bukti bacaan, audio dan kesulitan. Perbaiki temuan terverifikasi dan laporkan batas cakupan.
- [x] Beri pilihan sebelum latihan. Mode Belajar tanpa waktu, langsung kunci pilihan pertama dan tampilkan pembahasan. Mode Tes memakai batas waktu dan menahan kunci hingga selesai. Tryout hanya Mode Tes sesuai aturan waktu dan audio format yang tersedia.
- [x] Tampilkan soal keliru dan kosong, pilihan pengguna, kunci, penjelasan, bukti serta alasan pengecoh bila tersedia. Bisa mengulang kesalahan tanpa menu Review. Simpan satu hasil berlabel per sesi dan pisahkan nilai tes dari latihan terbantu.
- [x] Uji benar, salah, kosong, batas waktu, muat ulang, lanjut draf, privasi jawaban dan progres per akun tanpa duplikat. Cek tema serta navigasi HP, tablet dan desktop, lalu sinkronkan Figma.

**31 Desember 2026 · R26A lokal** — [Matriks, sumber, izin dan bukti](docs/R26A-audit-ujian.md). 25 materi dan 11.000 variasi dipetakan, 150/150 sampel tanpa kunci cocok. Mode Belajar langsung membahas pilihan pertama. Mode Tes menyimpan tenggat dan menunda pembahasan. Tryout hanya Mode Tes. Pengulangan soal salah dan kosong tersedia pada soal internal. iBT dan IELTS eksternal tetap memakai evaluasi mandiri. RUNG tidak mengendalikan kunci atau audio di situs pihak ketiga.

**Bukti uji** — `npm run test:r26a` lulus 13 tes data, 564 pemeriksaan tampilan dan [skenario dua mode](tests/practice-modes.mjs). Uji akun lokal Pra-R25 dan R25 serta katalog lulus. Pemulihan setelah login dan muat ulang, ITP 140 jawaban, pemisahan nilai dan hasil tunggal diperiksa. Tidak ada penilaian ahli, pengujian HP fisik atau rilis R26A.

**Figma** — 186 frame dalam dua tema dan tiga ukuran diperbarui, termasuk [pilihan mode](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=265-3882) dan [contoh Mode Tes](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=265-3473). 28 frame memakai tata letak terang terbaru dengan palet gelap dari frame HP setelah dua kiriman kedaluwarsa. 456 tujuan klik diperiksa tanpa tautan putus. Pilihan Indra pada layar 20 disambungkan ke pembahasan 21 pada keenam profil. Perbandingan visual dilakukan pada sampel.

**31 Desember 2026 · R26A dirilis** — [Commit 52e8727](https://github.com/riansaputraa/RUNG/commit/52e87274a96d57cc78938c0d5ca7fefb41be03c6) dikonfirmasi di main. [Pratinjau](https://rung-r17-preview-7r1vvwluf-rung10.vercel.app/) lulus 5 rute sebelum dialihkan ke [alamat tetap RUNG](https://rung-r17-hp-rung10.vercel.app/). Di alamat tetap, HTTP 200, 56 versi aset dan isi 8 berkas inti cocok. Saat keluar, 12 rute per lebar (390 dan 1280 px) meminta login. Aset live dengan akun dan penyimpanan simulasi lulus 92 pemeriksaan tampilan serta uji dua mode, jawaban pertama, waktu habis, muat ulang, pengulangan ITP dan hasil tunggal. Tidak memakai kredensial produksi atau HP fisik.

### R27 Reading Corner

- [x] **Temuan R26A** — Beri penunjuk paragraf bukti untuk setiap jawaban dan bedakan identifikasi fakta, pendapat, judul serta inferensi pada bacaan Academic dan GT.

**Hasil yang dicari** — Pelajar membaca sesuai tingkat, memahami konteks, dan menyimpan kosakata tanpa kehilangan posisi baca.

- [x] Sediakan artikel bertingkat, cerita pendek, dan berita edukatif di Belajar. Catat sumber, izin penggunaan, tingkat, topik, dan perkiraan waktu baca.
- [x] Rapikan header daftar materi Belajar: ganti kartu besar Peta Belajar dengan tombol ringkas **Peta Belajar ↗** di kanan sejajar filter Semua, Grammar, Vocabulary, TOEFL, IELTS pada desktop. Di HP/tablet sempit, pindahkan tombol ke baris berikutnya dan rata kanan; filter tetap utuh dan tidak terpotong, lebar konten serta margin kiri-kanan konsisten. Tautan, level, materi berikutnya dan progres penguasaan tetap tersedia saat halaman Peta Belajar dibuka. Uji tema terang/gelap, lebar 320–1280 px, sentuhan dan keyboard; jangan ubah data progres atau alur materi.
- [x] Tambahkan soal pemahaman tentang gagasan utama, detail, dan kesimpulan. Hubungkan pembahasan dengan kalimat bukti. Simpan posisi baca dan soal yang ditandai.

#### O01 Kosakata dari bacaan

- [x] Izinkan pelajar menyorot kata atau frasa, melihat arti sesuai konteks di Kamus, dan menyimpan arti pilihan beserta kutipan, sumber, serta posisi ke **Kata saya**. Gunakan data yang sama untuk pengelolaan koleksi di [R32](#r32-kamus-personal-lanjutan).
- [x] **Uji** — Simpan *by heart* dua kali dari kutipan yang sama. Pastikan hanya ada satu entri. Buka kutipan dari Kata saya, kembali ke paragraf asal, lalu periksa posisi baca, jawaban, dan penanda soal setelah muat ulang.

**1 Januari 2027 · R27 dan O01 teruji lokal** — [Reading Corner](src/ui/readings.mjs) memuat 9 bacaan orisinal RUNG, masing-masing 3 paragraf. Cerita, artikel, dan berita tersedia di tingkat Dasar, Menengah, dan Lanjut. Metadata mencantumkan topik, waktu baca, sumber dan penggunaan. Tiga berita ditulis dari fakta [PBB](https://www.un.org/en/observances/education-day/background), [NASA OSIRIS-REx](https://science.nasa.gov/mission/osiris-rex/) dan [NASA DART](https://www.nasa.gov/news-release/nasa-confirms-dart-mission-impact-changed-asteroids-motion-in-space/). Academic dan General Training menandai konteks latihan. Durasi enam menit untuk empat soal adalah pengaturan RUNG. Build React lulus tanpa `reading.js` lokal, `drive-links.js` atau alamat Drive.

- [Uji Chrome](tests/reading-corner.mjs) melalui `npm run test:r27` lulus 120 pemeriksaan tampilan pada 320, 360, 390, 430, 757 dan 1280 px di dua tema. Tombol Peta Belajar diakses lewat sentuhan dan keyboard. Uji otomatis mencocokkan 36 soal, opsi, indeks kunci, kalimat bukti dan 18 kosakata dengan teks. Untuk *The Last Line*, Mode Belajar mencatat jawaban pertama dan menjelaskan langsung. Mode Tes menyembunyikan pembahasan sampai selesai, termasuk untuk soal kosong. Dua hasil tetap terpisah setelah muat ulang.
- [Uji akun](tests/reading-account.mjs) melalui `npm run test:r27:account` lulus dengan Supabase Auth, PostgREST dan PostgreSQL lokal. Dua akun terisolasi. Posisi, kutipan, tanda dibaca, penanda dan jawaban berpindah dari 390 ke 1280 px. Satu hasil kembali ke akun asal. Sorotan *by heart* dua kali menghasilkan satu entri. Pilihan arti Kamus untuk *song* menyimpan kutipan. Makna atau sumber yang berbeda tetap terpisah setelah penggabungan. Sebelas uji akun dan Peta serta regresi mode R26A lulus.
- [Figma dan panduan](docs/R02-jalur-belajar.md#desain-website-di-figma) diperbarui pada layar 02, 47, 82 dan 93–103 untuk tiga ukuran dan dua tema. Sebanyak 348 tujuan interaksi diperiksa. Contoh [HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=272-2583), [tablet](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=272-8585) dan [desktop](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=106-469) dibandingkan dengan website.
- Pratinjau sementara 4191 lulus pemeriksaan akses tanpa sesi untuk kedua rute dan kecocokan aset. Port 4190 sempat berhenti merespons dan kebijakan lingkungan memblokir restart. Belum diuji di HP fisik atau login Google pada 4191.

**1 Januari 2027 · R27 dirilis** — [226f2d0](https://github.com/riansaputraa/RUNG/commit/226f2d0a1cba9045d831ca5d184e2e35f69bafeb) terverifikasi di `origin/main`. [Build Vercel](https://rung-r17-preview-n2kxxxe7x-rung10.vercel.app/) memakai [alamat tetap RUNG](https://rung-r17-hp-rung10.vercel.app/). HTTP 200, 56 referensi aset cocok, 15 rute per ukuran meminta login di 390 dan 1280 px. Uji masuk menggunakan akun simulasi dan aset rilis dalam cache lulus 40 pemeriksaan dua tema, termasuk bacaan, Kamus, dua mode dan satu hasil per sesi. Empat JSON Kamus dimuat dari salinan build setelah waktu unduh habis. Hash keempatnya cocok dengan unduhan terpisah dari Vercel. Akun produksi dan HP fisik tidak digunakan.

### R28 Listening Library

- [x] **Temuan R26A** — Sediakan audio orisinal atau berizin beserta transkrip, penanda bukti, aturan pemutaran per format dan uji pemulihan audio.

**Hasil yang dicari** — Pelajar bisa berlatih memahami berbagai penutur dan menemukan bagian yang sulit didengar.

- [x] Perluas [latihan R07](docs/R07-listening.md) dengan percakapan dan monolog dari beragam aksen. Cantumkan sumber, izin audio, tingkat, konteks, dan durasi.
- [x] Sediakan transkrip bertanda waktu, pengaturan kecepatan, pemutaran per bagian, dan latihan dikte dengan perbandingan jawaban terhadap transkrip.
- [x] **Uji** — Kerjakan dikte, dengarkan ulang bagian yang salah, lalu lanjutkan setelah koneksi terputus. Pastikan kontrol latihan bebas tetap terpisah dari aturan audio simulasi.

**1 Januari 2027 · R28 teruji lokal** — [Katalog, izin, aturan audio dan acuan format](docs/R28-listening-library.md). Belajar memuat tiga percakapan dan dua monolog. Empat MP3 baru memakai suara sintetis UK dan US Kokoro, ditinjau dengan mendengar seluruh berkas. A Change of Plans tetap memakai suara R07 dan ID lama. Bank Soal → Paket soal → Listening Library memuat 21 soal pemahaman dan 30 bagian dikte. Tidak ada klaim sertifikasi aksen atau skor resmi.

- [Uji Chrome](tests/listening-library.mjs) melalui `npm run test:r28` lulus. Kelima MP3 dapat diputar. Durasi, awal 30 bagian, batas putar, penanda transkrip dan 21 kunci diperiksa. Koreksi kata, ulang kesalahan, gagal muat dan coba lagi, timer, larangan putar ulang setelah reload serta pemisahan simulasi ITP lulus. Ada 120 pemeriksaan tata letak dan warna pada 320, 360, 390, 430, 757 dan 1280 px, termasuk penanda waktu satu baris di HP.
- [Uji dua akun](tests/listening-account.mjs) melalui `npm run test:r28:account` lulus dengan Supabase Auth, PostgreSQL dan PostgREST lokal. Audio yang sudah dimuat dapat diputar saat terputus. Draf, posisi dan kecepatan 0,75× berpindah dari 390 ke 1280 px setelah tersambung kembali. Akun lain tetap mulai dari nol pada 1×. Hasil 4/5 tercatat sekali dan tersedia di perangkat asal.
- Build, akses langsung tanpa sesi di 4191, 12 uji unit akun/ITP/listening, [lima bukti R07](tests/listening.mjs) di 360 dan 1280 px, regresi mode R26A, 120 pemeriksaan R27 dan sinkronisasi dua akun Reading Corner lulus. Pengujian memakai emulasi Chrome dan layanan lokal. Belum diuji pada HP fisik atau akun produksi. R28 dirilis setelah izin pengguna, lihat bukti berikut.
- [Figma dan alur](docs/R02-jalur-belajar.md#desain-website-di-figma) diperbarui pada 02, 25, 26, 47, 88 dan 104–116. Tiga ukuran, dua tema, 108 bingkai dan 354 tujuan interaksi diperiksa. Contoh transkrip HP, koreksi tablet dan katalog desktop dibandingkan dengan website. Grafik audio di 66 bingkai disesuaikan setelah impor.

**1 Januari 2027 · R28 dirilis** — [4c200a7](https://github.com/riansaputraa/RUNG/commit/4c200a759cc20fb76c138fee36dbb1800af02195) terverifikasi di main. [Build Vercel](https://rung-r17-preview-hqf2llczj-rung10.vercel.app/) terpasang pada [alamat tetap RUNG](https://rung-r17-hp-rung10.vercel.app/). Uji Chrome live lulus pemutaran cuplikan, lima rekaman di Belajar/Bank Soal, koreksi dikte dan 16 pemeriksaan tampilan terang/gelap pada 390 dan 1280 px. Sesi masuk dan penyimpanan memakai akun simulasi. HP fisik dan login Google produksi belum diuji ulang.

## Prioritas 4 · Kenyamanan dan pengelolaan

### R29 Mode gelap dan personalisasi

**Hasil yang dicari** — Pelajar bisa menyesuaikan tampilan dan suara agar nyaman belajar dalam waktu lama.

- [x] Sederhanakan modal **Profil Belajar** menjadi foto profil (unggah/ganti/hapus dengan pratinjau avatar), nama panggilan, dan Simpan; pindahkan Akun dan sinkronisasi ke Pengaturan. Hapus kontrol Target soal per hari dan Materi dan latihan tersimpan dari modal profil saja, tanpa menghapus riwayat atau data belajar. Validasi tipe/ukuran gambar, simpan foto per akun dengan akses sesuai pemilik, sediakan avatar default, dan pastikan foto/nama tidak tertukar saat berganti akun.
- [x] Sediakan menu **Pengaturan** terpisah yang ringkas. Usulan struktur: Akun & keamanan (email, ubah password, keluar dengan alur autentikasi yang sudah ada); Tampilan (terang/gelap/sistem, ukuran huruf, jarak antarbaris, efek animasi aktif/nonaktif); Audio (preferensi aksen UK/US dan kecepatan latihan, tidak mengubah aturan audio ujian); Privasi & data (status sinkronisasi progres dan akses pengelolaan data akun). Gunakan pengaturan yang sudah ada, bukan duplikasi; jangan mengubah daftar/login atau menghapus akun/data tanpa konfirmasi yang jelas.
- [x] Jaga siklus hidup avatar dan audio: bila memakai Supabase Storage, bucket profil privat dan akses kepemilikan per akun; saat ganti/hapus avatar, bersihkan objek lama melalui Storage API. Integrasikan pembersihan avatar sebelum penghapusan Auth permanen R23 (uji akun disposable di `tests/r23.mjs`), karena [pengguna pemilik objek Storage tidak bisa dihapus](https://supabase.com/docs/guides/auth/managing-user-data#deleting-users). [Hapus objek lewat Storage API](https://supabase.com/docs/guides/storage/management/delete-objects), bukan menghapus metadata SQL. Preferensi suara UK/US untuk latihan mengikuti ketersediaan voice perangkat dengan fallback yang jelas, bukan mengubah rekaman tetap Mode Tes/Tryout.
- [x] **Uji profil/pengaturan** — Ubah nama dan foto, muat ulang serta masuk di sesi/perangkat lain, ganti akun, tangani gambar invalid/gagal unggah, dan kembali ke avatar default. Pastikan tidak ada akses foto/data akun lain, profil dan Pengaturan mengikuti tema, lebar 320–1280 px, tanpa overflow serta margin simetris.
- [x] Simpan pilihan untuk tamu dan akun. Sediakan pratinjau dan tombol untuk kembali ke pengaturan awal. Pertahankan tata letak cetak dan aturan audio ujian.
- [x] Tambahkan microinteraction RUNG mengikuti pilihan pengguna dari [reels Vindoor Digital Agency](https://www.instagram.com/reel/DhjkjDvx_Ak/) (31 Desember 2026). Terapkan efek berikut dengan gaya Liquid Glass RUNG, bukan menyalin visual sumber:
  - **01 Toggle Squash** — transisi elastis halus pada pilihan tema terang/gelap; posisi dan status switch tetap jelas.
  - **04 Tab Pill Glide** — indikator tab meluncur pada Kamus, Bank Soal dan pemilih Mode Belajar/Tes; tab tetap di posisi semula tanpa menggeser konten.
  - **05 Skeleton Handoff** — placeholder berpindah halus ke konten nyata ketika materi, Kamus, atau soal dimuat; pertahankan tinggi/lebar konten untuk mencegah layout shift. Ada status error dan kosong.
  - **06 Button to Progress** — tombol cetak PDF, simpan hasil atau unduh materi berubah menjadi indikator proses; gunakan persentase hanya jika progres dapat diukur, tampilkan selesai atau gagal berdasarkan hasil aktual dan cegah submit ganda.
  - **07 Origin Aware Menu** — menu pengaturan/profil terbuka dari posisi tombol pemicu, bisa ditutup dengan klik luar dan Escape, fokus tetap dapat dinavigasi.
  - **08 Search Expand** — ikon pencarian berubah menjadi kolom input dengan animasi ringan; integrasikan pencarian global di [R31](#r31-pencarian-global). Jangan geser konten/header, fokus masuk ke input.
- [x] **Uji microinteraction** — Semua animasi mengikuti tema, ringan (umumnya 150–300 ms), bekerja dengan sentuhan dan keyboard, menjaga target sentuh serta margin kiri-kanan, tidak menghambat navigasi atau timer ujian, menghormati `prefers-reduced-motion` dan menyediakan kondisi tanpa animasi. Periksa seluruh enam efek pada HP/tablet/desktop di tema terang dan gelap.
- [x] **Uji** — Gunakan teks terbesar di layar HP pada kedua tema. Periksa keterbacaan tabel, grafik, transkrip, penanda jawaban, dan fokus papan ketik. Muat ulang dan ganti akun untuk memeriksa pemisahan preferensi.

**1 Januari 2027 · R29 teruji lokal** — [Panduan profil, preferensi dan urutan rilis](docs/R29-pengaturan.md). Foto JPEG berukuran 256 px disimpan di satu objek privat per akun. Migrasi memakai kebijakan pemilik untuk baca, unggah, ubah dan hapus. Fungsi R23 membersihkan objek lewat Storage API sebelum menghapus Auth.

- `npm run test:r29` lulus di dua konteks Chrome dengan Auth, PostgREST dan PostgreSQL lokal. Penyimpanan foto memakai tiruan HTTP Storage dengan kebijakan SQL nyata. Uji mencakup file salah, kegagalan unggah, penggantian dan penghapusan foto, akses akun berbeda, reload, tema sistem untuk tamu, ukuran terbesar dan jarak longgar pada HP emulasi, navigasi keyboard, PDF, laju listening dan Mode Tes 1×.
- `npm run test:r23` lulus penghapusan foto akun uji, penghapusan Auth, pemisahan akun lain dan pemulihan basis data cadangan. Build, 10 uji unit akun dan ITP, uji mode dan 120 pemeriksaan R28 lulus.
- `node tests/settings-motion.mjs` lulus pada 390, 757 dan 1280 px di dua tema. Uji mencakup indikator tab, pemilih mode ITP, jeda saat Kamus dimuat, tombol cetak dengan status aktual, buka/tutup dialog, fokus pencarian, pengaturan tanpa animasi dan preferensi pengurangan gerak sistem. Deskripsi enam efek pada brief dipakai sebagai rujukan karena video Instagram tidak dapat diakses. Pencarian global tetap dijadwalkan di R31.
- [Figma](docs/R02-jalur-belajar.md#desain-website-di-figma) memuat 36 bingkai Profil, Pengaturan dan Pencarian dalam tiga ukuran dan dua tema. Tautan dari header dan antara tab diperbarui. Tampilan terang dan gelap dibandingkan dengan website.
- Migrasi, fungsi R23 dan build R29 tersedia di repo lokal. Storage Supabase produksi, perangkat fisik, dan suara bawaan tiap perangkat masih perlu dicek saat rilis.

**1 Januari 2027 · R29 dirilis** — Migrasi r29_avatars terpasang di Supabase RUNG. Bucket privat menerima JPEG hingga 256 KiB, dengan empat kebijakan pemilik dan RLS aktif. Fungsi rung-delete-account versi 2 aktif dan menolak permintaan tanpa sesi. [Commit rilis](https://github.com/riansaputraa/RUNG/commit/44ef2b3) terpasang pada [alamat tetap Vercel](https://rung-r17-hp-rung10.vercel.app/). HTTP 200, 56 versi aset dan byte bundle cocok. Uji Chrome lulus lima rute tanpa sesi serta delapan pemeriksaan Profil dan Pengaturan dengan sesi simulasi di dua tema dan dua ukuran. Supabase menolak alamat contoh untuk akun disposable, sehingga unggah, ganti, dan hapus foto lewat akun produksi masih belum teruji.

### R29A Rapikan tab Akun dan Privasi

- [x] Samakan lebar tab dengan Tampilan dan Audio. Isi lebar kartu Akun dan rapikan susunan kartu Privasi di desktop dan HP.
- [x] Uji tema, email panjang dan konfirmasi keyboard. Perbarui bingkai Figma yang berubah.

**1 Januari 2027 · R29A teruji lokal** — Uji Chrome melalui `node tests/settings-layout.mjs` lulus 16 pemeriksaan pada 320, 390, 757 dan 1280 px dalam dua tema dengan akun simulasi. Kedua tab sejajar dengan Tampilan. Kartu Privasi berjajar dari tepi atas di desktop dan bertumpuk di HP. Uji email panjang serta buka dan batal konfirmasi penghapusan via keyboard lulus. Dua belas bingkai Figma diperbarui dengan ID dan tujuan tab yang sama. R29A disimpan lokal.

**1 Januari 2027 · R29A dirilis** — [105cad8](https://github.com/riansaputraa/RUNG/commit/105cad8) terverifikasi di main. [Alamat tetap Vercel](https://rung-r17-hp-rung10.vercel.app/) memuat R29A. Delapan pemeriksaan tata letak Akun dan Privasi lulus pada 390 dan 1280 px dalam dua tema. Uji masuk dan tampilan memakai akun simulasi.

**2 Januari 2027 · R29A lanjutan** — Akun memuat identitas, kata sandi, keluar dan Dasbor pengelola untuk editor. Privasi memuat sinkronisasi dan tindakan data. Permintaan sinkronisasi dibatasi 15 detik dan status ganda dihilangkan. Chrome memeriksa peran editor dan pelajar, email panjang, kegagalan dan percobaan ulang. Bingkai Akun dan Privasi diperbarui pada HP, tablet dan desktop di dua tema. Tautan ke Tampilan, Audio, Akun dan Progres diperiksa. [Akun](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=282-2834) · [Privasi](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=334-1684).

**2 Januari 2027 · Kapsul Pengaturan** — Keempat tab memakai satu gaya kapsul di layar modern dan layar akun. Border, latar glass, radius, jarak dan lebar terverifikasi pada 320, 390, 660 dan 1280 px dengan dua tema. Kapsul Akun dan Privasi disinkronkan di Figma. [Privasi HP](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=334-1684).

### R30 Mode offline dan PWA

**Hasil yang dicari** — Pelajar bisa memasang RUNG di perangkat dan mengakses materi pilihan tanpa koneksi.

- [x] Sediakan petunjuk pemasangan sesuai perangkat. Tawarkan unduhan per bab, bacaan, atau audio yang boleh disimpan. Tampilkan ukuran, status unduhan, dan pilihan menghapus berkas.
- [x] Tampilkan materi yang tersedia saat luring dan progres yang menunggu sinkronisasi. Tangani pembaruan konten serta perubahan di dua perangkat mengikuti R11 dan R23.
- [x] **Uji** — Unduh materi, aktifkan mode pesawat, buka ulang RUNG, lalu kerjakan latihan. Sambungkan kembali dan pastikan hasil muncul sekali. Periksa data akun setelah keluar pada perangkat bersama.

**1 Januari 2027 · R30 teruji lokal** — [Panduan pemasangan dan unduhan](docs/R30-unduhan.md). Bab, bacaan, dan audio tersimpan per akun. Shell publik tersedia saat koneksi putus dan akses unduhan memerlukan sesi yang berlaku. Hasil latihan luring kembali ke akun ketika RUNG dibuka online.

- npm run test:r30 lulus di Chrome dengan Supabase Auth, PostgREST dan PostgreSQL lokal. Pemeriksaan pemasangan memakai profil biasa. Uji tiga jenis unduhan, offline reload, putar MP3, hapus berkas, sinkron hasil tepat sekali pada dua sesi, akun kedua kosong, dan pembersihan IndexedDB saat keluar lulus. Tata letak diperiksa 320, 390, 757 dan 1280 px pada kedua tema.
- Build ulang, tujuh uji unit akun termasuk penggabungan hasil luring per ID, dan regresi R23 lulus. Cache service worker berisi tujuh berkas publik. Tidak menyimpan halaman akun, token atau kunci Mode Tes. Belum diuji pada HP fisik dan Safari.
- [Figma dan panduan layar](docs/R02-jalur-belajar.md#desain-website-di-figma) diperbarui pada layar 02 dan 123–125, tiga ukuran, dua tema dan 42 tujuan klik. R30 disimpan lokal.

**1 Januari 2027 · R30 dirilis** — [fec79f0](https://github.com/riansaputraa/RUNG/commit/fec79f0) terverifikasi di main dan [alamat tetap Vercel](https://rung-r17-hp-rung10.vercel.app/). Manifest, tujuh berkas shell, service worker, penolakan akses tanpa sesi, unduh, muat ulang luring dan sinkron satu hasil setelah kembali online lulus di Chrome dengan akun simulasi. Instalasi nyata pada HP dan akun produksi belum diuji.

**2 Januari 2027 · PWA lintas layar** — Tambahkan area aman layar, penyesuaian dialog saat keyboard terbuka dan gaya cadangan untuk browser tanpa CSS `@scope`. Perbaikan mencegah lembar bab Kamus dan pertanyaan Tryout melebar di WebKit. Chrome lulus 1.260 pemeriksaan tata letak dari 320–1280 px. WebKit lulus 380 pemeriksaan dalam mode gaya cadangan. Keduanya memakai dua tema dan autentikasi simulasi. Uji R30 lulus untuk pemasangan yang ditawarkan browser, akses luring, audio, dua akun dan sinkronisasi hasil sekali. Empat sesi R38 penuh lulus termasuk audio, pemulihan draf dan batas waktu. Belum ada uji perubahan ini dengan PWA terpasang atau keyboard asli di HP fisik.

**2 Januari 2027 · PWA dan Pengaturan dirilis** — [6b1e2f8](https://github.com/riansaputraa/RUNG/commit/6b1e2f8) di main. [Vercel](https://rung-r17-hp-rung10.vercel.app/) memakai deployment `dpl_6GyYddbgp1wdzQEeKHQppC82JJTy`, bundle `2ee980c1cd97aaab276a` dan header noindex. Preview dan alias masing-masing lulus 380 pemeriksaan Chrome dengan autentikasi simulasi pada 360, 375, 390, 430 dan 1280 px, termasuk Tryout aktif, Kamus dan kedua tab pengaturan. Vercel Toolbar dimatikan untuk preview proyek ini. Audit build bersih mencakup 404 berkas.

### R31 Pencarian global

**Hasil yang dicari** — Pelajar menemukan materi, kata, soal, catatan, atau riwayat dari satu kolom pencarian.

- [x] Perluas pencarian di bagian atas website. Kelompokkan hasil menurut jenis, tampilkan potongan yang cocok, dan sediakan filter topik, tingkat, serta jalur ujian.
- [x] Buka hasil langsung pada kata, paragraf, atau latihan yang relevan. Pertahankan kueri dan filter saat kembali. Batasi hasil pribadi pada pemiliknya dan jaga agar kunci ujian aktif tetap tersembunyi.
- [x] Terapkan **08 Search Expand** sesuai [R29](#r29-mode-gelap-dan-personalisasi): ikon membuka kolom pencarian dengan fokus langsung, tombol tutup/Escape mengembalikan fokus, dan kueri tetap tersedia saat kembali; tidak ada layout shift atau penghalang akses tanpa animasi.
- [x] **Uji** — Cari *borrow*, *meminjam*, dan potongan catatan pribadi. Coba filter, pencarian tanpa hasil, dan kembali dari halaman tujuan. Pastikan catatan serta riwayat tidak muncul setelah berganti akun.

**1 Januari 2027 · R31 teruji lokal** — [Panduan pencarian](docs/R31-pencarian.md). Ikon header membuka pencarian lima jenis hasil dan filter topik, tingkat serta ujian. Hasil mengarah ke kata, paragraf, catatan, paket atau topik latihan. Kueri dan filter kembali bersama dialog.

- npm run test:r31 lulus dengan dua akun di Chrome, Auth, PostgREST dan PostgreSQL lokal. Borrow dan meminjam masing-masing mengambil satu bagian Kamus. Tidak ada unduhan basis Kamus lengkap selama mengetik. Ukuran maksimum satu bagian 211.614 byte sebelum kompresi. Filter, kosong, Enter/Escape, Kembali, fokus catatan, empat lebar 320–1280 px, dua tema, hasil tes aktif dan pergantian akun diperiksa.
- Build dan regresi pengaturan gerak lulus. Animasi pencarian 200 ms, fokus keyboard dan pengurangan gerak sistem teruji. Opsi, kunci dan pembahasan tidak disalin ke indeks.
- [Figma dan panduan layar](docs/R02-jalur-belajar.md#desain-website-di-figma) diperbarui pada layar 83, 122 dan 126–128. Tiga ukuran, dua tema dan tujuan membuka serta menutup dialog dan contoh hasil diperiksa. R31 disimpan lokal.

**2 Januari 2027 · R31 dirilis** — [3b1c6ed](https://github.com/riansaputraa/RUNG/commit/3b1c6ed) terpasang pada [alamat tetap](https://rung-r17-hp-rung10.vercel.app/). Uji Chrome dengan akun simulasi lulus untuk login wajib, dua bagian indeks Kamus, borrow, meminjam, hasil dan fokus keyboard.

### R32 Kamus personal lanjutan

**Hasil yang dicari** — Pelajar dapat mengelompokkan kosakata dan menyimpan beberapa arti dari kata yang sama dengan konteks masing-masing.

- [x] Tambahkan folder, sunting arti, contoh penggunaan, dan catatan di **Kata saya**. Pertahankan kutipan dan tautan asal dari [O01 di Reading Corner](#o01-kosakata-dari-bacaan).
- [x] Bedakan entri berdasarkan kata dan makna. Gabungkan kutipan untuk makna yang sama tanpa menghapus sumber. Migrasikan kata lama beserta progresnya dan pisahkan jadwal Review untuk arti berbeda.
- [x] Sediakan impor dan ekspor dengan pratinjau. Tandai duplikat dan kesalahan per baris sebelum menyimpan.
- [x] **Uji** — Simpan *bank* dengan arti lembaga keuangan dan tepi sungai, lalu tambahkan lagi kutipan untuk salah satu arti. Pastikan dua makna tetap terpisah. Ekspor, impor kembali, dan periksa folder, sumber, catatan, serta progres.

**2 Januari 2027 · R32 teruji lokal** — [Panduan Kata Saya](docs/R32-kata-saya.md). Build, test:r32 dua akun dan test:r27 (120 pemeriksaan) lulus. Uji mencakup makna ganda, folder, sunting ID stabil, kutipan kembali ke paragraf, impor duplikat dan invalid, pemulihan jadwal serta dua tema pada 320–1280 px. Penyimpanan lama dipakai tanpa migrasi. Figma memperbarui 24 bingkai 08, 96, 129 dan 130 beserta tujuan tab, editor, impor dan sumber.

**2 Januari 2027 · R32 dirilis** — [8042421](https://github.com/riansaputraa/RUNG/commit/8042421) tersedia pada [alamat tetap Vercel](https://rung-r17-hp-rung10.vercel.app/). Chrome dengan sesi simulasi lulus untuk login wajib, folder, dua makna bank dan kutipan dari Reading Corner pada dua ukuran dan dua tema.

### R33 Masukan dan pelaporan bug

**Hasil yang dicari** — Pelajar bisa melaporkan masalah dari halaman tempat masalah ditemukan tanpa kehilangan sesi.

- [x] Sediakan tombol lapor pada soal, arti Kamus, audio, dan halaman. Bawa ID dan versi konten, arti terpilih dari R20, atau waktu audio yang relevan. Tampilkan informasi yang akan dikirim dan izinkan pelajar mengoreksinya.
- [x] Berikan nomor laporan dan status penanganan. Izinkan pengelola mengelompokkan laporan serupa, meminta rincian, dan mencatat hasil perbaikan. Jaga agar catatan pribadi tidak ikut terkirim otomatis.
- [x] **Uji** — Laporkan arti yang keliru dan audio yang terputus. Ulangi pengiriman setelah koneksi gagal, pastikan laporan tidak ganda, lalu cek bahwa pelajar bisa melanjutkan sesi dan melihat penyelesaiannya.

**28 Desember 2026 · Masukan R20** — Tombol **Laporkan arti** membuka [draf Kamus](docs/R20-akurasi-kamus.md#draf-laporan-r33) yang dapat diunduh. Hubungkan data tersebut ke pengiriman, nomor dan status laporan saat R33. Checklist keseluruhan tetap terbuka.

**2 Januari 2027 · R33 teruji dan dirilis** — [Panduan laporan](docs/R33-laporan.md). Build dan test:r33 lulus. Chrome pada 320–1280 px menguji dua tema, dua pelajar dan satu pengelola. Arti terpilih dan waktu audio dapat dikoreksi. Respons pengiriman yang terputus menghasilkan satu laporan setelah dicoba lagi. Status dan catatan pengelola terlihat oleh pelapor dan sesi latihan dapat diteruskan. Migrasi tambahan diterapkan pada Supabase RUNG. Pemeriksaan produksi mengonfirmasi RLS aktif, tiga kebijakan dan akses anonim ditolak. Pratinjau dan [alamat tetap Vercel](https://rung-r17-hp-rung10.vercel.app/) lulus alur login wajib, laporan audio, nomor dan daftar dengan layanan laporan simulasi di Chrome. Uji pengiriman akun sungguhan di produksi dan perangkat fisik belum dilakukan. [Figma](docs/R02-jalur-belajar.md#desain-website-di-figma) memperbarui layar 16, 105 dan 131–134 pada tiga ukuran dan dua tema. Tautan dari pemutar, formulir, penerimaan, daftar pribadi dan pengelola diperiksa.

### R34 Dasbor admin lanjutan

**Hasil yang dicari** — Pengelola tahu materi mana yang paling membutuhkan pemeriksaan dan dapat menelusuri hasil koreksinya.

- [x] Perluas [pengelolaan konten R14](docs/R14-pengelolaan-konten.md) dengan statistik penggunaan, soal yang sering salah beserta jumlah percobaan, dan pencarian Kamus tanpa hasil. Sediakan filter waktu, topik, dan jalur belajar.
- [x] Satukan laporan R33 dan antrean tinjauan R20–R21. Tampilkan sumber, versi, penanggung jawab, status, serta alasan perubahan. Hubungkan koreksi dengan pratinjau dan penerbitan versi baru.
- [x] **Uji** — Cocokkan angka dengan data contoh yang diketahui. Proses satu koreksi sampai terbit. Pastikan riwayat lama tetap merujuk ke versi asal dan akun pelajar tidak dapat membuka dasbor admin.

**2 Januari 2027 · R34 dirilis** — [Panduan dasbor](docs/R34-dasbor-pengelola.md). Build dan test:r34 lulus di Chrome dengan Auth/PostgreSQL lokal. Cakupan mencakup penolakan akses pengunjung/pelajar, dua akun unik, hitungan per percobaan, deduplikasi pencarian, laporan, pratinjau dan terbit koreksi Kamus, terbit paket versi kedua serta pembahasan versi pertama dari riwayat. Data R20 lulus 273 pemeriksaan. Uji browser lama R20 memakai build tanpa layanan akun sehingga berhenti di login wajib. Supabase produksi menerapkan migrasi tambahan dengan lima tabel privat ber-RLS dan tanpa akses tabel langsung. [Alamat tetap Vercel](https://rung-r17-hp-rung10.vercel.app/#admin) lulus alur 390/1280 px pada akun simulasi dalam dua tema. Supabase belum memiliki pengelola produksi saat pemeriksaan. Tidak ada akun asli yang diubah. [Figma 135–138](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=307-8) disinkronkan untuk dua tema dan tiga ukuran.

## Prioritas 5 · Praktik dan ujian

### R35 Pronunciation Practice

- [ ] **Temuan R26A** — Uji keterpahaman dan ketepatan pengulangan dengan sampel berizin dan rujukan penilai, tanpa mengonversi pelafalan menjadi skor resmi.

**Hasil yang dicari** — Pelajar bisa mendengar contoh, merekam pelafalannya, lalu mengenali bagian yang perlu diulang.

- [x] Sediakan contoh bunyi, kata, dan kalimat di Belajar yang terhubung ke Kamus. Tampilkan IPA, tekanan suku kata, dan pasangan bunyi yang sering tertukar.
- [x] Tambahkan 20 soal identifikasi pelafalan ke Bank Soal dalam Mode Belajar dan Mode Tes. Simpan satu hasil per sesi ke Progres dan pisahkan rekaman pribadi.
- [x] Minta akses mikrofon saat pelajar memilih merekam. Sediakan putar ulang contoh dan rekaman secara bergantian, rekam ulang, hapus, serta pilihan berlatih tanpa mikrofon. Jelaskan tempat penyimpanan rekaman.
- [x] **Uji** — Bandingkan *ship* dan *sheep*. Coba izin diterima, ditolak, serta perangkat tanpa mikrofon. Periksa pemutaran, penghapusan, dan kemampuan melanjutkan latihan.

**2 Januari 2027 · R35 teruji lokal** — [Panduan pelafalan](docs/R35-pelafalan.md). Delapan materi, 42 contoh sintetis UK/US, empat paket dengan 20 soal identifikasi. Build, test:r35 dan regresi Listening Library R28 (120 pemeriksaan tata letak) lulus. Chrome memutar empat cuplikan ship/sheep, menguji simulasi izin mikrofon, rekam-putar-hapus dan pelepasan mikrofon saat meninggalkan halaman. Dua akun terisolasi. Satu hasil per sesi tetap tercatat setelah reload dan pada perangkat browser kedua. Rekaman pelajar tidak ikut tersimpan di Progres atau statistik. [Figma](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=311-926) mengikuti Belajar, Peta belajar, Bank Soal, kedua mode, hasil dan Progres pada HP, tablet, dan desktop dalam dua tema. R35 tersimpan lokal.

**2 Januari 2027 · R35 Beta di Vercel** — [Pelafalan Beta](https://rung-r17-hp-rung10.vercel.app/#belajar/pelafalan). Test:r35 lulus dengan Auth lokal dan mikrofon simulasi. Chrome di pratinjau dan alamat tetap lulus login wajib, label Beta, pemutaran contoh, Mode Belajar dan tampilan 390/1280 px dengan sesi simulasi. Lima dari enam langkah selesai. Figma memakai label Beta. Mikrofon fisik dan validasi penilai belum diuji.

**Terhambat** Pelafalan Beta diterima Rian. Uji dengar buta dan validasi manusia dengan sampel berizin ditunda dan belum dicentang.

### R36 Writing Practice

- [x] **Temuan R26A** — Pisahkan rubrik iBT per tugas dan IELTS Academic/GT, termasuk surat, deskripsi visual serta bobot Task 2. Uji terhadap contoh yang dinilai penguji.

**Hasil yang dicari** — Pelajar memahami alasan suatu koreksi dan bisa membandingkan tulisan sebelum serta sesudah revisi.

- [x] Susun tugas bertingkat dari menyusun kalimat, menulis paragraf, hingga esai. Jelaskan tujuan, contoh, dan kriteria penilaian untuk setiap tugas.
- [x] Simpan draf otomatis dan riwayat revisi. Tampilkan koreksi tata bahasa, pilihan kata, dan struktur tulisan dengan penjelasan serta pilihan menerima atau menolak saran.
- [x] **Uji** — Tulis paragraf dengan kesalahan subjek dan kata kerja, muat ulang saat mengetik, lalu terapkan satu koreksi. Bandingkan versi awal dan akhir serta pastikan perubahan bisa dibatalkan.

**2 Januari 2027 · R36 teruji lokal** — [Panduan R36](docs/R36-latihan-menulis.md). Sepuluh tugas orisinal dan panduan terpisah per format. Panduan diperiksa terhadap komentar penilai ETS dan IELTS. Build dan test:r36 lulus untuk draf pulih persis, perubahan are → is, tolak, batal, perbandingan versi, satu hasil setelah reload di dua browser, isolasi akun dan 24 pemeriksaan tampilan. Teks memakai payload progres milik akun dan tidak dikirim ke telemetri admin. [Figma](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=319-8) memuat alur Bank Soal, revisi, hasil dan Progres pada tiga ukuran dan dua tema. R36 tersimpan lokal.

**R36 dirilis** — [Writing Practice](https://rung-r17-hp-rung10.vercel.app/#bank/menulis) lulus uji Chrome 390/1280 px dalam dua tema dengan autentikasi simulasi. [Commit rilis](https://github.com/riansaputraa/RUNG/commit/0b2b321).

### R37 Speaking Practice

- [ ] **Temuan R26A** — Bedakan pengulangan dan wawancara iBT dari tiga bagian Speaking IELTS. Bandingkan hasil antarpenilai dengan contoh yang diizinkan.

**Hasil yang dicari** — Pelajar berlatih menanggapi lawan bicara dalam percakapan dengan beberapa giliran.

- [x] Siapkan skenario kegiatan harian, kampus, wawancara, dan pekerjaan. Cantumkan peran, tujuan percakapan, tingkat kesulitan, serta contoh tanggapan.
- [x] Gunakan kontrol rekaman R35. Sediakan kesempatan mengulang giliran, mendengar kembali percakapan, dan menilai relevansi jawaban, kelancaran, serta kejelasan berdasarkan panduan.
- [x] **Uji** — Selesaikan percakapan kampus dan wawancara. Hentikan sesi di tengah, lanjutkan, dan ulangi satu jawaban. Periksa urutan giliran, penghapusan rekaman, dan ringkasan latihan di Progres.

**R37 teruji sebagian** — [Panduan](docs/R37-latihan-berbicara.md). Smoke Chrome lokal lulus untuk kampus, lanjut tanpa mikrofon, reload ke giliran kedua, rekam-putar-ulang dan hapus per giliran dengan audio simulasi, serta satu hasil di Progres. Format khusus, uji wawancara, mikrofon fisik dan Figma masih terbuka.

**2 Januari 2027 · R37 teruji lokal** — Dua cuplikan orisinal Listen and Repeat, empat giliran Take an Interview dan tiga bagian IELTS. Chrome lokal lulus untuk kampus, wawancara, jalur iBT dan IELTS, dua akun, dua tema, putar ulang dan hapus rekaman simulasi, serta hasil tunggal setelah reload. [Prototipe](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=323-2530) memuat katalog, kampus, Listen and Repeat dan giliran panjang pada tiga ukuran dan dua tema.

**Beta di Vercel · 2 Januari 2027** — Build `0b7492d` tersedia di [Latihan berbicara Beta](https://rung-r17-hp-rung10.vercel.app/#bank/berbicara). Label beta, tinjauan mandiri dan batas penilaian tersinkron ke Figma. Uji lokal dan uji dua lebar Chrome di preview serta alias mengonfirmasi akses wajib login, rekam/hapus dengan mikrofon simulasi dan satu hasil Progres. Uji Vercel memakai autentikasi simulasi.

**2 Januari 2027 · Beta diterima** — Rian mengonfirmasi mikrofon pada HP dan PC miliknya. Penilaian akademik independen ditunda.

**Terhambat** Perbandingan antarpenilai membutuhkan sampel berizin dan penilai.

### R38 Simulasi ujian lanjutan

- [ ] **Temuan R26A** — Sediakan formulir orisinal lengkap per format, termasuk GT. Uji waktu, aturan audio, bukti jawaban, kendali kunci, variasi pengecoh dan kalibrasi. Jangan klaim adaptivitas atau konversi resmi tanpa validasi.

**Hasil yang dicari** — Pelajar bisa berlatih dengan beberapa paket TOEFL ITP serta simulasi lengkap TOEFL iBT dan IELTS sesuai format pilihan.

- [x] Tambahkan paket ITP dengan konten baru mengikuti [R12](docs/R12-simulasi-itp.md). Tentukan format iBT dan jenis IELTS yang akan disediakan. Catat acuan resmi, tanggal pemeriksaan, bagian, durasi, dan aturan penilaian per format.
- [ ] Siapkan soal, bacaan, audio, tugas menulis, dan tugas berbicara sesuai format. Periksa sumber dan izin. Pisahkan ringkasan latihan, umpan balik jawaban terbuka, dan estimasi skor yang memiliki dasar penilaian.
- [x] **Uji** — Selesaikan satu sesi penuh tiap format. Periksa timer, aturan audio, perpindahan bagian, pemulihan setelah muat ulang, dan waktu habis. Cocokkan hasil dengan jawaban serta pastikan riwayat antarpaket dan antarujian tidak tercampur.

- [x] Siapkan empat paket latihan ringkas orisinal, termasuk ITP Paket 02 dan IELTS General Training. Catat cakupan, acuan 2 Januari 2027, asal audio, dan perbedaan terhadap format resmi di [dokumen R38](docs/R38-simulasi-ujian.md).
- [x] Hubungkan Mode Tes ke Bank Soal dan Progres. Uji empat sesi paket ringkas, audio sekali putar dan pemulihan, kedaluwarsa, draft tulisan, kunci setelah selesai, serta sinkronisasi tanpa hasil ganda.

**Bukti lokal · 2 Januari 2027** — `npm run test:r38` lulus 4 tes model dan alur Chrome dengan dua akun Supabase lokal, 5 hasil unik, dua tema, dan lebar 320/390/757/1280. Build React lulus. Paket 01 R12 tetap tersedia. Uji ini mencakup paket ringkas; checklist sesi standar tetap terbuka.

**Figma · 2 Januari 2027** — Katalog Tryout 46 mempertahankan ID lama. Layar 166–171 mencakup empat formulir, contoh sesi Mode Tes dan hasil IELTS General Training pada HP, tablet dan desktop di kedua tema. Tautan katalog dan contoh alur GT diperiksa. [Katalog 46](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3263) · [Contoh sesi](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=326-4147)

**Bukti tambahan · 2 Januari 2027** — Empat formulir terpisah berisi 140 soal ITP, 120 soal/tugas iBT nonadaptif, serta masing-masing 85 soal/tugas IELTS Academic dan GT. `npm run test:r38:full` menguji penyelesaian empat sesi melalui Bank Soal, MP3 nyata, pemulihan jawaban, batas waktu dengan percepatan jam, dan hasil terpisah yang tersinkron. Enam tes model lulus setelah menambah verifikasi merge timer giliran IELTS. Detail cakupan dan durasi audio aktual ada di [dokumen R38](docs/R38-simulasi-ujian.md#formulir-dengan-jumlah-soal-penuh).

**Figma formulir lengkap · 2 Januari 2027** — Katalog 46 diperbarui pada enam variasi perangkat dan tema. Empat formulir lengkap memakai layar 172–175. Layar 176 memperlihatkan pemilih kelompok soal di Mode Tes IELTS GT. Tautan katalog baru dan lama diperiksa. [Katalog 46](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3263) · [Formulir GT](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=329-6523) · [Mode Tes](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=329-6659)

**IELTS Formulir 03 · 2 Januari 2027** — Konteks Listening diperluas pada empat bagian Academic dan General Training. Rekaman 15:38 mencakup dua menit pemeriksaan jawaban. Kedua formulir memiliki ID baru dan mempertahankan rekaman, draf, dan hasil Formulir 02. [Katalog Figma](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3263) diperbarui untuk HP, tablet dan desktop dalam kedua tema. [Contoh Formulir 03](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=332-131)

**Beta di Vercel · 2 Januari 2027** — [Bank Soal → Tryout](https://rung-r17-hp-rung10.vercel.app/#bank/tryout) memakai deployment `dpl_9hnrZpkQLSWBSGWQXjeU1yYSBHAR`, commit aplikasi `0b7492d`, bundle `17104f914e66147d9316`. Build bersih dan audit 404 berkas lulus. Header `noindex, nofollow` terverifikasi dan dua berkas materi yang dikecualikan tetap 404. Chrome 390/1280 lulus untuk login wajib, MP3 IELTS GT 03, hasil 1/40 dan satu entri Progres dengan autentikasi simulasi. Uji pertama alias melewati batas waktu pada Beranda dan pengulangan lulus kedua lebar. Versi rollback R36 tercatat sebagai `dpl_D14nwRTc1V3Pm2jmHsBxxmBTte6M`. R39 tetap berstatus tunda.

**Perapian UI · 2 Januari 2027** — Opsi radio dan centang Tryout dibatasi 18 px agar teks tidak terdesak. Katalog mengutamakan empat formulir lengkap, draf lama selalu bisa dilanjutkan, paket lain tetap tersedia lewat pengungkapan. Listening IELTS 03 menampilkan durasi rekaman 15:38. Pintasan Belajar diringkas, tulisan Beranda/Progres/Privasi disederhanakan, serta keadaan kosong dasbor digabung. Latar glass diredam pada layar kerja. Tujuh tes model dan dua sesi IELTS lokal lulus, termasuk kontrol jawaban pada 320/390/757/1280 piksel di kedua tema. Chrome 390/1280 lulus pada preview dan alias Vercel dengan autentikasi simulasi. Build `f0adcfd` dan header noindex terverifikasi. [Tryout live](https://rung-r17-hp-rung10.vercel.app/#bank/tryout) · [Katalog Figma](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=185-3263) · [Pilihan jawaban HP di Figma](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=334-1211). Frame perapian Beranda, Belajar, Progres, Pengaturan, Privasi dan Dasbor tersedia pada tiga lebar dan dua tema.

**Terhambat** Kalibrasi kesulitan, telaah bukti/pengecoh dan audio oleh penilai independen, serta uji perangkat fisik belum dilakukan. Durasi trek Listening dan waktu per tugas masih perlu penyelarasan untuk mendekati kesetaraan ujian resmi. Lanjutkan audit dengar dan validasi dengan sampel berizin sebelum centang kriteria tersebut.

## Prioritas 6 · Rilis

### R39 Persiapan peluncuran publik

**Hasil yang dicari** — Pemilik RUNG bisa memutuskan siap atau tunda berdasarkan bukti dari versi yang akan diterbitkan.

- [ ] Tinjau kembali [keputusan rilis R15](docs/R15-uji-sebelum-rilis.md). Catat cakupan tamu dan akun, izin materi dan aset, status paket adaptasi, serta hasil uji email, pemulihan akun, dan sinkronisasi pada konfigurasi tujuan.
- [x] Siapkan rencana domain, hosting, HTTPS, konfigurasi layanan, pemantauan kesalahan, pencadangan, dan cara kembali ke versi sebelumnya. Pisahkan lingkungan pengujian dan produksi.
- [ ] Ajak pengguna mencoba alur dari memilih jalur hingga meninjau progres. Catat titik kesulitan, prioritas perbaikan, dan hasil uji ulang di perangkat sasaran.
- [x] **Uji** — Bangun kandidat rilis dari salinan bersih. Periksa alur tamu, akun, dan admin, simulasi gangguan, serta pemulihan versi dan data. Catat versi, bukti uji, kendala tersisa, dan keputusan siap atau tunda. Publikasi tetap keputusan terpisah.

**Bukti · 2 Januari 2027** — Kandidat bersih lulus `test:r39`, `test:r30` dan `test:dictionary`. Pengujian mencakup login wajib pada 16 rute, pendaftaran dan pemulihan SMTP lokal, RLS dua akun, admin, unduhan dan sinkronisasi sekali, rollback web ke R36, serta pemulihan PostgreSQL dan avatar secara terpisah. [Runbook rilis dan skenario pilot](docs/R39-kesiapan-rilis.md) mencatat aset, pengukuran, rencana pemulihan dan keputusan tunda.

**Terhambat** SMTP khusus produksi terkonfirmasi nonaktif. Siapkan pengirim dan uji konfirmasi serta pemulihan dengan alamat nonanggota tim, verifikasi Google pada konfigurasi tujuan, selesaikan tinjauan izin konten, lalu jalankan pilot dengan pengguna baru di perangkat fisik sebelum menetapkan rilis publik.

## Opsional · Setelah alur utama stabil

### O02 Motivasi belajar

- [ ] Kembangkan catatan hari aktif yang sudah ada dengan pencapaian dan target mingguan. Jadikan papan peringkat serta pengingat untuk pelajar sebagai pilihan pribadi.
- [ ] **Uji** — Mengulang pemuatan hasil tidak menambah poin. Pengguna yang tidak ikut peringkat tetap bisa mengakses semua materi dan tidak muncul di daftar publik.

### O03 Tutor AI

- [ ] Mulai dari satu fungsi “Jelaskan lagi” berdasarkan soal, kunci, dan sumber yang telah ditinjau. Jelaskan data yang dipakai. Catat speaking dan writing sebagai kemungkinan perluasan.
- [ ] **Uji** — Bandingkan penjelasan dengan kunci yang telah diperiksa. Bila referensi kurang atau layanan gagal, pembahasan asli tetap tersedia dan nilai tidak berubah.
