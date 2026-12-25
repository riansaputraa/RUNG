// Keep the slot and card key on each row when reordering. Drilling v1 uses
// these stable references for neighboring events and distractors.
const drillScenes = `
#lib|a library
0|daily/borrow|librarian|catalog|a manuscript|pustakawan|membuat entri katalog untuk|naskah
1|daily/lend|assistant|scan|a map|asisten|memindai|peta
2|daily/usually|volunteer|repair|a book cover|sukarelawan|memperbaiki|sampul buku
3|daily/leave|archivist|label|a photograph|arsiparis|memberi label pada|foto
4|daily/crowded|clerk|print|a receipt|petugas administrasi|mencetak|tanda terima
#cafe|a café
5|daily/nearby|baker|slice|a loaf|pembuat roti|mengiris|sepotong roti utuh
6|daily/afford|chef|prepare|a salad|koki|menyiapkan|salad
7|daily/groceries|waiter|serve|a meal|pramusaji|menyajikan|hidangan
8|daily/chores|barista|clean|a coffee machine|barista|membersihkan|mesin kopi
9|daily/remind|cashier|count|the change|kasir|menghitung|uang kembalian
#paper|a newsroom
10|home/aunt|reporter|interview|a witness|reporter|mewawancarai|saksi
11|home/thirsty|editor|revise|a headline|penyunting|merevisi|judul berita
12|home/fridge|designer|arrange|a layout|perancang|menata|tata letak
13|home/cousin|photographer|select|a portrait|fotografer|memilih|potret
14|home/gloves|columnist|write|an article|kolumnis|menulis|artikel
#park|a botanical garden
15|home/mirror|gardener|plant|a seedling|tukang kebun|menanam|bibit tanaman
16|home/headache|botanist|examine|a leaf|ahli botani|memeriksa|daun
17|home/well done|ranger|inspect|a footbridge|penjaga taman|menginspeksi|jembatan pejalan kaki
18|home/knife|guide|lead|a tour|pemandu|memimpin|tur
19|home/wardrobe|caretaker|sweep|a path|penjaga fasilitas|menyapu|jalan setapak
#stage|a theater
20|campus/assignment|director|rehearse|a scene|sutradara|melatih|adegan
21|campus/attend|actor|memorize|a speech|aktor|menghafalkan|pidato
22|campus/lecture|tailor|alter|a costume|penjahit|mengubah ukuran|kostum
23|campus/submit|technician|adjust|a spotlight|teknisi|menyetel|lampu sorot
24|campus/deadline|promoter|advertise|a performance|promotor|mengiklankan|pertunjukan
#art|an art museum
25|campus/revise|curator|organize|an exhibition|kurator|menyelenggarakan|pameran
26|campus/feedback|painter|restore|a mural|pelukis|memugar|lukisan dinding
27|campus/scholarship|sculptor|carve|a statue|pematung|memahat|patung
28|campus/enroll|intern|polish|a frame|peserta magang|memoles|bingkai
29|campus/tuition|historian|describe|an artifact|sejarawan|mendeskripsikan|artefak
#campus|a college
30|phrases/look up|lecturer|deliver|a lecture|dosen|menyampaikan|kuliah
31|phrases/find out|student|submit|an assignment|mahasiswa|mengumpulkan|tugas
32|phrases/put off|tutor|explain|a formula|tutor|menjelaskan|rumus
33|phrases/run out of|dean|approve|a proposal|dekan|menyetujui|usulan
34|phrases/come across|registrar|issue|a transcript|petugas akademik|menerbitkan|transkrip nilai
#radio|a radio station
35|phrases/figure out|host|introduce|a guest|pembawa acara|memperkenalkan|tamu
36|phrases/break the ice|producer|record|an interview|produser|merekam|wawancara
37|phrases/on the same page|engineer|connect|a microphone|insinyur|menyambungkan|mikrofon
38|phrases/under the weather|announcer|read|a bulletin|penyiar|membacakan|buletin
39|phrases/a piece of cake|critic|review|an album|kritikus|mengulas|album
#hotel|a hotel
40|academic/evidence|receptionist|confirm|a reservation|resepsionis|mengonfirmasi|reservasi
41|academic/reliable|porter|carry|a suitcase|portir|membawa|koper
42|academic/estimate|housekeeper|replace|a towel|petugas tata graha|mengganti|handuk
43|academic/indicate|concierge|book|a taxi|petugas layanan tamu|memesan|taksi
44|academic/hypothesis|manager|resolve|a complaint|manajer|menangani|keluhan
#port|a harbor
45|academic/diverse|captain|steer|a ship|kapten|mengemudikan|kapal
46|academic/insufficient|sailor|tie|a knot|pelaut|mengikat|simpul
47|academic/preserve|diver|photograph|a reef|penyelam|memotret|terumbu
48|academic/assess|mechanic|test|an engine|montir|menguji|mesin
49|academic/significant|dockworker|load|a crate|pekerja dermaga|memuat|peti
#wood|a workshop
50|learning/set your sights on|carpenter|cut|a board|tukang kayu|memotong|papan
51|learning/up to scratch|apprentice|sand|a shelf|pekerja magang|mengampelas|rak
52|learning/burn the candle at both ends|craftsperson|assemble|a chair|perajin|merakit|kursi
53|learning/in leaps and bounds|supervisor|measure|a doorway|pengawas|mengukur|bukaan pintu
54|learning/on track|installer|fit|a cabinet|petugas pemasangan|memasang|lemari
#factory|a factory
55|learning/make up lost ground|operator|start|a machine|operator|menyalakan|mesin produksi
56|learning/round the clock|inspector|evaluate|a sample|pemeriksa|mengevaluasi|sampel
57|learning/by heart|packer|seal|a box|petugas pengepakan|menyegel|kotak
58|learning/a memory like a sieve|driver|transport|a shipment|pengemudi|mengangkut|kiriman
59|learning/jog someone’s memory|planner|update|a schedule|perencana|memperbarui|jadwal
#office|an office
60|context/principal|accountant|calculate|a fee|akuntan|menghitung besarnya|biaya
61|context/cope|secretary|type|a letter|sekretaris|mengetik|surat
62|context/synopsis|analyst|verify|a forecast|analis|memverifikasi|prakiraan
63|context/futile|consultant|recommend|a strategy|konsultan|merekomendasikan|strategi
64|context/audible|coordinator|schedule|a meeting|koordinator|menjadwalkan|rapat
#fair|a book fair
65|context/tolerate|author|sign|a novel|penulis|menandatangani|novel
66|context/frequently|illustrator|draw|a character|ilustrator|menggambar|tokoh
67|context/segregation|translator|translate|a poem|penerjemah|menerjemahkan|puisi
68|context/superficial|publisher|display|a collection|penerbit|memajang|koleksi
69|context/blizzard|bookseller|wrap|a dictionary|penjual buku|membungkus|kamus
#urban|a construction project
70|reading/extinction|architect|design|a building|arsitek|merancang|bangunan
71|reading/shallow|surveyor|mark|a boundary|juru ukur|menandai|batas
72|reading/flourish|builder|construct|a wall|pembangun|membangun|dinding
73|reading/retreat|electrician|install|a switch|teknisi listrik|memasang|sakelar
74|reading/survive|plumber|fix|a leak|tukang leding|mengatasi|kebocoran
#sports|a sports club
75|reading/abruptly|coach|demonstrate|a technique|pelatih|memperagakan|teknik
76|reading/impact|runner|complete|a lap|pelari|menyelesaikan|putaran
77|reading/bombard|referee|check|a stopwatch|wasit|memeriksa|stopwatch
78|reading/disruption|instructor|teach|a class|instruktur|mengajar|kelas
79|reading/demise|trainer|plan|a workout|pelatih kebugaran|merencanakan|latihan fisik
#studio|a film studio
80|signals/argue|screenwriter|draft|a script|penulis skenario|menyusun draf|naskah film
81|signals/claim|animator|create|a sequence|animator|membuat|rangkaian adegan
82|signals/suggest|performer|practice|a routine|penampil|berlatih|rangkaian gerak
83|signals/imply|cameraman|film|a rehearsal|juru kamera|memfilmkan|geladi
84|signals/however|composer|conduct|an orchestra|komponis|memimpin|orkestra
#data|a research center
85|signals/therefore|researcher|collect|a questionnaire|peneliti|menghimpun|kuesioner
86|signals/despite|statistician|analyze|a dataset|ahli statistik|menganalisis|kumpulan data
87|signals/unlike|programmer|develop|a tool|pemrogram|mengembangkan|alat
88|signals/according to|specialist|interpret|a graph|spesialis|menafsirkan|grafik
89|signals/for instance|assistant director|present|a finding|wakil direktur|memaparkan|temuan
#farm|a farm
90|trends/increase|farmer|harvest|a crop|petani|memanen|tanaman budidaya
91|trends/decline|worker|fill|a basket|pekerja|mengisi|keranjang
92|trends/fluctuate|beekeeper|move|a hive|peternak lebah|memindahkan|sarang lebah
93|trends/remain stable|supplier|weigh|a sack|pemasok|menimbang|karung
94|trends/gradually|buyer|choose|a pumpkin|pembeli|memilih|labu
#event|a community festival
95|trends/sharply|organizer|reserve|a venue|penyelenggara|memesan|lokasi acara
96|trends/peak|decorator|hang|a banner|penata dekorasi|menggantung|spanduk
97|trends/proportion|vendor|sell|a snack|pedagang|menjual|kudapan
98|trends/roughly|usher|greet|a visitor|penerima tamu|menyambut|pengunjung
99|trends/whereas|musician|play|an instrument|musisi|memainkan|alat musik
`.trim().split(/^#/m).filter(Boolean).map(block => {
  const [header,...rows] = block.trim().split('\n');
  const [code,place] = header.split('|');
  return {code,place,events:rows.map(row=>{
    const [slot,card,role,verb,object,who,meaning,what] = row.split('|');
    return {slot:Number(slot),card,role,verb,object,who,meaning,what};
  })};
});
