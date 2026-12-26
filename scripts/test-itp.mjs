import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {empty,mergeProgress} from '../src/account/progress.mjs';

const root=new URL('../rung/dist/',import.meta.url);
const source=['listening','structure','reading','cues','exam'].map(n=>
  readFileSync(new URL('itp-'+n+'.js',root),'utf8')).join('\n');
const {itpExam:e,itpCues:cues}=runInNewContext(source+'\n({itpExam,itpCues})');
const start=1000000000;
const store=()=>({draft:e.begin(start),history:[]});

test('ITP 01 berisi 140 soal, tiga bagian, 115 menit dan kunci lengkap',()=>{
  assert.equal(e.items.length,140);
  assert.equal(new Set(e.items.map(row=>row.id)).size,140);
  assert.deepEqual(Array.from(e.sections,s=>[s.count,s.minutes]),[[50,35],[40,25],[50,55]]);
  assert.equal(e.sections.reduce((n,s)=>n+s.minutes,0),115);
  for(const q of e.items){
    assert.equal(q.options.length,4,q.id);
    assert.equal(new Set(q.options).size,4,q.id);
    assert.ok(q.options.every(v=>v.trim())&&q.prompt&&q.options[q.answer]&&q.why.length>20,q.id);
    if(q.part==='Written Expression')assert.equal(q.prompt.match(/\[/g).length,4);
    if(q.part==='Structure')assert.ok(q.prompt.includes('____'));
  }
  const groups=Object.groupBy(e.items,q=>q.part);
  assert.deepEqual(Object.values(groups).map(rows=>rows.length),[30,8,12,15,25,10,10,10,10,10]);
  assert.equal(new Set(e.items.slice(90).map(q=>q.passage.title)).size,5);
  assert.equal(e.items[0].options[e.items[0].answer],'On Thursday morning.');
  assert.equal(e.items[50].options[e.items[50].answer],'covered');
  assert.equal(e.items[65].options[e.items[65].answer],'are');
  assert.match(e.items[139].options[e.items[139].answer],/other evidence/);
});

test('50 batas rekaman berurutan dan hanya soal yang sudah dimulai dapat dibuka',()=>{
  assert.ok(statSync(new URL('assets/itp-01.mp3',root)).size>1e7);
  assert.equal(cues.length,50);
  const {draft:d}=store();
  for(const [i,[begin,end]] of cues.entries()){
    const now=start+Math.round(begin*1000);
    assert.ok(begin<end&&end+8<(cues[i+1]?.[0]??2100));
    assert.ok(e.items[i].transcript.length>0);
    assert.equal(e.live(d,now),i);
    assert.equal(e.canVisit(d,i,now),true);
    assert.equal(e.canVisit(d,i+1,now),false);
    assert.equal(e.canVisit(d,0,now),true);
  }
});

test('Jam yang terlewat tetap dihitung dan penutupan berulang hanya mencatat satu hasil',()=>{
  const state=store(),d=state.draft;
  assert.equal(e.respond(d,0,1,start),true);
  assert.equal(e.respond(d,1,0,start),false);
  assert.equal(e.respond(d,0,2,d.end),false);
  assert.equal(e.advance(state,start+2100001),true);
  assert.equal(d.end,start+3600000);
  assert.equal(e.canVisit(d,49,start+2200000),false);
  assert.equal(e.respond(d,50,5,start+2200000),false);
  const late=JSON.parse(JSON.stringify(state));
  e.advance(late,start+8000000);
  assert.equal(late.draft,null);
  const h=late.history[0];
  assert.equal(h.time,start+6900000);
  assert.deepEqual(h.timeouts,[0,1,2]);
  assert.equal(e.stats(h,0).right,1);
  assert.equal(e.stats(h,0).blank,49);
  assert.equal(e.advance(late,start+9000000),false);
  late.draft=structuredClone(h);
  e.advance(late,start+9000001);
  assert.equal(late.history.length,1);
});
test('Gabung dua perangkat mempertahankan jawaban dan batas waktu, hasil menutup draf',()=>{
  const base=empty();
  base.learn.itpExam=store();
  const a=structuredClone(base),b=structuredClone(base);
  const x=a.learn.itpExam.draft,y=b.learn.itpExam.draft;
  x.answers[0]=2;
  y.answers[1]=3;
  y.end+=100;
  y.flags.push(1);
  const merged=mergeProgress(base,a,b).learn.itpExam.draft;
  assert.equal(merged.end,x.end);
  assert.deepEqual(merged.answers.slice(0,2),[2,3]);
  assert.deepEqual(merged.flags,[1]);
  e.advance(b.learn.itpExam,start+8000000);
  const final=mergeProgress(base,a,b).learn.itpExam;
  assert.equal(final.history.length,1);
  assert.equal(final.draft,null);
});
