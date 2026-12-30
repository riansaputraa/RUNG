import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

const ctx=createContext({window:{addEventListener(){}},localStorage:{getItem(){return null}}});
// Public installation without any local previews.
for(const name of ['library','lessons','vocab','recall','scenarios','drill-transfer','drill-bank','drill','lesson-checks','mastery','curriculum']){
  runInContext(readFileSync(new URL('../rung/dist/'+name+'.js',import.meta.url),'utf8'),ctx,{filename:name+'.js'});
}
const {lessons,lessonChecks,mastery,curriculum}=runInContext('({lessons,lessonChecks,mastery,curriculum})',ctx);
const attempt=(order,answers)=>({order,answers});
const evidence=attempts=>mastery.evaluate(attempts,(a,i)=>lessonChecks.resolve(a.order[i]));
const parts=['01','02','03','04','05','06'].map(slot=>'parts-'+slot);
const correct=parts.map(id=>lessonChecks.resolve(id).answer);
const incorrect=correct.map(n=>(n+1)%4);
const five=(n)=>attempt(parts.slice(0,5),correct.slice(0,n).concat(incorrect.slice(n,5)));

test('R25 · semua bab terhubung sekali, lintas tingkat, kembali ke celah awal lalu tuntas',()=>{
  const results=evidence([]);
  const state={results,memory:{},checks:{drafts:{},history:[]}};
  const done={mastered:true,count:5,right:4};
  assert.deepEqual(new Set(curriculum.units.map(s=>s.id)),new Set(lessons.map(l=>l.id)));
  assert.deepEqual(Array.from(curriculum.levels,l=>curriculum.units.filter(s=>s.level===l).length),[5,5,5,5,5]);
  const themes=curriculum.units.flatMap(s=>s.chapters);
  assert.deepEqual(Array.from(themes).sort((a,b)=>a-b),Array.from({length:200},(_,i)=>i+1));
  for(const unit of curriculum.units){
    assert.equal(curriculum.plan(state).target.id,unit.id);
    results.set(unit.id,done);
    state.last=unit.id;
  }
  assert.equal(curriculum.plan(state).mastered,25);
  assert.equal(curriculum.plan(state).target,undefined);
  results.set('phrase',{mastered:false,count:5,right:3});
  assert.equal(curriculum.plan(state).to,'belajar/phrase');
  assert.equal(curriculum.plan(state).action,'Pelajari lagi');
});

test('R25 · tes awal, bacaan, penilaian diri dan draf punya prioritas berbeda',()=>{
  const state={results:evidence([]),memory:{},checks:{drafts:{},history:[]},
    placement:{target:'present',time:10,reason:'practice'}};
  assert.equal(curriculum.plan(state).target.id,'present');
  state.last='sentence';
  state.lastOpenedAt=11;
  assert.equal(curriculum.plan(state).to,'belajar/sentence');
  state.memory['lesson/sentence']={level:0};
  assert.equal(curriculum.plan(state).action,'Pelajari lagi');
  state.memory['lesson/sentence'].level=1;
  assert.equal(curriculum.plan(state).to,'bank/bab/sentence');
  state.checks.drafts['cek-parts']={started:20};
  assert.equal(curriculum.plan(state).to,'latihan/cek-parts');
  assert.equal(curriculum.plan(state).mastered,0);
});

test('25 materi punya lima soal terkait yang bisa dibuka tanpa paket pratinjau',()=>{
  assert.equal(lessons.length,25);
  for(const lesson of lessons){
    const id=lesson.id;
    assert.equal(lessonChecks.get('cek-'+id).lesson,id);
    for(let i=0;i<3;i++){
      const order=lessonChecks.pick(id);
      assert.equal(order.length,5,id);
      assert.equal(new Set(order).size,5,id);
      for(const qid of order){
        const q=lessonChecks.resolve(qid);
        assert.equal(q.lesson,id,qid);
        assert.ok(q.prompt&&q.why&&q.options[q.answer]&&q.source,qid);
        assert.equal(q.options.length,new Set(q.options).size,qid);
        assert.notEqual(q.publication,'review');
      }
    }
  }
});

test('Empat benar dari lima soal berbeda, tanpa mengandalkan skor paket atau draf',()=>{
  assert.equal(evidence([five(3)]).get('parts').mastered,false);
  assert.equal(evidence([five(4)]).get('parts').mastered,true);
  assert.equal(evidence([attempt(parts,correct.slice(0,5))]).get('parts').count,0);
  const four=attempt(parts.slice(0,4),correct.slice(0,4));
  assert.equal(evidence([four,four]).get('parts').mastered,false);
  const mixed=attempt([...four.order,'present-01'],[...four.answers,1]);
  assert.equal(evidence([mixed]).get('parts').count,4);
  assert.equal(evidence([mixed]).get('present').count,1);
  const last=attempt([parts[0]],[incorrect[0]]);
  assert.equal(evidence([last,five(4)]).get('parts').mastered,false);
  assert.equal(evidence([five(4),last]).get('parts').mastered,true);
  assert.equal(evidence([attempt(parts,[...incorrect.slice(0,2),...correct.slice(2)])]).get('parts').right,4);
});

test('Posisi mengikuti materi terakhir, lalu sisa bacaan, latihan, dan keadaan tuntas',()=>{
  const path=lessons.slice(0,4);
  assert.deepEqual(Array.from(path,l=>l.id),['parts','phrase','sentence','present']);
  const state=evidence([]);
  const memory={};
  const plan=(last,drafts={})=>mastery.plan(path,state,memory,drafts,last);
  assert.equal(plan().targetUrl,'belajar/parts');
  assert.equal(plan('present').targetUrl,'belajar/present');
  assert.equal(plan('truth').targetUrl,'belajar/parts');
  memory['lesson/parts']={level:2,due:'2099-01-01'};
  assert.equal(plan('parts').targetUrl,'belajar/phrase');
  assert.equal(plan('parts').mastered,0);
  assert.equal(plan('parts',{'cek-present':{started:12},'cek-parts':{started:10}}).targetUrl,'latihan/cek-present');
  for(const l of path)memory['lesson/'+l.id]={level:1,due:'2099-01-01'};
  assert.equal(plan().targetUrl,'latihan/cek-parts');
  for(const l of path)state.get(l.id).mastered=true;
  assert.equal(plan().done,true);
  assert.equal(plan().mastered,4);
  assert.equal(plan().targetUrl,'belajar/parts');
});
