import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

// Render the same print layout used by Cetak, with an empty guest profile.
const root=new URL('../rung/dist/',import.meta.url);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
try {
  const page=await browser.newPage();
  await page.emulateMedia({media:'print'});
  await page.goto(new URL('index.html#belajar/sentence',root).href);
  await page.locator('.sentence-handout').waitFor();
  await page.evaluate(async()=>{
    document.title='RUNG — '+document.querySelector('.sentence-sheet h2').textContent;
    await document.fonts.ready;
  });
  const output=await page.locator('.sentence-actions a[download]').getAttribute('href');
  const pdf=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true,tagged:true});
  // Chrome writes a separate /Page object for each sheet, including blank overflow.
  assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,2,
    'Periksa tata letak cetak. PDF harus tepat dua halaman A4.');
  await writeFile(new URL(output,root),pdf);
  console.log(`R18 · 2 halaman A4 · ${output}`);
} finally {
  await browser.close();
}
