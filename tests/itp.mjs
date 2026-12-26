import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const base=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function run(width){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:mobile?800:850},isMobile:mobile,hasTouch:mobile});
  p.setDefaultTimeout(10000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const go=hash=>p.goto(new URL('#'+hash,base).href);
  const btn=id=>p.locator(`[data-exam="${id}"]`).first();
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const clock=()=>p.locator('.exam-timer b').innerText();
  const origin=Date.parse('2026-12-26T01:00:00Z');
  const at=seconds=>p.clock.setFixedTime(new Date(origin+seconds*1000));
  const question=n=>p.locator(`[data-question="itp01-${String(n).padStart(3,'0')}"]`).waitFor();
  const count=()=>p.evaluate(()=>db.itpExam.history.length);
  await p.addInitScript(()=>{
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      if(!this.isConnected&&this.src.startsWith('blob:'))window.examTrack=this;
      return play.call(this);
    };
  });
  await at(0);
  await go('bank');
  if(mobile)await p.route('**/itp-01.mp3',route=>route.abort(),{times:1});
  await p.click('.exam-entry');
  if(mobile){
    await btn('retry').waitFor();
    assert.ok(await btn('begin').isDisabled());
    await btn('retry').click();
  }
  await p.waitForSelector('[data-exam=begin]:enabled');
  await fit();
  await btn('begin').click();
  await question(1);
  await p.waitForFunction(()=>window.examTrack?.currentTime>0&&!window.examTrack.paused);
  assert.ok(await p.evaluate(()=>Math.abs(window.examTrack.duration-2100)<0.25));
  assert.equal(await clock(),'35:00');
  assert.equal(await p.locator('.exam-grid :disabled').count(),49);
  assert.equal(await p.locator('main audio,.exam-explain,.exam-script').count(),0);
  await p.locator('.exam-question label').nth(1).click();
  await btn('flag').click();
  await at(26);
  await p.locator('.exam-load').filter({hasText:'Jeda jawab'}).waitFor();
  await p.reload();
  await question(1);
  await p.waitForFunction(()=>document.querySelector('.exam-load').textContent!=='Memuat rekaman…');
  if(await btn('retry').isVisible())await btn('retry').click();
  await p.waitForFunction(()=>window.examTrack?.currentTime>=25&&!window.examTrack.paused);
  assert.equal(await clock(),'34:34');
  assert.equal(await p.locator('input[name=exam-answer]:checked').inputValue(),'1');
  assert.equal(await btn('flag').getAttribute('aria-pressed'),'true');
  await at(60);
  await question(2);
  await btn('prev').click();
  await question(1);
  assert.ok(await p.evaluate(()=>window.examTrack.currentTime>=59));
  await fit();
  // Advance the wall clock to the last listening pause. Use the real item
  // palette and radio controls to submit every answer without a 115-minute wait.
  async function fill(){
    return p.evaluate(()=>{
      const indices=[...document.querySelectorAll('.exam-grid button')].map(el=>el.dataset.index);
      for(const id of indices){
        document.querySelector(`.exam-grid [data-index="${id}"]`).click();
        const item=itpExam.items[id];
        if(document.querySelector('fieldset').dataset.question!==item.id)throw Error('Navigasi '+id);
        const answer=(item.answer+(Number(id)===78?1:0))%4;
        document.querySelectorAll('.exam-question label')[answer].click();
      }
      return db.itpExam.draft.answers.filter(v=>v!==null).length;
    });
  }
  await at(2090);
  await question(50);
  assert.equal(await fill(),50);
  await btn('finish').click();
  await p.locator('#modal [data-action=close]').click();
  await at(2103);
  await question(51);
  assert.equal(await clock(),'24:57');
  assert.equal(await p.locator('.exam-grid button').count(),40);
  await p.locator('[data-index="65"]').click();
  assert.equal(await p.locator('.exam-question legend u').count(),4);
  await fit();
  assert.equal(await fill(),90);
  await btn('finish').click();
  await btn('confirm').click();
  await question(91);
  assert.equal(await clock(),'55:00');
  assert.ok(await p.locator('.exam-story').isVisible());
  await fit();
  await at(2200);
  await p.reload();
  await question(91);
  assert.equal(await clock(),'53:23');
  assert.equal(await fill(),140);
  assert.equal(await p.locator('.exam-explain').count(),0);
  await btn('finish').click();
  await btn('confirm').click();
  await p.locator('.exam-result').waitFor();
  assert.match(await p.locator('.exam-summary').innerText(),/139 \/ 140 benar/);
  assert.match(await p.locator('.exam-summary').innerText(),/Estimasi skor ITP belum tersedia/);
  assert.equal(await p.locator('.exam-explain').count(),140);
  await p.locator('.exam-review>summary').first().click();
  await p.locator('.exam-explain>summary').first().click();
  assert.match(await p.locator('.exam-explain').first().innerText(),/On Thursday morning/);
  await fit();
  await p.reload();
  assert.equal(await count(),1);
  await go('progres');
  await p.locator('.exam-records a').click();
  await p.locator('.exam-result').waitFor();
  assert.equal(await p.evaluate(()=>allAttempts().length),0);
  assert.equal(await p.evaluate(()=>Object.keys(db.dates).length),0);
  await go('simulasi');
  await btn('begin').click();
  await question(1);
  await go('beranda');
  await at(9200);
  await p.reload();
  await go('progres');
  await p.locator('.exam-records').waitFor();
  assert.equal(await count(),2);
  await p.locator('.exam-records a').first().click();
  assert.match(await p.locator('.exam-summary').innerText(),/0 \/ 140 benar/);
  assert.equal(await p.locator('.exam-scores p').filter({hasText:'Waktu habis'}).count(),3);
  await p.reload();
  assert.equal(await count(),2);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px — 140 jawaban, MP3, lanjut tanpa ulang, ragu, waktu habis, konfirmasi dan riwayat terpisah.`);
}
try{for(const width of [360,1280])await run(width)}finally{await browser.close()}
