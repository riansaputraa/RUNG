import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const base=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function run(width){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:mobile?800:850},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  p.setDefaultTimeout(8000);
  const go=hash=>p.goto(new URL('#'+hash,base).href);
  const row=id=>p.locator(`[data-activity="${id}"]`);
  const done=()=>p.locator('.plan-row.is-done').count();
  const next=()=>p.click('[data-plan-next]');
  const score=p.locator('#plan-settings [name=score]');
  const exam=p.locator('#plan-settings [name=exam]');
  const save=()=>p.click('#plan-settings button');
  const choose=async id=>{
    await p.click('.track-switch');
    await p.click(`[data-track="${id}"]`);
  };
  async function check(minutes){
    await p.locator('.plan-agenda').waitFor();
    assert.equal(await p.inputValue('[name=minutes]:checked'),String(minutes));
    const total=await p.locator('.plan-copy small span').evaluateAll(spans=>
      spans.reduce((sum,el)=>sum+Number(el.innerText.match(/\d+/)[0]),0));
    assert.ok(total>0&&total<=minutes,`${total} menit untuk ${minutes}`);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    return total;
  }
  async function answer(){
    const id=await p.locator('#answer').getAttribute('data-question');
    const right=await p.evaluate(()=>{const a=draftFor(route()[1]);return at(a,a.index)[1].answer});
    await p.locator('#answer .answer').nth(right).click();
    await p.click('#answer button');
    await p.locator('.feedback.right').waitFor();
    await p.click('#answer button');
    await p.waitForFunction(id=>document.querySelector('#answer')?.dataset.question!==id,id);
  }

  await go('beranda');
  await p.click('.plan-link');
  assert.equal(await check(15),15);
  assert.equal(await exam.inputValue(),'');
  assert.equal(await p.locator('.exam-time').count(),0);
  await next();
  await p.locator('.study-article').waitFor();
  await p.click('.study-line [href="#rencana"]');
  await check(15);
  assert.equal(await done(),0);
  await next();
  await p.click('[data-study="rate-lesson/known"]');
  await p.click('.study-line [href="#rencana"]');
  await check(15);
  assert.equal(await done(),1);
  assert.match(await row('lesson/parts').innerText(),/Selesai/);
  await next();
  await answer();
  await p.click('.session-title a');
  await p.reload();
  await check(15);
  assert.equal(await done(),1);
  assert.match(await row('cek-parts').innerText(),/1 dari 5 soal/);
  await p.click('[data-plan-edit]');
  await p.check('[name=minutes][value="30"]');
  await score.fill('85');
  await save();
  assert.equal(await check(30),30);
  assert.equal(await done(),1);
  assert.equal(await p.locator('.exam-time').count(),0);
  await next();
  assert.match(await p.locator('.question .section-head').innerText(),/2 dari 5/);
  for(let i=0;i<4;i++)await answer();
  await p.click('.results a[href="#rencana"]');
  await check(30);
  assert.equal(await done(),2);
  assert.match(await row('cek-parts').innerText(),/Selesai/);
  await p.reload();
  assert.equal(await done(),2);
  await choose('itp');
  await check(15);
  await row('itp-structure').waitFor();
  assert.equal(await score.inputValue(),'');
  await score.fill('700');
  assert.equal(await score.evaluate(el=>el.checkValidity()),false);
  await score.fill('550');
  await exam.fill(await p.evaluate(()=>dateKey(7)));
  await save();
  assert.match(await p.locator('.exam-time').innerText(),/7 hari lagi/);
  await go('progres');
  await p.locator('.plan-link .exam-time').waitFor();
  await p.click('.plan-link');
  await choose('ibt');
  await score.fill('5.5');
  await save();
  await choose('ielts');
  await score.fill('7.5');
  await exam.fill(await p.evaluate(()=>dateKey()));
  await save();
  assert.match(await p.locator('.exam-time').innerText(),/hari ini/);
  await choose('general');
  await check(30);
  assert.equal(await done(),2);
  assert.equal(await score.inputValue(),'85');
  assert.equal(await exam.inputValue(),'');
  await choose('ibt');
  assert.equal(await score.inputValue(),'5.5');
  await choose('itp');
  assert.equal(await score.inputValue(),'550');
  await exam.fill('');
  await save();
  await p.reload();
  assert.equal(await p.locator('.exam-time').count(),0);

  // A recent mistake plus a due lesson and card must all fit in 15 minutes.
  await p.evaluate(()=>{
    const due={level:1,due:dateKey(-1)};
    localStorage.setItem('rung.study.v1',JSON.stringify({memory:{'lesson/parts':due,'daily/borrow':due}}));
    localStorage.setItem('rung.learn.v1',JSON.stringify({history:[{pack:'daily',kind:'practice',
      order:[['present',0],['daily-words',0]],answers:[0,1],score:50,time:1000}]}));
  });
  await p.reload();
  await check(15);
  await row('fokus-present').waitFor();
  await next();
  await p.locator('#study-question:focus').waitFor();
  await p.click('[data-study="rate-lesson/known"]');
  await p.click('.study-line [href="#rencana"]');
  await next();
  await p.click('[data-study=flip]');
  await p.click('[data-study=remember]');
  await p.click('[data-study=undo]');
  await p.click('.study-head a[href="#rencana"]');
  await check(15);
  assert.equal(await done(),1);
  await next();
  await p.click('[data-study=flip]');
  await p.click('[data-study=remember]');
  await p.click('.study-head a[href="#rencana"]');
  await check(15);
  assert.equal(await done(),2);
  await row('fokus-present').click();
  await p.locator('#answer[data-question="present-01"]').waitFor();
  await answer();
  await p.click('.session-title a');
  await p.reload();
  await next();
  await answer();
  await answer();
  await p.click('.results a[href="#rencana"]');
  await check(15);
  assert.match(await row('fokus-present').innerText(),/Selesai/);
  await next();
  await p.click('[data-study="rate-lesson/again"]');
  await p.click('.study-line [href="#rencana"]');
  await p.locator('.plan-overview h2').filter({hasText:'Agenda hari ini selesai'}).waitFor();
  assert.equal(await done(),4);
  assert.equal(await p.locator('[data-plan-next]').count(),0);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px — durasi, draf, centang, empat jalur, tanggal opsional, review dan latihan fokus.`);
}
try{
  for(const width of [360,1280])await run(width);
}finally{await browser.close()}
