import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

const ctx=createContext({location:{hostname:'example.org'},window:{addEventListener(){}},localStorage:{getItem(){return null}}});
for(const file of ['library','reading','lessons','vocab','scenarios','drill-transfer','drill-bank','drill','lesson-checks','mastery','placement']){
  runInContext(readFileSync(new URL('../rung/dist/'+file+'.js',import.meta.url),'utf8'),ctx,{filename:file+'.js'});
}
const {placement,lessons,mastery}=runInContext('({placement,lessons,mastery})',ctx);

test('Setiap jalur memakai dua versi tes tanpa soal pratinjau atau pengulangan antarversi',()=>{
  for(const [track,skills] of Object.entries(placement.tracks)){
    const seen=new Set();
    for(let round=0;round<2;round++){
      const draft=placement.start(track,round);
      assert.equal(draft.order.length,6);
      const counts=new Map();
      for(const id of draft.order){
        assert.ok(!seen.has(id),id);
        seen.add(id);
        const q=placement.resolve(id);
        assert.ok(q&&q.id===id&&q.prompt&&q.options[q.answer]&&q.why,id);
        assert.equal(new Set(q.options).size,q.options.length);
        assert.ok(!q.publication||q.publication==='original',id);
        assert.ok(!q.tracks||q.tracks.includes(track),id);
        assert.ok(lessons.some(l=>l.id===q.lesson));
        counts.set(q.lesson,(counts.get(q.lesson)||0)+1);
      }
      assert.equal(counts.size,3);
      for(const skill of skills)assert.equal(counts.get(skill),2);
    }
  }
});
function evaluate(pattern,track='general',round=0){
  const draft=placement.start(track,round);
  draft.answers=draft.order.map((id,i)=>{
    const q=placement.resolve(id);
    return pattern[i]==='-'?null:pattern[i]==='1'?q.answer:(q.answer+1)%q.options.length;
  });
  return placement.evaluate(draft,'parts');
}
test('Jawaban benar sama banyak, saran mengikuti keterampilan yang berbeda',()=>{
  assert.equal(evaluate('001111').target,'present');
  assert.equal(evaluate('110011').target,'daily-words');
  assert.equal(evaluate('111100').target,'context');
  for(const [track,skills] of Object.entries(placement.tracks)){
    for(const round of [0,1]){
      for(const [i,pattern] of ['011111','110111','111101'].entries()){
        const result=evaluate(pattern,track,round);
        assert.equal(result.target,skills[i]);
        assert.equal(result.results[i].right,1);
        assert.equal(result.results[i].answered,2);
      }
    }
  }
  const tie=evaluate('000011');
  assert.equal(tie.target,'present');
  assert.equal(tie.reason,'tie');
});
test('Lewati soal tidak dihitung salah. Data terbatas dan hasil sempurna memakai posisi peta',()=>{
  const partial=evaluate('0-11--');
  assert.equal(partial.target,'parts');
  assert.equal(partial.reason,'limited');
  assert.equal(partial.results[0].answered,1);
  assert.equal(partial.results[2].answered,0);
  assert.equal(evaluate('------').reason,'limited');
  assert.equal(evaluate('------').target,'parts');
  assert.equal(evaluate('0-1101').target,'context');
  assert.equal(evaluate('111111').reason,'clear');
  assert.equal(evaluate('111111').target,'parts');
  assert.throws(()=>placement.evaluate(placement.start('general',0),'parts'),/belum selesai/);
});
test('Saran awal tidak menghapus posisi baca, draf cek atau bukti penguasaan',()=>{
  const path=lessons.filter(l=>['Grammar','Vocabulary'].includes(l.topic));
  const results=mastery.evaluate([],()=>null);
  const plan=(last,drafts={})=>mastery.plan(path,results,{},drafts,last,'context');
  assert.equal(plan().target.lesson.id,'context');
  assert.equal(plan().read,0);
  assert.equal(plan().mastered,0);
  assert.equal(plan().started,false);
  assert.equal(plan('phrase').target.lesson.id,'phrase');
  assert.equal(plan(null,{'cek-parts':{started:15}}).targetUrl,'latihan/cek-parts');
  results.get('context').mastered=true;
  assert.equal(plan().target.lesson.id,'parts');
});
