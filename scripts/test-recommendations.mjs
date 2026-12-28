import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

const ctx=createContext({location:{hostname:'example.org'},window:{addEventListener(){}},localStorage:{getItem(){return null}}});
for(const name of ['library','reading','lessons','vocab','scenarios','drill-transfer','drill-bank','drill','lesson-checks','mastery','listening','mistakes','placement','recommendations']){
  runInContext(readFileSync(new URL('../rung/dist/'+name+'.js',import.meta.url),'utf8'),ctx,{filename:name+'.js'});
}
const {recommendations,lessons,mistakeBook,mastery,placement}=runInContext('({recommendations,lessons,mistakeBook,mastery,placement})',ctx);
const path=lessons.filter(l=>['Grammar','Vocabulary'].includes(l.topic));
const lookup=(a,i)=>mistakeBook.resolve(a.order[i]);
const attempt=(time,order,wrong=[])=>({
  time,order,score:Math.round(100*(order.length-wrong.length)/order.length),
  answers:order.map(id=>{
    const q=mistakeBook.resolve(id)[1];
    return wrong.includes(id)?(q.answer+1)%q.options.length:q.answer;
  })
});
function choices(attempts=[],extra={}){
  const results=mastery.evaluate(attempts,(a,i)=>lookup(a,i)[1]);
  const plan=mastery.plan(path,results,{},{});
  return recommendations.candidates({plan,attempts,lookup,due:{words:0,lessons:[]},drafts:{},track:'general',...extra});
}
const pair=['present-01','daily-words-01'];
const grammar=attempt(50,pair,[pair[0]]);
const vocab=attempt(50,pair,[pair[1]]);
test('Nilai sama menghasilkan latihan berbeda. Kesalahan kata kerja tunggal memperoleh variasi yang sesuai',()=>{
  assert.equal(grammar.score,vocab.score);
  const [step]=choices([grammar]);
  assert.equal(step.lesson,'present');
  assert.equal(step.order[0],'present-01');
  assert.equal(new Set(step.order).size,3);
  assert.equal(step.order[1],'v1/hotel/carry/agreement/habit');
  for(const key of step.order.slice(1)){
    const [,q]=mistakeBook.resolve(key);
    assert.equal(q.lesson,'present');
    assert.equal(q.code,'habit');
  }
  const [other]=choices([vocab]);
  assert.equal(other.lesson,'daily-words');
  assert.deepEqual([...other.order],[pair[1]]);
  const negative=attempt(51,['present-06'],['present-06']);
  assert.equal(choices([negative])[0].focus,undefined);
});
test('Jawaban terkini menghapus saran lama, tanpa mengubah riwayat awal',()=>{
  const history=[grammar];
  const [step]=choices(history);
  const snapshot=JSON.stringify(grammar);
  history.unshift(attempt(80,step.order));
  const [next]=choices(history);
  assert.equal(next.kind,'path');
  assert.notEqual(next.lesson,step.lesson);
  assert.equal(JSON.stringify(grammar),snapshot);
  history.unshift(attempt(100,pair,[pair[0]]));
  assert.equal(choices(history)[0].lesson,step.lesson);
  const passed=attempt(75,['present-02','present-03','present-04','present-05','present-06']);
  assert.ok(!choices([attempt(85,[pair[1]]),passed,grammar]).some(s=>s.kind==='mistake'));
});
test('Tes awal, kesalahan, draf, review dan peta memiliki tujuan yang dapat ditindaklanjuti',()=>{
  const draft=placement.start('general',0);
  draft.answers=draft.order.map((id,i)=>{
    const q=placement.resolve(id);
    return i===0?(q.answer+1)%q.options.length:q.answer;
  });
  const initial=placement.evaluate(draft,'parts');
  initial.time=25;
  const [suggestion]=choices([],{initial});
  assert.equal(suggestion.kind,'placement');
  assert.equal(suggestion.lesson,'present');
  assert.equal(suggestion.order.length,3);
  const due={lessons:['affixes'],words:2};
  // A correct answer on present in the newer mixed session already
  // supersedes the initial result. A vocab-only session leaves it intact.
  assert.ok(!choices([vocab],{initial}).some(s=>s.kind==='placement'));
  const list=choices([attempt(50,[pair[1]],[pair[1]])],{initial,due});
  assert.deepEqual(Array.from(list,s=>s.kind),['mistake','review','cards','placement','path']);
  assert.equal(list[1].url,'belajar/affixes/review');
  assert.equal(list[2].url,'review/kata');
  const drafts={'fokus-present':{pack:'fokus-present',started:10,order:suggestion.order,answers:[1]}};
  assert.equal(choices([],{drafts})[0].url,'latihan/fokus-present');
  assert.equal(choices([])[0].url,'belajar/parts');
  assert.equal(choices([attempt(100,suggestion.order)],{initial})[0].kind,'path');
});
test('Urutan saran mengikuti kebaruan, jalur aktif dan lima sesi terakhir',()=>{
  const missed=attempt(65,['parts-03'],['parts-03']);
  assert.equal(choices([missed,grammar])[0].lesson,'parts');
  const recent=[5,4,3,2,1].map(n=>attempt(70+n,[pair[1]]));
  assert.equal(choices([...recent,grammar])[0].kind,'path');
  const foreign=attempt(100,['check/v1/charts/01'],['check/v1/charts/01']);
  assert.equal(choices([foreign])[0].kind,'path');
  assert.equal(choices([foreign],{afterResult:true})[0].lesson,'charts');
  const audio=attempt(110,['listen-plans-01'],['listen-plans-01']);
  assert.equal(choices([audio])[0].lesson,'listening');
});
