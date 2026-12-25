const categories = [
  {id:'grammar', name:'Grammar', icon:'book-open'},
  {id:'vocab', name:'Vocabulary', icon:'messages-square'},
  {id:'toefl', name:'TOEFL', icon:'graduation-cap'},
  {id:'ielts', name:'IELTS', icon:'globe-2'},
];

const folders = [
  ['Basic English','14Tb6ynJBuz6HXKJ1mlUoRjaEF48gCvz-'],
  ['Cara Vocab','1Lnp7r8H_tWiLY7Ik1D4d2oNWJLNMR9Tm'],
  ['TOEFL–IELTS','1saQydLQu1YPb3onE2UMjUbG84P-8tubS']
];

const books = [
  ['15IwS7GqLMww-yYy2gYgia4TE3RGil6jL','grammar','Basic English Grammar For Dummies','Geraldine Woods · Edisi 2',0],
  ['10b96nRTyyg6C2FDFkfgRsts1XI339oMF','grammar','Practice Makes Perfect','Complete English All-in-One for ESL Learners',0],
  ['1oXXshUBj-pgihLofcw7ScCrg1Y3VJdhj','grammar','Basic English Grammar','Edisi 3',0],
  ['1uYbjBJNcexXxEpckCd9jM3pFh_jJLgdm','grammar','Big Bank Soal Bahasa Inggris','Soal dan pembahasan SMA/MA kelas 1–3',0],
  ['1871EoHRL3EO3gmfzIndFV3cba0P0H1XY','grammar','Destination C1 & C2','Grammar and Vocabulary',0],
  ['1X3_OQ6WhNa9_IRS9LLJe7q7oI-40C4CK','grammar','Grammar Bahasa Inggris untuk Pemula','Titik Nol English',0],
  ['1E07iwoyaL2JW8q-PpicWCUu7IMQYEh_7','vocab','English Vocabulary in Use','Elementary · Edisi 3',1],
  ['1w3TfCE3CVaa82lpqLahicWDGpyoxfwNb','vocab','English Idioms in Use','Intermediate · Edisi 2',1],
  ['1I1ysTtrWYsQLpJMLRVgMe3u6wUC4mqXf','vocab','English Idioms in Use','Advanced · Edisi 2',1],
  ['1GDBsQxcS7rHLIDdcBrxwORQWZ7gdxbcA','toefl','Master TOEFL Vocabulary','Peterson’s',1],
  ['1ucxtiuhD9MS_zMOw7EEEGNInzdVHGx8k','toefl','TOEFL iBT Premium','Pamela J. Sharpe · Edisi 18',2],
  ['1orSgPTT7oi7P7OW5A47m-ihCApkE9suE','ielts','Cambridge IELTS 13','Academic · Tests 1–4',2],
  ['13fZWvRtD2RbTTB2sP2H4XuuBzpk2j3f5','toefl','TOEFL File','Kumpulan tautan e-book, latihan Longman, dan kunci',2],
  ['19TLKFGSF1DvlRmWpHvKGVy52IU7hf0xJ','toefl','TOEFL iBT Quick Prep','Volume 2 · ETS',2],
].map(([id,cat,title,subtitle,folder],index)=>({
  id,cat,title,subtitle,folder,index, format:index===12?'DOCX':'PDF',url:'https://drive.google.com/file/d/'+id+'/view'
}));

const packs = [];
// Keep the archive readable for saved attempts. Only local previews can
// discover or start a pack whose republication permission is still pending.
const localPreview=typeof location==='undefined' || location.protocol==='file:' ||
  ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const availablePacks=[];
// Permanent slot | prompt | choices | key | explanation. Never reuse a slot.
// v1 saved [pack, zero-based slot]. Keep that representation for older clients.
const legacyQuestions = new Map();
const lessonsByPack = {
  present:'present', 'daily-words':'daily-words', 'toefl-words':'context', parts:'parts',
  tenses:['past','ongoing','past','past','past','future','past','future','past','future'],
  idioms:'learning', affixes:'affixes', 'itp-structure':['present','past','passive'],
  tourism:'truth', dinosaurs:'toefl-detail', mediterranean:'sequence', boredom:'headings', artists:'opinions'
};
function oldQuestionId(pack,slot) {
  return pack+'-'+String(slot+1).padStart(2,'0');
}
function addPack(details, rows) {
  const questions = rows.trim().split('\n').map(line=>{
    const [serial, prompt, opts, key, why] = line.split('|');
    const slot=Number(serial)-1;
    const id=oldQuestionId(details.id,slot);
    const mapping=lessonsByPack[details.id];
    const lesson=Array.isArray(mapping)?mapping[slot]:mapping;
    const question={id,slot,prompt,options:opts.split('/'),answer:'ABCD'.indexOf(key),why,lesson,
      topic:details.title,level:details.level,skill:details.passage?'reading':details.mini?'structure':details.cat,
        track:details.track || (details.cat==='ielts'?'ielts':details.cat==='toefl'?'ibt':'general'),
      source:details.ref, publication:details.adapted?'review':'original'};
    if(legacyQuestions.has(id))throw Error('ID soal ganda '+id);
    legacyQuestions.set(id,question);
    return question;
  });
  const pack={...details,questions};
  packs.push(pack);
  if(!pack.adapted || localPreview)availablePacks.push(pack);
}

