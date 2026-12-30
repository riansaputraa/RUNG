# R05 · Peta belajar

Sejak 31 Desember 2026, buka **Belajar → Peta belajar**. [Kurikulum R25](R25-kurikulum.md) menggantikan urutan dan navigasi lama di bawah ini. Aturan penguasaan R05 tetap berlaku.

Buka **Belajar → Peta belajar** atau [peta lokal](http://127.0.0.1:4173/#peta). Di Beranda, klik posisi langkah pada bagian atas atau tautan di **Belajar hari ini**. Di Progres, buka **Peta belajar** di sebelah jumlah materi yang sudah dikuasai.

## Memilih langkah

Setiap baris berisi judul, tujuan, dan status. Klik judul untuk membuka ulang materi kapan pun. Tombol **Lanjut belajar** mendahulukan cek penguasaan yang belum selesai di jalur aktif. Setelah itu, pilihan mengikuti bacaan terakhir yang belum ditandai, kemudian urutan materi yang belum dibaca atau dikuasai. Saat seluruh bacaan telah ditandai, Rung menawarkan latihan untuk materi yang belum dikuasai.

| Jalur | Langkah | Awal jalur |
| --- | ---: | --- |
| Belajar umum | 13 | Parts of speech → Noun phrases → [Susunan kalimat dan pemilihan predikat](R18-susunan-kalimat.md) → Simple present |
| TOEFL ITP | 6 | Simple present → Noun phrases → Simple past & present perfect |
| TOEFL iBT | 3 | Reading for details → Author’s purpose → Sequence & cause |
| IELTS | 4 | True, False, Not Given → Matching headings → Facts & opinions |

Beranda TOEFL ITP tetap menawarkan tes mini Structure pada kunjungan pertama. Posisi bacaan disimpan per jalur. Sebagian materi umum juga muncul di jalur ITP, sehingga hasil latihan untuk materi yang sama berlaku di kedua jalur.

## Membaca dan menguasai materi

- **Sedang dibaca** menunjukkan bacaan terakhir yang masih terbuka untuk dilanjutkan.
- **Sudah dibaca** tercatat setelah memilih **Sudah paham** atau **Perlu diulang**. Pilihan ini juga mengatur jadwal review. Pelajar dapat lanjut membaca tanpa tes.
- **Cek penguasaan** membuka lima soal khusus materi itu. Pilih **Simpan & keluar** untuk melanjutkan nanti. Latihan lain dan draf drilling tetap tersimpan.
- **Dikuasai** berarti minimal empat jawaban benar dari lima soal berbeda terakhir pada materi yang sama. **Perlu latihan** berarti sudah ada lima soal dan kurang dari empat benar. Empat jawaban benar dari empat soal masih perlu satu soal berbeda lagi.

Hanya sesi yang sudah selesai yang dihitung, termasuk paket biasa, tantangan harian, drilling dan cek penguasaan. Jika ID soal muncul beberapa kali, jawaban terbaru yang dipakai. Misalnya, menjawab soal yang sama lima kali hanya menyumbang satu soal. Hasil berikutnya bisa menaikkan atau menurunkan status. Skor setiap percobaan tetap tersimpan di Progres.

Persentase jalur dihitung dari jumlah materi yang dikuasai dibagi jumlah langkah. Pelajar yang berlatih lebih dulu bisa menguasai materi sebelum menandainya sudah dibaca. Ambang 4/5 merupakan pengaturan awal Rung untuk latihan mandiri.

## Data dan pengujian

- `mastery.js` menghitung ulang status dari riwayat. `rung.study.v1` mempertahankan catatan dan penjadwalan sebelumnya, dengan tambahan `checks.drafts` dan `checks.history` untuk cek materi. Gunakan browser, profil dan alamat website yang sama.
- `lesson-checks.js` memilih soal RUNG dari paket tetap atau drilling berdasarkan ID pelajaran. Delapan materi punya set khusus, berisi 40 soal tambahan. Nomor soal dan urutan pilihan perlu dipertahankan untuk membuka riwayat lama. Semua 20 materi dapat diuji tanpa berkas pratinjau adaptasi.
- Jalankan `node --test scripts/test-peta.mjs` untuk aturan penguasaan, sumber, dan urutan. Dengan server lokal aktif, `node tests/peta.mjs` menguji alur Chrome. `node tests/sentence.mjs` memeriksa langkah ketiga Belajar umum, termasuk pemulihan catatan dan hasil 4/5. `npm test` menjalankan semua pemeriksaan ini bersama rangkaian uji RUNG lainnya.
