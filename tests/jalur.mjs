import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = process.env.QA_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ channel: process.env.QA_BROWSER || 'chrome' });

async function testTracks(width) {
  const page = await browser.newPage({ viewport: {width, height: 800} });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(6000);
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('rung.learn.v1')));
  const home = async () => {
    await page.click('nav a[href="#beranda"]');
    await page.locator('.track-switch').waitFor();
  };
  const choose = async id => {
    await page.click('.track-switch');
    assert.equal(await page.locator('[data-track]').count(), 4);
    assert.ok(await page.locator('dialog').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await page.click(`[data-track="${id}"]`);
    assert.equal((await state()).track, id);
  };
  const start = async route => {
    await page.locator(`.hero .primary[href="#${route}"]`).click();
    await page.waitForURL('**/#' + route);
  };
  const answer = async option => {
    await page.locator('.answer').nth(option).click();
    await page.click('#answer button');
    await page.locator('.feedback').waitFor();
    await page.click('#answer button');
  };
  await page.goto(url);
  assert.match(await page.locator('.track-switch').innerText(), /Belajar umum/);
  await start('belajar/parts');
  await page.fill('textarea','Catatan dasar');
  await home();
  await choose('itp');
  await page.reload();
  assert.match(await page.locator('.track-switch').innerText(), /TOEFL ITP/);
  await start('latihan/itp-structure');
  await answer(1);
  await home();
  for (const [id, lesson] of [['ibt','toefl-detail'], ['ielts','truth']]) {
    await choose(id);
    await start('belajar/' + lesson);
    await page.locator('.study-article').waitFor();
    await home();
  }
  await choose('itp');
  await start('latihan/itp-structure');
  assert.match(await page.locator('.question .section-head').innerText(), /2 dari 3/);
  await answer(3);
  await answer(0);
  assert.equal(await page.locator('.finish .ring b').innerText(), '100%');
  assert.match(await page.locator('.finish').innerText(), /Latihan TOEFL ITP/);
  assert.equal(await page.locator('.results details.review').count(), 3);
  await home();
  await start('belajar/present');

  // An ITP learner can practise outside the track without reclassifying results.
  if (width === 390) {
    for (const [id,label] of [['dinosaurs','TOEFL iBT'],['tourism','IELTS']]) {
      await page.goto(new URL('#latihan/' + id, url).href);
      for (let i=0; i<10; i++) await answer(0);
      assert.ok((await page.locator('.finish').innerText()).includes('Latihan ' + label));
    }
    const data=await state();
    assert.equal(data.track,'itp');
    assert.equal(data.history.length,3);
    assert.ok(data.history.every(entry => entry.kind === 'practice'));
    await page.click('nav a[href="#progres"]');
    const rows = page.locator('.progress a[href^="#hasil/"]');
    await rows.first().waitFor();
    assert.deepEqual(await rows.locator('.meta span:first-child').allTextContents(),
      ['Latihan IELTS','Latihan TOEFL iBT','Latihan TOEFL ITP']);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  await page.click('[data-action="profile"]');
  await page.selectOption('#settings select', 'general');
  await page.click('#settings button');
  await home();
  await start('belajar/parts');
  assert.equal(await page.locator('textarea').inputValue(), 'Catatan dasar');
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`Lulus ${width}px — empat jalur, tes mini, perubahan profil dan pemulihan progres.`);
}
try {
  for (const width of [390, 1366]) await testTracks(width);
} finally {
  await browser.close();
}
