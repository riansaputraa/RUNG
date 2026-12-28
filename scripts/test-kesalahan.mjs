import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

function load(hostname){
  const ctx=createContext({location:{hostname},window:{addEventListener(){}},localStorage:{getItem(){return null}}});
  for(const name of ['library','reading','lessons','vocab','scenarios','drill-transfer','drill-bank','drill','lesson-checks','listening','mistakes']){
    const source=readFileSync(new URL('../rung/dist/'+name+'.js',import.meta.url),'utf8');
    runInContext(source,ctx,{filename:name+'.js'});
  }
  return runInContext('({mistakeBook,lessonChecks,drillBank,drilling})',ctx);
}
const {mistakeBook,lessonChecks,drillBank,drilling}=load('localhost');
const qid='present-01';
const resolve=(a,i)=>mistakeBook.resolve(a.order[i]);
function result(time,selected){
  return {pack:mistakeBook.id,order:[qid],answers:[selected],time};
}
test('Satu ID menyimpan semua percobaan, keluar setelah benar dan masuk lagi bila salah',()=>{
  const history=[result(2,2),result(1,0)];
  const before=JSON.stringify(history);
  const list=mistakeBook.collect(history,resolve);
  assert.equal(list.length,1);
  assert.equal(list[0].wrong,2);
  assert.equal(list[0].fixed,false);
  assert.deepEqual(Array.from(list[0].tries,t=>t.selected),[2,0]);
  assert.equal(JSON.stringify(history),before);
  history.unshift(result(3,1));
  const fixed=mistakeBook.collect(history,resolve);
  assert.equal(fixed[0].fixed,true);
  assert.equal(fixed[0].tries.length,3);
  assert.equal(fixed[0].tries[2].time,1);
  history.unshift(result(4,3));
  const latest=mistakeBook.collect(history,resolve);
  assert.equal(latest.length,1);
  assert.equal(latest[0].wrong,3);
  assert.equal(latest[0].tries.length,4);
  assert.equal(latest[0].fixed,false);
});
test('Riwayat kosong, semua benar dan draf belum selesai tidak masuk buku',()=>{
  assert.equal(mistakeBook.collect([],resolve).length,0);
  assert.equal(mistakeBook.collect([result(3,1),{order:[qid],answers:[]}],resolve).length,0);
});
test('ID latihan ulang memulihkan soal asli dan bacaan tanpa membuka pratinjau publik',()=>{
  const [p,q]=mistakeBook.resolve('tourism-01');
  assert.ok(p.passage.length);
  assert.equal(p.questions.find(item=>item.id===q.id),q);
  assert.equal(load('rung.example').mistakeBook.resolve(q.id),null);
  const check=lessonChecks.pick('phrase')[0];
  assert.equal(mistakeBook.resolve(check)[1].lesson,'phrase');
  assert.equal(mistakeBook.resolve('tidak-ada'),null);
});
test('Koreksi di buku juga mengubah antrean drilling untuk ID yang sama',()=>{
  const q=drillBank.items.values().next().value;
  const old={pack:'drill',order:[q.id],answers:[(q.answer+1)%4],time:10};
  const retry={pack:mistakeBook.id,order:[q.id],answers:[q.answer],time:20};
  assert.equal(drilling.stats([old]).get(q.id),false);
  assert.equal(drilling.stats([retry,old]).get(q.id),true);
  assert.equal(mistakeBook.collect([retry,old],resolve)[0].fixed,true);
});
