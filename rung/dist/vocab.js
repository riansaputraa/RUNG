// Stable keys keep recall history intact when examples or deck order change.
// The final field estimates the difficulty of this specific meaning for RUNG.
const vocabDecks = [
  {
    id: 'daily', chapter: 54, name: 'Kegiatan sehari-hari', icon: 'clock',
    cards: [
      ['borrow', 'verb', 'meminjam', 'Can I borrow your pen?', 'Boleh aku meminjam penamu?', 'A2'],
      ['lend', 'verb', 'meminjamkan', 'I can lend you my bike.', 'Aku bisa meminjamkan sepedaku kepadamu.', 'A2'],
      ['usually', 'adverb', 'biasanya', 'We usually walk to school.', 'Kami biasanya berjalan kaki ke sekolah.', 'A1'],
      ['leave', 'verb', 'berangkat', 'I leave for work at seven.', 'Aku berangkat kerja pukul tujuh.', 'A1'],
      ['crowded', 'adjective', 'ramai atau penuh sesak', 'The bus is crowded this morning.', 'Busnya penuh sesak pagi ini.', 'A2'],
      ['nearby', 'adjective', 'di dekat sini', 'We eat at a nearby café.', 'Kami makan di kafe dekat sini.', 'A2'],
      ['afford', 'verb', 'mampu membeli', 'I can afford a new helmet now.', 'Sekarang aku mampu membeli helm baru.', 'B1'],
      ['groceries', 'noun', 'bahan makanan', 'We buy groceries every Sunday.', 'Kami membeli bahan makanan setiap Minggu.', 'B1'],
      ['chores', 'noun', 'pekerjaan rumah tangga', 'We share the chores at home.', 'Kami berbagi tugas rumah tangga.', 'B1'],
      ['remind', 'verb', 'mengingatkan', 'Please remind me to call Dad.', 'Tolong ingatkan aku untuk menelepon Ayah.', 'B1']
    ]
  },
  {
    id: 'home', chapter: 7, name: 'Keluarga & rumah', icon: 'house',
    cards: [
      ['aunt', 'noun', 'bibi', 'My aunt is my mother’s sister.', 'Bibiku adalah saudara perempuan ibuku.', 'A1'],
      ['thirsty', 'adjective', 'haus', 'I’m thirsty after the long walk.', 'Aku haus setelah berjalan jauh.', 'A1'],
      ['fridge', 'noun', 'kulkas', 'The fruit is in the fridge.', 'Buahnya ada di kulkas.', 'A1'],
      ['cousin', 'noun', 'sepupu', 'My cousin is visiting us tomorrow.', 'Sepupuku akan datang besok.', 'A1'],
      ['gloves', 'noun', 'sarung tangan', 'These gloves keep my hands warm.', 'Sarung tangan ini menjaga tanganku tetap hangat.', 'A2'],
      ['mirror', 'noun', 'cermin', 'There’s a round mirror by the door.', 'Ada cermin bundar di samping pintu.', 'A2'],
      ['headache', 'noun', 'sakit kepala', 'I have a slight headache.', 'Kepalaku agak sakit.', 'A2'],
      ['well done', 'expression', 'bagus sekali', 'You won the race. Well done!', 'Kamu menang lomba. Bagus sekali!', 'A1'],
      ['knife', 'noun', 'pisau', 'I cut the apple with a knife.', 'Aku memotong apel dengan pisau.', 'A1'],
      ['wardrobe', 'noun', 'lemari pakaian', 'Your coat is in the wardrobe.', 'Mantelmu ada di lemari pakaian.', 'A2']
    ]
  },
  {
    id: 'campus', chapter: 26, name: 'Kehidupan kampus', icon: 'graduation-cap',
    cards: [
      ['assignment', 'noun', 'tugas', 'This assignment is due on Friday.', 'Tugas ini harus dikumpulkan hari Jumat.', 'B1'],
      ['attend', 'verb', 'menghadiri', 'I attend a writing class on Mondays.', 'Aku mengikuti kelas menulis setiap Senin.', 'B1'],
      ['lecture', 'noun', 'kuliah', 'The lecture starts in ten minutes.', 'Kuliah dimulai sepuluh menit lagi.', 'B1'],
      ['submit', 'verb', 'mengumpulkan', 'Please submit your report online.', 'Silakan kumpulkan laporanmu secara daring.', 'B2'],
      ['deadline', 'noun', 'tenggat waktu', 'The deadline is tomorrow at noon.', 'Batas waktunya besok siang.', 'B1'],
      ['revise', 'verb', 'merevisi', 'We need to revise the last paragraph.', 'Kita perlu merevisi paragraf terakhir.', 'B1'],
      ['feedback', 'noun', 'masukan', 'Her feedback helped me improve my essay.', 'Masukannya membantuku memperbaiki esai.', 'B2'],
      ['scholarship', 'noun', 'beasiswa', 'Rani applied for a scholarship.', 'Rani mendaftar beasiswa.', 'B2'],
      ['enroll', 'verb', 'mendaftar', 'You can enroll in the course today.', 'Kamu bisa mendaftar kursus itu hari ini.', 'B2'],
      ['tuition', 'noun', 'biaya kuliah', 'The grant covers my tuition.', 'Dana bantuan itu menanggung biaya kuliahku.', 'B2']
    ]
  },
  {
    id: 'phrases', chapter: 25, name: 'Ungkapan & idiom', icon: 'messages-square',
    cards: [
      ['look up', 'phrasal verb', 'mencari informasi', 'I often look up words in a dictionary.', 'Aku sering mencari arti kata di kamus.', 'A2'],
      ['find out', 'phrasal verb', 'mencari tahu', 'Let’s find out when the train leaves.', 'Yuk, cari tahu kapan keretanya berangkat.', 'A2'],
      ['put off', 'phrasal verb', 'menunda', 'Don’t put off your homework.', 'Jangan menunda PR-mu.', 'B1'],
      ['run out of', 'phrasal verb', 'kehabisan', 'We might run out of time.', 'Kita mungkin kehabisan waktu.', 'B1'],
      ['come across', 'phrasal verb', 'menemukan tanpa sengaja', 'Did you come across my keys?', 'Apa kamu kebetulan menemukan kunciku?', 'B2'],
      ['figure out', 'phrasal verb', 'menemukan solusi atau memahami', 'I finally figured out how it works.', 'Akhirnya aku paham cara kerjanya.', 'B2'],
      ['break the ice', 'idiom', 'mencairkan suasana', 'A short game helped break the ice.', 'Permainan singkat membantu mencairkan suasana.', 'B2'],
      ['on the same page', 'idiom', 'sepemahaman', 'Let’s make sure we’re on the same page.', 'Mari pastikan kita punya pemahaman yang sama.', 'C1'],
      ['under the weather', 'idiom', 'kurang enak badan', 'I feel a bit under the weather.', 'Aku merasa agak kurang enak badan.', 'B2'],
      ['a piece of cake', 'idiom', 'sesuatu yang sangat mudah', 'The first task was a piece of cake.', 'Tugas pertama sangat mudah.', 'B1']
    ]
  },
  {
    id: 'academic', chapter: 49, name: 'Kosakata akademik', icon: 'book-open',
    cards: [
      ['evidence', 'noun', 'bukti', 'The team found evidence of an ancient river.', 'Tim itu menemukan bukti adanya sungai purba.', 'B2'],
      ['reliable', 'adjective', 'dapat diandalkan', 'We need a reliable source.', 'Kita perlu sumber yang dapat diandalkan.', 'B1'],
      ['estimate', 'verb', 'memperkirakan', 'We can estimate the cost of the trip.', 'Kita bisa memperkirakan biaya perjalanan itu.', 'B2'],
      ['indicate', 'verb', 'menunjukkan', 'These marks indicate the water level.', 'Tanda ini menunjukkan ketinggian air.', 'B2'],
      ['hypothesis', 'noun', 'dugaan sementara yang dapat diuji', 'We designed a study to test the hypothesis.', 'Kami merancang studi untuk menguji hipotesis itu.', 'C1'],
      ['diverse', 'adjective', 'beragam', 'The island has diverse habitats.', 'Pulau itu memiliki habitat yang beragam.', 'B2'],
      ['insufficient', 'adjective', 'tidak memadai', 'There is insufficient data to draw a conclusion.', 'Datanya tidak cukup untuk menarik kesimpulan.', 'C1'],
      ['preserve', 'verb', 'melestarikan atau menjaga', 'These boxes preserve old photographs.', 'Kotak-kotak ini menjaga foto lama agar tidak rusak.', 'B2'],
      ['assess', 'verb', 'menilai', 'The survey will assess student needs.', 'Survei itu akan menilai kebutuhan mahasiswa.', 'B2'],
      ['significant', 'adjective', 'berarti atau penting', 'The new route saves a significant amount of time.', 'Rute baru ini menghemat banyak waktu.', 'B2']
    ]
  },
  {
    id: 'learning', chapter: 124, name: 'Idiom seputar belajar', icon: 'message-square-text',
    cards: [
      ['set your sights on', 'idiom', 'menetapkan sasaran', 'I set my sights on a research grant.', 'Aku menargetkan dana hibah penelitian.', 'C1'],
      ['up to scratch', 'idiom', 'memenuhi standar', 'His work is now up to scratch.', 'Hasil kerjanya sekarang sudah memenuhi standar.', 'C1'],
      ['burn the candle at both ends', 'idiom', 'begadang dan bangun pagi hingga kurang istirahat', 'You can’t burn the candle at both ends for long.', 'Kamu tidak bisa terus begadang dan bangun pagi seperti itu.', 'C2'],
      ['in leaps and bounds', 'idiom', 'dengan sangat pesat', 'Her writing improved in leaps and bounds.', 'Kemampuan menulisnya berkembang pesat.', 'C1'],
      ['on track', 'idiom', 'sesuai rencana', 'We’re on track to finish today.', 'Sesuai rencana, kami bisa selesai hari ini.', 'B2'],
      ['make up lost ground', 'idiom', 'mengejar ketertinggalan', 'An extra class helped me make up lost ground.', 'Kelas tambahan membantuku mengejar ketertinggalan.', 'C2'],
      ['round the clock', 'idiom', 'sepanjang waktu', 'The library is open round the clock.', 'Perpustakaan itu buka sepanjang waktu.', 'B2'],
      ['by heart', 'idiom', 'di luar kepala', 'I know the formula by heart.', 'Aku hafal rumusnya di luar kepala.', 'B1'],
      ['a memory like a sieve', 'idiom', 'ingatan yang lemah', 'I have a memory like a sieve, so I take notes.', 'Aku pelupa, jadi aku mencatat.', 'C2'],
      ['jog someone’s memory', 'idiom', 'memicu ingatan seseorang', 'The first line jogged my memory.', 'Baris pertamanya membuatku ingat lagi.', 'C1']
    ]
  },
  {
    id: 'context', chapter: 50, name: 'TOEFL · Sinonim', icon: 'spell-check',
    cards: [
      ['principal', 'adjective', 'utama', 'What is your principal concern?', 'Apa kekhawatiran utamamu?', 'B2'],
      ['cope', 'verb', 'mengatasi kesulitan', 'How do you cope with exam stress?', 'Bagaimana kamu mengatasi stres saat ujian?', 'B2'],
      ['synopsis', 'noun', 'ringkasan cerita', 'I read the synopsis before buying the book.', 'Aku membaca sinopsisnya sebelum membeli buku itu.', 'C1'],
      ['futile', 'adjective', 'sia-sia', 'Our attempts to fix the clock proved futile.', 'Usaha kami memperbaiki jam itu ternyata sia-sia.', 'C2'],
      ['audible', 'adjective', 'dapat terdengar', 'Her voice was barely audible.', 'Suaranya nyaris tak terdengar.', 'C1'],
      ['tolerate', 'verb', 'menoleransi', 'This plant can tolerate dry soil.', 'Tanaman ini tahan terhadap tanah kering.', 'B2'],
      ['frequently', 'adverb', 'sering', 'The schedule changes frequently.', 'Jadwalnya sering berubah.', 'B1'],
      ['segregation', 'noun', 'pemisahan kelompok', 'The article discusses segregation in schools.', 'Artikel itu membahas pemisahan kelompok di sekolah.', 'C1'],
      ['superficial', 'adjective', 'hanya di permukaan', 'The damage was superficial.', 'Kerusakannya hanya di permukaan.', 'C1'],
      ['blizzard', 'noun', 'badai salju lebat', 'A blizzard blocked the road.', 'Badai salju lebat menutup jalan.', 'B2']
    ]
  },
  {
    id: 'reading', chapter: 45, name: 'TOEFL · Alam & iklim', icon: 'globe-2',
    cards: [
      ['extinction', 'noun', 'kepunahan', 'Several species face extinction.', 'Beberapa spesies terancam punah.', 'B2'],
      ['shallow', 'adjective', 'dangkal', 'The water here is shallow.', 'Air di sini dangkal.', 'B1'],
      ['flourish', 'verb', 'tumbuh subur', 'These plants flourish in warm weather.', 'Tanaman ini tumbuh subur dalam cuaca hangat.', 'C1'],
      ['retreat', 'verb', 'mundur atau menyusut', 'Glaciers retreat as the air gets warmer.', 'Gletser menyusut saat udara menghangat.', 'B2'],
      ['survive', 'verb', 'bertahan hidup', 'Few plants survive in this desert.', 'Hanya sedikit tanaman yang bertahan hidup di gurun ini.', 'B1'],
      ['abruptly', 'adverb', 'secara tiba-tiba', 'The temperature dropped abruptly.', 'Suhu turun secara tiba-tiba.', 'C1'],
      ['impact', 'noun', 'dampak', 'We studied the impact of drought on crops.', 'Kami mempelajari dampak kekeringan pada tanaman.', 'B1'],
      ['bombard', 'verb', 'menghantam bertubi-tubi', 'Tiny particles bombard the surface.', 'Partikel kecil menghantam permukaan itu bertubi-tubi.', 'C1'],
      ['disruption', 'noun', 'gangguan', 'The storm caused disruption to air travel.', 'Badai itu menyebabkan gangguan penerbangan.', 'B2'],
      ['demise', 'noun', 'akhir atau kematian', 'The disease led to the demise of the colony.', 'Penyakit itu menyebabkan musnahnya koloni tersebut.', 'C2']
    ]
  },
  {
    id: 'signals', chapter: 48, name: 'IELTS · Petunjuk bacaan', icon: 'text-search',
    cards: [
      ['argue', 'verb', 'berpendapat', 'Some critics argue that art needs an audience.', 'Sebagian kritikus berpendapat bahwa seni membutuhkan penonton.', 'B1'],
      ['claim', 'verb', 'menyatakan atau mengklaim', 'They claim that the tool saves time.', 'Mereka mengklaim bahwa alat itu menghemat waktu.', 'B1'],
      ['suggest', 'verb', 'mengisyaratkan', 'The results suggest a link between the two.', 'Hasilnya mengisyaratkan kaitan antara keduanya.', 'B1'],
      ['imply', 'verb', 'menyiratkan', 'What does the author imply here?', 'Apa yang penulis siratkan di sini?', 'B2'],
      ['however', 'adverb', 'namun', 'The task looked easy. However, it took hours.', 'Tugas itu terlihat mudah. Namun, pengerjaannya memakan waktu berjam-jam.', 'A2'],
      ['therefore', 'adverb', 'oleh karena itu', 'The ferry was full. We therefore took the bus.', 'Kapal ferinya penuh. Oleh karena itu, kami naik bus.', 'B1'],
      ['despite', 'preposition', 'meskipun ada', 'We arrived on time despite the traffic.', 'Kami tiba tepat waktu meskipun macet.', 'B1'],
      ['unlike', 'preposition', 'berbeda dengan', 'Unlike her brother, Lina loves puzzles.', 'Berbeda dengan kakaknya, Lina menyukai teka-teki.', 'B1'],
      ['according to', 'preposition', 'menurut', 'According to the guide, the park closes at six.', 'Menurut pemandu, taman tutup pukul enam.', 'A2'],
      ['for instance', 'phrase', 'misalnya', 'Some birds, for instance penguins, cannot fly.', 'Beberapa burung, misalnya penguin, tidak bisa terbang.', 'B1']
    ]
  },
  {
    id: 'trends', chapter: 42, name: 'IELTS · Data & tren', icon: 'chart-no-axes-combined',
    cards: [
      ['increase', 'verb', 'meningkat', 'Sales tend to increase in July.', 'Penjualan cenderung meningkat pada bulan Juli.', 'B1'],
      ['decline', 'verb', 'menurun', 'Visitor numbers began to decline in June.', 'Jumlah pengunjung mulai menurun pada bulan Juni.', 'B2'],
      ['fluctuate', 'verb', 'naik turun', 'Prices fluctuate throughout the year.', 'Harga naik turun sepanjang tahun.', 'C1'],
      ['remain stable', 'verb phrase', 'tetap stabil', 'Costs are likely to remain stable.', 'Biaya kemungkinan akan tetap stabil.', 'B1'],
      ['gradually', 'adverb', 'secara bertahap', 'The lake gradually filled with water.', 'Danau itu terisi air secara bertahap.', 'B2'],
      ['sharply', 'adverb', 'secara tajam', 'Demand fell sharply in May.', 'Permintaan turun tajam pada bulan Mei.', 'B2'],
      ['peak', 'noun', 'titik tertinggi', 'Traffic reached a peak at noon.', 'Lalu lintas mencapai puncaknya pada siang hari.', 'B2'],
      ['proportion', 'noun', 'proporsi atau bagian', 'A large proportion of students cycle to class.', 'Sebagian besar mahasiswa bersepeda ke kampus.', 'B2'],
      ['roughly', 'adverb', 'kira-kira', 'Roughly half the class took the bus.', 'Kira-kira separuh murid di kelas itu naik bus.', 'B2'],
      ['whereas', 'conjunction', 'sedangkan', 'Rent rose, whereas food prices fell.', 'Biaya sewa naik, sedangkan harga makanan turun.', 'B2']
    ]
  }
];
