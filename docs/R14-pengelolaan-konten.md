# R14 · Pengelolaan konten

## Mencoba demo di komputer ini

Jalankan `npm run demo:content` dari akar proyek setelah [penyiapan server uji](R11-akun-dan-sinkronisasi.md#menyiapkan-ulang-pengujian). Buka [Akun demo](http://127.0.0.1:57461/#akun). Demo memakai PostgreSQL, Supabase Auth dan PostgREST lokal dengan basis data sementara. Data hilang saat proses demo dihentikan. Gunakan data contoh saja.

| Peran uji | Email | Yang bisa dicoba |
| --- | --- | --- |
| Pengelola | `satu@example.test` | Menambah materi, mengimpor soal, meninjau, menerbitkan dan mengarsipkan |
| Pelajar | `dua@example.test` | Membaca materi terbit, berlatih, melanjutkan sesi dan melihat hasilnya |

1. Pilih **Daftar akun**. Masukkan email uji dan kata sandi khusus demo minimal 12 karakter dua kali. Pilih **Buat akun** dan lihat [kotak masuk uji](http://127.0.0.1:57461/kotak-uji). Di tab sebelumnya, buka **Emailmu berisi kode?**, masukkan kode lalu pilih **Konfirmasi email**. Selama demo berjalan, gunakan email dan kata sandi tadi untuk masuk kembali.
2. Pilih **Kelola konten** dari halaman Akun atau Bank Soal. [Halaman pengelola](http://127.0.0.1:57461/#admin) hanya terbuka bagi akun pengelola.
3. Untuk mencoba dua peran sekaligus, buka akun pelajar di profil browser terpisah. Pilih **Perbarui katalog** setelah pengelola menerbitkan atau mengarsipkan paket.

Alamat port 4173 yang dijalankan dengan `npm start` menyajikan versi tamu. Katalog pengelola terhubung ke versi akun. Bank 10.000 variasi drilling bawaan tetap terpisah dari paket yang dibuat pengelola.

## Menyiapkan dan menerbitkan paket

1. Pilih **Paket baru**, **Coba paket contoh**, atau **Impor JSON**. Gunakan **Unduh templat** untuk mendapatkan contoh dengan dua soal. Pengelola juga dapat mengimpor satu draf JSON hasil katalog R03 lalu melengkapi judul, ID paket dan ID soal.
2. Isi judul, ID paket, jalur, tingkat, topik untuk Progres dan sumber. Tambahkan materi bacaan jika perlu. Paket tanpa soal harus memiliki isi materi. Paket seperti ini hanya muncul di Pustaka Materi.
3. Jika perlu, isi URL audio HTTPS atau lokasi MP3 yang sudah disajikan website seperti `./assets/a-change-of-plans.mp3`. Isi transkrip dan coba pemutar di pratinjau. Formulir menyimpan alamat rekaman. Gunakan URL berbeda untuk revisi audio agar pembahasan lama tetap memutar rekaman semula.
4. Pilih **Tambah soal**, masukkan pertanyaan, dua hingga empat pilihan berbeda, kunci dan pembahasan. Nomor baris yang bermasalah bisa diklik untuk memperbaikinya. Pilihan kosong harus diisi atau dihapus.
5. Pilih **Simpan draf**. Lengkapi catatan internal mengenai pemeriksaan kunci, sumber dan izin pemakaian. Periksa pratinjau setiap soal, lalu pilih **Terbitkan**. Draf revisi tidak menggantikan versi terbit sampai diterbitkan.
6. Pilih **Sunting** untuk mengubah paket. Pilih **Arsipkan** dan konfirmasi untuk menariknya dari katalog. Sesi yang sudah dimulai bisa diselesaikan. Riwayat dan pembahasan lama tetap menggunakan pertanyaan, pilihan, kunci dan penjelasan saat latihan dimulai.

## Format JSON

Templat dihasilkan dari [model konten](../src/content/model.mjs). Satu berkas memuat satu paket. ID paket dan ID tiap soal memakai 2–48 huruf kecil, angka atau tanda hubung dan harus diawali huruf. ID soal tetap dicadangkan untuk paket yang sama setelah pengarsipan.

| Kolom | Isi |
| --- | --- |
| `id`, `title`, `source` | ID paket, judul, penulis atau sumber |
| `track`, `level` | `general`, `itp`, `ibt` atau `ielts` dan tingkat angka 1–5 |
| `lesson` | ID topik yang sudah ada di [daftar materi](../rung/dist/lessons.js), misalnya `present` |
| `material` | Teks bacaan yang ditampilkan apa adanya |
| `audio`, `transcript` | Alamat rekaman dan transkrip, atau dua string kosong |
| `questions` | Daftar soal. Tiap soal memiliki `id`, `context`, `prompt`, `options`, `answer` dan `why` |
| `answer` | Indeks angka mulai dari nol. A = 0, B = 1, C = 2, D = 3 |

Untuk mengulang uji impor, ubah `answer` soal kedua menjadi `null`. Klik kesalahan pada baris 2, pilih A dan cek kembali pratinjau. Kesalahan baris dan ID ganda menahan penyimpanan seluruh paket. Impor tidak langsung menulis data ke server.

## Menyiapkan versi akun sendiri

Ikuti [penyiapan akun R11](R11-akun-dan-sinkronisasi.md#hubungkan-proyek-supabase), lalu terapkan [migrasi R14](../supabase/migrations/202612260002_r14_content.sql) sekali setelah R11. Jalankan `npm run build:account` dengan konfigurasi proyek tersebut. Untuk memberi akses pengelola, operator basis data mengisi UUID pengguna yang sudah terdaftar. Ganti penanda UUID pada contoh berikut.

```sql
insert into rung_private.editors (user_id)
values ('<UUID_PENGGUNA>'::uuid)
on conflict do nothing;
```

Muat ulang aplikasi setelah peran diubah. Untuk mencabut akses, hapus baris UUID pengguna tersebut dari `rung_private.editors`. Pemberian akses otomatis untuk email uji hanya berada di [server uji lokal](../tests/local-account.mjs).

Setiap penyimpanan membuat versi baru. Jika pengelola lain menyimpan lebih dulu, salin perubahan yang belum tersimpan lalu buka ulang paket terbaru. Katalog pelajar hanya mengambil dokumen versi terbit. Catatan peninjauan tetap di server pengelola. Isi versi yang dikerjakan tersimpan satu kali per versi dalam progres pelajar untuk mendukung riwayat di perangkat lain.

## Pemeriksaan

- `node --test scripts/test-content.mjs` memeriksa format, masukan dari katalog R03, ID, audio, jawaban dan versi riwayat.
- `npm run test:account` menjalankan [alur dua akun](../tests/content-browser.mjs) pada server lokal sementara. Respons 403 untuk operasi pengelola dari akun pelajar dan respons 400 untuk data tidak valid atau revisi lama memang diharapkan dalam uji ini.
- `npm test` menjalankan tes data serta tes browser versi tamu.
