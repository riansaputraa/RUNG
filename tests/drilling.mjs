import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = process.env.QA_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({channel:process.env.QA_BROWSER || 'chrome'});

async function check(width) {
  const page = await browser.newPage({viewport:{width,height:800}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8500);
  const go=async path=>page.goto(new URL('#'+path,url).href);
  const form=page.locator('#drill-settings');
  const summary=form.locator('#drill-summary');
  const submit=form.locator('button');
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const order=()=>page.evaluate(()=>drilling.draft.order);
  const start=async()=>{
    await submit.click();
    await page.locator('#answer').waitFor();
    return order();
  };
  async function answer(id,wrong=false) {
    const item=page.locator(`#answer[data-question="${id}"]`);
    await item.waitFor();
    const {answer,options,why,lesson}=await page.evaluate(id=>drillBank.items.get(id),id);
    await item.locator('.answer').nth(wrong?(answer+1)%options.length:answer).click();
    await item.locator('button').click();
    const feedback=page.locator('.feedback p');
    assert.equal(await feedback.innerText(),why);
    assert.ok(await page.locator(`.source a[href="#belajar/${lesson}"]`).isVisible());
    await item.locator('button').click();
  }
  await go('bank');
  assert.match(await page.locator('.drill-banner').innerText(),/11\.000 variasi/);
  await page.click('a[href="#drilling"]');
  await form.waitFor();
  await fit();
  await form.locator('[name=track]').selectOption('general');
  await form.locator('[name=topic]').selectOption('proof');
  assert.ok(await submit.isDisabled());
  await form.locator('[name=topic]').selectOption('tense');
  await form.locator('[name=level]').selectOption('2');
  await form.locator('[name=count]').fill('3');
  assert.match(await summary.innerText(),/220 soal tersedia · 220 baru/);
  const first=await start();
  assert.equal(new Set(first).size,3);
  await answer(first[0],true);
  await page.click('.session-title a');
  await page.locator('#drill-settings').waitFor();
  await page.reload();
  await page.click('.drill-banner a');
  await page.locator('#answer').waitFor();
  assert.deepEqual(await order(),first);
  for(const id of first.slice(1)) await answer(id);
  assert.equal(await page.locator('.finish .ring b').innerText(),'67%');
  assert.equal(await page.locator('.results details.review').count(),3);
  await page.click('.finish a[href="#drilling"]');
  assert.match(await summary.innerText(),/220 soal tersedia · 217 baru/);
  const second=await start();
  assert.equal(new Set([...first,...second]).size,6);
  for(const id of second) await answer(id);
  assert.equal(await page.locator('.finish .ring b').innerText(),'100%');
  assert.equal(await page.locator('.review .review-reason').count(),3);
  await page.click('.finish a[href="#progres"]');
  await page.locator('.progress a[href^="#hasil/"]').last().click();
  assert.equal(await page.locator('.review[open] .incorrect').count(),1);
  await go('drilling');
  await form.locator('input[value=wrong]').check();
  assert.match(await summary.innerText(),/Hanya 1 soal/);
  assert.deepEqual(await start(),[first[0]]);
  await answer(first[0]);
  await page.locator('.finish').waitFor();
  assert.equal(await page.locator('.review .correct').count(),1);
  assert.equal(await page.locator('[href^="#kesalahan"]').count(),0);
  await go('progres');
  const rows=page.locator('.progress a[href^="#hasil/"]');
  await rows.first().waitFor();
  assert.equal(await rows.count(),3);
  await rows.last().click();
  assert.equal(await page.locator('.finish .ring b').innerText(),'67%');
  await page.reload();
  assert.equal(await page.locator('.review[open]').count(),1);
  await go('latihan/drill');
  await form.locator('input[value=wrong]').check();
  assert.ok(await submit.isDisabled());
  await form.locator('input[value=fresh]').check();
  await form.locator('[name=track]').selectOption('ielts');
  await form.locator('[name=topic]').selectOption('proof');
  await form.locator('[name=level]').selectOption('up');
  await form.locator('[name=count]').fill('5');
  const ranked=await start();
  assert.deepEqual(await page.evaluate(ids=>ids.map(id=>drillBank.items.get(id).level),ranked),[1,2,3,4,5]);
  await page.locator('.drill-context').waitFor();
  await fit();
  await page.click('.session-title a');
  page.once('dialog',dialog=>dialog.dismiss());
  await submit.click();
  assert.deepEqual(await order(),ranked);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(`Lulus ${width}px — sesi berbeda, lanjut, ulang salah, stok terbatas, progres dan tingkat bertahap.`);
}

async function checkLegacy() {
  const page=await browser.newPage();
  page.setDefaultTimeout(8000);
  await page.route('**/library.js',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace(/^(01\|Maya .*\r?\n)(02\|.*\r?\n)/m,'$2$1');
    await route.fulfill({response,body});
  });
  await page.addInitScript(()=>{
    const attempt={pack:'present',order:[['present',0]],answers:[1],index:0,time:42,score:100};
    localStorage.setItem('rung.learn.v1',JSON.stringify({history:[attempt],drafts:{present:attempt}}));
  });
  await page.goto(new URL('#hasil/42',url).href);
  assert.equal(await page.evaluate(()=>byId('present').questions[0].id),'present-02');
  await page.click('.review summary');
  assert.match(await page.locator('.review').innerText(),/Maya ___ English every morning/);
  assert.match(await page.locator('.review').innerText(),/Jawaban benar studies/);
  await page.goto(new URL('#latihan/present',url).href);
  assert.match(await page.locator('.feedback').innerText(),/Maya setara dengan she/);
  assert.equal(await page.locator('#answer').getAttribute('data-question'),'present-01');
  await page.close();
  console.log('Lulus — riwayat dan draf lama tetap tepat sesudah dua soal bertukar posisi.');
}

async function checkWithoutPreviews() {
  const page=await browser.newPage();
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/reading.js',route=>route.fulfill({contentType:'text/javascript',body:''}));
  await page.addInitScript(()=>{
    const saved={pack:'tourism',order:[['tourism',0]],answers:[2],index:0,time:99,score:100};
    localStorage.setItem('rung.learn.v1',JSON.stringify({track:'ielts',history:[saved]}));
  });
  await page.goto(new URL('#drilling/ielts',url).href);
  assert.match(await page.locator('#drill-summary').innerText(),/6\.600 soal tersedia/);
  await page.goto(new URL('#progres',url).href);
  assert.match(await page.locator('.drill-hint').innerText(),/Sebagian riwayat/);
  await page.goto(new URL('#bank',url).href);
  await page.locator('#listings').waitFor();
  assert.equal(await page.locator('#listings .row').count(),7);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('rung.learn.v1')).history[0].pack),'tourism');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Lulus — tanpa berkas adaptasi, 7 paket tersedia dan riwayat lama tetap tersimpan.');
}

try {
  for (const width of [360,1366]) await check(width);
  await checkLegacy();
  await checkWithoutPreviews();
} finally {
  await browser.close();
}