addPack({
  id:'present',cat:'grammar',title:'Simple Present Tense',level:'Pemula',minutes:5,icon:'case-sensitive',
  book:5,ref:'Tenses · hlm. 6',intro:'Ceritakan kebiasaan, jadwal, dan fakta umum dengan kata kerja yang sesuai subjek.',
  notes:[
    ['Kebiasaan dan fakta','Gunakan bentuk dasar kata kerja untuk I, you, we, dan they. Untuk he, she, it, atau satu nama, tambahkan -s atau -es.','We ride to school. Sita rides to school.'],
    ['Kalimat negatif','Pasangkan do not dengan I, you, we, they. Gunakan does not untuk orang ketiga tunggal. Sesudahnya, kata kerja kembali ke bentuk dasar.','Dani doesn’t drink coffee.'],
    ['Pertanyaan','Letakkan do atau does di depan subjek. Jika predikat memakai be, pindahkan am, is, atau are ke depan.','Does she play tennis? Is she ready?'],
  ]
},`
01|Maya ___ English every morning.|study/studies/studying/studied|B|Maya setara dengan she. Huruf y setelah konsonan pada study berubah menjadi -ies.
02|My brothers ___ to school by bus every day.|goes/going/go/gone|C|My brothers adalah subjek jamak. Gunakan bentuk dasar go.
03|___ your father work on Saturdays?|Is/Do/Has/Does|D|Your father setara dengan he. Gunakan Does di awal pertanyaan dengan kata kerja work.
04|The library ___ at eight every weekday.|opens/open/opening/have opened|A|Jadwal tetap memakai simple present. The library adalah subjek tunggal.
05|I ___ usually hungry after class.|am/is/are/be|A|Pasangan I dalam bentuk sekarang adalah am. Hungry merupakan kata sifat.
06|She doesn’t ___ spicy food.|likes/liking/like/liked|C|Doesn’t sudah membawa penanda orang ketiga tunggal. Kata kerja berikutnya tetap like.
07|Water ___ at zero degrees Celsius under normal conditions.|freeze/froze/freezing/freezes|D|Fakta umum memakai simple present. Water adalah nomina tak terhitung dan memakai verba tunggal.
08|Where ___ you keep the keys?|does/do/are/is|B|Pertanyaan dengan you dan kata kerja keep menggunakan do.
09|Our teacher always ___ the last answer on the board.|write/writing/writes/written|C|Our teacher merujuk pada satu orang. Tambahkan -s pada write.
10|These shoes ___ too small for me.|are/am/is/be|A|These shoes berbentuk jamak sehingga pasangannya adalah are.
`);

