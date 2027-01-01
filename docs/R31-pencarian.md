# R31 · Pencarian global

Buka ikon cari di header. Ketik minimal dua karakter. Hasil dikelompokkan ke **Materi**, **Kamus**, **Bank Soal**, **Catatan**, dan **Riwayat**. Gunakan filter jenis, topik, tingkat, dan ujian. **Bersihkan pencarian** mengosongkan kotak dan filter.

- Untuk padanan Kamus, ketik kata atau frasa utuh. `borrow` dan `meminjam` sama-sama menemukan entri RUNG. Hasil menampilkan kelas kata dan sumber jika tersedia. Buka entri untuk melihat penjelasan lebih lengkap di Kamus.
- Bacaan dibuka di paragraf yang cocok. Catatan langsung memfokuskan kolom catatan. Hasil soal mengarah ke paket, jenis latihan, atau topik drilling yang relevan.
- Tombol **Kembali** setelah membuka hasil mengembalikan kotak dan filter yang sama dalam tab. Escape dan tombol tutup mengembalikan fokus ke ikon cari. Animasi 200 milidetik mengikuti pengaturan animasi dan preferensi pengurangan gerak.

RUNG membagi padanan Kamus menjadi 256 bagian berdasarkan kata atau frasa yang dinormalisasi. Pencarian mengambil satu bagian setelah jeda mengetik dan membatalkan permintaan lama saat kueri berubah. Indeks mengambil padanan dari sumber Kamus yang sudah ada. Halaman Kamus tetap menyediakan pencarian frasa, ragam bentuk, kelas kata dan sense yang lebih lengkap.

Catatan, kata pribadi, dan riwayat dibaca dari sesi pemilik yang sudah masuk. Kueri pribadi tetap di memori tab. Indeks Kamus statis tidak memuat data akun. Pencarian tidak mengindeks opsi jawaban, kunci dan pembahasan. Hasil lama dari paket yang sedang dikerjakan dalam Mode Tes dikecualikan.

Jalankan `npm run test:r31` untuk uji Chrome dengan Supabase Auth, PostgREST dan PostgreSQL lokal. Tes menguji dua akun, jalur masuk, filter, ukuran layar, navigasi kembali, dan jumlah bagian Kamus yang dimuat.
