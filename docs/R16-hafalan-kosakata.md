# R16 · Hafalan kosakata dan lembar cetak

Buka **Flashcard → Vocabulary** atau **Belajar → Vocabulary → Hafalan bertingkat & cetak**. Jika server pengembangan aktif, buka [daftar kosakata](http://127.0.0.1:4173/#vocabulary) atau [pratinjau cetak](http://127.0.0.1:4173/#vocabulary/semua/cetak).

## Menghafal

Pilih semua tingkat atau satu tingkat. Gunakan kolom pencarian untuk mencari kata Inggris atau artinya. Pilih baris mana saja untuk mulai dari kata itu. **Lanjut hafalan** membuka kembali posisi terakhir dalam daftar yang dipilih. Jika sesi terakhir memakai satu tingkat, pintasan untuk melanjutkannya juga muncul di daftar lengkap.

Pilih **Lihat arti** untuk membuka arti dan contoh kalimat. **Belum hafal** memasukkan kata ke Review hari ini. **Sudah hafal** mengikuti jadwal kartu yang sama dengan Flashcard. Gunakan **Batalkan penilaian** untuk memperbaiki penilaian terakhir. Posisi di daftar dan posisi di kartu per tema tersimpan terpisah.

| Tingkat | Nomor pada daftar lengkap | Jumlah |
| --- | --- | ---: |
| A1 · Pemula | 1–8 | 8 |
| A2 · Dasar | 9–20 | 12 |
| B1 · Menengah | 21–47 | 27 |
| B2 · Menengah atas | 48–80 | 33 |
| C1 · Lanjutan | 81–95 | 15 |
| C2 · Mahir | 96–100 | 5 |

Tingkat merupakan perkiraan RUNG untuk arti dan contoh yang dipakai di [100 kartu dari 10 tema](../rung/dist/vocab.js). Kata diurutkan menurut abjad di dalam setiap tingkat. Kartu yang ditambahkan sendiri muncul setelah C2 di **Belum ditentukan**, mulai dari kartu terlama. Posisi mengacu pada kunci kartu agar perubahan nomor tidak memindahkan sesi ke kata lain.

## Mencetak

1. Buka **Cetak / PDF**. Pilih tingkat pada pratinjau. Pencarian di daftar hanya membantu menemukan kata di layar.
2. Aktifkan **Hanya yang belum hafal** jika ingin mencetak kata baru dan kata yang ditandai belum hafal. Nomor tetap mengikuti daftar lengkap. Kata yang pernah dihafal dan sudah waktunya diulas tetap tersedia di Review.
3. Pilih **Hitam putih** jika perlu. Periksa jumlah halaman, lalu pilih **Cetak / Simpan PDF**. Gunakan kertas A4 tegak. Untuk membuat berkas, pilih tujuan **Simpan sebagai PDF** di dialog cetak.
4. Lipat bagian kanan ke belakang mengikuti garis putus-putus. Sebutkan artinya sebelum melihat jawaban, centang kata yang sudah hafal, lalu tulis contoh kalimat di bawah tabel. Tanda di kertas perlu dicatat kembali di RUNG bila ingin mengubah jadwal Review.

## Hasil uji 26 Desember 2026

- `npm test` lulus dengan 50 tes data dan rangkaian Chrome. [Uji Vocabulary](../tests/vocabulary.mjs) meliputi dua pintu masuk, pencarian, pilihan posisi awal, pembatalan, pemulihan, Review, kata pribadi dan filter cetak pada lebar 360 dan 1280 piksel.
- `npm run test:account` lulus pada Supabase lokal. Sesi B1 tamu di laptop digabungkan ke akun, dilanjutkan pada kata keempat di profil HP, lalu diperiksa agar progresnya tidak muncul di akun kedua.
- `npm run test:preview` dan `npm run test:vocabulary` lulus pada paket tamu tersaring. Penilaian memakai kunci yang sama di `rung.study.v1`. Posisi tambahan dicatat di `sessions` untuk setiap pilihan tingkat.
- Dengan server pengembangan aktif, `npm run test:vocabulary -- --pdf` menghasilkan dua contoh di `output/pdf/` dari profil uji kosong. PDF warna dan hitam putih masing-masing berisi 9 halaman A4. Isi PDF dicocokkan dengan seluruh kartu, termasuk nomor, arti, judul tingkat, kepala tabel dan nomor halaman. Posisi teks diperiksa terhadap garis lipat. Frasa pribadi 70 karakter dan arti 100 karakter tetap utuh pada uji terpisah.
- Pengujian memakai Chrome dengan emulasi layar sentuh dan keluaran PDF. Belum diuji pada HP atau printer fisik.
