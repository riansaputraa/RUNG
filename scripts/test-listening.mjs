import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const root=new URL('../rung/dist/',import.meta.url);
const source=readFileSync(new URL('listening.js',root),'utf8');
const listening=runInNewContext(source+'\nlistening');
const {pack,lines,endOf,policy,resolve}=listening;

test('Percakapan lengkap, kunci unik dan bukti sesuai giliran bicara',()=>{
  assert.ok(statSync(new URL(pack.src,root)).size>0);
  assert.equal(lines.length,6);
  assert.equal(lines[0].start,0);
  for(const [i,line] of lines.entries()){
    assert.ok(line.start<endOf(i)&&endOf(i)<=listening.duration);
    assert.ok(line.text&&line.speaker);
  }
  const evidence=[/practice our presentation/,/closing early/,/lab ends at three/,/second floor.*across from the elevator/,/three thirty/];
  assert.equal(pack.questions.length,evidence.length);
  for(const [i,q] of pack.questions.entries()){
    assert.equal(resolve(q.id),q);
    assert.equal(q.options.length,4);
    assert.equal(new Set(q.options).size,4);
    assert.ok(q.prompt&&q.why&&q.options[q.answer]);
    assert.match(lines[q.cue].text,evidence[i]);
  }
  assert.equal(resolve('missing'),undefined);
});

test('Kendali latihan terpisah dari simulasi setiap jalur',()=>{
  for(const [track,exam] of [['general',null],['itp','TOEFL ITP'],['ibt','TOEFL iBT'],['ielts','IELTS']]){
    const practice=policy('practice',track);
    assert.ok(practice.enabled&&practice.transcript&&practice.replay&&practice.rates.includes(1));
    const simulation=policy('simulation',track);
    if(track==='itp'){
      assert.ok(simulation.enabled&&!simulation.replay&&!simulation.transcript);
      assert.equal(simulation.rates.join(','),'1');
      continue;
    }
    assert.equal(simulation.enabled,false);
    assert.ok(!simulation.transcript&&!simulation.replay&&!simulation.rates);
    if(exam)assert.ok(simulation.message.includes(exam));
  }
  assert.equal(policy('simulation','unknown').enabled,false);
});