addPack({
  id:'daily-words',cat:'vocab',title:'Everyday Vocabulary',level:'Pemula',minutes:5,icon:'messages-square',
  book:6,ref:'Unit 1–13 · People & At home',intro:'Pelajari kata yang sering dipakai untuk membicarakan keluarga, perasaan, pakaian, dan rumah.',
  notes:[
    ['Hubungan keluarga','Bedakan aunt (bibi), uncle (paman), dan cousin (sepupu). Anak dari saudara orang tuamu adalah cousin.','My aunt’s daughter is my cousin.'],
    ['Keadaan diri','Gunakan be atau feel sebelum kata sifat. Thirsty berarti haus, hungry berarti lapar, dan tired berarti lelah.','I feel thirsty after my run.'],
    ['Benda di rumah','Ingat benda lewat fungsinya. Fridge menjaga makanan tetap dingin, wardrobe menyimpan pakaian, dan mirror memantulkan bayangan.','I keep my jackets in the wardrobe.']
  ]
},`
01|My mother’s sister is my ___.|niece/aunt/cousin/grandmother|B|Aunt berarti bibi, yaitu saudara perempuan dari ayah atau ibu.
02|I need a glass of water. I’m very ___.|hungry/angry/sleepy/thirsty|D|Kebutuhan akan air menunjukkan rasa haus, yaitu thirsty.
03|Put the milk in the ___ to keep it cold.|fridge/sink/oven/cupboard|A|Fridge adalah lemari pendingin. Petunjuknya adalah keep it cold.
04|My uncle’s son is my ___.|brother/nephew/cousin/father|C|Anak paman atau bibi disebut cousin, yaitu sepupu.
05|What do you wear on your hands in cold weather?|Boots/Gloves/Socks/Scarves|B|Gloves adalah sarung tangan. Socks dipakai di kaki.
06|I checked my hair in the ___ before leaving.|mirror/pillow/carpet/towel|A|Mirror berarti cermin untuk melihat bayangan diri.
07|My head hurts. I have a ___.|cold/backache/toothache/headache|D|Kata head menunjukkan bagian tubuh dan ache berarti rasa sakit.
08|Your friend has just passed an exam. What do you say?|Get well soon!/Sleep well!/Well done!/Excuse me!|C|Well done digunakan untuk memuji pencapaian seseorang.
09|We need a ___ to cut this loaf of bread.|spoon/knife/cup/plate|B|Kata cut menunjukkan alat pemotong, yaitu knife.
10|She hangs her dresses in a ___.|wardrobe/bathtub/stove/pillowcase|A|Wardrobe adalah lemari pakaian. Hang berarti menggantung.
`);

addPack({
  id:'parts',cat:'grammar',title:'Parts of Speech',level:'Pemula',minutes:5,icon:'type',
  book:5,ref:'Parts of Speech · hlm. 1–3',intro:'Kenali kelas kata dari perannya di dalam kalimat.',
  notes:[
    ['Benda dan penggantinya','Noun menamai orang, benda, tempat, atau gagasan. Pronoun menggantikan noun agar tidak perlu diulang.','Nina lost her keys. She found them later.'],
    ['Tindakan dan penjelas','Verb menyatakan tindakan atau keadaan. Adjective menjelaskan noun, sedangkan adverb dapat menjelaskan verb, adjective, atau adverb lain.','The quiet student speaks clearly.'],
    ['Hubungan antarkata','Preposition seperti under menunjukkan hubungan tempat, waktu, atau arah. Conjunction seperti because menghubungkan bagian kalimat.','We sat under a tree because it was hot.']
  ]
},`
01|Which word is a noun in “Birds sing loudly”?|sing/loudly/Birds|C|Birds menamai hewan yang menjadi subjek kalimat.
02|In “She knows Riko”, what is “She”?|Pronoun/Verb/Adjective/Adverb|A|She adalah kata ganti yang menggantikan nama seseorang.
03|Which word describes the noun in “a narrow street”?|a/narrow/street|B|Narrow menjelaskan sifat street sehingga berfungsi sebagai adjective.
04|Which word is the verb in “The children laugh together”?|The/children/together/laugh|D|Laugh menyatakan tindakan yang dilakukan children.
05|“He spoke softly.” Which word is an adverb?|He/spoke/softly|C|Softly menjelaskan cara seseorang berbicara.
06|The keys are “under” the chair. What is “under”?|Preposition/Noun/Pronoun/Verb|A|Under menunjukkan hubungan posisi antara kunci dan kursi.
07|“Tea or coffee?” What is the role of “or”?|Adjective/Conjunction/Preposition/Noun|B|Or menghubungkan dua alternatif yang setara.
08|“Wow! That is beautiful.” What is “Wow”?|Verb/Adverb/Noun/Interjection|D|Wow adalah seruan yang menunjukkan rasa kagum.
09|In “They water the plants”, what is “water”?|Adjective/Noun/Verb/Pronoun|C|Di sini water berarti menyiram sehingga berfungsi sebagai verb.
10|“An extremely cold day.” Which word modifies “cold”?|extremely/day/An|A|Extremely adalah adverb yang memperkuat arti kata sifat cold.
`);

