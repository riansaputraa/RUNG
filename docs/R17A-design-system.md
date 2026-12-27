# R17A · Soft Liquid Glass

**Disetujui 28 Desember 2026** sebagai acuan visual R17. Profil dan progres contoh hanya untuk prototipe.

Rancangan ini memakai identitas RUNG yang sudah ada. Pelajar melihat materi terakhir dan target harian di Beranda, memilih pelajaran di Belajar dan mencari arti di Kamus. Kaca membantu memisahkan area navigasi dan ringkasan. Teks belajar, contoh dan opsi jawaban memiliki latar yang lebih pekat.

## Coba desain

Jalankan `npm run preview:r17a` dari akar proyek lalu buka [Beranda](http://127.0.0.1:4187/), [Belajar](http://127.0.0.1:4187/#belajar) atau [Kamus](http://127.0.0.1:4187/#kamus). [Berkas HTML](../design/r17a/index.html) juga dapat dibuka langsung dari salinan lengkap repo. Server hanya menyajikan berkas prototipe dan aset publik yang dipakai. Alamat website lama tetap sama.

1. Dari Beranda, gunakan tombol bulan untuk mencoba mode gelap. Ubah target dari 15 ke 20 menit dan lihat sisa waktu.
2. Pilih **Lanjut belajar**. Tandai *Noun phrases* sudah dibaca. Buka *Susunan kalimat dan pemilihan predikat* dan pilih **Pola waktu**, lalu **V2 · wrote**.
3. Di Kamus, cari *menulis*. Periksa bentuk kata, contoh kalimat dan tombol simpan. Buka **Kata saya** lalu **Per tema** dan ganti bab.
4. Di **Bank Soal**, coba satu set Grammar dan periksa skor di **Progres**. Di **Review**, coba kata yang disimpan.

**Batas pratinjau** — Profil Rian, tanggal, target awal dan riwayat mingguan adalah contoh. Browser menyimpan perubahan di memori halaman saja. Muat ulang untuk mengulang demo. Pelafalan bergantung pada suara yang tersedia di perangkat. Data bersumber dari 20 materi, tiga set latihan Grammar dan 200 bab RUNG. Pencarian di sini memakai 2.623 kombinasi kata, kelas kata dan arti setelah penggabungan. Kamus lengkap, PDF, data akun dan sinkronisasi tetap di website utama.

## Figma

Buka [panduan dan tombol masuk prototipe](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=101-8) pada halaman **04 · R17A / Soft Liquid Glass**. Gunakan Present dan coba navigasi di bagian atas atau bawah. Ikon tema mempertahankan layar dan ukuran yang sama.

| Ukuran | Beranda | Belajar | Kamus |
| --- | --- | --- | --- |
| HP 390 px | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-5162) | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-5537) | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-5840) |
| Tablet 757 px | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-10528) | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-10899) | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-11197) |
| Desktop 1280 px | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-2) | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-384) | [Terang](https://www.figma.com/design/Ux7F4LxdwK8wMMUfLeBWlQ/RUNG?node-id=96-687) |

Tiap ukuran dan tema menyediakan 10 contoh layar, termasuk ketiga tampilan Kamus, satu hasil pencarian tambahan dan contoh materi. Uji input, audio, pengubahan target serta penilaian soal di pratinjau HTML. [Panduan R02](R02-jalur-belajar.md#desain-website-di-figma) tetap mengacu pada 102 layar per ukuran di website lama.

## Aturan visual

Gunakan [tokens.css](../design/r17a/tokens.css) untuk nilai warna dan ukuran. Perilaku komponen ada di [glass.css](../design/r17a/glass.css).

| Peran | Terang | Gelap |
| --- | --- | --- |
| Teks utama | `#191B40` | `#F8F6FF` |
| Keterangan | `#505579` | `#C1C6E6` |
| Tautan aktif | `#5432C9` | `#C9BAFF` |
| Aksi utama | `#5C36DC` | `#603BD8` |
| Permukaan tanpa blur | `#F7F7FF` | `#222442` |
| Bidang baca | Putih 95% | `#1D203B` 97% |

- Gunakan Plus Jakarta Sans lokal, isi 16 px, judul panel 19–21 px dan judul halaman 27–36 px. Rapatkan judul pendek. Biarkan paragraf panjang memiliki jarak baris 1,75.
- Beri jarak 16–22 px antarpanel, sudut panel 21–26 px dan sudut tombol 15 px. Tombol utama dan navigasi memiliki sasaran sentuh minimal 44 px.
- Batasi blur 12–19 px untuk panel. Navigasi bawah memakai 22 px agar tetap terbaca di atas konten. Jika blur tidak tersedia, gunakan permukaan solid. Saat pengguna mengurangi transparansi, hilangkan dekorasi latar.
- Gunakan transisi singkat 180 ms. Lingkaran progres digambar sekali selama 750 ms. Hormati preferensi pengurangan gerak. Pertahankan garis fokus setebal 3 px.
- Di atas 1040 px, navigasi menjadi satu baris. Tablet memakai dua baris. Pada 720 px atau kurang, enam menu menempel di bawah dan isi menjadi satu kolom.

## Skill dan peninjauan

[Skill proyek](../.agents/skills/rung-ui-design/SKILL.md) berlaku untuk pekerjaan antarmuka RUNG. Skill lokal [affectUI](https://github.com/flohoeller/affectui/tree/6c9f337169745e9b6cdc04b13d60ac1ca86f7076/skills/affectui) memberi panduan pengaturan tema, kontrol dan status. Keduanya lulus `quick_validate.py`. R17A menggunakan HTML, CSS dan JavaScript asli. Pemetaan `--aui-` tersedia untuk evaluasi komponen React saat R17. Tidak ada dependensi React, paket animasi, aset Pro atau kunci akses yang ditambahkan.

| Pemeriksaan affectUI | Hasil di prototipe |
| --- | --- |
| Pilihan komponen dan data | Panduan tombol, kontrol ikon, checklist dan progres ditinjau. Contoh data terpisah dari akun. |
| Tema dan gerak | Warna semantik, font, kontrol dan sudut dipetakan ke token. Mode gelap dan preferensi pengurangan gerak diuji. |
| Status interaksi | Pencarian kosong, kata tidak ditemukan, hapus simpanan, penilaian dan tampilan hasil bisa dicoba. |
| Aksesibilitas | Nama kontrol ikon, fokus keyboard, ukuran sasaran sentuh dan pengurangan transparansi diperiksa. |
| Integrasi React dan permintaan API | Belum berlaku untuk R17A. Tidak ada komponen vendor yang diedit. |

## Bukti uji 28 Desember 2026

`npm run test:r17a` menjalankan Chrome di komputer lokal. Skenario mencakup 360, 390, 757 dan 1280 px dengan sentuhan emulasi untuk tiga ukuran pertama. Uji meliputi navigasi, pencarian dua arah, penyimpanan sementara, materi R18, hasil lima soal, pergantian tema, fokus, penanganan tanpa blur dan isolasi data setelah muat ulang.

- Muatan awal berkas lokal 998.835 byte. Pada satu putaran, waktu tampil konten pertama di emulasi 390 dan 360 px sebesar 1.916 dan 1.932 ms. Hasil sangat dipengaruhi cara Chrome membuka halaman lokal. Pengukuran ini tidak mewakili HP fisik atau jaringan produksi.
- Pada 24 kombinasi tiga layar utama, dua tema dan empat lebar, pemeriksaan 3.762 sampel warna latar di belakang baris teks menemukan rasio terendah 4,94 banding 1. Sampel diambil pada 12%, 50% dan 88% lebar baris saat warna isi huruf disembunyikan. Audit aksesibilitas menyeluruh masih perlu dilakukan saat implementasi.
- Di Figma, 60 layar dan satu panduan tidak saling bertumpuk. Sebanyak 660 tujuan klik diperiksa, termasuk 60 perpindahan tema. Setiap perpindahan tema mempertahankan ukuran layar.
