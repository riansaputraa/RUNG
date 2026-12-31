import assert from 'node:assert/strict';

// Run inside a fresh theme-layout account. No traffic to an actual account.
export async function practiceModes({p,route,wait,inspect,nav}){
  const absent=async sel=>assert.equal(await p.locator(sel).count(),0,sel);
  const next=()=>p.click('#answer button[type=submit]');
  const answer=async ok=>{
    const index=await p.evaluate(ok=>{
      const a=draftFor(route()[1]),q=at(a,a.index)[1];
      return ok?q.answer:(q.answer+1)%q.options.length;
    },ok);
    await p.locator('#answer label').nth(index).click();
  };
  const resume=async sel=>{await p.reload();await wait(sel)};
  await nav('bank');
  await p.click('.drill-options summary');
  await p.fill('.drill-controls input','3');
  await p.getByRole('button',{name:'Mode Tes',exact:true}).click();
  await p.click('[data-topic=tense]');await wait('[data-countdown]');
  await answer(false);await absent('.feedback,.right,.wrong,.lesson-link');
  await next();await answer(true);await next();
  await resume('[data-countdown]');
  assert.match(await p.innerText('.section-head'),/3 dari 3/);
  await absent('.feedback,.right,.wrong');
  await next();await wait('.results');
  assert.equal(await p.locator('.review[open]').count(),3);
  assert.equal(await p.locator('.review .incorrect').count(),2);
  assert.match(await p.innerText('.finish'),/33%/);
  assert.match(await p.innerText('.results'),/Kosong/);
  await resume('.results');
  assert.equal(await p.evaluate(()=>drilling.history.length),1);
  await p.click('[data-repeat-errors]');await wait('#answer');
  await absent('[data-countdown]');
  for(let n=0;n<2;n++){
    await answer(true);await wait('.feedback.right');
    await absent('#answer input:enabled');
    if(!n)await resume('.feedback.right');
    await next();
  }
  await wait('.results');
  assert.deepEqual(await p.evaluate(()=>drilling.history.map(a=>[a.training,a.score])),[['learn',100],['test',33]]);
  await nav('progres');await wait('.exam-records');
  assert.match(await p.innerText('.hint'),/33%/);
  assert.equal(await p.locator('.exam-records a').count(),2);
  await route('latihan/parts','.session-mode');
  await p.click('[data-training=test]');await wait('[role=timer]');
  await answer(true);
  const end=await p.evaluate(()=>db.drafts.parts.end);
  await p.clock.setFixedTime(new Date(end+200));
  await wait('.results');
  await resume('.results');
  assert.match(await p.innerText('.finish'),/Waktu habis/);
  assert.equal(await p.evaluate(()=>db.history.filter(a=>a.pack==='parts').length),1);
  assert.equal(await p.evaluate(()=>db.history[0].answers.filter(n=>n>=0).length),1);
  await route('latihan/listening','.session-mode');
  await p.click('[data-training=test]');await wait('.listen-player');
  await absent('.listen-script,.listen-evidence,.feedback');
  await route('simulasi/structure','.exam-heading');
  await p.check('[name=itp-mode][value=learn]');await p.click('[data-exam=begin]');
  await wait('.exam-question');await absent('[role=timer]');
  await p.locator('.exam-question label').first().click();
  await resume('.exam-question .feedback');
  await absent('.exam-question input:enabled');
  await inspect('itp-learn',true);
  await p.click('[data-exam=finish]');await p.click('[data-exam=confirm]');
  await wait('.exam-result');await p.click('[data-exam=missed]');
  await wait('.exam-work');await absent('[role=timer]');
  const size=await p.locator('.exam-grid button').count();
  assert.ok(size===39||size===40);
  await p.click('[data-exam=finish]');await p.click('[data-exam=confirm]');
  await wait('.exam-result');assert.equal(await p.locator('.exam-explain').count(),size);
  await route('simulasi','.exam-intro');await absent('[name=itp-mode]');
  await route('bank/sesi/ibt/reading','.guided .cta');
  await p.getByRole('button',{name:'Mode Tes',exact:true}).click();
  await p.click('.guided .cta');await wait('.guided [role=timer]');
  await p.fill('.guided textarea','ABC');
  await absent('.guided form .text-link,.guided input[type=number]');
  await resume('.guided [role=timer]');
  await p.clock.setFixedTime(new Date(end+31*60000));
  await wait('.guided textarea[readonly]');await wait('.guided form .text-link');
  assert.equal(await p.inputValue('.guided textarea'),'ABC');
  await p.fill('.guided input','3');await p.click('.guided form .cta');
  await resume('.guided section');
  assert.equal(await p.evaluate(()=>db.guided.history.length),1);
  console.log('Modes, first response, skips, timeouts, ITP retry, delayed manual evaluation, reload and unique results passed.');
}
