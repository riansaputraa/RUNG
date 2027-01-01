# R35 · Pelafalan

Masuk ke RUNG lalu buka **Belajar → Pelafalan** atau tautan pendamping di **Peta belajar**. Pilih satu dari delapan materi dasar sampai lanjut. Dengarkan contoh Amerika atau Britania, tirukan bunyi, lalu buka Kamus untuk konteks makna.

Klik **Mulai rekam** untuk meminta izin mikrofon. Putar contoh sebelum merekam, lalu dengarkan rekaman dan bandingkan bunyi, tekanan, atau jedanya. Rekaman dibatasi 30 detik. Rekam ulang atau hapus dari halaman yang sama. Berkas audio peserta hanya berada di memori tab dan dibuang saat berpindah contoh atau halaman. Izin ditolak atau mikrofon tidak tersedia tetap memungkinkan latihan dengar dan tirukan.

## Asal materi dan suara

| Topik RUNG | Rujukan |
| --- | --- |
| Vokal, diftong, konsonan, dan akhiran | Bab 3–5 *Teaching Pronunciation with Confidence* (2024, CC BY 4.0). Simbol merujuk pada bagan resmi IPA. |
| Tekanan, schwa, ritme, intonasi, dan ujaran bersambung | Bab 6–10 buku yang sama. Penjelasan, terjemahan, dan contoh RUNG ditulis untuk modul ini. |
| 42 MP3 `pron-*.mp3` | Teks RUNG, sintesis Kokoro v1.0 melalui kokoro-onnx. Model Apache 2.0, kode alat MIT. Suara `af_heart` memakai `en-us` dan `bf_emma` memakai `en-gb`. Aset RUNG berisi hasil audio tanpa bobot model atau rekaman sumber eksternal. |

Rekaman sintetis memberikan contoh bunyi. Gunakan petunjuk teks untuk mencoba variasi tekanan dan intonasi sendiri. Uji keterpahaman oleh penilai belum dilakukan. [Teaching Pronunciation with Confidence](https://iastate.pressbooks.pub/teachingpronunciation/) · [International Phonetic Association](https://www.internationalphoneticassociation.org/content/ipa-chart/handbook-ipa) · [Kokoro v1.0](https://huggingface.co/hexgrad/Kokoro-82M) · [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx)

Jalankan `python scripts/render-pronunciation.py` untuk merender ulang dengan perangkat sintesis lokal R28. Jalankan `npm run test:r35` untuk menguji contoh UK/US, navigasi, MediaRecorder dengan aliran audio uji, penolakan izin, ketiadaan mikrofon, dan dua tema pada lebar 320–1280 px.
