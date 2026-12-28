import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../rung/dist/'+name,import.meta.url),'utf8');
const source=['lessons','vocab','scenarios','chapter-data','workbook','word-lookup']
  .map(name=>read(name+'.js')).join('\n');
const corpus=JSON.parse(read('assets/collocations.json'));
function dictionary(online){
  return runInNewContext(source+'\nwordLookup',{
    document:{addEventListener(){}},
    fetch:async name=>name.endsWith('/collocations.json')
      ? {ok:online,json:()=>corpus}
      : {ok:true,json:()=>JSON.parse(read(name))}
  });
}
const base=await dictionary(false).index();
assert.equal(base.stats.collocations,0);
assert.ok(!base.classes.includes('Kolokasi'));
assert.equal(base.search('heavy rain','',[],true).hits[0].row.id[0],'hujan deras');
const lookup=dictionary(true);
const {search,suggest,stats,classes,phrase,data,reviews}=await lookup.index();
const corrected=new Map(reviews.rows.filter(r=>r.pos==='Kolokasi'&&r.replacement).map(r=>[r.en,r]));
assert.ok(classes.includes('Kolokasi'));
assert.equal(stats.english,base.stats.english+corpus.rows.length);
assert.equal(stats.forms,base.stats.forms);
assert.equal(stats.phrases,base.stats.phrases+corpus.rows.length);
assert.ok(stats.english>=250000);
assert.equal(stats.collocations,corpus.reverse.length);
assert.equal(stats.collocations,new Set(corpus.reverse).size);
const reviewed=readFileSync(new URL('../scripts/dictionary-senses.txt',import.meta.url),'utf8')
  .split(/\r?\n/).filter(line=>line&&!line.startsWith('#'));
for(const line of reviewed){
  const [en,pos,id,example,translation]=line.split('|');
  for(const q of [en,id]){
    assert.ok(search(q,pos,[],true).hits.some(({best,row})=>
      best===en&&row.source==='RUNG'&&row.id.includes(id)),line);
  }
  assert.deepEqual(data.examples[en+'|'+id], [example,translation],line);
}
let priorEn='',priorId='',multi=0;
for(let i=0;i<corpus.rows.length;i++){
  const [en,id,mask,c]=corpus.rows[i];
  const rev=corpus.rows[corpus.reverse[i]][1];
  assert.ok(priorEn<en && priorId<=rev,en);
  priorEn=en;
  priorId=rev;
  for(const term of [en,id])assert.match(term,/^[a-z]+( [a-z]+){1,2}$/);
  assert.notEqual(en,id);
  assert.ok(Number.isInteger(mask)&&mask>=1&&mask<=7);
  const extra=!!(mask & (mask-1));
  if(extra)multi++;
  assert.ok(Number.isInteger(c)&&c<=32&&c>=(extra?2:3),en);
  const fix=corrected.get(en);
  if(fix)assert.deepEqual(fix.original,[id]);
  const meaning=fix?.replacement[0]||id;
  for(const q of [en,meaning]){
    const {hits,exact}=search(q,'Kolokasi',[],true);
    assert.ok(exact && hits.some(({best,row})=>best===en&&row.id[0]===meaning&&row.contexts===c),q);
  }
}
// Independent regression examples, separate from the full index round trip.
for(const [en,id] of [
  ['heavy rain','hujan deras'],['made a decision','mengambil keputusan'],
  ['makes sense','masuk akal'],['background information','informasi latar belakang'],
  ['summer vacation','liburan musim panas'],['high school','sekolah menengah atas'],
  ['charge a fee','mengenakan biaya'],['strong coffee','kopi kental'],
  ['travel insurance','asuransi perjalanan'],['customer satisfaction','kepuasan pelanggan'],
  ['personal experience','pengalaman pribadi'],['national team','tim nasional'],
  ['diplomatic relations','hubungan diplomatik']
]){
  assert.ok(search(en,'',[],true).hits.some(({row})=>row.id.includes(id)),en);
}
for(const [q,wrong] of [['heavy rain','peri'],['make sense','menggunggung'],['summer vacation','liburan musim'],
  ['old girl','gadis berusia'],['background information','informasi latar']]){
  assert.ok(!search(q,'',[],true).hits.some(({row})=>row.id.includes(wrong)),q);
}
assert.equal(search('  PENGALAMAN   PRIBADI ','Kolokasi',[],true).hits[0].best,'personal experience');
assert.ok(suggest('personal experence','Kolokasi').includes('personal experience'));
assert.equal(search('personal experience','Verb',[],true).exact,0);
assert.equal(search('personal experience','',[{en:'personal experience',id:'catatan saya'}],true).hits[0].row.source,'Pribadi');
for(const q of ['perso','pelan','customer']){
  const {hits}=search(q,'Kolokasi');
  const expected=corpus.rows.filter(([en,id])=>en.startsWith(q)||id.startsWith(q));
  const names=hits.map(hit=>(typeof hit==='number'?phrase(hit):hit).best);
  assert.deepEqual(Array.from(names).sort(),expected.map(r=>r[0]));
}
console.log(stats,reviewed.length,'contoh per arti,',stats.collocations*2,'pencarian kolokasi dua arah,',multi,'pasangan dari beberapa korpus.');
