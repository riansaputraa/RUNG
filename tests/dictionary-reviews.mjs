import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../rung/dist/'+name,import.meta.url),'utf8');
const source=['lessons','vocab','scenarios','chapter-data','workbook','word-lookup']
  .map(file=>read(file+'.js')).join('\n');
async function load(original){
  const lookup=runInNewContext(source+'\nwordLookup',{
    document:{addEventListener(){}},
    fetch:async name=>({ok:true,json:()=>original&&name.endsWith('/dictionary-reviews.json')
      ? {rows:[]}:JSON.parse(read(name))})
  });
  return lookup.index();
}
const before=await load(true);
const after=await load(false);
const {rows,reviewer,version}=after.reviews;
assert.ok(reviewer&&version);
assert.equal(after.stats.english,before.stats.english);
const covers=new Set(rows.map(r=>r.source+'|'+r.pos));
const expected=new Set(before.data.entries.map(([,pos,,source])=>source+'|'+pos));
for(const pos of ['Phrase','Contoh kalimat'])expected.add('RUNG|'+pos);
for(const pos of ['Noun','Verb','Adjective','Adverb'])expected.add('WordNet|'+pos);
for(let mask=1;mask<=7;mask++){
  const group=['Wikimedia','WikiMatrix','ParaCrawl'].filter((_,i)=>mask&(1<<i)).join(' · ');
  expected.add(group+'|Kolokasi');
}
assert.deepEqual(covers,expected);
const seen=new Set(),errors={};
let checks=0;
const exact=(db,q,pos)=>db.search(q,pos,[],true).hits;
for(const r of rows){
  const label=[r.source,r.en,r.pos,...r.original].join('|');
  assert.ok(!seen.has(label),label);
  seen.add(label);
  const match=({best,row})=>best===r.en&&row.source===r.source&&row.pos===r.pos&&row.synset===r.synset;
  const raw=exact(before,r.en,r.pos).find(h=>match(h)&&h.row.id.join('|')===r.original.join('|'));
  assert.ok(raw,'Cek entri asal '+label);
  assert.ok(r.context&&r.example[0]&&r.example[1],label);
  if(r.example[2])assert.deepEqual(r.example,before.data.examples[r.en.toLowerCase()+'|'+r.original[0]]);
  if(r.status==='corrected'){
    assert.ok(r.reason&&r.issue,label);
    errors[r.issue]=(errors[r.issue]||0)+1;
    if(!r.replacement)assert.notDeepEqual(r.example,before.data.examples[r.en+'|'+r.original[0]]);
  }else{
    assert.equal(r.status,'reviewed');
    assert.equal(r.replacement,undefined);
  }
  const meanings=r.replacement||r.original;
  for(const q of [r.en,...meanings]){
    const hit=exact(after,q,r.pos).find(h=>match(h)&&h.row.review===r);
    assert.ok(hit,'Cek hasil '+label+' untuk '+q);
    assert.deepEqual([...hit.row.id],meanings);
    checks++;
  }
  for(const old of r.original.filter(id=>!meanings.includes(id)&&!raw.row.en.includes(id))){
    assert.ok(!exact(after,old,r.pos).some(h=>h.row.review===r),old);
  }
}
assert.deepEqual(errors,{contoh:3,makna:7,ejaan:1,konteks:7,'kelas kata':5});
for(const [en,id] of [['river bank','tepi sungai'],['bank account','rekening bank'],['lie','berbohong'],
  ['lie','berbaring'],['lie','kebohongan'],['make sense','masuk akal'],['lie in ruins','tinggal puing-puing']]){
  for(const q of [en,id])assert.ok(exact(after,q,'').some(({best,row})=>best===en&&row.id.includes(id)&&row.review),q);
}
for(const [q,wrong] of [['lie down','berbohong'],['bank account','tepi sungai'],['river bank','rekening bank'],
  ['lain','berbohong'],['lied','berbaring'],['million','ribu'],['lie in ruins','berbaring dalam reruntuhan']]){
  assert.ok(!exact(after,q,'').some(({row})=>row.id.includes(wrong)),q);
}
assert.ok(after.search('tinggal puing','Kolokasi').hits.map(n=>after.phrase(n)).some(h=>h.best==='lie in ruins'));
assert.ok(!after.search('berbaring dalam','Kolokasi').hits.map(n=>after.phrase(n)).some(h=>h.best==='lie in ruins'));
assert.ok(exact(after,'bank','').some(({row})=>!row.review));
console.log({senses:rows.length,groups:covers.size,errors,checks,stats:after.stats});
