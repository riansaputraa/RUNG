// Stable passage and question IDs. Each evidence reference points to a paragraph
// and one of its sentences, so the reader and explanations share the same text.
export const levels=['Dasar','Menengah','Lanjut'];
export const kinds=['Cerita pendek','Artikel','Berita edukatif'];
const own='Teks dan soal orisinal RUNG · Untuk pembelajaran di RUNG';
const definitions=[
  ['song',0,0,'The Last Line','Musik','GT',[
    ['Mila knows the school song by heart.','She sings it on the bus every morning, all the way to school.'],
    ['On Friday, her little brother Ben sings with her for the first time.','He stops before the last line and looks at his shoes.'],
    ['Mila sings the last line slowly, then waits.','Ben tries again.','This time she stays quiet, and he finishes the song on his own.']
  ],['by heart','di luar kepala','on his own','tanpa bantuan'],[
    ['Judul',3,3,'Which heading fits the last paragraph?','A little help, then a solo','A trip to school','A new song for Friday','Mila memberi contoh, lalu Ben menyelesaikan lagu sendiri.'],
    ['Detail',1,2,'Where does Mila usually sing?','On the bus','At a bus stop','In the school hall','Keterangan tempatnya adalah on the bus.'],
    ['Fakta',2,2,'Ben finishes the song on his first try.','False','Ben berhenti sebelum baris terakhir pada percobaan pertama.'],
    ['Inferensi',3,1,'Why does Mila probably wait?','To give Ben a chance to sing','To look for her shoes','To listen to the driver','Mila mengulang bagian sulit dengan perlahan lalu memberi Ben kesempatan.']
  ]],
  ['shelf',0,1,'A Shelf for Everyone','Perpustakaan','GT',[
    ['Our library has a small book exchange near the door.','You can take one book home without a library card.'],
    ['If you have a book to share, put it in the blue box.','Every Tuesday a volunteer checks the books and puts them on the shelf.'],
    ['The books on the shelf have a green dot.','Please leave all other books on the library desks for staff to collect.']
  ],['exchange','tempat tukar','dot','titik penanda'],[
    ['Gagasan utama',1,1,'What does the notice explain?','How to use a book exchange','How to get a library card','How to repair a book','Seluruh petunjuk mengatur cara mengambil dan menyumbang buku di rak tukar.'],
    ['Detail',2,1,'Where should you put a book you want to give away?','In the blue box','On a desk','Near a window','Buku sumbangan masuk ke kotak biru sebelum diperiksa.'],
    ['Fakta',2,2,'A volunteer checks the books on Tuesday.','True','Every Tuesday menjelaskan jadwal pemeriksaan.'],
    ['Inferensi',3,1,'Which book is most likely part of the exchange?','One with a green dot','One with a blue cover','One left on a desk','Titik hijau adalah penanda buku di rak tukar.']
  ]],
  ['education',0,2,'A Day for Education','Pendidikan','Academic',[
    ['On 3 December 2018, the United Nations General Assembly chose a special day for education.','The date it chose was 24 January.'],
    ['The day has a name.','It is International Day of Education.','It draws attention to the role of learning in peace and development.'],
    ['There are two dates in this news story.','One is the day of the decision, and the other is the day people mark each year.']
  ],['draws attention to','menyoroti','mark','memperingati'],[
    ['Gagasan utama',1,1,'What was the decision about?','A day to recognise education','A new school building','A holiday for teachers only','Majelis menetapkan hari khusus untuk pendidikan.'],
    ['Detail',1,2,'When is International Day of Education?','24 January','3 December','24 December','Januari adalah bulan peringatan. Desember adalah bulan keputusan.'],
    ['Fakta',2,3,'The UN chose a special song for the day.','Not Given','Teks memberi nama dan tujuan hari tersebut tanpa informasi tentang lagu.'],
    ['Inferensi',3,2,'Why does the writer mention two dates?','To distinguish the decision from the yearly event','To give two possible holidays','To compare two schools','Kedua tanggal punya fungsi berbeda, yakni penetapan dan peringatan.']
  ],['PBB · International Day of Education','https://www.un.org/en/observances/education-day/background','3 Des 2018']],
  ['key',1,0,'The Spare Key','Kehidupan sehari-hari','GT',[
    ['At six each evening, a brass key appeared under the flowerpot outside the bicycle shop.','Rafi had never seen anyone use it until the evening he stayed late to fix a flat tyre.'],
    ['A woman in a flour-covered apron picked it up and opened the narrow gate beside the shop.','She waved him through.','Behind the gate stood a row of bicycles with baskets full of warm bread.'],
    ['The next morning Rafi asked the baker why she trusted a flowerpot with her key.','She laughed and pointed to the empty lock on the gate.','The key was a signal to the riders that their orders were ready.']
  ],['a brass key','kunci kuningan','a flat tyre','ban yang kempis'],[
    ['Judul',3,3,'Which heading best captures the ending?','A message in plain sight','A broken bicycle','A missing order','Benda yang tampak seperti kunci biasa ternyata isyarat yang sengaja ditampilkan.'],
    ['Detail',1,2,'Why did Rafi stay late?','To repair a tyre','To order bread','To replace a lock','Frasa to fix a flat tyre menyatakan alasannya.'],
    ['Fakta',2,3,'The baskets contained bread.','True','Isi keranjang disebut langsung.'],
    ['Inferensi',3,3,'What would a rider probably do after spotting the key?','Go through the gate to collect an order','Leave a key with Rafi','Wait for the bakery to open','Kunci menandai bahwa pesanan sudah siap diambil.']
  ]],
  ['routes',1,1,'The Map That Missed a Hill','Transportasi','GT',[
    ['When our walking club printed its first map, we ranked the routes by distance alone.','The shortest walk was marked easy, even though its final stretch climbed a steep hill.'],
    ['Several members came back early from that walk.','They had budgeted enough time for a short trip on level ground, but the climb took longer than they expected.','One member suggested adding a small profile beside each route.'],
    ['We still show distance first, but a line now shows where each path rises and falls.','In my view, that little line is more useful to new walkers than a single difficulty label.']
  ],['stretch','bagian rute','level ground','permukaan datar'],[
    ['Gagasan utama',3,1,'What change does the article describe?','Showing changes in height as well as distance','Removing short routes from the map','Ranking walkers by speed','Peta memuat profil naik turun tanpa menghapus jarak.'],
    ['Detail',1,2,'What was near the end of the shortest walk?','A steep climb','A railway line','A flat field','Final stretch mengacu pada bagian akhir rute.'],
    ['Pendapat',3,2,'The writer prefers a single difficulty label to the new profile.','No','Penulis secara pribadi menilai garis profil lebih berguna.'],
    ['Inferensi',2,2,'What assumption affected the walkers’ plans?','That the ground would be fairly flat','That the path would be closed','That the club would supply a guide','Mereka memperkirakan waktu perjalanan untuk medan datar.']
  ]],
  ['bennu',1,2,'A Parcel from Bennu','Antariksa','Academic',[
    ['In October 2020 a NASA spacecraft collected material from Bennu, a small asteroid.','Instead of sending back only pictures or measurements, the mission carried a physical sample on a long journey towards Earth.'],
    ['On 24 September 2023 the spacecraft released a capsule that landed in Utah.','A recovery team collected the capsule.','The spacecraft itself continued travelling through space.'],
    ['The distinction between a spacecraft and its capsule matters here.','The container that reached the ground held material scientists could examine in laboratories on Earth, while the vehicle that delivered it remained available for another mission.']
  ],['sample','sampel','released','melepaskan'],[
    ['Judul',2,1,'Which heading fits paragraph 2?','The capsule arrives on Earth','How Bennu was discovered','The first laboratory experiment','Paragraf ini membahas pelepasan, pendaratan, dan pengambilan kapsul.'],
    ['Detail',1,1,'When was material collected from Bennu?','October 2020','September 2023','October 2023','Pengambilan di asteroid terjadi sebelum kapsul tiba di Bumi.'],
    ['Fakta',2,3,'The entire spacecraft landed in Utah.','False','Hanya kapsul yang mendarat. Wahana utama melanjutkan perjalanan.'],
    ['Inferensi',3,2,'What was one benefit of the separate capsule?','The vehicle could continue flying after delivery','The sample required no further study','The mission needed no recovery team','Pemisahan memungkinkan sampel tiba di laboratorium sementara wahana masih bisa digunakan.']
  ],['NASA · OSIRIS-REx','https://science.nasa.gov/mission/osiris-rex/','24 Sep 2023']],
  ['margin',2,0,'In the Margins','Sastra','GT',[
    ['For ten years I had returned to the same second-hand atlas whenever I needed to picture the coast where my grandmother grew up.','The map showed a harbour, a railway siding and a patch of blue that I took for a printing error.'],
    ['While packing the atlas for a move, I noticed a faint pencil line running from the patch to a note tucked into the binding.','In my grandmother’s handwriting, the note read, “We waited here each morning until the water went down.”','No road crossed the blue patch on the printed map.'],
    ['At the new house I left the atlas open on my desk, beside a modern map that showed a bridge at precisely that point.','For the first time I wondered whether the place I had been trying to find was less a stretch of coast than a particular hour of the day.']
  ],['took for','mengira sebagai','binding','jilid buku'],[
    ['Gagasan utama',3,2,'How does the narrator’s search change?','It shifts from locating a place to imagining a daily experience','It becomes a search for a more valuable atlas','It turns into a campaign to remove a bridge','Kalimat akhir mengalihkan perhatian dari letak geografis ke pengalaman pada jam tertentu.'],
    ['Detail',2,1,'Where was the handwritten note?','Inside the binding','Under the new desk','In a railway carriage','Tucked into the binding menunjukkan lokasi catatan.'],
    ['Fakta',3,1,'The narrator knows the year the bridge was completed.','Not Given','Peta baru memperlihatkan jembatan, tanpa tahun penyelesaian atau pengetahuan narator tentang tahun itu.'],
    ['Inferensi',2,2,'Why might the blue patch no longer seem accidental?','The note connects that spot with water levels','The atlas was printed in several colours','A publisher confirmed a printing fault','Catatan tentang menunggu air surut memberi alasan untuk membaca warna biru secara harfiah.']
  ]],
  ['surveys',2,1,'Who Stayed to Answer?','Metode penelitian','Academic',[
    ['Consider a hypothetical museum that wants to know whether a newly installed audio guide makes its exhibitions easier to follow.','Rather than approaching visitors at the door, the museum sends a questionnaire to anyone who has listened to the entire recording.'],
    ['Suppose almost every respondent praises the guide for its clarity.','That finding describes the people who finished the recording and chose to respond.','A visitor who abandoned the guide halfway through because its directions were confusing would never have received the questionnaire.'],
    ['I would retain the original survey but supplement it with brief interviews at the exit, inviting every tenth visitor regardless of whether they used the guide.','Such interviews would not eliminate every source of bias, but they could reveal objections that the original sampling rule systematically excluded.']
  ],['abandoned','berhenti menggunakan','regardless of','terlepas dari'],[
    ['Judul',2,3,'Which heading best fits paragraph 2?','The missing voices behind a positive result','A complete census of museum visitors','The cost of installing an audio guide','Orang yang bingung dan berhenti tidak pernah masuk sampel.'],
    ['Detail',1,2,'Who receives the initial questionnaire?','Visitors who finish the recording','Every tenth visitor at the exit','Only visitors who complain','Syarat awal adalah mendengarkan seluruh rekaman.'],
    ['Pendapat',3,1,'The writer recommends replacing the original survey altogether.','No','Retain dan supplement berarti mempertahankan serta melengkapi survei.'],
    ['Inferensi',3,2,'What is the most defensible expectation of the interviews?','They may uncover concerns without removing every bias','They guarantee a representative response','They show that the recording caused confusion for everyone','Penulis mengakui keterbatasan sambil menjelaskan jenis masukan yang mungkin muncul.']
  ]],
  ['dart',2,2,'Timing a Change in Orbit','Sains','Academic',[
    ['The success of NASA’s DART experiment could not be established simply by confirming that a spacecraft had struck its target on 26 September 2022.','The relevant question was whether the collision had altered the motion of Dimorphos, a small asteroid orbiting a larger companion called Didymos.'],
    ['Before the impact, completing one circuit of Didymos took Dimorphos approximately 11 hours and 55 minutes.','In October 2022 NASA reported that observations with ground-based telescopes put the new period at about 11 hours and 23 minutes.'],
    ['The reported reduction of 32 minutes concerned the time required for a single orbit.','It did not describe a change in the duration of the spacecraft’s journey.','The earlier measurement supplied a baseline against which astronomers could interpret the later observations.']
  ],['struck','menabrak','baseline','tolok ukur awal'],[
    ['Gagasan utama',1,2,'What did astronomers need to establish?','Whether the impact changed the asteroid’s motion','Whether Dimorphos was larger than Didymos','How long the spacecraft took to reach Earth','Tujuan pengukuran adalah perubahan gerak Dimorphos.'],
    ['Detail',2,2,'Which period was reported after the collision in October 2022?','11 hours 23 minutes','11 hours 55 minutes','32 minutes','Angka setelah tumbukan dibedakan dari periode awal dan selisihnya.'],
    ['Fakta',3,1,'The 32 minutes referred to a decrease in orbital period.','True','Selisih kedua pengukuran berlaku untuk satu orbit.'],
    ['Inferensi',3,3,'Why was a pre-impact observation important?','It made a comparison possible','It proved when the spacecraft was launched','It measured the mass of Didymos','Baseline diperlukan untuk mengetahui besar perubahan dari waktu sebelumnya.']
  ],['NASA · DART','https://www.nasa.gov/news-release/nasa-confirms-dart-mission-impact-changed-asteroids-motion-in-space/','11 Okt 2022']]
];

