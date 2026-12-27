# R16 · Hafalan kosakata dan lembar cetak

Buka [Kamus](http://127.0.0.1:4173/#kamus) dari menu utama. Pilih **Cari arti**, **Per tema**, **Daftar A1–C2**, atau **Kata saya**. Dari **Belajar → Vocabulary**, pilih **Kamus · Hafalan & cetak** untuk langsung membuka lembar tematik.

## Buku per tema

Mulai dari [kamar mandi](http://127.0.0.1:4173/#kamus/bab/1) atau pilih salah satu dari 200 bab. Tiap lembar memuat 10 kata kerja dengan bentuk dasar, lampau, past participle dan bentuk -ing, serta masing-masing 5 kata benda, kata sifat dan kata keterangan. Ada 5.000 baris latihan, 2.420 kata dan frasa Inggris berbeda serta 11.000 pelafalan. Kata yang sama bisa dipakai lagi dalam situasi lain. Misalnya, *take off* berarti melepas pakaian pada bab 5 dan lepas landas pada bab 21.

Panah dan hasil cetak mengikuti urutan belajar. Nomor bab tetap agar tautan dan sesi lama bisa dipakai. Setiap seri dimulai dengan 10 bab lama lalu 30 bab tambahan.

| Seri | Nomor bab | Contoh bab tambahan |
| --- | --- | --- |
| Pre-basic | 1–10, 51–80 | [At the sink](http://127.0.0.1:4173/#kamus/bab/51) |
| Basic | 11–20, 81–110 | [Doing laundry](http://127.0.0.1:4173/#kamus/bab/81) |
| Intermediate | 21–30, 111–140 | [Packing luggage](http://127.0.0.1:4173/#kamus/bab/111) |
| Upper-intermediate | 31–40, 141–170 | [Job applications](http://127.0.0.1:4173/#kamus/bab/141) |
| Advanced | 41–50, 171–200 | [Publication ethics](http://127.0.0.1:4173/#kamus/bab/200) |

Pilih **Sembunyikan arti** untuk menguji ingatan di tabel. Pilih V1 atau kata Inggris untuk memulai hafalan dari baris itu. **Lanjut hafalan** membuka posisi terakhir di bab tersebut. Kosakata tematik ikut dalam Review. Posisi per bab tersimpan terpisah dari daftar bertingkat.

Buka [Cetak / PDF](http://127.0.0.1:4173/#kamus/cetak) dan pilih **Lembar per tema**. Cetak satu bab, satu seri berisi 40 bab, atau seluruh buku. Setiap bab menempati satu lembar A4 mendatar. Gunakan pengaturan A4 mendatar pada dialog cetak dan matikan kepala serta kaki halaman tambahan dari browser. Mode hitam putih tersedia untuk semua pilihan.

## Kamus dan sumber

Di [Kamus](http://127.0.0.1:4173/#kamus), cari kata Inggris atau Indonesia dan pilih kelas kata. Hasil dari bab RUNG terhubung ke lembar belajarnya. Pilih **Simpan kata** untuk meninjau kata dan satu arti, menyuntingnya atau menambahkan contoh sebelum menyimpan. Kamu bisa melihat dan menghapus kata pribadi di **Kata saya**. Kata tersebut juga muncul setelah C2 di daftar lengkap.

- Kamus mengindeks seluruh bab, daftar bertingkat, kata dan frasa tugas dari skenario latihan serta contoh pelajaran. Coba *went*, *sikat gigi* dan *ran out of*. Pilih **Lihat hasil lain** untuk membandingkan sumber. Baca [cakupan, penyaringan dan cara membangun ulang kamus](R16-kamus.md).
- [50 bab awal](../scripts/vocabulary-chapters.txt) dan [150 bab tambahan](../scripts/vocabulary-extension.txt) disusun khusus untuk RUNG. Empat bentuk verba mengikuti pola ejaan dan tabel pengecualian di [pembuat bab](../scripts/build-workbook.py). Rujukan bentuk tidak beraturan tersedia di [British Council](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/irregular-verbs).
- Pelafalan menggunakan [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict), diubah dari ARPAbet menjadi IPA luas untuk bahasa Inggris Amerika. Ada penyesuaian manual untuk bentuk seperti *read* dan kata bermakna ganda. Pelafalan per kata dalam frasa dapat berbeda dari tuturan spontan.
- [Wordnet Bahasa](https://wn-msa.sourceforge.net/eng/index.html) bagian Indonesia dipasangkan dengan [Princeton WordNet 3.0](https://wordnet.princeton.edu/) berdasarkan nomor kelompok makna dan kelas kata. Ada 38.085 kelompok makna yang mencakup 50.673 bentuk Inggris berbeda tanpa membedakan huruf besar dan kecil. Ini mencakup frasa dan sinonim. Kamus dimuat dari server RUNG saat tab Cari arti dibuka. Periksa kecocokan arti dengan konteks, terutama untuk istilah teknis.
- [Pemberitahuan sumber dan lisensi](../rung/dist/assets/vocabulary-LICENSE.txt) ikut dalam paket tamu. Data hasil olahan sudah ada di repo. Untuk membuat ulang, jalankan `python scripts/build-lexicon.py` lalu `python scripts/build-workbook.py` dari akar repo. Sumber mentah tersimpan di `tmp/r16-sources/`. Versi yang diunduh diperiksa memakai SHA-256 sebelum diproses.

## Menghafal dengan Daftar A1–C2

Pilih semua tingkat atau satu tingkat. Gunakan kolom pencarian untuk mencari kata Inggris atau artinya. Pilih baris mana saja untuk mulai dari kata itu. **Lanjut hafalan** membuka kembali posisi terakhir dalam daftar yang dipilih. Jika sesi terakhir memakai satu tingkat, pintasan untuk melanjutkannya juga muncul di daftar lengkap.

Pilih **Lihat arti** untuk membuka arti dan contoh kalimat. **Belum hafal** memasukkan kata ke Review hari ini. **Sudah hafal** menjadwalkan pengulangan berikutnya di Review. Gunakan **Batalkan penilaian** untuk memperbaiki penilaian terakhir. Posisi di daftar dan posisi di bab tematik tersimpan terpisah.

| Tingkat | Nomor pada daftar lengkap | Jumlah |
| --- | --- | ---: |
| A1 · Pemula | 1–8 | 8 |
| A2 · Dasar | 9–20 | 12 |
| B1 · Menengah | 21–47 | 27 |
| B2 · Menengah atas | 48–80 | 33 |
| C1 · Lanjutan | 81–95 | 15 |
| C2 · Mahir | 96–100 | 5 |

Tingkat merupakan perkiraan RUNG untuk arti dan contoh yang dipakai di [100 kata dari 10 tema](../rung/dist/vocab.js). Kata diurutkan menurut abjad di dalam setiap tingkat. Kata yang ditambahkan sendiri muncul setelah C2 di **Belum ditentukan**, mulai dari kata terlama. Posisi mengacu pada kunci kata agar perubahan nomor tidak memindahkan sesi ke kata lain.

## Mencetak Daftar A1–C2

1. Buka **Cetak / PDF** dan pilih [Daftar A1–C2](http://127.0.0.1:4173/#kamus/semua/cetak/daftar). Pilih tingkat pada pratinjau. Pencarian di daftar hanya membantu menemukan kata di layar.
2. Aktifkan **Hanya yang belum hafal** jika ingin mencetak kata baru dan kata yang ditandai belum hafal. Nomor tetap mengikuti daftar lengkap. Kata yang pernah dihafal dan sudah waktunya diulas tetap tersedia di Review.
3. Pilih **Hitam putih** jika perlu. Periksa jumlah halaman, lalu pilih **Cetak / Simpan PDF**. Gunakan kertas A4 tegak. Untuk membuat berkas, pilih tujuan **Simpan sebagai PDF** di dialog cetak.
4. Lipat bagian kanan ke belakang mengikuti garis putus-putus. Sebutkan artinya sebelum melihat jawaban, centang kata yang sudah hafal, lalu tulis contoh kalimat di bawah tabel. Tanda di kertas perlu dicatat kembali di RUNG bila ingin mengubah jadwal Review.

## Hasil uji 27 Desember 2026

- Pada lebar 360 dan 1280 piksel, [uji buku dan kamus](../tests/workbook.mjs) memeriksa 200 bab, navigasi antarbab lama dan baru, 40 bab per tingkat, bentuk kata, contoh dan pencarian. Semua 15.238 pemeriksaan pencarian materi lulus pada setiap ukuran.
- PDF warna dan hitam putih dari pratinjau tamu masing-masing berisi 200 lembar A4 mendatar. Pemeriksaan teks tiap PDF mencocokkan 28.400 judul, label, arti, bentuk dan IPA dengan data sumber sesuai urutan belajar. Seluruh batas teks berada di dalam halaman. Belum dicetak di printer fisik.

## Hasil uji 26 Desember 2026

- [Uji per tema](../tests/workbook.mjs) memeriksa 200 bab, 4 kelompok per bab, 55 pelafalan per bab, kelanjutan hafalan, Review, pencarian dua bahasa dan penyimpanan kata pribadi. `npm run test:workbook -- --pdf` membuat contoh tema warna dan hitam putih di `output/pdf/`. Pemeriksaan kedua PDF mencocokkan 200 nomor bab, entri Inggris, arti, IPA dan batas halaman A4 mendatar. Uji akun lokal memeriksa kelanjutan bab 1 dari laptop di profil HP.

- `npm test` lulus dengan 50 tes data dan rangkaian Chrome. [Uji Vocabulary](../tests/vocabulary.mjs) meliputi dua pintu masuk, pencarian, pilihan posisi awal, pembatalan, pemulihan, Review, kata pribadi dan filter cetak pada lebar 360 dan 1280 piksel.
- `npm run test:account` lulus pada Supabase lokal. Sesi B1 tamu di laptop digabungkan ke akun, dilanjutkan pada kata keempat di profil HP, lalu diperiksa agar progresnya tidak muncul di akun kedua.
- `npm run test:preview` dan `npm run test:vocabulary` lulus pada paket tamu tersaring. Penilaian memakai kunci yang sama di `rung.study.v1`. Posisi tambahan dicatat di `sessions` untuk setiap pilihan tingkat.
- Dengan server pengembangan aktif, `npm run test:vocabulary -- --pdf` menghasilkan dua contoh di `output/pdf/` dari profil uji kosong. PDF warna dan hitam putih masing-masing berisi 9 halaman A4. Isi PDF dicocokkan dengan seluruh kata, termasuk nomor, arti, judul tingkat, kepala tabel dan nomor halaman. Posisi teks diperiksa terhadap garis lipat. Frasa pribadi 70 karakter dan arti 100 karakter tetap utuh pada uji terpisah.
- Pengujian memakai Chrome dengan emulasi layar sentuh dan keluaran PDF. Belum diuji pada HP atau printer fisik.
