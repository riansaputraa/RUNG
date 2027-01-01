# R33 · Laporan masalah

Gunakan **Laporkan soal**, **Laporkan audio**, **Laporkan arti**, atau **Laporkan halaman** di tempat masalah terlihat. Formulir menampilkan konteks yang akan dikirim. Untuk audio, periksa atau ubah waktu kejadian. Untuk arti, pilih padanan yang bermasalah. Jawaban tes, opsi benar, dan catatan belajar tidak disertakan otomatis.

Setelah mengirim, simpan nomor **RUNG-…** atau buka **Laporan saya**. Jika respons hilang, pilih **Coba lagi** pada formulir yang sama. RUNG memakai ID pengiriman yang sama dan membaca bukti penerimaan bila laporan sudah tercatat. Menutup formulir kembali ke sesi. Timer dan aturan audio ujian tetap berlaku.

Pengelola memakai **Laporan saya → Kelola laporan**. Kode grup yang sama mengelompokkan laporan dengan masalah serupa. Status *Perlu rincian* dapat disertai pertanyaan untuk pelapor. Status *Selesai* dapat disertai ringkasan tindakan yang terlihat di akun pelapor.

Tabel memakai kebijakan akses baris dan hak kolom. Pelajar membuat serta membaca laporan miliknya sendiri. Hanya pengelola RUNG dapat memperbarui status, grup, dan pesan. ID pemilik diisi dari sesi server. Penghapusan akun juga menghapus laporan terkait. [Rujukan kebijakan akses Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security).

`npm run test:r33` memeriksa dua pelajar dan satu pengelola di Chrome, formulir Kamus, waktu audio, respons hilang, status, isolasi akun dan tampilan terang/gelap. Tes memakai layanan autentikasi dan basis data lokal yang dapat dibuang.