export const readings=definitions.map(([slug,level,kind,title,topic,format,paragraphs,terms,rows,source],index)=>{
  const id='read-'+slug;
  const passage=paragraphs.map(lines=>lines.join(' '));
  const words=passage.join(' ').split(/\s+/).length;
  const questions=rows.map(([type,p,line,prompt,key,...rest],slot)=>{
    const binary=type==='Fakta'||type==='Pendapat';
    const options=type==='Fakta'?['True','False','Not Given']:type==='Pendapat'?['Yes','No','Not Given']:[...rest.slice(0,2)];
    if(!binary)options.splice((index+slot*2+Math.floor(slot/3))%3,0,key);
    const task=type==='Fakta'?'Does this statement agree with the information in the text? ':
      type==='Pendapat'?'Does this statement agree with the writer’s views? ':'';
    return {id:id+'-'+slot,slot,type,prompt:task+prompt,options,answer:options.indexOf(key),
      why:rest.at(-1),paragraph:p,evidence:paragraphs[p-1][line-1],reading:slug};
  });
  return {id,slug,title,topic,format,level:levels[level],kind:kinds[kind],passage,paragraphs,questions,source,
    terms:[[terms[0],terms[1]],[terms[2],terms[3]]],words,readTime:Math.ceil(words/100),minutes:6,cat:'vocab',ref:own};
});
export const readingPack=id=>readings.find(p=>p.id===id);
export const readingBySlug=slug=>readings.find(p=>p.slug===slug);
