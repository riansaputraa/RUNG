import assert from 'node:assert/strict';
import {compareWords,dictationScore} from '../src/ui/listen.mjs';

export async function verifyAudio({p,route,wait,inspect,nav,toggle,drop}){
  const ready='.listen-toggle:enabled';
  const shot=async name=>{
    await p.evaluate(()=>scrollTo(0,0));
    await p.screenshot({path:'tmp/r28/'+name+'.png'});
  };
  const click=sel=>p.click(sel);
  const none=async sel=>assert.equal(await p.locator(sel).count(),0,sel);
  const next=()=>click('#answer button[type=submit]');
  const play=async(sel='.listen-toggle')=>{
    await click(sel);
    await p.waitForFunction(()=>{const a=document.querySelector('.listen-player audio');return !a.paused&&a.currentTime>0});
  };
  const pause=()=>p.waitForFunction(()=>document.querySelector('.listen-player audio').paused);
  const reload=async sel=>{await p.reload();await wait(sel)};
  await nav('belajar');await wait('.audio-link');await inspect('libraries',true);
  await p.press('.audio-link','Enter');await wait('.audio-library');await inspect('shelf',true);
  await shot('shelf');
  await p.getByRole('button',{name:'Monolog',exact:true}).click();
  assert.equal(await p.locator('.read-card').count(),2);
  await click('.read-tools button');
  const topics=await p.evaluate(()=>rungUI.audio().topics);
  assert.equal(topics.length,5);
  const keys=[[1,3,0,2],[2,0,3,1],[1,3,2,0],[2,1,0,3],[1,0,3,2,2]];
  for(const [i,t] of topics.entries()){
    assert.deepEqual(t.questions.map(q=>q.answer),keys[i]);
    for(const q of t.questions)assert.ok(t.lines[q.cue]&&q.why&&new Set(q.options).size===4);
    await click('[href="#belajar/listening/'+t.audioKey+'"]');await wait(ready);await none('#answer,.feedback');
    const duration=await p.locator('.listen-player audio').evaluate(a=>a.duration);
    assert.ok(Math.abs(duration-t.duration)<.15,t.title+' '+duration);
    const cues=p.locator('.listen-script [data-cue]');
    assert.equal(await cues.count(),t.lines.length);
    await p.selectOption('.listen-tools select','1.5');
    for(const [j,line] of t.lines.entries()){
      assert.ok((await cues.nth(j).innerText()).includes(line.text));
      const stop=t.lines[j+1]?.start??t.duration;
      assert.ok(line.start<stop);
      await play('[data-cue="'+j+'"]');
      await p.waitForSelector('[data-cue="'+j+'"].speaking');
      await p.waitForFunction(start=>document.querySelector('.listen-player audio').currentTime>start+.08,line.start);
      const [pos,rate]=await p.locator('.listen-player audio').evaluate(a=>[a.currentTime,a.playbackRate]);
      assert.ok(pos>=line.start&&pos<stop);assert.equal(rate,1.5);
      if(j===0){
        await pause();
        assert.ok(Math.abs(await p.locator('audio').evaluate(a=>a.currentTime)-stop)<.23);
      }else await click('.listen-toggle');
    }
    if(i===0){
      await shot('lesson');await inspect('audio-lesson',true);
      await reload(ready);
      assert.ok(await p.locator('audio').evaluate(a=>a.currentTime)>20);
      assert.equal(await p.inputValue('.listen-tools select'),'1.5');
    }
    await click('.audio-lesson [href="#belajar/listening"]');
    console.log('playback',t.title,t.lines.length,duration);
  }
  await route('belajar/listening/parcel',ready);
  await click('.read-side .cta');await wait('.audio-library');
  await inspect('audio-bank',true);
  await click('[href="#latihan/dict-parcel"]');await wait('.session-mode');
  await inspect('audio-intro',true);
  // Start without the in-memory MP3 retained across the lesson and its exercise.
  await reload('.session-mode');drop(true);
  await click('[data-training=learn]');await wait('.listen-notice button:visible');
  await p.fill('[name=dictation]','Good evening can I collect a parcel for my sister');
  await inspect('audio-error',true);drop(false);
  await click('.listen-notice button');await wait(ready);await none('[data-countdown],.listen-script,.feedback');
  assert.match(await p.inputValue('[name=dictation]'),/evening/);
  await next();await wait('.feedback.wrong');
  assert.equal(await p.innerText('.dict-diff del'),'evening');
  assert.equal(await p.innerText('.dict-diff ins'),'morning');
  await play('.listen-evidence');await pause();await inspect('dictation-correction',true);
  await shot('dictation');await reload('.feedback.wrong');await next();
  for(const [i,line] of topics[0].lines.entries()){
    if(i===0)continue;
    await wait(ready);await p.fill('[name=dictation]',line.text);
    if(i===1){
      await reload(ready);assert.equal(await p.inputValue('[name=dictation]'),line.text);
      await inspect('dictation',true);
    }
    await next();await wait('.feedback.right');await next();
  }
  await wait('.results');assert.match(await p.innerText('.finish'),/83%/);
  await reload('.results');assert.equal(await p.locator('.review .listen-evidence').count(),6);
  await inspect('audio-results',true);
  await click('[data-repeat-errors]');await wait('[name=dictation]');
  assert.match(await p.innerText('.section-head'),/1 dari 1/);
  await nav('bank');await click('[href="#bank/paket"]');await click('.audio-link');
  await click('[href="#latihan/listen-shuttle"]');await click('[data-training=test]');
  await wait(ready);await wait('[data-countdown]');
  const secret='.listen-script,.feedback,.listen-tools select,.listen-replay,.listen-wave input,.listen-evidence,.listen-quote';
  await none(secret);await inspect('audio-test',true);await play();
  assert.equal(await p.locator('audio').evaluate(a=>a.playbackRate),1);
  await p.waitForFunction(()=>document.querySelector('audio').ended,null,{timeout:27000});
  await wait('.listen-toggle:disabled');
  await reload('.listen-notice:not([hidden])');await p.getByText('Audio selesai. Lanjutkan menjawab.').waitFor();await wait('.listen-toggle:disabled');
  for(let i=0;i<4;i++){
    await none(secret);await p.locator('#answer label').nth(i).click();await next();
  }
  await wait('.results');await wait(ready);await play('.review .listen-evidence');await pause();
  assert.equal(await p.locator('.review .listen-evidence').count(),4);
  await route('latihan/dict-canopy','.session-mode');await click('[data-training=test]');await wait(ready);
  await none(secret);await play();await pause();await wait('.listen-toggle:disabled');
  await p.fill('[name=dictation]',topics[3].lines[0].text);await next();await wait(ready);
  await none(secret);await reload(ready);await none(secret);
  await p.evaluate(()=>{const a=draftFor('dict-canopy');a.end=Date.now()-1});
  await wait('.results');await reload('.results');assert.match(await p.innerText('.finish'),/1 dari 7/);
  await nav('progres');await wait('.exam-records');await reload('.exam-records');
  assert.equal(await p.locator('.exam-records a[href^="#hasil/"]').count(),3);
  await route('latihan/listen-interview','.session-mode');await click('[data-training=learn]');await wait(ready);
  await p.locator('#answer label').nth(1).click();await wait('.feedback.right .listen-quote');
  assert.match(await p.innerText('.listen-quote'),/seminar room/);
  await route('simulasi/listening','[data-exam=begin]');await click('[data-exam=begin]');await wait('.exam-layout');
  await none('.listen-player,.listen-script,.listen-evidence,.listen-tools');
  assert.equal(dictationScore("IT’S a book!",{expected:"It's a book."}),0);
  assert.equal(dictationScore('  ',{expected:'test'}),-1);
  assert.deepEqual(compareWords('we met at the red gate','we met at the gate').filter(([a,b])=>a!==b),[['red','']]);
  console.log('30 bagian, 21 kunci, dua mode, pemulihan, penilaian dan pemisahan ITP lulus');
}
