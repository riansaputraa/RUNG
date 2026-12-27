# Pengingat tugas RUNG

Pengguna ingin diingatkan setiap kali satu tugas RUNG selesai dan masih ada brief terbuka. Terapkan juga ketika tugasnya hanya menyelesaikan sebagian brief. Tidak ada pengingat berkala.

1. Saat mulai mengerjakan RUNG, baca [BRIEF-RUNG.md](BRIEF-RUNG.md). Cocokkan permintaan dengan brief yang relevan. Bila diminta melanjutkan tanpa kode tertentu, pilih brief utama terbuka pertama yang bisa dikerjakan. Hormati pilihan urutan pengguna.
2. Setelah menyelesaikan tugas, baca ulang bagian yang terkait agar perubahan dari sesi lain tetap terjaga. Centang hanya langkah yang terbukti selesai. Catat tanggal dan bukti singkat seperti hasil uji atau tautan di bawah brief. Jika ada hambatan nyata, tulis satu baris `**Terhambat** alasan dan langkah pemulihan`. Hapus baris itu saat teratasi. Jangan menandai seluruh brief selesai hanya karena desain atau kodenya sudah ada.
3. Sebelum memberi kabar selesai, jalankan `node scripts/status-brief.mjs --daftar` dari akar proyek. Jika Node tidak tersedia, hitung dari checklist. Satu kotak kosong berarti brief masih terbuka. Pisahkan brief utama (R) dan opsional (O). Jangan mengarang jumlah jika dokumen tidak terbaca.
4. Setiap kali melaporkan satu tugas RUNG selesai, sertakan pengingat singkat dalam bahasa Indonesia. Sebut jumlah brief utama dan opsional yang tersisa, kode dan nama brief berikutnya, serta satu langkah konkret. Jika tugas berjalan dalam beberapa bagian, sertakan saat melaporkan tiap tugas pengguna yang selesai, tanpa mengulang untuk tiap langkah teknis. Sebut kendala yang perlu keputusan pengguna bila ada. Jika semua tuntas, cukup nyatakan bahwa semua brief selesai.

Gunakan checklist sebagai catatan bersama. Pengingat ini tidak memulai tugas selanjutnya secara otomatis.

## Sinkronkan desain dengan website

Setiap kali tampilan atau alur website RUNG berubah, perbarui layar yang terdampak di [file Figma RUNG yang sama](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG). Gunakan website terbaru sebagai acuan untuk tablet, desktop dan HP. Pertahankan tautan frame yang masih relevan, perbarui navigasi prototipe dan singkirkan tampilan yang sudah digantikan dari kanvas.

Bandingkan hasil Figma dengan website, periksa tujuan klik yang berubah, lalu catat tanggal dan bukti di brief terkait. Sesuaikan [panduan layar](docs/R02-jalur-belajar.md#desain-website-di-figma) jika nomor atau alur berubah. Jika akses Figma terhambat, sebutkan layar yang belum disinkronkan.

## Push sebelum berganti brief

Pengguna sudah mengizinkan commit dan push langsung ke [riansaputraa/RUNG](https://github.com/riansaputraa/RUNG) di branch `main`. Setiap kali hendak beralih ke brief lain, termasuk saat menerima perintah “lanjut”, kirim hasil brief sebelumnya ke GitHub terlebih dahulu tanpa meminta konfirmasi ulang.

1. Perbarui checklist dan bukti uji, periksa perubahan, lalu jalankan tes yang relevan. Sertakan kode, aset, tes, dan dokumentasi yang terkait dengan hasil kerja. Biarkan data lokal, rahasia, salinan buku dan pekerjaan lain yang belum siap tetap di luar commit.
2. Pastikan tujuan push `origin` adalah repo di atas. Buat commit dengan kode brief jika ada perubahan, lalu push ke `main`. Bila ada commit lokal yang belum terkirim, push juga hasil brief tersebut. Jika sudah sinkron, lewati commit kosong.
3. Verifikasi commit sudah ada di `origin/main` sebelum memulai brief berikutnya. Jika gagal, usahakan pemulihan tanpa force push atau menimpa pekerjaan orang lain. Jika tetap terhambat, simpan hasil lokal dan laporkan kendalanya. Sertakan tautan commit yang berhasil dikirim bersama pengingat progres.