addPack({
  id:'tenses',cat:'grammar',title:'Past, Present & Future',level:'Menengah',minutes:7,icon:'clock-3',
  book:5,ref:'Tenses · hlm. 6–11',intro:'Bedakan kejadian yang sudah selesai, masih berlangsung, atau akan terjadi dengan melihat garis waktunya.',
  notes:[
    ['Kejadian selesai','Jika waktunya sudah lewat dan jelas, gunakan simple past. Untuk pertanyaan, pasangkan did dengan bentuk dasar.','I saw her yesterday. Did you see her too?'],
    ['Sedang berlangsung','Gunakan be + verb-ing. Pilih am, is, are untuk masa kini dan was, were untuk waktu lampau.','They were cooking when I called.'],
    ['Sebelum batas waktu','Have atau has + V3 menghubungkan masa lalu ke sekarang. Had + V3 menandai kejadian lebih awal di masa lalu, dan will have + V3 untuk kejadian yang akan selesai sebelum batas di masa depan.','By Friday, we will have finished the project.']
  ]
},`
01|Last night, we ___ a documentary.|watch/watched/are watching/will watch|B|Last night menandai kejadian selesai di masa lalu. Watch menjadi watched.
02|Listen! Someone ___ at the door right now.|knocks/knocked/has knocked/is knocking|D|Right now menunjukkan aksi yang sedang terjadi. Someone memakai is.
03|They ___ here since 2020 and still love it.|have lived/live/will live/are living|A|Since dan konteks masih tinggal di sini menunjukkan present perfect.
04|When I arrived yesterday, the train ___ already ___.|will … leave/is … leaving/had … left/does … leave|C|Kereta berangkat sebelum saya datang. Gunakan had + V3.
05|At eight last night, I ___ dinner when the lights went out.|am cooking/was cooking/cook/have cooked|B|Kegiatan yang sedang berlangsung saat terputus peristiwa lain memakai past continuous.
06|I promise I ___ you tomorrow.|called/had called/am calling yesterday/will call|D|Will + bentuk dasar dapat dipakai untuk menyatakan janji masa depan.
07|Did you ___ the email this morning?|send/sent/sending/sends|A|Sesudah did, kata kerja kembali ke bentuk dasar send.
08|By this time next month, she ___ all six units.|finished/has finished/will have finished/finishes yesterday|C|Future perfect menandai kegiatan yang sudah selesai pada suatu batas waktu mendatang.
09|We ___ for an hour and we are still waiting.|waited yesterday/have been waiting/will wait/had waited|B|Durasi yang masih berlanjut hingga sekarang cocok dengan have been + verb-ing.
10|At this time tomorrow, I ___ over Bali on my way home.|flew/was flying/have flown/will be flying|D|Future continuous menunjukkan kegiatan yang sedang berlangsung pada waktu tertentu di masa depan.
`);

addPack({
  id:'idioms',cat:'vocab',title:'Idioms for Learning',level:'Lanjutan',minutes:7,icon:'message-square-text',
  book:8,ref:'Advanced · Unit 23, Learning',intro:'Gunakan idiom tentang tujuan, kemajuan, dan ingatan saat bercerita tentang proses belajarmu.',
  notes:[
    ['Menetapkan tujuan','Set your sights on berarti membidik sebuah tujuan. On track berarti berada di jalur yang tepat untuk mencapainya.','She has set her sights on a scholarship.'],
    ['Membicarakan kemajuan','In leaps and bounds menggambarkan kemajuan pesat. Have ground to make up berarti masih perlu mengejar ketertinggalan.','His reading improved in leaps and bounds.'],
    ['Mengingat sesuatu','Learn by heart berarti menghafal. Jog someone’s memory berarti membantu seseorang mengingat sesuatu.','The photo jogged my memory.']
  ]
},`
01|I’ve “set my sights on” a place at university. What have I done?|Forgotten a deadline/Chosen a goal/Changed schools/Completed a degree|B|Set your sights on berarti menetapkan sesuatu sebagai sasaran.
02|The essay is not “up to scratch” yet. It is ___.|too long/already published/below the required standard/full of drawings|C|Not up to scratch berarti belum memenuhi standar yang diharapkan.
03|She studies late and wakes up early. She is “burning the candle at both ends”. What does she lack?|Rest/Books/Interest/Teachers|A|Idiom ini menggambarkan aktivitas sampai larut dan mulai lagi pagi-pagi sehingga kurang istirahat.
04|His English improved “in leaps and bounds”. How did it change?|By chance/Very slowly/Only slightly/Very rapidly|D|In leaps and bounds berarti berkembang dengan pesat.
05|We’re “on track” to graduate in June. We are ___.|lost/likely to meet our goal/behind schedule/changing plans|B|On track berarti perkembangan sesuai rencana.
06|After missing two weeks, I have “a lot of ground to make up”. I need to ___.|buy land/start teaching/catch up/take a holiday|C|Ground to make up merujuk pada ketertinggalan yang perlu dikejar.
07|The team worked “round the clock”. How often did they work?|Day and night/Once a week/Only at noon/Every weekend|A|Round the clock bermakna sepanjang waktu.
08|I know this poem “by heart”. I can ___.|draw it/translate it/sell it/recite it from memory|D|By heart berarti hafal tanpa melihat teks.
09|Arif has “a memory like a sieve”. What is he like?|Curious/Forgetful/Confident/Patient|B|Sieve berarti saringan. Idiom ini menggambarkan orang yang mudah lupa.
10|Can this picture “jog your memory”? Can it help you ___?|run faster/sleep better/remember something/write neatly|C|Jog your memory berarti memicu ingatan dengan bantuan petunjuk.
`);

