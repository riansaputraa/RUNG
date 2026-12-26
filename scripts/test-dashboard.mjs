import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

const files=['lessons','listening','itp-listening','itp-structure','itp-reading','itp-cues','itp-exam','dashboard'];
const source=files.map(name=>readFileSync(new URL('../rung/dist/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {dashboard:d,itpExam:exam}=runInNewContext(source+'\n({dashboard,itpExam})');
const lookup=(a,i)=>[null,a.order[i]];
const q=(lesson,track)=>({lesson,track,answer:0});
const attempt=(time,answers,lesson='parts')=>({time,answers,order:answers.map(()=>q(lesson))});

test('3/5 lalu 4/5 sesuai waktu, topik kosong berbeda dari 0% dan draf diabaikan',()=>{
  const results=d.practice([attempt(12,[0,0,0,0,1]),attempt(10,[0,0,0,1,1]),
    {...attempt(13,[0,0]),answers:[0]},attempt(14,[1,1],'past')],lookup);
  const [grammar]=d.series('general',['parts','present','past'],results);
  const parts=grammar.topics.get('parts').points;
  assert.deepEqual(Array.from(parts,p=>[p.percent,p.right,p.count,p.href]),[[60,3,5,'#hasil/10'],[80,4,5,'#hasil/12']]);
  assert.equal(d.change(parts),20);
  assert.equal(d.change(grammar.points),-80);
  assert.equal(grammar.topics.get('present').points.length,0);
  assert.equal(grammar.topics.get('past').points[0].percent,0);
  assert.equal(d.suggest([...grammar.topics.values()]).id,'past');
});

test('Satu paket campuran memberi satu titik per keterampilan, berbobot jumlah soal, dan dipisah per format',()=>{
  const mixed={time:12,score:60,answers:[0,0,1,1,0],order:[
    q('parts','general'),q('parts','general'),q('present','general'),q('context','general'),q('present','itp')
  ]};
  const data=d.practice([mixed, {...attempt(15,[0,0],'context'),config:{track:'ibt'}},
    {...attempt(14,[0,1],'present'),track:'itp'},attempt(9,[1],'truth')],lookup);
  const [grammar,vocab]=d.series('general',['parts','context'],data);
  assert.equal(grammar.points.length,1);
  assert.equal(grammar.points[0].percent,67);
  assert.equal(grammar.points[0].count,3);
  assert.equal(grammar.topics.get('parts').points[0].percent,100);
  assert.equal(vocab.points.length,1);
  assert.equal(vocab.points[0].percent,0);
  const [structure]=d.series('itp',['present'],data);
  assert.equal(structure.name,'Structure');
  assert.deepEqual(Array.from(structure.points,p=>p.percent),[100,50]);
  assert.equal(d.series('ibt',['context'],data)[0].points[0].count,2);
  assert.equal(d.series('ielts',['truth'],data)[0].name,'Reading');
});

test('Cek penguasaan lama tetap satu sesi meski mencakup satu soal dari paket ITP',()=>{
  const old={...attempt(1,[0,0,0,0,1],'past'),pack:'cek-past'};
  old.order[0].track='itp';
  const rows=d.practice([old,{...old,time:2,track:'itp'}],lookup);
  assert.deepEqual(Array.from(rows,s=>[s.track,s.results[0].answered,s.results[0].right]),
    [['general',5,4],['itp',5,4]]);
});

test('Tes awal mengabaikan soal yang dilewati dan tidak memprioritaskan satu jawaban',()=>{
  const results=[{lesson:'present',answered:0,right:0},{lesson:'context',answered:1,right:0},
    {lesson:'daily-words',answered:2,right:1}];
  const [grammar,vocab]=d.series('general',['present','daily-words','context'],[
    {time:1,track:'itp',results},{time:2,track:'general',results}
  ]);
  assert.equal(grammar.points.length,0);
  assert.equal(vocab.points.length,1);
  assert.equal(vocab.points[0].percent,33);
  assert.equal(d.change(vocab.points),null);
  assert.equal(d.suggest([...vocab.topics.values()]).id,'daily-words');
});

test('Akurasi tiap bagian simulasi memakai semua soal termasuk yang kosong',()=>{
  const h=exam.begin(1000);
  h.time=2000;
  for(let i=0;i<60;i++)h.answers[i]=exam.items[i].answer;
  const rows=d.series('itp',exam.sections.map(s=>s.short),d.simulations([h]));
  assert.deepEqual(Array.from(rows,s=>[s.name,s.points[0].percent,s.points[0].count]),
    [['Listening',100,50],['Structure',25,40],['Reading',0,50]]);
  assert.equal(rows[0].points[0].href,'#simulasi/1000');
});
