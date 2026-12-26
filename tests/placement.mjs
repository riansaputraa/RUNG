import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const url=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

async function scenario(width){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:mobile?800:850},isMobile:mobile,hasTouch:mobile});
  p.setDefaultTimeout(8000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const go=hash=>p.goto(new URL('#'+hash,url).href);
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rung.study.v1')).placement);
  const start=async()=>{
    await p.click('[data-placement=start]');
    await p.locator('#placement-answer').waitFor();
    await fit();
  };
  const current=async id=>{
    await p.locator(`.path-step.current[data-lesson="${id}"]`).waitFor();
    assert.equal(await p.locator('.path-focus .study-btn').getAttribute('href'),'#belajar/'+id);
    await fit();
  };
  const choose=async track=>{
    await go('beranda');
    await p.click('.track-switch');
    await p.click(`[data-track="${track}"]`);
    assert.equal(await p.evaluate(()=>currentTrack().id),track);
  };
  const form=p.locator('#placement-answer');
  async function answer(value,reload=false){
    const id=await form.getAttribute('data-question');
    const q=await p.evaluate(id=>placement.resolve(id),id);
    if(q.context)assert.ok((await form.innerText()).includes(q.context));
    assert.equal(await p.evaluate(lesson=>trackLessons().some(l=>l.id===lesson),q.lesson),true);
    if(value==='-')await p.click('[data-placement=pass]');
    else{
      const option=value==='1'?q.answer:(q.answer+1)%q.options.length;
      await form.locator('.answer').nth(option).click();
      if(reload){
        await p.reload();
        assert.equal(await form.locator('input:checked').inputValue(),String(option));
      }
      await form.locator('[type=submit]').click();
    }
    await p.waitForFunction(key=>document.querySelector('#placement-answer')?.dataset.question!==key,id);
  }
  const finish=async(pattern,target)=>{
    for(const value of pattern)await answer(value);
    await p.locator(`.placement-target[data-target="${target}"]`).waitFor();
    assert.equal(await p.locator('.placement-skills:visible li').count(),3);
    assert.equal(await p.locator('.placement-review article').count(),6);
    assert.doesNotMatch(await p.locator('main').innerText(),/skor|band score|prediksi|%/i);
    await p.click('.placement-review summary');
    await fit();
    await p.click('.placement-review summary');
  };

  await go('beranda');
  await p.click('.placement-banner [data-placement=skip]');
  await p.reload();
  assert.equal(await p.locator('.placement-banner').count(),0);
  assert.equal((await state()).general.history.length,0);
  await p.click('.home-position');
  await current('parts');
  await p.click('.placement-map-link');
  await p.click('[data-placement=skip]');
  await current('parts');
  await p.click('.placement-map-link');
  await start();
  await answer('0',true);
  await p.click('.session-title a');
  await p.locator('.placement-banner a[href="#tes-awal/soal"]').waitFor();
  await choose('itp');
  await p.click('.placement-banner a');
  await start();
  await answer('1');
  await p.click('.session-title a');
  await choose('general');
  await p.click('.placement-banner a');
  assert.match(await p.locator('.question .section-head').innerText(),/2 dari 6/);
  await finish('01111','present');
  const first=(await state()).general.history[0];
  assert.deepEqual(first.results.map(r=>r.right),[0,2,2]);
  await p.click('.placement-target a.soft');
  await current('present');
  await go('beranda');
  await p.locator('.hero a.primary[href="#belajar/present"]').waitFor();
  await go('progres');
  await p.click('.placement-banner a');
  await start();
  const next=(await state()).general.draft;
  assert.ok(next.order.every(id=>!first.order.includes(id)));
  await finish('111100','context');
  await p.reload();
  const history=(await state()).general.history;
  assert.deepEqual(history[0].results.map(r=>r.right),[2,2,0]);
  assert.deepEqual(history[1],first);
  await p.click('.placement-history summary');
  await p.locator('.placement-history [data-skill="present"]').waitFor();
  await p.click('.placement-target a.soft');
  await current('context');
  assert.equal(await p.locator('.placement-tip').count(),1);
  assert.equal(await p.locator('.path-step.current .path-title').evaluate(el=>document.activeElement===el),true);
  await p.reload();
  await current('context');
  await p.click('.placement-tip');
  await p.click('.placement-target a.primary');
  await p.locator('.study-article h1').filter({hasText:'Words in context'}).waitFor();
  assert.equal(await p.evaluate(()=>allAttempts().length),0);
  assert.equal(await p.evaluate(()=>study.journey().mastered),0);

  await choose('itp');
  await p.click('.placement-banner a');
  await finish('10011','affixes');
  await go('beranda');
  await p.locator('.hero a.primary[href="#belajar/affixes"]').waitFor();
  await choose('ibt');
  await p.click('.placement-banner a');
  await start();
  await finish('110011','toefl-purpose');
  await p.click('.placement-target a.soft');
  await current('toefl-purpose');
  await choose('ielts');
  await p.click('.placement-banner a');
  await start();
  await finish('-0--11','truth');
  assert.match(await p.locator('[data-skill=truth]').innerText(),/Belum cukup jawaban/);
  assert.match(await p.locator('[data-skill=headings]').innerText(),/Belum diuji/);
  assert.match(await p.locator('.placement-target').innerText(),/belum cukup/);
  assert.deepEqual((await state()).general.history,history);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px — lewati, lanjut draf, empat jalur, saran grammar dan reading, tes ulang, data terbatas.`);
}
try{
  for(const width of [360,1280])await scenario(width);
}finally{await browser.close()}
