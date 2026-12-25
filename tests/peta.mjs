import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const url=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

async function testPath(width){
  const p=await browser.newPage({viewport:{width,height:830}});
  p.setDefaultTimeout(8000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const go=async route=>p.goto(new URL('#'+route,url).href);
  const step=id=>p.locator(`.path-step[data-lesson="${id}"]`);
  const focus=async id=>p.locator(`.path-focus .study-btn[href="#${id}"]`).waitFor();
  const choose=async id=>{
    await p.click('.track-switch');
    await p.click(`[data-track="${id}"]`);
  };
  async function answer(right=true){
    const item=await p.locator('#answer').getAttribute('data-question');
    const idx=await p.evaluate(({item,right})=>{
      const q=lessonChecks.resolve(item);
      return right?q.answer:(q.answer+1)%q.options.length;
    },{item,right});
    await p.locator('#answer .answer').nth(idx).click();
    await p.click('#answer button');
    await p.locator('.feedback').waitFor();
    await p.click('#answer button');
    await p.waitForFunction(id=>document.querySelector('#answer')?.dataset.question!==id,item);
  }
  await go('beranda');
  await p.click('.home-position');
  await focus('belajar/parts');
  assert.equal(await p.locator('.path-step').count(),12);
  assert.match(await p.locator('.path-progress').innerText(),/4 dari 5/);
  await fit();
  await p.click('.path-focus .study-btn');
  await p.fill('textarea','Contoh milik saya');
  await p.click('[data-study="rate-lesson/known"]');
  assert.match(await p.locator('#lesson-status').innerText(),/Sudah dibaca/);
  await p.click('.study-line a[href="#peta"]');
  await focus('belajar/phrase');
  await p.reload();
  await focus('belajar/phrase');
  assert.equal(await step('parts').locator('.path-status').innerText(),'Sudah dibaca');
  assert.match(await p.locator('.path-score').innerText(),/0 dari 12 dikuasai/);
  await step('parts').locator('a[href="#latihan/cek-parts"]').click();
  await answer(false);
  await p.click('.session-title a');
  await p.locator('#lesson-status').waitFor();
  assert.equal(await p.inputValue('textarea'),'Contoh milik saya');
  await go('peta');
  await focus('latihan/cek-parts');
  await choose('ielts');
  await focus('belajar/truth');
  assert.equal(await p.locator('.path-step').count(),4);
  await choose('ibt');
  await focus('belajar/toefl-detail');
  await choose('itp');
  await focus('belajar/present');
  assert.equal(await p.locator('.path-step').count(),6);
  await choose('general');
  await focus('latihan/cek-parts');
  await p.reload();
  await p.click('.path-focus .study-btn');
  assert.match(await p.locator('.question .section-head').innerText(),/2 dari 5/);
  for(let i=0;i<4;i++)await answer();
  await p.locator('.finish').waitFor();
  assert.equal(await p.locator('.finish .ring b').innerText(),'80%');
  assert.equal(await p.locator('.finish .primary').getAttribute('href'),'#belajar/phrase');
  assert.match(await p.locator('.path-result').innerText(),/Dikuasai/);
  await fit();
  await p.click('.path-result a[href="#peta"]');
  await focus('belajar/phrase');
  assert.equal(await step('parts').locator('.path-status').innerText(),'Dikuasai');
  assert.match(await p.locator('.path-score').innerText(),/1 dari 12 dikuasai/);
  await p.reload();
  await focus('belajar/phrase');
  await fit();
  await p.click('.path-focus .study-btn');
  await p.click('#lesson-status a[href="#latihan/cek-phrase"]');
  for(let i=0;i<5;i++)await answer(i<3);
  assert.match(await p.locator('.path-result').innerText(),/Perlu latihan/);
  assert.equal(await p.locator('.finish .primary').getAttribute('href'),'#latihan/cek-phrase');
  await go('progres');
  assert.match(await p.locator('.path-summary').innerText(),/1 dari 12 dikuasai/);
  assert.equal(await p.locator('.progress a[href^="#hasil/"]').count(),2);
  await go('review');
  assert.match(await p.locator('.s-mistakes').innerText(),/3 soal/);
  await go('belajar');
  await p.click('.study-head a[href="#peta"]');
  await step('parts').locator('.path-title').click();
  assert.equal(await p.inputValue('textarea'),'Contoh milik saya');
  assert.match(await p.locator('#lesson-status').innerText(),/Dikuasai/);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px — baca, cek 3/5 dan 4/5, ganti jalur, lanjut sesi, riwayat dan ulang materi.`);
}

async function savedAnswers(){
  const p=await browser.newPage();
  p.setDefaultTimeout(8000);
  await p.goto(new URL('#bank',url).href);
  await p.evaluate(()=>{
    const ids=lessonChecks.pick('parts');
    const order=ids.map(id=>['parts',legacyQuestions.get(id).slot]);
    const history=[{pack:'daily',order,answers:ids.map(id=>legacyQuestions.get(id).answer),score:100,time:10}];
    localStorage.setItem('rung.learn.v1',JSON.stringify({history}));
    const drill=lessonChecks.pick('passive');
    const a={pack:'drill',order:drill,answers:drill.map(id=>drillBank.items.get(id).answer),index:4,score:100,time:20};
    localStorage.setItem('rung.drill.v1',JSON.stringify({history:[a],draft:null}));
  });
  await p.reload();
  await p.goto(new URL('#peta',url).href);
  assert.match(await p.locator('.path-score').innerText(),/2 dari 12 dikuasai/);
  assert.match(await p.locator('.path-score').innerText(),/0 materi dibaca/);
  await p.close();
  console.log('Lulus — jawaban tersimpan dari tantangan harian dan drilling mengisi peta tanpa mengubah status baca.');
}

try {
  for(const width of [360,1280])await testPath(width);
  await savedAnswers();
} finally {
  await browser.close();
}
