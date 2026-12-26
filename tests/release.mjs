import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const base=process.env.QA_PREVIEW_URL||'http://127.0.0.1:4175/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function journey(width){
  const mobile=width<600;
  const p=await browser.newPage({viewport:{width,height:mobile?800:850},hasTouch:mobile,isMobile:mobile});
  p.setDefaultTimeout(8000);
  const errors=[],external=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(base).origin)external.push(r.url())});
  const press=key=>p.keyboard.press(key);
  const focus=locator=>locator.evaluate(e=>e===document.activeElement);
  const fit=async()=>{
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Melebar di '+p.url());
    assert.equal(await p.locator('a[href*="drive.google.com"],a[href="undefined"]').count(),0);
  };
  const menu=async route=>{
    await p.click(`nav a[href="#${route}"]`);
    await p.locator(`nav a[aria-current][href="#${route}"]`).waitFor();
    await fit();
  };
  let failAudio=false;
  await p.route('**/a-change-of-plans.mp3',r=>failAudio?r.abort():r.continue());
  await p.goto(base);
  await p.locator('.hero').waitFor();
  assert.deepEqual(await p.evaluate(()=>[lessons.length,vocabDecks.flatMap(d=>d.cards).length,
    packs.length,packs.reduce((total,p)=>total+p.questions.length,0),drillBank.size,itpExam.items.length,
    books.filter(b=>b.url).length,folders.length]),[19,100,7,63,10000,140,0,0]);
  assert.equal(await p.locator('script[data-local]').count(),0);
  for(const path of ['reading.js','drive-links.js']){
    const response=await p.request.get(new URL(path,base).href);
    assert.equal(response.status(),404,path);
  }
  await fit();

  // Open the actual lesson, use the skip link and modal with a keyboard.
  await p.click('.hero a.btn.primary');
  await p.locator('[data-study-note="parts"]').waitFor();
  await p.locator('.brand').focus();
  await press('Shift+Tab');
  assert.ok(await focus(p.locator('a.skip')));
  await press('Enter');
  assert.ok(await focus(p.locator('#main')));
  assert.equal(new URL(p.url()).hash,'#belajar/parts');
  await p.locator('[data-action=profile]').press('Enter');
  await p.locator('#settings').waitFor();
  assert.ok(await focus(p.locator('#settings [name=name]')));
  await press('Escape');
  assert.ok(await focus(p.locator('[data-action=profile]')));
  const long='Catatan <saya> '+('b'.repeat(2970))+' selesai';
  await p.fill('[data-study-note]',long);
  await p.locator('[data-study="rate-lesson/known"]').press('Enter');
  await p.reload();
  assert.equal(await p.inputValue('[data-study-note]'),long);
  await p.locator('#lesson-status a[href="#latihan/cek-parts"]').press('Enter');

  async function answer(good){
    const form=p.locator('#answer');
    const key=await form.getAttribute('data-question');
    const choice=await p.evaluate(({key,good})=>{
      const q=lessonChecks.resolve(key);
      return good?q.answer:(q.answer+1)%q.options.length;
    },{key,good});
    if(mobile)await form.locator('.answer').nth(choice).tap();
    else{
      await form.locator('input').first().focus();
      await press('Space');
      for(let i=0;i<choice;i++)await press('ArrowDown');
      await press('Tab');
      assert.ok(await focus(form.locator('button')));
    }
    if(mobile)await form.locator('button').tap();
    else await press('Enter');
    await form.locator(good?'.feedback.right':'.feedback.wrong').waitFor();
    await fit();
    assert.ok(await focus(form.locator('button')));
    await press('Enter');
    await p.waitForFunction(id=>document.querySelector('#answer')?.dataset.question!==id,key);
    return key;
  }
  const missed=await answer(false);
  for(let i=0;i<4;i++)await answer(true);
  assert.equal(await p.locator('.finish .ring b').innerText(),'80%');
  await menu('review');
  assert.equal(await p.locator('.study-note p').innerText(),long);
  await p.locator('.mistake-banner a.study-btn').click();
  const mistake=p.locator('.mistake-item');
  assert.equal(await mistake.getAttribute('data-mistake'),missed);
  await mistake.locator('summary').press('Enter');
  await mistake.locator('[data-retry]').click();
  assert.equal(await answer(true),missed);
  assert.equal(await p.locator('.finish .ring b').innerText(),'100%');
  await p.click('.finish a[href^="#kesalahan"]');
  await p.locator('.mistake-empty').waitFor();
  await menu('progres');
  await p.reload();
  assert.deepEqual(await p.locator('.progress .score').allTextContents(),['100%','80%']);
  assert.deepEqual(await p.locator('.trend-bars strong').allTextContents(),['4/5','1/1']);
  await fit();

  await p.click('[data-action=profile]');
  await p.click('a[href="#data"]');
  await p.locator('.data-info').waitFor();
  assert.match(await p.locator('.data-info').innerText(),/progres tamu/);
  await fit();
  await p.click('a[href="#tersimpan"]');
  await p.locator('.empty').waitFor();
  await p.click('.empty a');
  await p.locator('#listings').waitFor();
  await p.fill('.controls input','Pencarian tanpa hasil R15');
  await p.locator('#listings .empty').waitFor();
  await fit();
  await menu('bank');
  await p.click('.filters [href="#bank/ielts"]');
  await p.click('.empty [href="#belajar/ielts"]');
  await p.locator('.lesson-group').waitFor();
  await menu('bank');
  await p.click('.listen-banner a');
  await p.locator('.listen-toggle:enabled').waitFor();
  await p.locator('.listen-toggle').press('Enter');
  await p.waitForFunction(()=>document.querySelector('audio').currentTime>0.1);
  await p.locator('.answer').first().click();
  await p.click('#answer button');
  await p.locator('.feedback.wrong').waitFor();
  failAudio=true;
  await p.reload();
  await p.locator('.listen-notice button').waitFor();
  assert.equal(await p.inputValue('#answer input:checked'),'0');
  await fit();
  failAudio=false;
  await p.locator('.listen-notice button').press('Enter');
  await p.locator('.listen-toggle:enabled').waitFor();
  assert.equal(await p.inputValue('#answer input:checked'),'0');

  await p.route('**/app.js',r=>r.abort(),{times:1});
  await p.reload();
  await p.locator('.startup a').click();
  await p.locator('.hero').waitFor();
  await menu('progres');
  assert.equal(await p.locator('.progress .score').count(),2);
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  await p.close();
  console.log(`Lulus ${width}px · belajar, catatan ${long.length} karakter, 4/5, review, koreksi 1/1, progres, keyboard, kosong, audio dan muat ulang.`);
}
try{
  console.log('Chrome',browser.version(),base);
  for(const width of [360,1280])await journey(width);
}finally{await browser.close()}
