// A lesson can be read on its own. Its recall prompt also works without the examples.
const lessons = [
  {
    id: 'parts', topic: 'Grammar', title: 'Parts of speech',
    summary: 'Kenali peran kata dalam kalimat.',
    source: 5, section: 'Parts of Speech, hlm. 1–3', deck: 'daily',
    intro: 'Bayangkan kamu sedang menceritakan seorang teman yang suka menyanyi. Siapa orangnya? Apa yang dia lakukan? Bagaimana caranya? Tiap jawaban mengisi peran yang berbeda dalam kalimat.',
    rule: 'Noun menamai orang atau benda. Verb menyatakan tindakan atau keadaan. Adjective menjelaskan noun, sedangkan adverb bisa menjelaskan cara melakukan tindakan.',
    examples: [
      ['Rani is a quiet singer.', 'Rani seorang penyanyi yang pendiam.', 'Quiet menjelaskan orangnya, yaitu singer. Posisinya tepat sebelum kata benda.'],
      ['Rani sings quietly.', 'Rani menyanyi dengan pelan.', 'Quietly menjelaskan bagaimana Rani menyanyi. Perhatikan perubahan dari quiet menjadi quietly.']
    ],
    tip: 'Satu kata bisa punya dua peran. Pada “a fast train”, fast menjelaskan kereta. Pada “the train moves fast”, fast menjelaskan gerak kereta.',
    prompt: 'She is a careful driver. Bagaimana jika kalimatnya diawali dengan “She drives …”?',
    answer: 'She drives carefully.',
    why: 'Carefully menjelaskan cara mengemudi. Gunakan adverb untuk menerangkan drives.'
  },
  {
    id: 'phrase', topic: 'Grammar', title: 'Noun phrases',
    summary: 'Susun frasa dari kata benda dan penjelasnya.',
    source: 5, section: 'Noun Phrase, hlm. 4–5', deck: 'campus',
    intro: 'Untuk menerjemahkan “sebuah tas biru besar”, tentukan dulu benda utamanya. Dalam bahasa Inggris, kata sifat biasanya muncul sebelum benda yang dijelaskan.',
    rule: 'Penentu + ukuran + warna + kata benda. Mulai dari benda inti, lalu tambahkan detail di sebelah kirinya.',
    examples: [
      ['I bought a large blue bag.', 'Aku membeli sebuah tas biru besar.', 'Bag adalah inti frasa. Large menjelaskan ukuran dan blue menjelaskan warna.'],
      ['Two new library cards arrived.', 'Dua kartu perpustakaan baru sudah tiba.', 'Cards menjadi jamak karena jumlahnya dua. Library menerangkan jenis kartu sehingga tetap berbentuk tunggal.']
    ],
    tip: 'Pada frasa yang memakai of, cari inti sebelum of. Dalam “a box of pencils”, jumlah kotak menentukan bentuk kata kerja.',
    prompt: 'Mana yang cocok untuk melengkapi “A box of pencils … on the desk”, is atau are?',
    answer: 'A box of pencils is on the desk.',
    why: 'Intinya box. Ada satu kotak meskipun isinya banyak pensil.'
  },
  {
    id: 'sentence', topic: 'Grammar', title: 'Susunan kalimat dan pemilihan predikat',
    summary: 'Pilih predikat dan ubah pernyataan menjadi pertanyaan.',
    sourceName: 'Materi RUNG', section: 'Grammar dasar · Susunan kalimat dan predikat', deck: 'daily',
    intro: 'Rani memeriksa laporan itu setiap pagi. Bagaimana cara menyatakan kegiatan ini dalam bahasa Inggris?',
    rule: 'Mulai dengan subjek. Predikat menyampaikan apa yang dilakukan subjek atau bagaimana keadaannya.',
    examples: [
      ['Who called you?', 'Siapa yang meneleponmu?', 'Who menggantikan subjek Rani dalam “Rani called you.” Pertahankan bentuk lampau called.'],
      ['Who did you call?', 'Siapa yang kamu telepon?', 'Who menggantikan objek Rani dalam “You called Rani.” Subjeknya tetap you. Did menandai waktu lampau, lalu gunakan call.']
    ],
    tip: 'Cari dulu siapa yang melakukan tindakan. Itu membantu menentukan apakah kamu perlu do, does, atau did.',
    prompt: 'Rani wrote the report. Bagaimana menanyakan siapa yang menulisnya? Lalu bagaimana menanyakan apa yang Rani tulis?',
    answer: 'Who wrote the report? · What did Rani write?',
    why: 'Who menjadi subjek sehingga wrote tetap berbentuk lampau. What menanyakan objek. Gunakan did sebelum Rani dan bentuk dasar write setelahnya.'
  },
  {
    id: 'present', topic: 'Grammar', title: 'Simple present',
    summary: 'Ceritakan fakta dan rutinitas sehari-hari.',
    source: 5, section: 'Simple Present Tense, hlm. 6', deck: 'daily',
    intro: 'Coba ceritakan cara kamu berangkat ke kampus setiap hari. Kalau kegiatan itu rutin, gunakan simple present. Bentuk kata kerjanya mengikuti subjek.',
    rule: 'I, you, we, they + kata kerja dasar. He, she, it + kata kerja berakhiran -s atau -es. Gunakan do atau does untuk pertanyaan dengan kata kerja utama seperti work dan study.',
    examples: [
      ['I study at the library every Friday.', 'Aku belajar di perpustakaan setiap Jumat.', 'Subjek I memakai study. Every Friday menandai rutinitas.'],
      ['She studies at the library every Friday.', 'Dia belajar di perpustakaan setiap Jumat.', 'Untuk she, huruf y setelah konsonan dalam study berubah menjadi -ies.']
    ],
    tip: 'Setelah does atau doesn’t, kembalikan kata kerja ke bentuk dasar. Misalnya, “Does she study here?”',
    prompt: 'Ubah “He watches TV after dinner” menjadi kalimat negatif.',
    answer: 'He doesn’t watch TV after dinner.',
    why: 'Doesn’t sudah menandai subjek he. Gunakan watch tanpa -es.'
  },
  {
    id: 'ongoing', topic: 'Grammar', title: 'Present continuous',
    summary: 'Bedakan kejadian sekarang dari kebiasaan.',
    source: 5, section: 'Present Continuous, hlm. 6–7', deck: 'daily',
    intro: 'Biasanya kamu naik bus, tetapi hari ini kamu sedang berjalan kaki. Kedua bagian cerita ini butuh bentuk kata kerja yang berbeda.',
    rule: 'Gunakan am, is, atau are diikuti kata kerja berakhiran -ing untuk tindakan yang sedang berlangsung. Pasangkan I dengan am, he/she/it dengan is, dan you/we/they dengan are.',
    examples: [
      ['I usually take the bus.', 'Aku biasanya naik bus.', 'Usually menunjukkan kebiasaan. Gunakan simple present.'],
      ['Today, I’m walking to class.', 'Hari ini aku sedang berjalan kaki ke kelas.', 'I’m adalah singkatan dari I am. Walking menggambarkan tindakan yang sedang berlangsung.']
    ],
    tip: 'Untuk bertanya, pindahkan am, is, atau are ke depan subjek. Contohnya “Are you waiting for the bus?”',
    prompt: 'Lengkapi “Look! The children … (run) across the field.”',
    answer: 'The children are running across the field.',
    why: 'Children berarti lebih dari satu anak. Pakai are dan gandakan n terakhir pada run sebelum menambahkan -ing.'
  },
  {
    id: 'past', topic: 'Grammar', title: 'Simple past & present perfect',
    summary: 'Pilih bentuk lampau berdasarkan konteks waktu.',
    source: 5, section: 'Present Perfect dan Simple Past, hlm. 7–8', deck: 'campus',
    intro: 'Saat bercerita tentang masa lalu, perhatikan apakah kamu menyebut waktu yang sudah selesai atau menekankan pengalaman dan hasilnya sampai sekarang.',
    rule: 'Simple past memakai bentuk lampau (V2). Present perfect memakai have atau has diikuti past participle (V3).',
    examples: [
      ['We wrote a report last Friday.', 'Kami menulis laporan Jumat lalu.', 'Last Friday menetapkan waktu yang sudah lewat. Bentuk lampau write adalah wrote.'],
      ['We have written three reports so far.', 'Sejauh ini kami sudah menulis tiga laporan.', 'So far menghitung hasil hingga sekarang. Setelah have, gunakan written.']
    ],
    tip: 'Since menyebut titik awal seperti since July. For menyebut durasi seperti for two years. Lihat juga apakah keadaannya masih berlangsung.',
    prompt: 'Kamu masih tinggal di Surabaya. Lengkapi “I … (live) here since 2022” dengan present perfect sederhana.',
    answer: 'I have lived here since 2022.',
    why: 'Since 2022 menunjukkan awal keadaan yang masih berlaku sekarang. Untuk I, pakai have + lived.'
  },
  {
    id: 'future', topic: 'Grammar', title: 'Future forms',
    summary: 'Sampaikan janji, rencana, dan batas waktu.',
    source: 5, section: 'Future Tenses, hlm. 10–11', deck: 'campus',
    intro: 'Bayangkan kamu punya tugas yang harus dikumpulkan besok siang. Kamu bisa menjanjikan tindakan, menyebut kegiatan yang akan berlangsung, atau menekankan kapan pekerjaan sudah selesai.',
    rule: 'Will + kata kerja dasar untuk janji. Will be + kata kerja berakhiran -ing untuk tindakan yang sedang berlangsung pada waktu mendatang. Will have + V3 untuk hasil yang sudah tercapai sebelum batas waktu.',
    examples: [
      ['I’ll send you the draft tonight.', 'Aku akan mengirimkan drafnya kepadamu malam ini.', 'I’ll adalah singkatan dari I will. Setelah will, gunakan bentuk dasar send.'],
      ['By noon tomorrow, I’ll have submitted the report.', 'Besok siang laporannya sudah akan kukumpulkan.', 'By noon tomorrow memberi batas waktu. Will have submitted menekankan laporan sudah terkumpul pada saat itu.']
    ],
    tip: 'Bandingkan dengan “At nine tomorrow, I’ll be revising the draft.” Saat jam sembilan, proses revisi masih berlangsung.',
    prompt: 'Lengkapi dengan future perfect. “By Friday, we … (finish) the project.”',
    answer: 'By Friday, we will have finished the project.',
    why: 'Will have diikuti bentuk ketiga finish, yaitu finished. Fokusnya adalah hasil pada batas waktu Jumat.'
  },
  {
    id: 'passive', topic: 'Grammar', title: 'Passive voice',
    summary: 'Alihkan fokus dari pelaku ke penerima tindakan.',
    source: 5, section: 'Passive Voice, hlm. 14', deck: 'academic',
    intro: 'Dalam laporan, pembaca sering lebih tertarik pada apa yang diperiksa daripada siapa yang memeriksanya. Mulailah kalimat dengan benda yang menerima tindakan.',
    rule: 'Penerima tindakan + be sesuai waktu dan subjek baru + past participle (V3). Tambahkan by dan pelaku jika informasinya penting.',
    examples: [
      ['The team checks the samples daily.', 'Tim memeriksa sampel setiap hari.', 'Kalimat aktif ini menempatkan the team sebagai pelaku.'],
      ['The samples are checked daily.', 'Sampel diperiksa setiap hari.', 'The samples menjadi subjek jamak sehingga bentuk be yang tepat adalah are.']
    ],
    tip: 'Pertahankan waktu kejadian saat mengubah kalimat. Untuk kejadian lampau, pilih was atau were.',
    prompt: 'Jadikan “Someone sent the invitations yesterday” kalimat pasif tanpa menyebut pelaku.',
    answer: 'The invitations were sent yesterday.',
    why: 'Invitations berbentuk jamak dan waktunya lampau. Gunakan were + sent.'
  },
  {
    id: 'daily-words', topic: 'Vocabulary', title: 'Everyday vocabulary',
    summary: 'Ingat kata baru lewat situasi di rumah.',
    source: 6, section: 'English Vocabulary in Use · People & At home', deck: 'home',
    intro: 'Bayangkan kamu sedang mengenalkan keluargamu kepada teman. Mulailah dari satu orang, lalu ceritakan hubungannya denganmu dan satu benda yang biasa ia pakai.',
    rule: 'Aunt adalah saudara perempuan dari ayah atau ibu. Uncle berarti paman. Anak dari paman atau bibi disebut cousin, baik laki-laki maupun perempuan.',
    examples: [
      ['My aunt keeps her coat in the wardrobe.', 'Bibiku menyimpan mantelnya di lemari pakaian.', 'Bayangkan bibi sedang membuka lemari. Gambar ini menghubungkan aunt, coat, dan wardrobe.'],
      ['My cousin puts on his gloves.', 'Sepupuku memakai sarung tangan.', 'Put on menyatakan tindakan memakai sesuatu. Gloves biasanya digunakan dalam bentuk jamak karena berpasangan.']
    ],
    tip: 'Coba deskripsikan satu ruangan tanpa kamus. Benda yang belum bisa kamu sebutkan bisa kamu simpan di Kamus → Kata saya.',
    prompt: 'Bagaimana menyebut anak perempuan pamanmu dalam bahasa Inggris?',
    answer: 'My cousin.',
    why: 'Kata cousin berlaku untuk sepupu perempuan dan laki-laki. Niece berarti keponakan perempuan.'
  },
  {
    id: 'learning', topic: 'Vocabulary', title: 'Idioms for learning',
    summary: 'Ceritakan target, kemajuan, dan daya ingat.',
    source: 8, section: 'English Idioms in Use · Advanced, Unit 23', deck: 'learning',
    intro: 'Kamu sudah punya target belajar, tetapi bagaimana menceritakan kemajuanmu dengan alami? Pilih ungkapan yang sesuai dengan tahap belajarmu.',
    rule: 'Set your sights on untuk menetapkan sasaran. On track untuk kemajuan yang sesuai rencana. In leaps and bounds untuk kemajuan yang sangat pesat.',
    examples: [
      ['I’ve set my sights on a scholarship.', 'Aku menargetkan beasiswa.', 'Ganti your dengan my karena subjeknya I. Setelah on, sebutkan sasaranmu.'],
      ['We’re on track to finish this week.', 'Sesuai rencana, kami bisa selesai pekan ini.', 'Agar tujuan jelas, tambahkan to dan kata kerja dasar sesudah on track.']
    ],
    tip: 'Learn by heart berfokus pada proses menghafal. Know by heart berarti sudah hafal di luar kepala.',
    prompt: 'Seorang teman berkata “My speaking has improved in leaps and bounds.” Seberapa jauh ia berkembang?',
    answer: 'Kemampuan berbicaranya meningkat pesat.',
    why: 'In leaps and bounds menekankan besarnya kemajuan dalam waktu relatif singkat.'
  },
  {
    id: 'context', topic: 'Vocabulary', title: 'Words in context',
    summary: 'Tebak arti kata dari petunjuk di sekitarnya.',
    source: 9, section: 'Words in Context, hlm. 29', deck: 'context',
    intro: 'Kalau satu kata terasa asing, baca sampai akhir kalimat sebelum membuka kamus. Penulis sering memberi contoh, definisi, atau perbandingan yang mempersempit kemungkinan artinya.',
    rule: 'Temukan petunjuk, tebak maknanya, lalu ganti kata asing dengan tebakanmu. Baca ulang untuk memastikan hubungan antarkalimat tetap masuk akal.',
    examples: [
      ['The pond is shallow. The water only reaches my ankles.', 'Kolamnya dangkal. Airnya hanya sampai pergelangan kakiku.', 'Ketinggian air memberi petunjuk konkret untuk shallow.'],
      ['Unlike the noisy market, the garden was tranquil.', 'Berbeda dengan pasar yang bising, taman itu tenang.', 'Unlike menandai kontras. Cari makna yang berlawanan dengan noisy.']
    ],
    tip: 'Such as biasanya diikuti contoh. However atau whereas sering menandai dua gagasan yang berlawanan.',
    prompt: 'Apa arti scarce dalam “Water was scarce, so each family received only one bucket”?',
    answer: 'Scarce berarti langka atau terbatas.',
    why: 'Tiap keluarga hanya mendapat satu ember. Akibat ini menunjukkan bahwa persediaan air sedikit.'
  },
  {
    id: 'affixes', topic: 'Vocabulary', title: 'Prefixes & suffixes',
    summary: 'Kenali keluarga kata lewat awalan dan akhiran.',
    source: 9, section: 'All About Prefixes & All About Suffixes, hlm. 117 dan 143', deck: 'academic',
    intro: 'Coba pecah kata reread menjadi re- dan read. Awalan memberi petunjuk makna, sementara akhiran sering memberi tahu jenis kata yang dibutuhkan kalimat.',
    rule: 'Awalan re- sering berarti lagi dan un- bisa berarti tidak. Akhiran -ful dapat membentuk kata sifat, sedangkan -ly sering membentuk kata keterangan.',
    examples: [
      ['Please reread the instructions.', 'Tolong baca ulang petunjuknya.', 'Re- memberi makna pengulangan pada read.'],
      ['The instructions were unclear.', 'Petunjuknya kurang jelas.', 'Un- membalik arti clear. Posisi setelah were cocok untuk kata sifat.']
    ],
    tip: 'Selalu cocokkan hasil tebakan dengan kalimat. Misalnya, friendly berakhiran -ly tetapi berfungsi sebagai kata sifat.',
    prompt: 'Jika care berarti perhatian, apa bedanya careful dan carefully dalam pemakaian?',
    answer: 'A careful student. The student reads carefully.',
    why: 'Careful menjelaskan sifat siswa. Carefully menjelaskan cara siswa membaca.'
  },
  {
    id: 'idioms', topic: 'Vocabulary', title: 'Idioms & phrasal verbs',
    summary: 'Hafalkan satu ungkapan beserta situasinya.',
    source: 7, section: 'English Idioms in Use · Intermediate', deck: 'phrases',
    intro: 'Saat seseorang mengatakan “Let’s break the ice” di awal rapat, dia mengajak orang-orang mencairkan suasana. Situasinya memberi petunjuk yang hilang jika kita menerjemahkan kata demi kata.',
    rule: 'Simpan frasa sebagai satu kesatuan. Pasangkan dengan situasi singkat, lalu ubah subjek atau waktunya untuk membuat kalimat sendiri.',
    examples: [
      ['A quick introduction broke the ice.', 'Perkenalan singkat mencairkan suasana.', 'Bentuk lampau break adalah broke. Bagian the ice tetap sama.'],
      ['We put off the meeting until Monday.', 'Kami menunda rapat sampai Senin.', 'Put off berarti menunda. Until Monday menyebut waktu penggantinya.']
    ],
    tip: 'Untuk put off dengan objek it, letakkan it di tengah. Contohnya “Let’s put it off.”',
    prompt: 'Rekanmu bilang “I’m feeling under the weather today.” Apa yang sedang ia sampaikan?',
    answer: 'Ia sedang kurang enak badan.',
    why: 'Under the weather adalah idiom tentang kondisi tubuh. Respons yang sesuai misalnya “I hope you feel better soon.”'
  },
  {
    id: 'toefl-detail', topic: 'TOEFL', title: 'Reading for details',
    summary: 'Cari bukti untuk jawaban di paragraf yang tepat.',
    source: 13, section: 'Reading Practice Set 1, hlm. 4–8', deck: 'reading',
    intro: 'Dalam bacaan tentang kepunahan dinosaurus, beberapa paragraf membahas kemungkinan penyebab, sementara paragraf lain memaparkan keberatan. Tentukan dulu bagian mana yang diminta soal.',
    rule: 'Tandai kata kunci pertanyaan, temukan kalimat yang membahasnya, lalu cocokkan makna. Periksa pelaku, waktu, dan arah perubahan.',
    examples: [
      ['The climate was mild throughout the year.', 'Iklimnya sejuk sepanjang tahun.', 'Parafrasa “There were no extreme seasons” mempertahankan gagasan tentang suhu yang tidak ekstrem.'],
      ['As the seas retreated, temperatures varied more widely.', 'Saat laut surut, variasi suhu makin besar.', 'More widely menunjukkan selisih yang membesar. Jawaban yang menyebut suhu makin stabil akan terbalik maknanya.']
    ],
    tip: 'Pada soal EXCEPT, coret pilihan yang punya bukti di paragraf. Periksa kembali pilihan yang tersisa.',
    prompt: 'Bacaan menyebut “Winters became colder, and summers became hotter.” Bagaimana kamu merangkum perubahan ini dalam satu kalimat?',
    answer: 'Seasonal temperature differences increased.',
    why: 'Suhu musim dingin turun dan suhu musim panas naik. Yang meningkat adalah selisih keduanya.'
  },
  {
    id: 'toefl-purpose', topic: 'TOEFL', title: 'Author’s purpose',
    summary: 'Pahami alasan penulis memberi contoh tertentu.',
    source: 13, section: 'Reading Practice Set 1, paragraf 2–3', deck: 'reading',
    intro: 'Saat pertanyaan dimulai dengan “Why does the author mention …?”, cari hubungan contoh itu dengan klaim di sekitarnya. Apakah contoh itu mendukung, menjelaskan, atau meragukan klaim?',
    rule: 'Baca klaim sebelum contoh. Baca juga simpulan sesudahnya. Penanda seperti however, yet, dan although sering menunjukkan perubahan arah argumen.',
    examples: [
      ['One theory blames extreme winters for the extinction.', 'Salah satu teori menyebut musim dingin ekstrem sebagai penyebab kepunahan.', 'One theory menunjukkan bahwa penulis sedang menyajikan penjelasan yang perlu diuji.'],
      ['Yet some reptiles survived those winters.', 'Namun, beberapa reptil bertahan melewati musim dingin itu.', 'Yet mengantar contoh yang menantang penjelasan sebelumnya.']
    ],
    tip: 'Bedakan fungsi dan isi. “Some reptiles survived” adalah isi contoh. “To question the theory” menjelaskan fungsi contoh.',
    prompt: 'Jika penulis menunjukkan satu contoh yang bertentangan dengan prediksi sebuah teori, apa tujuannya?',
    answer: 'To question whether the theory explains all the evidence.',
    why: 'Contoh tandingan bisa menunjukkan keterbatasan suatu teori tanpa langsung membuktikan teori lain.'
  },
  {
    id: 'sequence', topic: 'TOEFL', title: 'Sequence & cause',
    summary: 'Urutkan kejadian dan bedakan penyebab dari akibat.',
    source: 13, section: 'Reading Practice Set 2, hlm. 10–14', deck: 'academic',
    intro: 'Sebuah laporan bisa dibuka dengan penemuan hari ini, lalu menjelaskan peristiwa jutaan tahun lalu. Saat membaca, pisahkan urutan peneliti menemukan bukti dari urutan kejadian yang mereka teliti.',
    rule: 'After dan before menunjukkan urutan. Because mengantar alasan. Akibat bisa muncul setelah therefore atau lead to.',
    examples: [
      ['Researchers found salt after they drilled into the seabed.', 'Peneliti menemukan garam setelah mengebor dasar laut.', 'Pengeboran terjadi lebih dulu walau disebut di bagian akhir kalimat.'],
      ['Evaporation led to higher salt levels.', 'Penguapan menyebabkan kadar garam meningkat.', 'Penyebab muncul sebelum led to dan akibat sesudahnya.']
    ],
    tip: 'Tulis peristiwa dalam urutan waktu dengan kata-katamu sendiri. Penyebutan dua kejadian berurutan saja belum membuktikan hubungan sebab-akibat.',
    prompt: 'Apa penyebabnya dalam “The water level dropped because the river dried up”?',
    answer: 'The river dried up.',
    why: 'Bagian setelah because menjelaskan alasan mengapa permukaan air turun.'
  },
  {
    id: 'truth', topic: 'IELTS', title: 'True, False, Not Given',
    summary: 'Bedakan informasi yang bertentangan dan yang belum disebut.',
    source: 11, section: 'Cambridge IELTS 13 · Academic Reading', deck: 'trends',
    intro: 'Misalkan bacaan menyatakan “The library opens at nine every weekday.” Bandingkan pernyataan soal dengan informasi ini saja. Pengetahuan tentang perpustakaan lain tidak diperlukan.',
    rule: 'True jika teks mendukung pernyataan. False jika teks menyatakan hal yang bertentangan. Not Given jika teks belum cukup untuk memastikannya.',
    examples: [
      ['The library opens at nine on Tuesday.', 'Perpustakaan buka pukul sembilan pada hari Selasa.', 'True. Tuesday adalah salah satu hari kerja yang tercakup oleh every weekday.'],
      ['The library opens at ten on Monday.', 'Perpustakaan buka pukul sepuluh pada hari Senin.', 'False. Jam buka pada hari kerja sudah disebutkan dan berbeda dari pernyataan.']
    ],
    tip: 'Periksa pembatas seperti only, every, dan some. Satu kata bisa mengubah seberapa luas klaim yang harus dibuktikan.',
    prompt: 'Teks menyebut “The library opens at nine every weekday.” Bagaimana menilai “The library closes at five on Friday”?',
    answer: 'Not Given.',
    why: 'Teks hanya menyebut jam buka. Jam tutup hari Jumat belum diketahui.'
  },
  {
    id: 'headings', topic: 'IELTS', title: 'Matching headings',
    summary: 'Pilih judul yang merangkum satu paragraf utuh.',
    source: 11, section: 'Test 1 · Reading Passage 2, hlm. 20–23', deck: 'signals',
    intro: 'Sebuah paragraf bisa menyebut banyak contoh yang menarik. Untuk menemukan judul, cari gagasan yang menyatukan semua contoh itu.',
    rule: 'Tutup pilihan judul sebentar. Baca paragraf, ringkas maksud penulis dalam beberapa kata, lalu cari judul yang cakupannya paling dekat.',
    examples: [
      ['Some students draw when bored. Others start planning a new project.', 'Saat bosan, sebagian pelajar menggambar. Yang lain mulai merancang proyek baru.', 'Kedua kalimat membahas respons terhadap kebosanan. Judul “Different reactions to boredom” mencakup keduanya.'],
      ['Drawing can be a useful way to pass the time.', 'Menggambar bisa menjadi cara yang berguna untuk mengisi waktu.', 'Kalimat ini hanya membahas satu contoh tadi. Sebagai judul untuk paragraf pertama, cakupannya terlalu sempit.']
    ],
    tip: 'Kalau ada however di tengah paragraf, cek apakah penulis mengubah arah pembahasan sebelum kamu memilih judul.',
    prompt: 'Teks berbunyi “Long queues make some people restless. Repetitive tasks can have the same effect.” Mana yang lebih tepat, “Waiting in line” atau “Causes of restlessness”?',
    answer: 'Causes of restlessness.',
    why: 'Antrean panjang dan tugas berulang sama-sama bisa memicu kegelisahan. Judul tentang antrean hanya mencakup kalimat pertama.'
  },
  {
    id: 'opinions', topic: 'IELTS', title: 'Facts & opinions',
    summary: 'Kenali siapa yang menyampaikan suatu pandangan.',
    source: 11, section: 'Test 1 · Reading Passage 3, hlm. 24–28', deck: 'signals',
    intro: 'Bacaan tentang seni dan teknologi bisa memuat pandangan seniman, pengunjung, dan peneliti. Saat teks berpindah dari satu tokoh ke tokoh lain, catat pemilik tiap pendapat.',
    rule: 'Garisbawahi nama dan kata kerja pelapor seperti argues, claims, atau suggests. Periksa kata ganti seperti she atau they pada kalimat selanjutnya.',
    examples: [
      ['The gallery displayed twelve paintings.', 'Galeri itu memamerkan dua belas lukisan.', 'Jumlah karya disajikan sebagai fakta yang bisa diperiksa.'],
      ['Ana argues that the third painting is the most original.', 'Ana berpendapat bahwa lukisan ketiga paling orisinal.', 'Argues menandai penilaian Ana. Penulis teks belum tentu setuju.']
    ],
    tip: 'Bedakan pendapat yang dilaporkan dengan pandangan penulis. Perhatikan kata seperti unlike yang menandai perbedaan pandangan.',
    prompt: '“Unlike Ben, Ana believes that computers can be creative.” Siapa yang mendukung gagasan kreativitas komputer?',
    answer: 'Ana.',
    why: 'Ana adalah subjek believes. Unlike Ben memberi petunjuk bahwa pandangan Ben berbeda.'
  },
  {
    id: 'charts', topic: 'IELTS', title: 'Describing trends',
    summary: 'Jelaskan arah dan besar perubahan pada grafik.',
    source: 11, section: 'Cambridge IELTS 13 · Academic Writing Task 1', deck: 'trends',
    intro: 'Bayangkan grafik jumlah pengunjung menunjukkan 200 pada Januari dan 250 pada Februari. Sebelum menulis, tentukan angka awal, angka akhir, dan selisihnya.',
    rule: 'Gunakan from untuk nilai awal, to untuk nilai akhir, dan by untuk besar perubahan. Pilih bentuk lampau jika periodenya sudah selesai.',
    examples: [
      ['The number of visitors rose from 200 to 250.', 'Jumlah pengunjung naik dari 200 menjadi 250.', 'From dan to menyebut dua nilai yang bisa dibaca langsung dari grafik.'],
      ['The number of visitors rose by 50.', 'Jumlah pengunjung naik sebanyak 50 orang.', 'By menyatakan selisih dari 250 dikurangi 200.']
    ],
    tip: 'Gunakan sharply hanya jika perubahan memang tajam. Jangan menambahkan penyebab yang tidak diberikan oleh grafik.',
    prompt: 'Penjualan turun dari 90 menjadi 70 unit. Lengkapi “Sales fell by … units to … units.”',
    answer: 'Sales fell by 20 units to 70 units.',
    why: 'Besar penurunan adalah 20 unit. Angka akhirnya 70 unit.'
  },
  {
    id:'introductions', topic:'Vocabulary', title:'Greetings & introductions',
    summary:'Sapa orang baru dan perkenalkan dirimu.',
    sourceName:'Materi RUNG', section:'Memulai percakapan', deck:'home',
    intro:'Di hari pertama kelas, kamu ingin menyapa teman baru. Beri salam, sebutkan nama, lalu ajukan satu pertanyaan pendek.',
    rule:'I’m diikuti namamu. Gunakan my untuk sesuatu yang berkaitan denganmu dan your untuk lawan bicara. Saat memperkenalkan orang lain, gunakan This is diikuti namanya.',
    examples:[
      ['Hi, I’m Arif. What’s your name?', 'Hai, aku Arif. Siapa namamu?', 'I’m berarti I am. What’s adalah bentuk singkat dari What is.'],
      ['This is my sister, Nina. Nice to meet you!', 'Ini saudara perempuanku, Nina. Senang berkenalan denganmu!', 'This is mengenalkan Nina. Nice to meet you dipakai saat berkenalan.']
    ],
    tip:'Good evening bisa dipakai untuk menyapa pada malam hari. Good night biasanya diucapkan saat berpisah atau menjelang tidur.',
    prompt:'Kamu baru berkenalan dengan teman di kelas. Ia berkata “Nice to meet you.” Bagaimana membalasnya?',
    answer:'Nice to meet you too.', why:'Too berarti juga. Kamu menyampaikan perasaan yang sama.'
  },
  {
    id:'requests', topic:'Grammar', title:'Polite requests',
    summary:'Minta izin dan bantuan dengan sopan.',
    sourceName:'Materi RUNG', section:'Modal untuk meminta bantuan', deck:'daily',
    intro:'Kamu ingin membuka jendela. Siapa yang akan membukanya? Jawaban itu menentukan subjek setelah could.',
    rule:'Gunakan Could I + kata kerja dasar untuk meminta izin. Gunakan Could you + kata kerja dasar untuk meminta orang lain melakukan sesuatu.',
    examples:[
      ['Could I open the window?', 'Bolehkah saya membuka jendela?', 'I menunjukkan bahwa pembicara sendiri akan membuka jendela.'],
      ['Could you open the window, please?', 'Bisakah Anda membuka jendela?', 'You menunjuk orang yang diminta membantu. Open tetap berbentuk dasar.']
    ],
    tip:'Can juga lazim dalam percakapan santai. Dalam permintaan ini, could membuat permintaan terasa lebih halus.',
    prompt:'Minta izin memakai telepon seseorang. Mulai dengan “Could …”.',
    answer:'Could I use your phone?', why:'Kamu yang akan memakai telepon, jadi pilih I lalu use.'
  },
  {
    id:'conditionals', topic:'Grammar', title:'Real & imagined conditions',
    summary:'Bedakan kemungkinan nyata dan situasi khayalan.',
    sourceName:'Materi RUNG', section:'Kalimat bersyarat', deck:'campus',
    intro:'Rapat besok mungkin dibatalkan. Kamu juga bisa membayangkan punya satu bulan penuh untuk liburan. Kedua situasi itu memerlukan pola berbeda.',
    rule:'Untuk kemungkinan nyata di masa depan, gunakan if + simple present dan will + bentuk dasar. Untuk keadaan khayalan saat ini, gunakan if + simple past dan would + bentuk dasar.',
    examples:[
      ['If the meeting ends early, I’ll call you.', 'Kalau rapat selesai lebih awal, aku akan meneleponmu.', 'Ends menandai syarat yang mungkin terjadi. I’ll menyatakan rencana jika syarat terpenuhi.'],
      ['If I had a month off, I would travel.', 'Seandainya aku punya libur sebulan, aku akan bepergian.', 'Had di sini menunjukkan jarak dari kenyataan sekarang.']
    ],
    tip:'Saat bagian if muncul lebih dahulu, pisahkan kedua bagian dengan koma. Jika letaknya di belakang, koma biasanya tidak diperlukan.',
    prompt:'Bayangkan kamu tinggal jauh dari kampus. Lengkapi “If I lived closer, I … walk to class.”',
    answer:'If I lived closer, I would walk to class.', why:'Lived menyatakan kondisi khayalan. Hasilnya memakai would diikuti walk.'
  },
  {
    id:'relative-clauses', topic:'Grammar', title:'Relative clauses',
    summary:'Pisahkan informasi pembatas dan keterangan tambahan.',
    sourceName:'Materi RUNG', section:'Klausa penjelas', deck:'academic',
    intro:'Apakah semua staf akan hadir, atau hanya staf yang bertugas hari ini? Koma dapat mengubah siapa yang sedang kamu bicarakan.',
    rule:'Klausa pembatas menentukan orang atau benda yang dimaksud dan ditulis tanpa koma. Keterangan tambahan di tengah kalimat diapit koma. Gunakan who untuk orang dan which untuk benda. That dapat dipakai pada klausa pembatas.',
    examples:[
      ['The staff who work today will attend.', 'Staf yang bekerja hari ini akan hadir.', 'Who work today membatasi kelompok staf yang dimaksud.'],
      ['Our manager, who works in Bali, will attend.', 'Manajer kami, yang bekerja di Bali, akan hadir.', 'Identitas manajer sudah jelas. Lokasi kerjanya hanya informasi tambahan.']
    ],
    tip:'Jika kata penghubung menjadi subjek klausa, jangan ulangi subjek itu dengan he, she, atau it.',
    prompt:'Gabungkan sebagai informasi tambahan. “Mira will speak. Mira leads the project.”',
    answer:'Mira, who leads the project, will speak.', why:'Nama Mira sudah menunjuk orangnya. Apit klausa tambahan dengan dua koma.'
  },
  {
    id:'synthesis', topic:'Grammar', title:'Hedging & synthesis',
    summary:'Gabungkan dua temuan tanpa melebihkan kepastian.',
    sourceName:'Materi RUNG', section:'Bahasa akademik dan batas bukti', deck:'academic',
    intro:'Satu survei menunjukkan hubungan antara tidur dan nilai. Penelitian kedua tidak menemukan perubahan nilai setelah jam tidur ditambah. Bagaimana melaporkan keduanya dengan adil?',
    rule:'Sebutkan sumber setiap temuan. Gunakan while untuk mempertemukan temuan berbeda. May atau might diikuti kata kerja dasar untuk membatasi klaim ketika bukti belum pasti.',
    examples:[
      ['While the survey found a link, the trial found no improvement.', 'Survei menemukan hubungan, sedangkan percobaan tidak menemukan peningkatan.', 'Satu kalimat mempertahankan dua temuan tanpa menutupi perbedaannya.'],
      ['Sleep may be associated with higher scores in this group.', 'Tidur mungkin berkaitan dengan nilai lebih tinggi dalam kelompok ini.', 'May be associated with menyatakan kemungkinan hubungan. In this group membatasi cakupan kesimpulan.']
    ],
    tip:'Bedakan tidak menemukan bukti dari membuktikan tidak ada efek. Sebutkan batas sampel jika kesimpulanmu bergantung padanya.',
    prompt:'School A reported shorter queues. School B reported no change. Satukan kedua laporan dengan “while”.',
    answer:'While School A reported shorter queues, School B reported no change.', why:'Kedua sumber tetap disebut. Tidak ada klaim bahwa semua sekolah mengalami penurunan.'
  }
];
