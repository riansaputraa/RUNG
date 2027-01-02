import chapters from './pronunciation.json' with {type:'json'};

const sample=(lesson,number,accent='us')=>{
  const [text,ipa,meaning,ukIpa]=chapters.find(chapter=>chapter.id===lesson).samples[number-1];
  return {
    lesson,text,meaning,ipa:accent==='uk'&&ukIpa?ukIpa:ipa,accent,
    src:`./assets/pron-${lesson}-${number}-${accent}.mp3`
  };
};

const words=(id,lesson,number,accent,options,answer,why)=>
  ({id,clip:sample(lesson,number,accent),prompt:'Kata mana yang kamu dengar?',options,answer,why});
const choice=(id,lesson,number,accent,prompt,options,answer,why)=>
  ({id,clip:sample(lesson,number,accent),prompt,options,answer,why});
const shipSheep=['ship','sheep'], thinTin=['thin','tin'], lateLight=['late','light'];
const sEndings=['/s/','/z/','/ɪz/'], edEndings=['/t/','/d/','/ɪd/'];

const groups=[
  ['sounds','Pasangan bunyi','Dasar','Vokal, diftong, dan konsonan yang mudah tertukar',[
    words('ship-us','vowels',1,'us',shipSheep,0,'Ship memakai /ɪ/. Dengarkan vokal yang lebih rileks di antara /ʃ/ dan /p/.'),
    words('sheep-uk','vowels',2,'uk',shipSheep,1,'Sheep memakai /iː/. Posisi lidah lebih tinggi daripada pada ship.'),
    words('thin-uk','consonants',1,'uk',thinTin,0,'Thin dimulai dengan aliran udara /θ/. Tin dimulai dengan letupan /t/.'),
    words('tin-us','consonants',2,'us',thinTin,1,'Dengarkan penutupan dan letupan /t/ di awal tin.'),
    words('late-us','diphthongs',1,'us',lateLight,0,'Late memakai /eɪ/. Bukaan awalnya lebih kecil dibandingkan /aɪ/ pada light.'),
    words('light-uk','diphthongs',2,'uk',lateLight,1,'Light memakai /aɪ/. Dengarkan perubahan dari posisi awal yang lebih terbuka.'),
  ]],
  ['endings','Akhiran -s dan -ed','Menengah','Bedakan bunyi akhir dan suku kata tambahan',[
    ...[
      ['walks',1,'uk',sEndings,0,'Walks berakhir dengan /s/ setelah bunyi /k/ yang tak bersuara.'],
      ['plays',2,'us',sEndings,1,'Plays berakhir dengan /z/ setelah diftong bersuara /eɪ/.'],
      ['watches',3,'uk',sEndings,2,'Watches mendapat satu suku kata tambahan /ɪz/ setelah /tʃ/.'],
      ['walked',4,'us',edEndings,0,'Walked berakhir dengan /t/ setelah /k/. Akhirannya tidak menambah suku kata.'],
      ['played',5,'uk',edEndings,1,'Played berakhir dengan /d/ setelah /eɪ/.'],
      ['wanted',6,'us',edEndings,2,'Wanted mendapat suku kata tambahan /ɪd/ setelah /t/.'],
    ].map(([id,n,accent,options,answer,why])=>choice(id,'endings',n,accent,'Bunyi akhiran apa yang kamu dengar?',options,answer,why)),
  ]],
  ['stress','Tekanan dan ritme','Menengah','Temukan suku kata kuat dan kata yang membawa informasi',[
    choice('about','stress',1,'us','Suku kata mana yang bertekanan utama?', ['Pertama','Kedua'],1,'About terdengar /əˈbaʊt/. Tekanan jatuh pada /baʊt/.'),
    choice('banana','stress',2,'uk','Berapa suku kata yang terdengar?', ['Dua','Tiga','Empat'],1,'Banana terdiri dari tiga suku kata dengan tekanan utama pada suku kata kedua.'),
    choice('tuesday','rhythm',1,'uk','Hari apa yang disebut dalam rekaman?', ['Monday','Tuesday','Thursday'],1,'Yang terdengar adalah Tuesday. Setelah latihan, coba beri tekanan pada nama hari ketika membetulkan jadwal.'),
    choice('green','rhythm',2,'us','Warna apa yang disebut dalam rekaman?', ['green','grey','cream'],0,'Yang terdengar adalah green. Coba tirukan sambil menonjolkan warna untuk membetulkan pilihan.'),
  ]],
  ['connected','Intonasi dan ujaran bersambung','Lanjut','Kenali maksud kalimat dan kata dalam satu aliran ujaran',[
    choice('check','intonation',1,'us','Apa yang sedang dilakukan penutur?', ['Mengecek hari pertemuan','Menyatakan hari pertemuan'],0,'Bentuk Are we meeting …? meminta konfirmasi. Dengarkan gerak nada penutur itu.'),
    choice('confirm','intonation',2,'uk','Apa yang sedang dilakukan penutur?', ['Mengecek hari pertemuan','Menyatakan hari pertemuan'],1,'Bentuk We’re meeting … menyampaikan informasi. Pola nada bisa berbeda menurut konteks.'),
    choice('pick','linking',1,'us','Urutan kata apa yang kamu dengar?', ['pick it up','pack it up','pick it out'],0,'Yang terdengar adalah pick it up. Coba ikuti aliran konsonan menuju vokal berikutnya.'),
    choice('turn','linking',2,'uk','Urutan kata apa yang kamu dengar?', ['turn the light','turn on the light','turn off the light'],2,'Yang terdengar adalah turn off the light. Bandingkan batas antarkata saat berlatih pelan dan alami.'),
  ]],
];

export const pronunciationPacks=groups.map(([key,title,level,description,items])=>{
  const id='pron-'+key;
  return {
    id,title:'Pelafalan Beta · '+title,shortTitle:title,level,description,pronunciation:true,segmented:true,
    kind:'Identifikasi bunyi',topic:'Pelafalan',audioKey:id,cat:'vocab',track:'general',
    clips:items.map(item=>item.clip),
    questions:items.map(({id:key,clip,...question},cue)=>({
      ...question,id:id+'-'+key,cue,lesson:'pronunciation'
    }))
  };
});
