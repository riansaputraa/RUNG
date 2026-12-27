import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = process.env.QA_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ channel: process.env.QA_BROWSER || 'chrome' });

async function checkWebsite(width) {
  const page = await browser.newPage({ viewport: { width, height: 820 } });
  const errors = [];
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText;
    // Chromium can cancel a pending favicon request on reload.
    if (reason === 'net::ERR_ABORTED' && request.url().endsWith('/assets/rung.svg')) return;
    errors.push(request.url() + ' ' + reason);
  });
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });

  const openMenu = async (route, marker) => {
    const menu = page.locator(`nav a[href="#${route}"]`);
    if (route === 'progres' && !await menu.isVisible()) {
      await page.locator('nav a[href="#beranda"]').click();
      await page.getByRole('link', {name: 'Lihat progres', exact: true}).click();
    } else {
      await menu.click();
    }
    await page.locator(`nav a[href="#${route}"][aria-current="page"]`).waitFor({ state: 'attached' });
    await page.locator(marker).first().waitFor();
    assert.equal(new URL(page.url()).hash, '#' + route);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      `Halaman ${route} terlalu lebar pada ${width}px`);
  };

  await page.goto(url);
  assert.ok(await page.locator('.brand img').evaluate(img => img.naturalWidth > 0));
  await openMenu('belajar', '.lesson-row');
  await page.locator('a[href="#belajar/ielts"]').first().click();
  await page.locator('.study-tabs a.marked[href="#belajar/ielts"]').waitFor();
  assert.equal(await page.locator('.lesson-group').count(), 1);
  await page.locator('.lesson-row a[href="#belajar/truth"]').click();
  assert.equal(await page.locator('.study-article h1').innerText(), 'True, False, Not Given');
  await openMenu('kamus', '.wb-query');
  assert.equal(await page.locator('nav a[href="#kamus"]').innerText(),'Kamus');
  assert.equal(await page.locator('main h1').innerText(),'Kamus');
  assert.equal(await page.locator('a[href^="#flashcard"],.s-decks').count(),0);
  await page.locator('.wb-result').first().waitFor({timeout:30000});
  await page.click('.wb-tabs [href="#kamus/bab"]');
  await page.locator('.wb-reader .wb-paper').waitFor();
  await page.click('[data-study="memorize/0"]');
  await page.locator('[data-study="flip"]').click();
  await page.locator('.study-card h3').waitFor();
  await openMenu('review', '.review-card');
  await openMenu('bank', '#listings');
  await page.locator('a[href="#latihan/present"]').first().click();
  await page.locator('.answer').nth(1).click();
  await page.locator('#answer button').click();
  const feedback = await page.locator('.feedback').innerText();
  const selected = await page.locator('#answer input:checked').inputValue();
  await page.reload();
  assert.equal(await page.locator('#answer input:checked').inputValue(), selected);
  assert.equal(await page.locator('.feedback').innerText(), feedback);
  await openMenu('progres', '.stats');
  await openMenu('bank', '#listings');
  await page.locator('a[href="#latihan/present"]').first().click();
  assert.equal(await page.locator('.feedback').innerText(), feedback);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`Lulus ${width}px — lima menu, kategori IELTS, Kamus, jawaban dan pembahasan setelah muat ulang.`);
}

async function checkOldLesson() {
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  await page.goto(url);
  await page.evaluate(() => localStorage.setItem('rung.study.v1', JSON.stringify({
    last: 'ielts', saved: ['ielts'], notes: { ielts: 'Catatan sebelumnya' },
    memory: { 'lesson/ielts': { level: 2, due: '2026-12-26' } },
    days: { '2026-12-23': ['lesson/ielts'] }
  })));
  await page.reload();
  await page.goto(new URL('#belajar/truth', url).href);
  assert.equal(await page.locator('textarea').inputValue(), 'Catatan sebelumnya');
  await page.reload();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('rung.study.v1')));
  assert.deepEqual(state.saved, ['truth']);
  assert.deepEqual(state.memory, { 'lesson/truth': { level: 2, due: '2026-12-26' } });
  assert.deepEqual(state.days['2026-12-23'], ['lesson/truth']);
  assert.equal(state.notes.truth, 'Catatan sebelumnya');
  await page.close();
  console.log('Lulus — catatan, penanda, aktivitas dan jadwal review IELTS lama tetap terbaca.');
}

try {
  for (const width of [390, 1366]) await checkWebsite(width);
  await checkOldLesson();
} finally {
  await browser.close();
}
