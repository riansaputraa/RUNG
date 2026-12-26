import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const src=readFileSync(new URL('../rung/dist/daily-plan.js',import.meta.url),'utf8');
const plan=runInNewContext(src+'\ndailyPlan');
const today='2026-12-26';
const path=['parts','phrase','present','past','passive'];
const due={lessons:['past','truth'],words:['a','b','c','d']};
const empty={lessons:[],words:[]};
const build=(changes={})=>plan.schedule({
  today,signal:{},minutes:15,rated:new Set(),finished:new Set(),drafts:new Set(),
  dueWords:due.words,options:plan.candidates({path,due}),...changes
});
const ids=p=>Array.from(p.tasks,t=>t.id);

test('Durasi dan target mengikuti jalur. Tanggal opsional mengikuti hari kalender lokal',()=>{
  for(const [track,min,max] of [['itp',310,677],['ibt',1,6],['ielts',1,9],['general',1,100]]){
    const settings=score=>plan.settings(track,{score,minutes:20},today);
    assert.equal(settings(min).score,min);
    assert.equal(settings(max).score,max);
    assert.equal(settings(max+1).score,null);
    assert.equal(settings(min-1).score,null);
    assert.equal(settings(min+.25).score,null);
    assert.equal(settings('').score,null);
    assert.equal(settings('').minutes,15);
    assert.equal(settings('').exam,'');
  }
  assert.equal(plan.settings('ibt',{score:'5.5'},today).score,5.5);
  assert.equal(plan.settings('ielts',{score:'6.5'},today).score,6.5);
  assert.equal(plan.daysUntil('',today),null);
  assert.equal(plan.daysUntil('2026-02-29',today),null);
  assert.equal(plan.daysUntil('2027-01-02',today),7);
  assert.equal(plan.daysUntil(today,today),0);
  assert.equal(plan.daysUntil('2026-12-25',today),-1);
  assert.equal(plan.daysUntil('2028-03-01','2028-02-28'),2);
});

test('Review, materi dan latihan muat dalam setiap durasi tanpa kegiatan ganda',()=>{
  for(const minutes of plan.durations){
    for(const priority of [null,{lesson:'present',order:['present-01']},{lesson:'phrase'}]){
      for(const queue of [due,empty,{lessons:path,words:due.words}]){
        const p=build({minutes,options:plan.candidates({path,due:queue,priority})});
        assert.ok(p.total<=minutes);
        assert.equal(p.remaining,p.total);
        assert.equal(p.tasks.reduce((n,t)=>n+t.minutes,0),p.total);
        assert.equal(new Set(ids(p)).size,p.tasks.length);
        if(priority)assert.ok(ids(p).includes(priority.order?'fokus-present':'cek-phrase'));
      }
    }
  }
  assert.deepEqual(ids(build()),['lesson/past','cards','lesson/parts','cek-parts']);
  assert.equal(build().total,15);
});

test('Hasil aktual menentukan centang. Draf dilanjutkan dan pergantian hari menghapus centang kemarin',()=>{
  const previous=build().snapshot;
  const rated=new Set(['lesson/past','a','b','unrelated']);
  const partial=build({previous,rated,drafts:new Set(['cek-parts']),finished:new Set(['cek-phrase'])});
  assert.equal(partial.completed,1);
  assert.equal(partial.next.id,'cards');
  assert.equal(partial.next.count,2);
  assert.equal(partial.remaining,12);
  rated.add('c');
  assert.equal(build({previous,rated,drafts:new Set(['cek-parts'])}).next.id,'cek-parts');
  const complete=build({previous,rated,finished:new Set(['cek-parts'])});
  assert.equal(complete.completed,3);
  assert.equal(complete.remaining,5);
  const next=build({previous:complete.snapshot,today:'2026-12-27',options:plan.candidates({path,due:empty})});
  assert.equal(next.completed,0);
  assert.equal(next.next.id,'lesson/parts');
  assert.ok(!ids(next).includes('cards'));
});

test('Perluasan 15 ke 30 menit mempertahankan kegiatan. Memendekkan agenda tetap menunjukkan pekerjaan ekstra',()=>{
  const first=build(), rated=new Set(['lesson/past','a','b','c']);
  const longer=build({minutes:30,previous:first.snapshot,rated,options:plan.candidates({path,due:empty})});
  assert.deepEqual(ids(longer).slice(0,4),ids(first));
  assert.equal(longer.total,30);
  assert.equal(longer.completed,2);
  const results={rated:new Set(ids(longer).filter(id=>id.startsWith('lesson/')).concat(['a','b','c'])),
    finished:new Set(ids(longer).filter(id=>!id.includes('/')&&id!=='cards'))};
  const shorter=build({...results,previous:longer.snapshot});
  assert.equal(shorter.remaining,0);
  assert.equal(shorter.total,15);
  assert.ok(shorter.extra.length);
  const restored=build({...results,previous:shorter.snapshot,minutes:30});
  assert.equal(restored.completed,longer.tasks.length);
  assert.equal(restored.remaining,0);
  assert.equal(restored.next,undefined);
});
