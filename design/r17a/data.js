// Standalone prototype. Read the same public lesson, vocabulary and quiz data as RUNG.
const categories = [
  {id:'grammar', name:'Grammar', icon:'book-open', tone:'purple'},
  {id:'vocab', name:'Vocabulary', icon:'languages', tone:'green'},
  {id:'toefl', name:'TOEFL', icon:'graduation-cap', tone:'orange'},
  {id:'ielts', name:'IELTS', icon:'globe-2', tone:'blue'}
];
const menu = [
  ['beranda','Beranda','house'],['belajar','Belajar','book-open'],['kamus','Kamus','book-a'],
  ['review','Review','history'],['bank','Bank Soal','notebook-pen'],['progres','Progres','chart-column']
];
const symbols = {
  ...icons,
  moon:'<path d="M20.7 14.3A9 9 0 0 1 9.7 3.2 9 9 0 1 0 20.7 14.3Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  volume:'<path d="M11 4 5 9H2v6h3l6 5ZM15 9q3 3 0 6M18 6q6 6 0 12"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  sparkle:'<path d="M10 4q1 9 9 9-8 1-9 9-1-8-8-9 7 0 8-9ZM19 2v6m-3-3h6"/>'
};
const ico=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
const sectionNames=['Verb','Noun','Adjective','Adverb'];
const featured={en:'curious',type:'adjective',id:'ingin tahu',ipa:'ˈkjʊəriəs',example:'Stay curious about the world.',meaning:'Tetaplah ingin tahu tentang dunia.'};
const entries=[
  featured,
  {en:'write',type:'verb',id:'menulis',ipa:'raɪt',example:'I write in my journal every night.',meaning:'Aku menulis di jurnal setiap malam.',forms:['write','wrote','written','writing']},
  {en:'check',type:'verb',id:'memeriksa',ipa:'tʃek',example:'Rani checks the report every morning.',meaning:'Rani memeriksa laporan itu setiap pagi.',forms:['check','checked','checked','checking']},
  {en:'careful',type:'adjective',id:'teliti, berhati-hati',ipa:'ˈkeəfəl',example:'Rani is careful.',meaning:'Rani teliti.'},
  {en:'go',type:'verb',id:'pergi',ipa:'ɡəʊ',example:'We went to the library.',meaning:'Kami pergi ke perpustakaan.',forms:['go','went','gone','going']},
  ...vocabDecks.flatMap(d=>d.cards.map(([en,type,id,example,meaning])=>({en,type,id,example,meaning}))),
  ...chapterData.flatMap(([, ...groups],i)=>groups.flatMap((rows,j)=>rows.map(([id,[en,ipa],...rest])=>({
    id,en,ipa,type:sectionNames[j].toLowerCase(),chapter:i+1,forms:j===0?[en,...rest.map(([word])=>word)]:null
  }))))
];
// The same definition can be taught in several chapters. Keep the richer first entry.
const unique=new Map();
for(const w of entries){
  const key=[w.en,w.type,w.id].join('|').toLowerCase();
  if(!unique.has(key))unique.set(key,w);
  const first=unique.get(key);
  for(const field of ['ipa','chapter','forms','example','meaning'])first[field]??=w[field];
}
const dictionary=[...unique.values()];
const packs=['phrase','sentence','ongoing'];
const state={
  target:15,minutes:8,category:0,query:'write',chapter:1,
  saved:new Set([0,1,3]),done:new Set(['parts']),active:'phrase',
  quiz:null,results:[],reviewed:new Set()
};
