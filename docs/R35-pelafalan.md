# R35 · Pelafalan Beta

Contoh audio sintetis masih menunggu validasi penilai. Persentase latihan berasal dari pilihan jawaban identifikasi bunyi. Rekam-bandingkan dipakai untuk latihan mandiri.

Masuk ke RUNG lalu buka **Belajar → Pelafalan** atau tautan pendamping di **Peta belajar**. Pilih satu dari delapan materi dasar sampai lanjut. Dengarkan contoh Amerika atau Britania, tirukan bunyi, lalu buka Kamus untuk konteks makna.

Klik **Mulai rekam** untuk meminta izin mikrofon. Putar contoh sebelum merekam, lalu dengarkan rekaman dan bandingkan bunyi, tekanan, atau jedanya. Rekaman dibatasi 30 detik. Rekam ulang atau hapus dari halaman yang sama. Berkas audio peserta hanya berada di memori tab dan dibuang saat berpindah contoh atau halaman. Izin ditolak atau mikrofon tidak tersedia tetap memungkinkan latihan dengar dan tirukan.

## Latihan dan riwayat

Buka **Bank Soal → Paket soal → Latihan pelafalan** atau ikuti tautan di akhir bab. Empat paket memuat 20 soal identifikasi berdasarkan rekaman yang sama dengan materi. Paket tekanan, ritme, intonasi, dan ujaran bersambung menguji informasi yang terdengar dan memberi petunjuk untuk menirukan contoh.

- **Mode Belajar** mendukung putar ulang. Pilihan pertama disimpan dan langsung dibahas.
- **Mode Tes** memberi satu menit per soal. Tiap cuplikan diputar sekali pada 1×. Timer dan posisi audio disimpan saat keluar. Kunci dan audio bukti tersedia pada pembahasan setelah selesai.
- **Progres** menyimpan persentase jawaban identifikasi dan mode per sesi. Rekaman untuk rekam-bandingkan hanya tersedia di materi dan tidak ikut terkirim ke Progres atau statistik. Persentase latihan hanya mengukur identifikasi, tanpa skor kemampuan berbicara atau padanan band IELTS.

## Asal materi dan suara

| Topik RUNG | Rujukan |
| --- | --- |
| Vokal, diftong, konsonan, dan akhiran | Bab 3–5 *Teaching Pronunciation with Confidence* (2024, CC BY 4.0). Simbol merujuk pada bagan resmi IPA. |
| Tekanan, schwa, ritme, intonasi, dan ujaran bersambung | Bab 6–10 buku yang sama. Penjelasan, terjemahan, dan contoh RUNG ditulis untuk modul ini. |
| 42 MP3 `pron-*.mp3` | Teks RUNG, sintesis Kokoro v1.0 melalui kokoro-onnx. Model Apache 2.0, kode alat MIT. Suara `af_heart` memakai `en-us` dan `bf_emma` memakai `en-gb`. Aset RUNG berisi hasil audio tanpa bobot model atau rekaman sumber eksternal. |

Rekaman sintetis memberikan contoh bunyi. Gunakan petunjuk teks untuk mencoba variasi tekanan dan intonasi sendiri. Uji keterpahaman oleh penilai belum dilakukan. [Teaching Pronunciation with Confidence](https://iastate.pressbooks.pub/teachingpronunciation/) · [International Phonetic Association](https://www.internationalphoneticassociation.org/content/ipa-chart/handbook-ipa) · [Kokoro v1.0](https://huggingface.co/hexgrad/Kokoro-82M) · [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx)

Jalankan `python scripts/render-pronunciation.py` untuk merender ulang dengan perangkat sintesis lokal R28. Jalankan `npm run test:r35` untuk menguji pemutaran contoh *ship* dan *sheep* dalam dua aksen, akses dua akun, MediaRecorder dengan aliran audio uji, penolakan izin, ketiadaan mikrofon, aturan sesi, sinkronisasi satu hasil per sesi, dan dua tema pada lebar 320–1280 px.

Uji browser menjalankan pemutar dan rekam ulang tanpa mikrofon fisik. Penilaian berikutnya memakai urutan cuplikan acak tanpa label. Penilai mencatat kata yang didengar, bunyi yang sulit dipahami, dan ketepatan pengulangan dengan contoh peserta yang mengizinkan penggunaannya. Hasil pemutaran otomatis tidak mengukur keterpahaman.
