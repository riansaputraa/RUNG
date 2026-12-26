# R16 · Kamus Inggris–Indonesia

Buka [Vocabulary → Kamus](http://127.0.0.1:4177/?v=kamus#vocabulary/kamus). Kolom yang sama menerima dua bahasa, kata turunan dan frasa. Misalnya, cari *went* untuk melihat *go*, atau *mencairkan suasana* untuk menemukan *break the ice*. Coba *recieve* untuk melihat saran *receive*. Pilih kelas kata bila perlu.

## Arti mana yang tampil?

- Kecocokan persis dari kartu pribadi dan materi RUNG tampil dahulu. **Lihat hasil lain** membuka arti dari sumber lain dan kecocokan awal kata. Padanan WordNet berbagi satu kelompok makna. Perhatikan kelas kata dan penjelasan Inggris untuk memilih arti yang sesuai.
- Tombol **Dengar** memakai suara bahasa Inggris pada perangkat jika tersedia. Pelafalan IPA dan contoh ditampilkan jika datanya tersedia. Label A1–C2 berasal dari kartu RUNG atau pencocokan kata beserta kelas katanya. Tingkat satu kata dapat berbeda menurut arti.
- **Buat kartu** mengisi formulir yang masih bisa disunting. Tinjau arti sebelum menyimpan. Kartu pribadi dibaca saat membuka Kamus dan dipisahkan dari berkas kamus bersama.
- Arti yang kurang tepat dapat diperbaiki di materi asal atau ditambahkan sebagai prioritas di [kamus dasar](../scripts/dictionary-core.txt). Untuk memperbaiki contoh, gunakan [contoh RUNG](../scripts/dictionary-examples.txt).

## Cara menghitung cakupan

Pada 27 Desember 2026, tersedia 72.085 kata dan frasa Inggris unik. Jumlah itu mencakup 30.427 frasa. Terdapat pula 63.055 padanan Indonesia dan 33.031 bentuk turunan tambahan. Masih diperlukan 177.915 kata atau frasa Inggris baru untuk mencapai 250.000.

Kamus menggabungkan [100 kartu](../rung/dist/vocab.js), [bab tematik](R16-hafalan-kosakata.md), [100 situasi latihan](../rung/dist/scenarios.js), contoh dari [materi](../rung/dist/lessons.js), dan data tambahan. Untuk setiap situasi, kamus menyimpan profesi, kata kerja, objek, dan frasa tugas. Pencarian benda menerima bentuk dengan atau tanpa kata sandang. Kata dalam kartu pribadi hanya ditambahkan pada pencarian pemiliknya.

Hitungan di tab Kamus berasal dari indeks aktual setelah penyeragaman huruf besar, spasi dan apostrof. Kata atau frasa dengan beberapa arti dihitung sekali. Frasa adalah entri yang mengandung spasi. Bentuk turunan tambahan hanya dihitung jika belum ada sebagai entri. Contoh kalimat dan kata pribadi tidak menambah angka ini. Sebuah kata Inggris bisa terhubung ke banyak padanan Indonesia dan sebaliknya. Menjumlahkan kedua bahasa atau menghitung semua kombinasi sinonim akan melebihkan jumlah kata Inggris.

## Data sumber

| Sumber | Pemakaian dan penyaringan |
| --- | --- |
| [Wordnet Bahasa](https://wn-msa.sourceforge.net/eng/index.html) dan [Princeton WordNet](https://wordnet.princeton.edu/) | Satu nomor makna menghubungkan sinonim dan definisi. |
| [WikDict](https://www.wikdict.com/page/download) | Lema, kelas kata, padanan dan definisi singkat per makna. Singkatan pada terjemahan tertentu disaring. |
| [Wiktionary lewat Kaikki](https://kaikki.org/dictionary/Indonesian/) | Hanya glos Inggris pendek. Lewati bentuk turunan Indonesia, label dialek, bentuk usang, serta uraian panjang. |
| [PanLex](https://huggingface.co/datasets/cointegrated/panlex-meanings) | Cocokkan kode makna langsung antara bahasa Inggris dan Indonesia. Terima kandidat yang didukung minimal dua baris dan setidaknya separuh frekuensi kandidat teratas. Bukti berulang tidak menjamin kebenaran. |
| [Wikidata lewat Open Dictionary Data](https://github.com/open-dict-data/wikidict-en) | Pilih istilah majemuk. Saring label kategori, daftar, tanggal, banyak nama diri dan padanan identik. |
| [CEFR-J dan Octanove](https://github.com/openlanguageprofiles/olp-en-cefrj) | Tingkat berdasarkan kata dan kelas kata. Padanan tambahan ditulis dalam [daftar pendamping](../scripts/dictionary-levels.txt). Lima bentuk meragukan pada profil sumber disisihkan. |
| [Tatoeba](https://tatoeba.org/en/downloads) | Pilih kalimat pendek dengan kata dan padanan yang sama-sama muncul. Nama pengguna dan nomor kalimat tetap ditampilkan. |
| [LemmInflect](https://github.com/bjascob/LemmInflect) dan [CMUdict](https://github.com/cmusphinx/cmudict) | Bentuk kata diambil dari tabel, tanpa menebak kata yang tak dikenal. Dalam frasa kerja, ubah verba pertama. Bab memakai bentuk dan penyesuaian IPA dari pembuat buku. |

Pemberitahuan lengkap tersedia di [lisensi kamus](../rung/dist/assets/dictionary-LICENSE.txt) dan [lisensi WordNet dan CMUdict](../rung/dist/assets/vocabulary-LICENSE.txt). Entri eksternal belum semuanya ditinjau secara manual. Periksa terutama homonim, istilah khusus dan glos yang hanya berlaku dalam satu konteks. Tujuan jangka panjangnya 250.000 kata dan frasa Inggris yang berbeda.

## Membangun ulang data

Aplikasi dan pengujian memakai hasil siap pakai di repo. Berkas kamus baru diminta saat tab Kamus dibuka. Langkah berikut hanya diperlukan untuk menyunting data.

1. Gunakan Python 3.11 atau lebih baru dan lingkungan virtual terpisah. Pasang `lemminflect==0.2.4`. Jalankan `python scripts/build-lexicon.py` untuk menyiapkan WordNet dan CMUdict.
2. Edit [50 bab awal](../scripts/vocabulary-chapters.txt) atau [150 bab tambahan](../scripts/vocabulary-extension.txt), lalu jalankan `python scripts/build-workbook.py`. Satu baris tambahan memuat judul, 5 nomina, 3 tindakan, rujukan 7 verba, dua bab untuk pengulangan, 2 adjektiva dan 1 adverbia. Contoh `1.1367` memilih verba nomor 1, 3, 6 dan 7 dari bab pertama. Digit 0 berarti nomor 10. Jangan memindahkan nomor lama.
3. Sediakan berkas berikut di `tmp/lex/`. [Pembuat kamus](../scripts/build-dictionary.py) memeriksa sidik SHA-256 sebelum mengolah. Jika sumber daring berubah, tinjau rilis dan lisensinya sebelum memperbarui nilai yang disematkan.

| Berkas | Unduhan |
| --- | --- |
| `eng.full` dan `pan-ind.tsv` | [PanLex eng.tsv](https://huggingface.co/datasets/cointegrated/panlex-meanings/resolve/0422f0e60f39a5ed9306ee637555789fdc5b5837/data/eng.tsv) dan [ind.tsv](https://huggingface.co/datasets/cointegrated/panlex-meanings/resolve/0422f0e60f39a5ed9306ee637555789fdc5b5837/data/ind.tsv) |
| `english.tei` | [WikDict eng-ind](https://download.wikdict.com/dictionaries/tei/recommended/eng-ind.tei), edisi 2026.11.26 |
| `kaikki.full` | [Kaikki Indonesian JSONL](https://kaikki.org/dictionary/Indonesian/kaikki.org-dictionary-Indonesian.jsonl), ekstraksi 30 Oktober 2026 |
| `wiki.tsv` | [Open Dictionary Data id-en](https://raw.githubusercontent.com/open-dict-data/wikidict-en/master/data/id-en_wiki.txt) |
| `cefr.csv` dan `cefr2.csv` | [CEFR-J 1.5](https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv) dan [Octanove 1.0](https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/octanove-vocabulary-profile-c1c2-1.0.csv) |
| `tatoeba.zip` | [Pasangan kalimat Inggris–Indonesia](https://www.manythings.org/anki/ind-eng.zip) |

4. Jalankan `python scripts/build-dictionary.py` lalu `npm run build:preview`. Simpan hanya keluaran aplikasi dan bahan RUNG di Git. Sumber unduhan mentah berada di luar repo.
5. Jalankan `npm start` di terminal terpisah, lalu `npm run test:workbook -- --pdf`. Uji ini membandingkan entri dan terjemahan dari materi asal dengan hasil pencarian dua arah. Pemeriksaan otomatis mendeteksi data hilang dan beberapa arti keliru yang sudah diketahui. Peninjauan bahasa oleh manusia tetap diperlukan untuk arti baru.
6. Dengan PyMuPDF terpasang, jalankan `python scripts/check-workbook-pdf.py`. Pemeriksaan meliputi format A4 mendatar, urutan bab, teks dan IPA, serta posisi teks terhadap batas halaman.
