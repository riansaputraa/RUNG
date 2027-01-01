# R34 · Dasbor pengelola

Buka **Akun → Dasbor pengelola** atau `#admin`. Akses mengikuti peran pengelola R14 yang diberikan operator basis data. Pelajar dan pengunjung tidak dapat membaca statistik, tinjauan, atau revisi internal.

## Cara membaca angka

- **Akun terdaftar** menghitung akun yang saat ini ada di Supabase Auth.
- **Aktif hari ini, 7 hari, dan 30 hari** menghitung akun unik pada hari UTC yang tercatat sejak R34 dirilis. Hari berjalan termasuk dalam tiap periode.
- **Online** menghitung akun dengan sinyal dari tab depan dalam 2 menit terakhir. Sinyal dijadwalkan sekitar setiap 55 detik saat tab terlihat dan pengguna masih berinteraksi. Beberapa tab dengan akun sama dihitung sekali.
- **Materi terpopuler** menghitung paling banyak satu kunjungan per akun, materi dan hari UTC. **Soal terpopuler** dan **Soal sering salah** menghitung jawaban terpilih pada sesi paket, drilling, latihan keterampilan berbasis pilihan atau dikte, dan TOEFL ITP. Soal kosong tidak masuk penyebut. Versi paket pengelola dihitung terpisah. Angka bersifat indikatif karena pengamatan berasal dari aktivitas browser yang tersambung.
- **Pencarian Kamus tanpa hasil** mencatat kata tunggal atau frasa yang menetap setelah seluruh indeks Kamus di tab itu tersedia. Teks, hasil dalam Kata Saya, jawaban tertulis, dan catatan pelajar tidak dikirim. Pencarian ini masuk jalur Belajar umum tanpa topik.
- Filter periode, topik, dan jalur berlaku untuk peringkat serta pencarian. Statistik akun menggunakan definisi tetap di atas.

## Alur koreksi

1. Buka **Laporan** dan pilih **Buka tinjauan** pada laporan yang perlu tindakan, atau buat tinjauan dari ID soal yang sering salah. Gunakan arsip R20 dan audit R21 sebagai rujukan sumber dan versi.
2. Isi sumber, alasan, dan status. Pengelola yang menyimpan menjadi penanggung jawab terakhir. Untuk soal atau materi kelolaan, buka **Konten** untuk memeriksa pratinjau, terbitkan versi baru, dan tautkan revisi terbit itu di tinjauan.
3. Untuk arti Kamus dari laporan, simpan tinjauan, buka kembali, isi padanan baru, lihat pratinjau, lalu terbitkan. Kamus memuat koreksi berdasarkan identitas arti. Laporan asal ditandai selesai dan pelapor menerima pesan status.

Paket pengelola dan versi koreksi Kamus tersimpan di Supabase. Basis statis tetap tersedia. Riwayat latihan mempertahankan snapshot versi awal. Koleksi soal statis dapat menjadi sumber tinjauan dan rujukan bagi paket koreksi, sedangkan sunting paket berlaku pada konten kelolaan.

Statistik ditulis lewat RPC dengan kolom terbatas dan dikembalikan sebagai agregat. Tabel privat memakai RLS tanpa akses tabel langsung dari peramban. Akun yang dihapus melepaskan data penggunaan dan referensi penanggung jawabnya. [Dokumentasi Supabase tentang fungsi basis data](https://supabase.com/docs/guides/database/functions). [Dokumentasi RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

`npm run test:r34` menguji alur Chrome dengan Auth dan PostgreSQL lokal. Tes mencakup pengunjung, pelajar, pengelola, penerbitan koreksi Kamus dan revisi paket, riwayat asal, serta tampilan 320–1280 px pada dua tema.
