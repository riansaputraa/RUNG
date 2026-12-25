// Stable keys keep recall history intact when examples or deck order change.
const vocabDecks = [
  {
    id: 'daily', name: 'Kegiatan sehari-hari', icon: 'clock',
    cards: [
      ['borrow', 'verb', 'meminjam', 'Can I borrow your pen?', 'Boleh aku meminjam penamu?'],
      ['lend', 'verb', 'meminjamkan', 'I can lend you my bike.', 'Aku bisa meminjamkan sepedaku kepadamu.'],
      ['usually', 'adverb', 'biasanya', 'We usually walk to school.', 'Kami biasanya berjalan kaki ke sekolah.'],
      ['leave', 'verb', 'berangkat', 'I leave for work at seven.', 'Aku berangkat kerja pukul tujuh.'],
      ['crowded', 'adjective', 'ramai atau penuh sesak', 'The bus is crowded this morning.', 'Busnya penuh sesak pagi ini.'],
      ['nearby', 'adjective', 'di dekat sini', 'We eat at a nearby café.', 'Kami makan di kafe dekat sini.'],
      ['afford', 'verb', 'mampu membeli', 'I can afford a new helmet now.', 'Sekarang aku mampu membeli helm baru.'],
      ['groceries', 'noun', 'bahan makanan', 'We buy groceries every Sunday.', 'Kami membeli bahan makanan setiap Minggu.'],
      ['chores', 'noun', 'pekerjaan rumah tangga', 'We share the chores at home.', 'Kami berbagi tugas rumah tangga.'],
      ['remind', 'verb', 'mengingatkan', 'Please remind me to call Dad.', 'Tolong ingatkan aku untuk menelepon Ayah.']
    ]
  },
  {
    id: 'home', name: 'Keluarga & rumah', icon: 'house',
    cards: [
      ['aunt', 'noun', 'bibi', 'My aunt is my mother’s sister.', 'Bibiku adalah saudara perempuan ibuku.'],
      ['thirsty', 'adjective', 'haus', 'I’m thirsty after the long walk.', 'Aku haus setelah berjalan jauh.'],
      ['fridge', 'noun', 'kulkas', 'The fruit is in the fridge.', 'Buahnya ada di kulkas.'],
      ['cousin', 'noun', 'sepupu', 'My cousin is visiting us tomorrow.', 'Sepupuku akan datang besok.'],
      ['gloves', 'noun', 'sarung tangan', 'These gloves keep my hands warm.', 'Sarung tangan ini menjaga tanganku tetap hangat.'],
      ['mirror', 'noun', 'cermin', 'There’s a round mirror by the door.', 'Ada cermin bundar di samping pintu.'],
      ['headache', 'noun', 'sakit kepala', 'I have a slight headache.', 'Kepalaku agak sakit.'],
      ['well done', 'expression', 'bagus sekali', 'You won the race. Well done!', 'Kamu menang lomba. Bagus sekali!'],
      ['knife', 'noun', 'pisau', 'I cut the apple with a knife.', 'Aku memotong apel dengan pisau.'],
      ['wardrobe', 'noun', 'lemari pakaian', 'Your coat is in the wardrobe.', 'Mantelmu ada di lemari pakaian.']
    ]
  },
  {
    id: 'campus', name: 'Kehidupan kampus', icon: 'graduation-cap',
    cards: [
      ['assignment', 'noun', 'tugas', 'This assignment is due on Friday.', 'Tugas ini harus dikumpulkan hari Jumat.'],
      ['attend', 'verb', 'menghadiri', 'I attend a writing class on Mondays.', 'Aku mengikuti kelas menulis setiap Senin.'],
      ['lecture', 'noun', 'kuliah', 'The lecture starts in ten minutes.', 'Kuliah dimulai sepuluh menit lagi.'],
      ['submit', 'verb', 'mengumpulkan', 'Please submit your report online.', 'Silakan kumpulkan laporanmu secara daring.'],
      ['deadline', 'noun', 'tenggat waktu', 'The deadline is tomorrow at noon.', 'Batas waktunya besok siang.'],
      ['revise', 'verb', 'merevisi', 'We need to revise the last paragraph.', 'Kita perlu merevisi paragraf terakhir.'],
      ['feedback', 'noun', 'masukan', 'Her feedback helped me improve my essay.', 'Masukannya membantuku memperbaiki esai.'],
      ['scholarship', 'noun', 'beasiswa', 'Rani applied for a scholarship.', 'Rani mendaftar beasiswa.'],
      ['enroll', 'verb', 'mendaftar', 'You can enroll in the course today.', 'Kamu bisa mendaftar kursus itu hari ini.'],
      ['tuition', 'noun', 'biaya kuliah', 'The grant covers my tuition.', 'Dana bantuan itu menanggung biaya kuliahku.']
    ]
  },
  {
    id: 'phrases', name: 'Ungkapan & idiom', icon: 'messages-square',
    cards: [
      ['look up', 'phrasal verb', 'mencari informasi', 'I often look up words in a dictionary.', 'Aku sering mencari arti kata di kamus.'],
      ['find out', 'phrasal verb', 'mencari tahu', 'Let’s find out when the train leaves.', 'Yuk, cari tahu kapan keretanya berangkat.'],
      ['put off', 'phrasal verb', 'menunda', 'Don’t put off your homework.', 'Jangan menunda PR-mu.'],
      ['run out of', 'phrasal verb', 'kehabisan', 'We might run out of time.', 'Kita mungkin kehabisan waktu.'],
      ['come across', 'phrasal verb', 'menemukan tanpa sengaja', 'Did you come across my keys?', 'Apa kamu kebetulan menemukan kunciku?'],
      ['figure out', 'phrasal verb', 'menemukan solusi atau memahami', 'I finally figured out how it works.', 'Akhirnya aku paham cara kerjanya.'],
      ['break the ice', 'idiom', 'mencairkan suasana', 'A short game helped break the ice.', 'Permainan singkat membantu mencairkan suasana.'],
      ['on the same page', 'idiom', 'sepemahaman', 'Let’s make sure we’re on the same page.', 'Mari pastikan kita punya pemahaman yang sama.'],
      ['under the weather', 'idiom', 'kurang enak badan', 'I feel a bit under the weather.', 'Aku merasa agak kurang enak badan.'],
      ['a piece of cake', 'idiom', 'sesuatu yang sangat mudah', 'The first task was a piece of cake.', 'Tugas pertama sangat mudah.']
    ]
  },
  {
    id: 'academic', name: 'Kosakata akademik', icon: 'book-open',
    cards: [
      ['evidence', 'noun', 'bukti', 'The team found evidence of an ancient river.', 'Tim itu menemukan bukti adanya sungai purba.'],
      ['reliable', 'adjective', 'dapat diandalkan', 'We need a reliable source.', 'Kita perlu sumber yang dapat diandalkan.'],
      ['estimate', 'verb', 'memperkirakan', 'We can estimate the cost of the trip.', 'Kita bisa memperkirakan biaya perjalanan itu.'],
      ['indicate', 'verb', 'menunjukkan', 'These marks indicate the water level.', 'Tanda ini menunjukkan ketinggian air.'],
      ['hypothesis', 'noun', 'dugaan sementara yang dapat diuji', 'We designed a study to test the hypothesis.', 'Kami merancang studi untuk menguji hipotesis itu.'],
      ['diverse', 'adjective', 'beragam', 'The island has diverse habitats.', 'Pulau itu memiliki habitat yang beragam.'],
      ['insufficient', 'adjective', 'tidak memadai', 'There is insufficient data to draw a conclusion.', 'Datanya tidak cukup untuk menarik kesimpulan.'],
      ['preserve', 'verb', 'melestarikan atau menjaga', 'These boxes preserve old photographs.', 'Kotak-kotak ini menjaga foto lama agar tidak rusak.'],
      ['assess', 'verb', 'menilai', 'The survey will assess student needs.', 'Survei itu akan menilai kebutuhan mahasiswa.'],
      ['significant', 'adjective', 'berarti atau penting', 'The new route saves a significant amount of time.', 'Rute baru ini menghemat banyak waktu.']
    ]
  },
  {
    id: 'learning', name: 'Idiom seputar belajar', icon: 'message-square-text',
    cards: [
      ['set your sights on', 'idiom', 'menetapkan sasaran', 'I set my sights on a research grant.', 'Aku menargetkan dana hibah penelitian.'],
      ['up to scratch', 'idiom', 'memenuhi standar', 'His work is now up to scratch.', 'Hasil kerjanya sekarang sudah memenuhi standar.'],
      ['burn the candle at both ends', 'idiom', 'begadang dan bangun pagi hingga kurang istirahat', 'You can’t burn the candle at both ends for long.', 'Kamu tidak bisa terus begadang dan bangun pagi seperti itu.'],
      ['in leaps and bounds', 'idiom', 'dengan sangat pesat', 'Her writing improved in leaps and bounds.', 'Kemampuan menulisnya berkembang pesat.'],
      ['on track', 'idiom', 'sesuai rencana', 'We’re on track to finish today.', 'Sesuai rencana, kami bisa selesai hari ini.'],
      ['make up lost ground', 'idiom', 'mengejar ketertinggalan', 'An extra class helped me make up lost ground.', 'Kelas tambahan membantuku mengejar ketertinggalan.'],
      ['round the clock', 'idiom', 'sepanjang waktu', 'The library is open round the clock.', 'Perpustakaan itu buka sepanjang waktu.'],
      ['by heart', 'idiom', 'di luar kepala', 'I know the formula by heart.', 'Aku hafal rumusnya di luar kepala.'],
      ['a memory like a sieve', 'idiom', 'ingatan yang lemah', 'I have a memory like a sieve, so I take notes.', 'Aku pelupa, jadi aku mencatat.'],
      ['jog someone’s memory', 'idiom', 'memicu ingatan seseorang', 'The first line jogged my memory.', 'Baris pertamanya membuatku ingat lagi.']
    ]
  },
  {
    id: 'context', name: 'TOEFL · Sinonim', icon: 'spell-check',
    cards: [
      ['principal', 'adjective', 'utama', 'What is your principal concern?', 'Apa kekhawatiran utamamu?'],
      ['cope', 'verb', 'mengatasi kesulitan', 'How do you cope with exam stress?', 'Bagaimana kamu mengatasi stres saat ujian?'],
      ['synopsis', 'noun', 'ringkasan cerita', 'I read the synopsis before buying the book.', 'Aku membaca sinopsisnya sebelum membeli buku itu.'],
      ['futile', 'adjective', 'sia-sia', 'Our attempts to fix the clock proved futile.', 'Usaha kami memperbaiki jam itu ternyata sia-sia.'],
      ['audible', 'adjective', 'dapat terdengar', 'Her voice was barely audible.', 'Suaranya nyaris tak terdengar.'],
      ['tolerate', 'verb', 'menoleransi', 'This plant can tolerate dry soil.', 'Tanaman ini tahan terhadap tanah kering.'],
      ['frequently', 'adverb', 'sering', 'The schedule changes frequently.', 'Jadwalnya sering berubah.'],
      ['segregation', 'noun', 'pemisahan kelompok', 'The article discusses segregation in schools.', 'Artikel itu membahas pemisahan kelompok di sekolah.'],
      ['superficial', 'adjective', 'hanya di permukaan', 'The damage was superficial.', 'Kerusakannya hanya di permukaan.'],
      ['blizzard', 'noun', 'badai salju lebat', 'A blizzard blocked the road.', 'Badai salju lebat menutup jalan.']
    ]
  },
  {
    id: 'reading', name: 'TOEFL · Alam & iklim', icon: 'globe-2',
    cards: [
      ['extinction', 'noun', 'kepunahan', 'Several species face extinction.', 'Beberapa spesies terancam punah.'],
      ['shallow', 'adjective', 'dangkal', 'The water here is shallow.', 'Air di sini dangkal.'],
      ['flourish', 'verb', 'tumbuh subur', 'These plants flourish in warm weather.', 'Tanaman ini tumbuh subur dalam cuaca hangat.'],
      ['retreat', 'verb', 'mundur atau menyusut', 'Glaciers retreat as the air gets warmer.', 'Gletser menyusut saat udara menghangat.'],
      ['survive', 'verb', 'bertahan hidup', 'Few plants survive in this desert.', 'Hanya sedikit tanaman yang bertahan hidup di gurun ini.'],
      ['abruptly', 'adverb', 'secara tiba-tiba', 'The temperature dropped abruptly.', 'Suhu turun secara tiba-tiba.'],
      ['impact', 'noun', 'dampak', 'We studied the impact of drought on crops.', 'Kami mempelajari dampak kekeringan pada tanaman.'],
      ['bombard', 'verb', 'menghantam bertubi-tubi', 'Tiny particles bombard the surface.', 'Partikel kecil menghantam permukaan itu bertubi-tubi.'],
      ['disruption', 'noun', 'gangguan', 'The storm caused disruption to air travel.', 'Badai itu menyebabkan gangguan penerbangan.'],
      ['demise', 'noun', 'akhir atau kematian', 'The disease led to the demise of the colony.', 'Penyakit itu menyebabkan musnahnya koloni tersebut.']
    ]
  },
  {
    id: 'signals', name: 'IELTS · Petunjuk bacaan', icon: 'text-search',
    cards: [
      ['argue', 'verb', 'berpendapat', 'Some critics argue that art needs an audience.', 'Sebagian kritikus berpendapat bahwa seni membutuhkan penonton.'],
      ['claim', 'verb', 'menyatakan atau mengklaim', 'They claim that the tool saves time.', 'Mereka mengklaim bahwa alat itu menghemat waktu.'],
      ['suggest', 'verb', 'mengisyaratkan', 'The results suggest a link between the two.', 'Hasilnya mengisyaratkan kaitan antara keduanya.'],
      ['imply', 'verb', 'menyiratkan', 'What does the author imply here?', 'Apa yang penulis siratkan di sini?'],
      ['however', 'adverb', 'namun', 'The task looked easy. However, it took hours.', 'Tugas itu terlihat mudah. Namun, pengerjaannya memakan waktu berjam-jam.'],
      ['therefore', 'adverb', 'oleh karena itu', 'The ferry was full. We therefore took the bus.', 'Kapal ferinya penuh. Oleh karena itu, kami naik bus.'],
      ['despite', 'preposition', 'meskipun ada', 'We arrived on time despite the traffic.', 'Kami tiba tepat waktu meskipun macet.'],
      ['unlike', 'preposition', 'berbeda dengan', 'Unlike her brother, Lina loves puzzles.', 'Berbeda dengan kakaknya, Lina menyukai teka-teki.'],
      ['according to', 'preposition', 'menurut', 'According to the guide, the park closes at six.', 'Menurut pemandu, taman tutup pukul enam.'],
      ['for instance', 'phrase', 'misalnya', 'Some birds, for instance penguins, cannot fly.', 'Beberapa burung, misalnya penguin, tidak bisa terbang.']
    ]
  },
  {
    id: 'trends', name: 'IELTS · Data & tren', icon: 'chart-no-axes-combined',
    cards: [
      ['increase', 'verb', 'meningkat', 'Sales tend to increase in July.', 'Penjualan cenderung meningkat pada bulan Juli.'],
      ['decline', 'verb', 'menurun', 'Visitor numbers began to decline in June.', 'Jumlah pengunjung mulai menurun pada bulan Juni.'],
      ['fluctuate', 'verb', 'naik turun', 'Prices fluctuate throughout the year.', 'Harga naik turun sepanjang tahun.'],
      ['remain stable', 'verb phrase', 'tetap stabil', 'Costs are likely to remain stable.', 'Biaya kemungkinan akan tetap stabil.'],
      ['gradually', 'adverb', 'secara bertahap', 'The lake gradually filled with water.', 'Danau itu terisi air secara bertahap.'],
      ['sharply', 'adverb', 'secara tajam', 'Demand fell sharply in May.', 'Permintaan turun tajam pada bulan Mei.'],
      ['peak', 'noun', 'titik tertinggi', 'Traffic reached a peak at noon.', 'Lalu lintas mencapai puncaknya pada siang hari.'],
      ['proportion', 'noun', 'proporsi atau bagian', 'A large proportion of students cycle to class.', 'Sebagian besar mahasiswa bersepeda ke kampus.'],
      ['roughly', 'adverb', 'kira-kira', 'Roughly half the class took the bus.', 'Kira-kira separuh murid di kelas itu naik bus.'],
      ['whereas', 'conjunction', 'sedangkan', 'Rent rose, whereas food prices fell.', 'Biaya sewa naik, sedangkan harga makanan turun.']
    ]
  }
];