addPack({
  id:'affixes',cat:'vocab',title:'Prefixes & Suffixes',level:'Menengah',minutes:6,icon:'languages',
  book:9,ref:'Vocabulary Review · All About Prefixes & All About Suffixes',
  intro:'Gunakan potongan kata di awal dan akhir untuk menebak arti dan kelas kata baru.',
  notes:[
    ['Awalan','Re- sering berarti kembali, pre- berarti sebelum, dan mis- menunjukkan kekeliruan.','Read it again → reread it.'],
    ['Makna berlawanan','Un-, dis-, dan im- dapat membalik arti kata. Pelajari bentuk yang lazim sebagai pasangan.','Fair / unfair. Possible / impossible.'],
    ['Akhiran','-ness sering membentuk kata benda dan -less berarti tanpa. Akhiran -ly sering mengubah adjective menjadi adverb.','Kindness matters. Speak kindly.']
  ]
},`
01|Which word means “write again”?|Prewrite/Rewrite/Writer/Written|B|Awalan re- menunjukkan pengulangan.
02|An “unfair” rule is ___.|not fair/very fair/fair again/always fair|A|Un- membalik arti fair.
03|A “preview” lets you see something ___.|too late/incorrectly/before its release/twice a day|C|Pre- berarti sebelum.
04|If you “misunderstand” a question, you understand it ___.|early/quickly/completely/incorrectly|D|Mis- menandakan adanya kesalahan.
05|Which word is a noun formed from “kind”?|Kindly/Kindness/Kinder/Kindest|B|Akhiran -ness membentuk nomina abstrak dari kata sifat kind.
06|A “careless” mistake shows a lack of ___.|care/time/luck/energy|A|Akhiran -less berarti tanpa atau kurang.
07|Which word means “not possible”?|Unpossible/Dispossible/Impossible/Mispossible|C|Bentuk baku untuk lawan kata possible adalah impossible.
08|They completed the work “quietly”. Which ending forms the adverb here?|-er/-ful/-ness/-ly|D|Penambahan -ly pada quiet menghasilkan adverb quietly.
09|A “bilingual” speaker can use ___ languages.|one/two/three/four|B|Bi- dalam bilingual berarti dua.
10|If two people “disagree”, they ___.|have different opinions/agree again/never speak/arrive early|A|Dis- membalik makna agree sehingga kedua orang berbeda pendapat.
`);

addPack({
  id:'itp-structure', track:'itp', mini:true, cat:'toefl', title:'Tes mini Structure',
  level:'Menengah', minutes:2, icon:'pen-line', lesson:'present',
  ref:'Soal orisinal RUNG', intro:'Pilih bentuk kata kerja yang melengkapi kalimat. Coba tiga soal sebelum lanjut belajar grammar.',
  notes:[
    ['Temukan subjek utama','Abaikan sejenak frasa yang diawali of. Kata sebelum frasa itu menentukan bentuk kata kerja.','The price of the tickets includes lunch.'],
    ['Cari penanda waktu','Yesterday atau last week menunjukkan kejadian yang sudah selesai. Gunakan bentuk lampau.','The class ended early yesterday.'],
    ['Kenali kalimat pasif','Jika subjek menerima tindakan, gunakan be dan past participle. Sesuaikan be dengan subjek dan waktu.','The reports are checked every Friday.'],
  ]
},`
01|The list of required textbooks ___ on the department website every semester.|appear/appears/appearing/to appear|B|Subjek utamanya the list, bentuk tunggal. Of required textbooks hanya menjelaskan isi daftar. Untuk kebiasaan tiap semester, gunakan appears.
02|The research team ___ its final report to the dean last Friday.|submits/submitting/has submitted/submitted|D|Last Friday menunjukkan waktu lampau yang sudah selesai. Gunakan simple past, yaitu submitted.
03|The laboratory windows ___ by the maintenance team every Monday.|are cleaned/cleans/is cleaning/cleaning|A|Windows berbentuk jamak dan menerima tindakan. Every Monday menandakan rutinitas, sehingga bentuk pasifnya are cleaned.
`);
