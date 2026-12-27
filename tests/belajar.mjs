import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = process.env.QA_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ channel: process.env.QA_BROWSER || 'chrome' });

async function checkLearning(width) {
  const page = await browser.newPage({ viewport: { width, height: 790 }, timezoneId: 'Asia/Jakarta' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const open = route => page.goto(new URL('#' + route, url).href);
  const action = id => page.locator(`[data-study="${id}"]`).click();
  const note = 'She drinks water every morning.';

  await page.clock.setFixedTime(new Date('2026-12-25T10:00:00+07:00'));
  await open('belajar/present');
  assert.equal(await page.locator('nav a:visible').count(), 6);
  await page.fill('textarea', note);
  await action('pin/present');
  await page.click('.study-aside a[href="#kamus/bab/54"]');
  await page.locator('.wb-reader').waitFor();
  assert.equal(await page.inputValue('#wb-chapter'),'54');
  assert.equal(await page.locator('.wb-group tbody tr').count(),25);
  await page.goBack();
  await page.getByRole('button',{name:'Latih 10 kata'}).click();
  await page.waitForURL('**/#belajar/present/hafal');
  await action('flip');
  await action('again');
  await action('flip');
  await action('remember');

  await open('bank');
  await page.locator('a[href="#latihan/present"]').first().click();
  await page.locator('.answer').first().click();
  await page.click('#answer button');
  await page.click('#answer button');
  await page.locator('.answer').first().click();
  await page.click('#answer button');
  await page.click('.session-title a');
  await page.reload();
  await open('latihan/present');
  assert.match(await page.locator('.question .section-head strong').innerText(), /2 dari 10/);
  await page.locator('.feedback').waitFor();
  await open('belajar/present');
  assert.equal(await page.locator('textarea').inputValue(), note);
  assert.equal(await page.locator('[data-study="pin/present"]').getAttribute('aria-pressed'), 'true');

  await open('review');
  assert.match(await page.locator('.study-hero').innerText(), /0 materi · 1 kata/);
  await open('review/kata');
  assert.equal(await page.locator('.study-term h2').innerText(), 'borrow');
  await page.clock.setFixedTime(new Date('2026-12-26T10:00:00+07:00'));
  await page.reload();
  assert.match(await page.locator('.card-status').innerText(), /1 dari 2/);
  await action('list');
  assert.deepEqual(await page.locator('.s-word strong').allInnerTexts(), ['borrow', 'lend']);
  await open('flashcard/daily');
  await page.waitForURL('**/#kamus/bab/54');
  await page.locator('.wb-reader').waitFor();
  assert.equal(await page.locator('.s-decks,.v-focus,.v-library').count(),0);
  await open('belajar/present');
  await page.getByRole('button',{name:'Lanjut dari kata ke-3'}).click();
  assert.match(await page.locator('.card-status').innerText(), /3 dari 10/);
  await open('progres');
  const total=await page.evaluate(()=>vocabDecks.flatMap(d=>d.cards).length+workbook.extraWords.length);
  assert.equal(await page.locator('.stats a[href="#kamus/bab"] strong').innerText(),'1 / '+total);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`Lulus ${width}px — catatan, posisi sesi dan review dua hari.`);
}

try {
  for (const width of [360, 1280]) await checkLearning(width);
} finally {
  await browser.close();
}
