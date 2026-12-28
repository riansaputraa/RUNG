# R20 · Tinjauan arti Kamus

**28 Desember 2026.** Codex (AI) meninjau 133 arti beserta contoh Inggris–Indonesia. Sebanyak 110 arti dipertahankan dan 23 dikoreksi. Sampel dipilih untuk menemukan kesalahan yang berisiko membingungkan pelajar. Hasilnya tidak dapat dipakai untuk menaksir akurasi seluruh 250.000 entri. Belum ada pemeriksaan independen oleh ahli bahasa.

## Cara membaca hasil

Buka [Kamus → bank](http://127.0.0.1:4190/#kamus/cari/bank). Setiap kartu menampilkan kelas kata, sumber dan status. **Ditinjau AI** berarti padanan sesuai dengan konteks yang ditampilkan. **Dikoreksi AI** berarti ada perbaikan pada padanan atau contoh. **Belum ditinjau** berarti arti itu belum masuk sampel ini. Satu istilah bisa memiliki beberapa status. **Lihat hasil lain** membuka sumber tambahan. Kata pribadi tidak memperoleh label atau tombol laporan.

| Cari dari bahasa Inggris | Cari dari bahasa Indonesia | Pembeda yang diuji |
| --- | --- | --- |
| *bank*, *bank account* | bank, rekening bank | Lembaga dan rekening nasabah. Lihat [bank](https://dictionary.cambridge.org/dictionary/english-indonesian/bank) dan [rekening bank](https://dictionary.cambridge.org/dictionary/indonesian-english/rekening-bank). |
| *bank*, *river bank* | tepi sungai | Daratan di sisi sungai. Bandingkan dengan [makna geografis bank](https://dictionary.cambridge.org/dictionary/english-indonesian/bank). |
| *lie*, *lie down* | berbaring | Posisi tubuh memakai *lay* dan *lain*. Lihat [berbaring](https://dictionary.cambridge.org/dictionary/indonesian-english/berbaring) dan [Lay or lie?](https://dictionary.cambridge.org/grammar/british-grammar/lie-lay). |
| *lie*, *lied* | berbohong, kebohongan | Tindakan memakai *lied*. Untuk pernyataan, cari *lie* sebagai nomina. Lihat [lie](https://dictionary.cambridge.org/dictionary/english-indonesian/lie?q=lying). |
| *make sense*, *makes sense* | masuk akal | Penjelasan yang logis atau dapat dipahami. Lihat [make sense](https://dictionary.cambridge.org/dictionary/english/make-sense). |

## Pemilihan sampel

Satu unit tinjauan mengikat kata utama, sumber, kelas, daftar padanan asal, serta nomor makna atau definisi bila tersedia. Beberapa sinonim Indonesia dalam satu kelompok makna dihitung sekali. Pencarian arah sebaliknya tetap memeriksa setiap padanan. Dua arti *bank* dari RUNG dihitung terpisah.

Sampel mencakup 57 kelompok sumber dan kelas dari [data R16](R16-kamus.md). Prioritasnya frasa otomatis, kata dengan beberapa makna, materi kelas dan contoh pencarian yang tersedia di website. Sumber tanpa kelas dipertahankan apa adanya. Kolokasi dipilih dari semua kombinasi korpus, termasuk frasa yang hanya punya dua atau tiga konteks dan frasa yang mencapai batas 32 konteks.

| Sumber | Kelompok | Arti | Dikoreksi |
| --- | ---: | ---: | ---: |
| RUNG, termasuk lembar tema, ungkapan dan contoh materi | 20 | 47 | 0 |
| WikDict | 14 | 20 | 5 |
| Wiktionary | 10 | 12 | 4 |
| WordNet | 4 | 12 | 11 |
| Wikidata | 1 | 2 | 0 |
| PanLex | 1 | 3 | 0 |
| Kolokasi Wikimedia, WikiMatrix dan ParaCrawl | 7 | 37 | 3 |
| **Total** | **57** | **133** | **23** |

Sebanyak 10 contoh Tatoeba mempertahankan ID dan nama kontributor. Contoh lain diambil dari materi atau ditulis untuk penggunaan yang sedang diperiksa. Lisensi dan asal data ada di [pemberitahuan Kamus](../rung/dist/assets/dictionary-LICENSE.txt).

## Kesalahan dan uji ulang

Setiap koreksi memiliki satu kategori utama. [Data tinjauan](../rung/dist/assets/dictionary-reviews.json) menyimpan tanggal versi dan peninjau untuk semua baris. Setiap baris memuat konteks, sumber, kelas, arti asli, contoh dan status. Baris yang dikoreksi juga menyimpan kategori, alasan dan padanan pengganti bila berubah. Urutan data mentah tetap utuh. Aplikasi menerapkan koreksi sebelum mengindeks kedua bahasa. Jika identitas atau padanan asal berubah, uji pencocokan akan gagal.

| Kategori | Temuan | Contoh pemeriksaan ulang |
| --- | ---: | --- |
| Makna | 7 | [*Million*](https://dictionary.cambridge.org/dictionary/english-indonesian/million) tidak lagi mengembalikan *ribu*. [*Lie in ruins*](https://dictionary.cambridge.org/us/dictionary/english/in-ruins) memakai *tinggal puing-puing* untuk bangunan. |
| Konteks | 7 | *Lie down* terpisah dari arti berdusta. *Bank account application* berarti permohonan pembukaan rekening bank. |
| Kelas kata | 5 | *Paint* sebagai verba memakai *mengecat*. Nomina tetap bisa dicari lewat *cat*. |
| Contoh | 3 | *Bohong* dengan filter Verb memakai kalimat dengan *lied*. Contoh dengan *a lie* tetap tersedia untuk nomina. |
| Ejaan | 1 | *Call an ambulance* memakai *panggil ambulans*. |

**Uji ulang** — `npm run test:r20` membandingkan indeks sebelum dan sesudah koreksi. Sebanyak 273 pemeriksaan pencarian pada 133 arti lulus. Tidak ada ketidaksesuaian yang tersisa terhadap data tinjauan. Tes Chrome mencocokkan status, konteks dan kedua kalimat dari semua sampel yang dirender, termasuk hasil tambahan. Pengujian otomatis membuktikan penerapan data, sedangkan penilaian kebahasaan tetap bergantung pada tinjauan.

- [Tes data](../tests/dictionary-reviews.mjs) memeriksa kelompok, jumlah koreksi, atribusi dan pencarian terbalik. Saat menambah sampel, periksa kembali data asal, versi, hasil dan angka di catatan ini.
- [Tes antarmuka](../tests/r20.mjs) memakai Chrome 1280 px dengan papan ketik serta emulasi sentuh 757, 390 dan 360 px dalam dua tema, dengan pengurangan gerak dan pengujian tanpa blur. Uji ini juga memeriksa isi JSON unduhan, fokus, ketiadaan pengiriman ke server dan pemisahan kata pribadi.
- `npm run test:dictionary` memeriksa 355.792 pencarian kolokasi. `npm run test:workbook` memeriksa 15.242 pencarian materi per ukuran. Indeks memuat 250.000 entri Inggris, termasuk 208.342 frasa, serta 220.856 padanan Indonesia dan 33.051 bentuk tambahan.

## Draf laporan R33

Tekan **Laporkan arti**, pilih padanan yang bermasalah, tulis konteks atau usulan, lalu pilih **Unduh draf**. Tombol **Tutup** atau Escape mengembalikan fokus ke kartu asal. Simpan draf sebelum menutup formulir atau mengganti pencarian.

Berkas `rung-laporan-arti.json` berisi `type` bernilai `dictionary-sense`, `version`, `contentId`, `source`, `en`, `pos`, `meaning` dan `note`. ID mengikat sumber, istilah, kelas, nomor makna atau definisi dan arti yang dipilih. Isi catatan hanya berasal dari teks yang diketik di formulir. [R33](../BRIEF-RUNG.md#r33-masukan-dan-pelaporan-bug) akan menangani pengiriman, nomor laporan dan status. Unduhan saat ini tetap lokal.
