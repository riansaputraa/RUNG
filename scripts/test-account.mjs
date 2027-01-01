import test from 'node:test';
import assert from 'node:assert/strict';
import {empty,guestData,hasGuest,mergeProgress,same,exchange} from '../src/account/progress.mjs';

const a={pack:'present',order:[['present',0]],time:100,started:50,answers:[1]};
const b={pack:'parts',order:[['parts',0]],time:200,started:150,answers:[2]};
test('Hasil luring dua perangkat bergabung menurut ID',()=>{
  const one={id:'one',title:'Parts of speech',score:100,time:100};
  const two={id:'two',title:'Noun phrases',score:0,time:200};
  const base=empty(),local=empty(),remote=empty();
  base.learn.offlineHistory=[one];
  local.learn.offlineHistory=[two,one];
  remote.learn.offlineHistory=[{id:'three',title:'The Last Line',score:100,time:300},one];
  const merged=mergeProgress(base,local,remote);
  assert.deepEqual(merged.learn.offlineHistory.map(result=>result.id),['three','two','one']);
});
test('Tiga penyimpanan tamu ikut pindah. Saran, email dan data lain diabaikan',()=>{
  const read=new Set();
  const data=guestData({getItem(key){read.add(key);return null}});
  assert.deepEqual(data,empty());
  assert.deepEqual([...read],['rung.learn.v1','rung.study.v1','rung.drill.v1']);
  data.study.plans={general:{minutes:15,exam:'',score:null}};
  assert.equal(hasGuest(data),false);
  data.drill.draft={order:['v1/1']};
  assert.equal(hasGuest(data),true);
  assert.equal(same({x:{a:0,b:1}},{x:{b:1,a:0}}),true);
  assert.equal(same({x:[1,2]},{x:[2,1]}),false);
});
test('Menggabungkan tamu dua kali mempertahankan target akun, catatan, hasil dan kartu tanpa duplikat',()=>{
  const guest=empty(),account=empty();
  guest.learn={history:[a],target:10,saved:['alpha']};
  guest.study={notes:{parts:'baru'},custom:[['Badge','kata','lencana']],days:{d:['lesson/parts']},
    checks:{history:[a]},placement:{general:{history:[a]}}};
  account.learn={history:[b],target:20,saved:['beta']};
  account.study={notes:{parts:'awal'},custom:[['badge','kata','lencana']],days:{d:['daily/borrow']},
    checks:{history:[b]},placement:{general:{history:[b]}}};
  const merged=mergeProgress(empty(),guest,account,true);
  assert.deepEqual(merged.learn.history,[b,a]);
  assert.deepEqual(merged.study.checks.history,[b,a]);
  assert.deepEqual(merged.study.placement.general.history,[b,a]);
  assert.equal(merged.learn.target,20);
  assert.equal(merged.study.custom.length,1);
  assert.equal(merged.study.notes.parts,'awal\n\nbaru');
  assert.deepEqual(merged.study.days.d,['daily/borrow','lesson/parts']);
  assert.deepEqual(mergeProgress(empty(),guest,merged,true),merged);
});
test('Perubahan luring digabung per bidang. Penghapusan tetap berlaku, draf yang selesai tidak kembali',()=>{
  const base=empty();
  base.learn={saved:['satu'],drafts:{present:{...a,answers:[]}},history:[]};
  base.study={notes:{parts:'lama'},memory:{'lesson/parts':{level:1}}};
  const local=structuredClone(base),remote=structuredClone(base);
  local.learn.saved=[];
  delete local.study.notes.parts;
  local.learn.drafts.present.answers.push(1);
  remote.learn.saved.push('dua');
  remote.learn.history.push(a);
  delete remote.learn.drafts.present;
  remote.study.notes.phrase='baru';
  remote.study.memory['lesson/parts'].level=2;
  const result=mergeProgress(base,local,remote);
  assert.deepEqual(result.learn.saved,['dua']);
  assert.deepEqual(result.study.notes,{phrase:'baru'});
  assert.equal(result.study.memory['lesson/parts'].level,2);
  assert.equal(result.learn.drafts.present,undefined);
});
test('Hitung soal dari dua perangkat dan pertahankan hitungan lama tanpa menghitung ulang',()=>{
  const base=empty();
  base.learn.dates={d:9};
  const change=(id,n)=>({...base,learn:{dates:{d:9+n},answerCounts:{d:{[id]:n}}}});
  const left=change('A',2),right=change('B',3);
  const result=mergeProgress(base,left,right);
  assert.equal(result.learn.dates.d,14);
  assert.equal(mergeProgress(base,left,result).learn.dates.d,14);
  assert.equal(mergeProgress(base,left,change('A',3)).learn.dates.d,12);
});
test('Sesi selesai tetap aktif ketika perangkat lain mengirim draf pada hari yang sama',()=>{
  const draft=empty(),done=empty();
  draft.learn.practiceDays={d:false};
  done.learn.practiceDays={d:true};
  assert.equal(mergeProgress(empty(),draft,done).learn.practiceDays.d,true);
  assert.equal(mergeProgress(empty(),done,draft).learn.practiceDays.d,true);
});
test('Pembaruan yang kalah balapan membaca ulang revisi sebelum menyimpan',async()=>{
  const start=empty(), mine=empty(), other=empty();
  mine.learn.history=[a];other.learn.history=[b];
  let revision=1,remote=start,writes=0,expected;
  const client={from(){
    let next;
    return {select(){return this},eq(key,v){if(key==='revision')expected=v;return this},
      update(row){next=row;return this},async maybeSingle(){
        if(!next)return {data:{revision,payload:remote}};
        if(++writes===1){revision++;remote=other}
        if(expected!==revision)return {data:null};
        remote=next.payload;return {data:{revision:++revision}};
      }};
  }};
  const revisions=[];
  const result=await exchange(client,'a',{base:start,data:mine},n=>revisions.push(n));
  assert.equal(writes,2);
  assert.deepEqual(revisions,[3]);
  assert.deepEqual(result.learn.history,[b,a]);
});
