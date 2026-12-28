# R16 · Kamus Inggris–Indonesia

Buka [Kamus → Cari arti](http://127.0.0.1:4177/?v=kamus-utama#kamus). Kolom yang sama menerima dua bahasa, kata turunan dan frasa. Misalnya, cari *went* untuk melihat *go*, atau *mencairkan suasana* untuk menemukan *break the ice*. Coba *recieve* untuk melihat saran *receive*. Pilih **Kolokasi** untuk menelusuri gabungan kata seperti *personal experience* atau *pengalaman pribadi*.

## Arti mana yang tampil?

- [Tinjauan R20](R20-akurasi-kamus.md) memberi label per arti dan membedakan penggunaannya lewat contoh. Mulai 28 Desember 2026, indeks setelah koreksi memuat 220.856 padanan Indonesia. Angka R16 di bawah mencatat versi sebelumnya.
- Kecocokan persis dari kata pribadi dan materi RUNG tampil dahulu. **Lihat hasil lain** membuka arti dari sumber lain dan kecocokan awal kata. Padanan WordNet berbagi satu kelompok makna. Perhatikan kelas kata dan penjelasan Inggris untuk memilih arti yang sesuai.
- Tombol **Dengar** memakai suara bahasa Inggris pada perangkat jika tersedia. Pelafalan IPA dan contoh ditampilkan jika datanya tersedia. Label A1–C2 berasal dari materi RUNG atau pencocokan kata beserta kelas katanya. Tingkat satu kata dapat berbeda menurut arti.
- **Simpan kata** mengisi formulir yang masih bisa disunting. Tinjau arti sebelum menyimpan. Kata pribadi dibaca saat membuka Kamus dan dipisahkan dari berkas kamus bersama.
- [Contoh per arti](../scripts/dictionary-senses.txt) memisahkan kata yang memiliki beberapa makna. Misalnya, *bank* dapat berarti bank atau tepi sungai. *Lie* yang berarti berbohong memiliki bentuk lampau *lied*. Untuk arti berbaring, bentuk lampaunya *lay*. Untuk menambahkan koreksi beserta contoh, gunakan satu baris per arti. Padanan tambahan tanpa contoh dapat disunting di [kamus dasar](../scripts/dictionary-core.txt).
- **Padanan otomatis** menandai frasa yang terdeteksi dalam teks paralel. Angka konteks mengukur keragaman kata di sekitar frasa. Dua korpus dapat memuat dokumen yang sama. Kecocokan berulang dan kemiripan bahasa masih dapat meloloskan potongan kalimat atau makna yang hanya berlaku di bidang tertentu. Periksa konteks sebelum menjadikan hasilnya kata hafalan.

## Cara menghitung cakupan

Pada 27 Desember 2026, tersedia **250.000 entri Inggris unik** yang terdiri dari 41.658 kata tanpa spasi dan 208.342 frasa. Sebanyak 72.104 entri berasal dari kamus dasar dan materi RUNG. Sisanya terdiri dari 177.896 kolokasi hasil penyaringan. Pencarian juga menerima 220.849 padanan Indonesia unik dan 33.051 bentuk turunan tambahan.

Dari 472.326 kandidat, 283.563 dinilai kemiripan maknanya dan 183.507 lolos saringan. Kamus memuat 177.896 pasangan dengan peringkat tertinggi, termasuk 66.061 pasangan yang muncul di beberapa korpus. Ada 138 contoh dua bahasa yang ditulis untuk membedakan arti dan penggunaan. Belum ada pengukuran akurasi bahasa untuk seluruh entri.

Kamus menggabungkan [100 kata](../rung/dist/vocab.js), [bab tematik](R16-hafalan-kosakata.md), [100 situasi latihan](../rung/dist/scenarios.js), contoh dari [materi](../rung/dist/lessons.js), dan data tambahan. Untuk setiap situasi, kamus menyimpan profesi, kata kerja, objek, dan frasa tugas. Pencarian benda menerima bentuk dengan atau tanpa kata sandang. Kata pribadi hanya muncul di hasil pencarian pemiliknya.

Hitungan di tab Cari arti berasal dari indeks aktual setelah penyeragaman huruf besar, spasi dan apostrof. Kata atau frasa dengan beberapa arti dihitung sekali. Frasa adalah entri yang mengandung spasi. Bentuk turunan tambahan hanya dihitung jika belum ada sebagai entri. Contoh kalimat dan kata pribadi tidak menambah angka ini. Sebuah kata Inggris bisa terhubung ke banyak padanan Indonesia dan sebaliknya. Menjumlahkan kedua bahasa atau menghitung semua kombinasi sinonim akan melebihkan jumlah kata Inggris.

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
| [Wikimedia](https://opus.nlpl.eu/datasets/wikimedia) dan [WikiMatrix](https://opus.nlpl.eu/datasets/WikiMatrix) lewat OPUS | Teks dwibahasa dari Wikipedia. Setiap frasa terpilih menyimpan penanda sumber. |
| [ParaCrawl Bonus](https://paracrawl.eu/moredata) lewat [OPUS](https://opus.nlpl.eu/datasets/ParaCrawl-Bonus) | Pasangan teks web bahasa Inggris dan Indonesia, termasuk istilah umum, sains, usaha dan teknologi. |

Pemberitahuan lengkap tersedia di [lisensi kamus](../rung/dist/assets/dictionary-LICENSE.txt) dan [lisensi WordNet dan CMUdict](../rung/dist/assets/vocabulary-LICENSE.txt). Entri eksternal belum semuanya ditinjau secara manual. Periksa terutama homonim, istilah khusus dan glos yang hanya berlaku dalam satu konteks.

## Membangun ulang data

Aplikasi dan pengujian memakai hasil siap pakai di repo. Berkas kamus baru diminta saat tab Cari arti dibuka. Langkah berikut hanya diperlukan untuk menyunting data.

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

4. Jalankan `python scripts/build-dictionary.py`. Jika cakupan kamus dasar berubah, buat ulang kolokasi dengan langkah di bawah. Jalankan `npm run test:dictionary` dan `npm run build:preview`. Simpan hanya keluaran aplikasi dan bahan RUNG di Git. Sumber unduhan mentah berada di luar repo.
5. Jalankan `npm start` di terminal terpisah, lalu `npm run test:workbook -- --pdf`. Uji ini membandingkan entri dan terjemahan dari materi asal dengan hasil pencarian dua arah. Pemeriksaan otomatis mendeteksi data hilang dan beberapa arti keliru yang sudah diketahui. Peninjauan bahasa oleh manusia tetap diperlukan untuk arti baru.
6. Dengan PyMuPDF terpasang, jalankan `python scripts/check-workbook-pdf.py`. Pemeriksaan meliputi format A4 mendatar, urutan bab, teks dan IPA, serta posisi teks terhadap batas halaman.

## Menyaring kolokasi

Tahap ini hanya untuk memperbarui data bersama. Perangkat pelajar membaca `collocations.json` saat tab Cari arti dibuka. Aplikasi tidak mengirim kueri atau kata pribadi ke layanan penerjemahan. Jika berkas kolokasi gagal termuat, kamus dasar tetap bisa dipakai.

Unduh berkas berikut ke `tmp/lex2/`. Pertahankan nama lokal. Salinan OPUS menggunakan format Moses. Skrip memeriksa SHA-256 arsip dan berkas model sebelum memprosesnya.

| Nama lokal | Versi sumber |
| --- | --- |
| `wm.zip` | [Wikimedia v20260327](https://object.pouta.csc.fi/OPUS-wikimedia/v20260327/moses/en-id.txt.zip) |
| `wikim.zip` | [WikiMatrix v1](https://object.pouta.csc.fi/OPUS-WikiMatrix/v1/moses/en-id.txt.zip) |
| `paraall.zip` | [ParaCrawl Bonus v9](https://object.pouta.csc.fi/OPUS-ParaCrawl-Bonus/v9/moses/en-id.txt.zip) |
| `model.onnx` | [Multilingual MiniLM, ONNX AVX2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2/resolve/e8f8c211226b894fcb81acc59f3b34ba3efd5f42/onnx/model_quint8_avx2.onnx) |
| `tokenizer.json` | [Tokenisasi dari revisi yang sama](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2/resolve/e8f8c211226b894fcb81acc59f3b34ba3efd5f42/tokenizer.json) |

Gunakan Python 3.11, Node, g++ dengan C++17 dan CPU AVX2. Contoh PowerShell berikut dijalankan dari akar proyek dalam lingkungan virtual terpisah. Berkas PanLex di `tmp/lex/` dari langkah sebelumnya masih diperlukan.

```powershell
python -m pip install numpy==2.2.6 onnxruntime==1.32.0 tokenizers==1.0.1
node scripts/export-base-words.mjs
python scripts/prepare-phrases.py anchors wm wikim paraall
g++.exe -std=c++17 -O3 -Wall -o tmp/lex2/count.exe scripts/count-phrases.cpp
foreach ($name in @('wm','wikim','paraall')) {
    tmp/lex2/count.exe tmp/lex2/anchors.tsv "tmp/lex2/$name"
}
python scripts/select-phrases.py wm wikim paraall
tmp/lex2/count.exe tmp/lex2/anchors.tsv tmp/lex2/choices.tsv tmp/lex2/wm tmp/lex2/wikim tmp/lex2/paraall
python scripts/score-phrases.py
python scripts/publish-phrases.py
npm run test:dictionary
```

1. Dari 8.588.860 pasangan baris, 8.411.672 memenuhi batas panjang dan rasio teks. Pencacah mencari dua atau tiga kata berurutan di kedua bahasa. Kata utama harus memiliki padanan leksikal yang cocok. Urutan seperti *adjective + noun* dapat berbalik dalam bahasa Indonesia. Kalimat utuh tidak masuk keluaran.
2. Pencacah mengelompokkan hingga tiga kata di kiri dan kanan frasa Inggris ke dalam 32 kelompok hash. Konteks identik memakai kelompok yang sama. Tabrakan hash dapat menurunkan hitungan. Pemilih mempertahankan satu kandidat per kelompok lema setelah mengabaikan kata sandang, tanda hubung dan variasi bentuk yang dikenali. Entri dasar dan bentuk turunannya dikecualikan.
3. Setiap pasangan harus muncul di sedikitnya tiga konteks, atau di dua konteks dan lebih dari satu korpus. Pemeriksaan kedua mendeteksi kata tetangga yang berulang di batas frasa dalam kedua bahasa, misalnya *panas* yang hilang dari *liburan musim panas*. Peringkat juga mempertimbangkan jenis frasa, sumber, dan kemiripan kosinus dari [model multibahasa](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2). Model hanya digunakan untuk menilai pasangan yang sudah ditemukan. Hasil di dekat batas peringkat dapat berbeda antarprosesor dan kelompok komputasi.
4. [Penerbit data](../scripts/publish-phrases.py) berhenti jika kandidat yang lolos kurang dari target. Penerbit menyimpan satu salinan setiap frasa dan indeks balik terurut. [Tes kamus](../tests/collocations.mjs) memeriksa pencarian persis kedua arah, awalan, saran ejaan, duplikat, ketersediaan kamus dasar saat berkas gagal dimuat dan contoh koreksi. Keberhasilan uji pencarian tidak mengukur persentase kebenaran terjemahan.
