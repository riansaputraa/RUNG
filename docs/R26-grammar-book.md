# R26 · Grammar Book

Di **Belajar**, pilih **Grammar** atau **Grammar Book**. Keduanya membuka `#belajar/grammar`. Gunakan kolom pencarian yang sama untuk judul, istilah Indonesia atau contoh bahasa Inggris. Judul yang cocok persis membuka satu hasil. Pencarian lain juga mencakup contoh, materi pengelola dan rujukan.

| Kelompok | ID pelajaran yang dipakai bersama R25 |
| --- | --- |
| Kelas kata dan frasa | `parts`, `phrase` |
| Susunan kalimat, aktif dan pasif | `sentence`, `passive` |
| Tenses | `present`, `ongoing`, `past`, `future` |
| Pola lanjutan | `requests`, `conditionals`, `relative-clauses`, `synthesis` |

## Coba satu aturan

1. Cari *simple present*. Pada **Pola dan contoh**, bandingkan *She studies*, *She does not study* dan *Does she study?*. Setelah *does*, gunakan kata kerja dasar *study*.
2. Pilih **Kamus · study** untuk memeriksa arti. Kembali ke materi, lalu pilih **Latihan di Bank Soal**. **Baca materi** membuka lagi `#belajar/present`.
3. Untuk menilai penguasaan, selesaikan lima soal di Bank Soal. Pembahasan dan hasil mengikuti [aturan R25](R25-kurikulum.md). Membuka latihan lalu kembali tidak menghasilkan nilai.

## Pemeliharaan

[Indeks dan contoh](../src/ui/grammar.js) melengkapi [materi lama](../rung/dist/lessons.js). Nama, tujuan, riwayat, catatan, penanda, serta paket soal tetap terhubung lewat ID pelajaran. [Susunan kalimat R18](R18-susunan-kalimat.md) mempertahankan tab Susunan, Pola waktu dan Pertanyaan serta versi cetak dua halaman. Saat menambah materi Grammar, daftarkan ID itu sekali dan uji dengan `npm run test:r25`.
