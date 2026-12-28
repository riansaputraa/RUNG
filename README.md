# RUNG

Website belajar bahasa Inggris dengan materi singkat, kamus Inggris–Indonesia, review terjadwal, dan latihan soal. [Versi tamu](rung/dist/) berjalan langsung di browser. [Versi akun](docs/R11-akun-dan-sinkronisasi.md) menambahkan halaman React, Supabase Auth dan sinkronisasi PostgreSQL.

## Coba RUNG React

Jalankan `npm ci` dan `npm run start:react` lalu buka [RUNG React](http://127.0.0.1:4190/). Enam menu memakai desain R17A dan data belajar asli. [Panduan R17](docs/R17-react-supabase.md) mencakup build produksi, mode tamu, akun Supabase, data lama dan hasil uji. Port 4190 memakai penyimpanan tamu tersendiri.

## Buka versi sebelumnya di komputer

Dari folder utama proyek, jalankan perintah berikut dengan Python 3.

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory rung/dist
```

Buka [RUNG lokal](http://127.0.0.1:4173/). Biarkan terminal berjalan selama website dipakai. Tekan Ctrl+C untuk berhenti. Jika sudah memasang Node.js dan npm, `npm start` menjalankan perintah Python yang sama.

Gunakan browser, profil, dan alamat yang sama agar jawaban, catatan, dan jadwal review dari penyimpanan lokal terbaca kembali. Menu **Kamus** tersedia di laptop dan HP. Di HP, **Soal** membuka bank soal. Buka **Progres** untuk melihat riwayat.

## Hafalan dan cetak kosakata

Buka [Kamus](http://127.0.0.1:4173/#kamus) untuk mencari kata dan frasa Inggris–Indonesia. Pilih **Per tema** untuk 200 bab dengan Verb, Noun, Adjective dan Adverb atau **Kata saya** untuk menyimpan kosakata pribadi. Lihat [panduan R16](docs/R16-hafalan-kosakata.md) untuk mengatur cetak A4, melanjutkan hafalan dan memeriksa sumber data.

## Pratinjau sebelum rilis

Jalankan `npm run preview`, lalu buka [pratinjau tamu](http://127.0.0.1:4175/#beranda). Versi ini memisahkan enam paket adaptasi dan tautan Drive dari berkas yang ditinjau. Data browser di port 4175 terpisah dari versi pengembangan.

Setelah `npm ci`, jalankan `npm run test:preview` di terminal kedua untuk memeriksa aset dan alur belajar. Dari salinan Git yang memuat R14, jalankan juga `npm run test:rollback` untuk menguji progres tamu saat berpindah versi. [Laporan R15](docs/R15-uji-sebelum-rilis.md) memuat keputusan rilis, cara membuat pratinjau akun dan cara kembali ke versi sebelumnya.

## Lanjutkan pengembangan

- Mulai dari [daftar brief](BRIEF-RUNG.md). Jalankan `node scripts/status-brief.mjs --daftar` untuk melihat progres.
- Buka [peta belajar](docs/R05-peta-belajar.md) untuk melihat tujuan tiap langkah, melanjutkan bacaan dan mengecek penguasaan lewat latihan.
- Buka [Buku kesalahan](docs/R06-buku-kesalahan.md) di Review untuk melatih soal yang salah berdasarkan topik dan melihat riwayat setiap jawaban.
- Buka [latihan listening](docs/R07-listening.md) dari Beranda atau Bank Soal untuk mendengarkan percakapan dan memutar ulang bukti tiap jawaban.
- Ikuti [tes awal](docs/R08-tes-awal.md) dari Beranda, Peta belajar, atau Progres untuk mendapat saran materi sesuai jalur dan jawabanmu.
- Lihat [Saran untukmu](docs/R09-rekomendasi.md) di hasil latihan atau Beranda untuk memperbaiki kesalahan, membuka review, atau memilih langkah lain.
- Buka [Rencana harian](docs/R10-rencana-harian.md) dari Beranda atau Progres untuk mengatur waktu, target, dan tanggal ujian, lalu melanjutkan kegiatan yang tersisa.
- Coba [Akun dan sinkronisasi](docs/R11-akun-dan-sinkronisasi.md) untuk membawa progres tamu ke akun. Setelah menyiapkan server uji Windows, jalankan `npm run demo:account` untuk membuka [demo lokal](http://127.0.0.1:57451/#akun).
- Buka [Simulasi TOEFL ITP Level 1](http://127.0.0.1:4173/#simulasi) dari Bank Soal atau Beranda jalur ITP. [Panduan simulasi](docs/R12-simulasi-itp.md) menjelaskan 140 soal, audio sekali putar, waktu 115 menit dan cara membaca hasil.
- Buka [Progres](http://127.0.0.1:4173/#progres) untuk membandingkan lima sesi terakhir per keterampilan atau topik. [Panduan dasbor](docs/R13-dasbor-kemajuan.md) menjelaskan perubahan akurasi, target, latihan berikutnya dan cara memeriksa riwayat.
- Untuk menambah materi dan soal, buka [panduan pengelola](docs/R14-pengelolaan-konten.md). Jalankan `npm run demo:content` setelah penyiapan server uji, lalu buka [akun demo](http://127.0.0.1:57461/#akun). Gunakan `satu@example.test` untuk mengelola dan `dua@example.test` untuk melihat hasil sebagai pelajar.
- [Panduan jalur belajar](docs/R02-jalur-belajar.md) mencakup Belajar umum, TOEFL ITP, TOEFL iBT, dan IELTS serta [75 layar Figma per ukuran](docs/R02-jalur-belajar.md#desain-website-di-figma) untuk tablet, desktop dan HP. Ganti jalur lewat tombol di beranda atau Profil belajar.
- Edit berkas di `rung/dist/`. Navigasi dan kuis ada di `app.js`. Belajar dan review ada di `study.js` dan `recall.js`. Data berasal dari `library.js`, `reading.js`, `lessons.js`, dan `vocab.js`.
- Folder kerja Sites di `rung-site/.sites-checkout/` dan salinan sementara di `tmp/` tetap lokal. Periksa selisihnya sebelum membawa perubahan dari sesi lain. Hindari menimpa folder utama dengan seluruh isi salinan lama.

## Periksa perubahan

Pemeriksaan data belajar memakai Node.js 20 atau lebih baru. Jalankan `node --test scripts/test-belajar.mjs scripts/test-drill.mjs scripts/test-peta.mjs scripts/test-kesalahan.mjs scripts/test-listening.mjs scripts/test-placement.mjs scripts/test-recommendations.mjs scripts/test-rencana.mjs scripts/test-account.mjs scripts/test-itp.mjs scripts/test-dashboard.mjs scripts/test-content.mjs` dari folder utama. Untuk build dan tes integrasi akun, gunakan Node.js 24 dan ikuti [penyiapan server uji](docs/R11-akun-dan-sinkronisasi.md#menyiapkan-ulang-pengujian).

Untuk menguji website, biarkan server lokal berjalan dan buka terminal kedua di folder utama. Pasang dependensi pengujian dengan `npm ci` pada penyiapan pertama, kemudian jalankan `npm test`. Pengujian memakai Chrome dalam profil sementara dengan lebar layar 360, 390, 1280 dan 1366 piksel. Untuk Edge, atur `$env:QA_BROWSER = 'msedge'` sebelum menjalankan tes.

Tes memeriksa menu, kategori IELTS, pemulihan catatan dan posisi latihan, serta kompatibilitas data IELTS versi awal. Tes belajar memajukan tanggal di browser uji untuk memeriksa jadwal pengulangan kata pada hari berikutnya.
