import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const base=process.env.QA_URL||'http://127.0.0.1:4173/';
const exportPDF=process.argv.includes('--pdf');
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function check(width) {
  const mobile=width<600;
  const page=await browser.newPage({viewport:{width,height:mobile?800:860},isMobile:mobile,hasTouch:mobile});
  page.setDefaultTimeout(6500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const go=hash=>page.goto(new URL('#'+hash,base).href);
  const find=selector=>page.locator(selector);
  const study=id=>page.click(`[data-study="${id}"]`);
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url());
  const rows=find('.v-row');
  const term=find('.study-term h2');
  const printed=()=>find('.v-sheet tbody tr').evaluateAll(list=>list.map(row=>
    [row.cells[0].textContent,row.cells[2].textContent,row.cells[3].textContent]));
  async function inspect(name) {
    await page.evaluate(()=>document.fonts.ready);
    await fit();
    await page.emulateMedia({media:'print'});
    const findings=await find('.v-sheet').evaluateAll(pages=>pages.map(p=>{
      const {left,width,bottom}=p.getBoundingClientRect();
      const tr=[...p.querySelectorAll('tbody tr')];
      return tr.length>0 && p.scrollHeight<=p.clientHeight+1 &&
        p.querySelector('.v-paper-foot').getBoundingClientRect().bottom<bottom &&
        p.querySelectorAll('th').length===4 &&
        tr.every(row=>{
          const english=row.cells[2], meaning=row.cells[3];
          const mid=left+width/2;
          return Math.abs(meaning.getBoundingClientRect().left-mid)<1 &&
            english.getBoundingClientRect().right<=mid+1 &&
            [english,meaning].every(c=>c.scrollWidth<=c.clientWidth+1);
        });
    }));
    assert.ok(findings.length>0 && findings.every(Boolean),name+' '+findings);
    if (exportPDF&&!mobile) {
      const dir=name==='pribadi'?'tmp/r16':'output/pdf';
      await mkdir(dir,{recursive:true});
      await page.pdf({path:`${dir}/RUNG-Vocabulary-${name}.pdf`,preferCSSPageSize:true,printBackground:true});
    }
    await page.emulateMedia({media:'screen'});
  }

  await go('belajar/vocab');
  await page.click('.vocab-entry');
  await page.click('.wb-tabs a[href="#kamus/semua"]');
  await rows.first().waitFor();
  const words=await rows.evaluateAll(list=>list.map(b=>[b.children[0].textContent,b.children[1].textContent,b.children[2].textContent]));
  assert.equal(words.length,await page.evaluate(()=>vocabDecks.flatMap(d=>d.cards).length));
  assert.ok(words.every(([n],i)=>Number(n)===i+1));
  await fit();
  await page.click('a[href="#kamus/semua/cetak/daftar"]');
  await find('.v-sheet').first().waitFor();
  assert.deepEqual(await printed(),words);
  await inspect('warna');
  await page.check('[name=mono]');
  await find('.v-sheets.mono').waitFor();
  assert.deepEqual(await printed(),words);
  await inspect('hitam-putih');
  await page.evaluate(()=>{window.print=()=>{window.printRequested=true}});
  await study('print-words');
  assert.equal(await page.evaluate(()=>window.printRequested),true);

  await go('flashcard');
  await page.waitForURL('**/#kamus');
  await find('.wb-query').waitFor();
  assert.equal(await find('main h1').innerText(),'Kamus');
  await page.click('.wb-tabs a[href="#kamus/semua"]');
  await page.click('.v-levels a[href="#kamus/A2"]');
  await find('.v-levels a[href="#kamus/A2"][aria-current]').waitFor();
  const english=await find('.v-english').allTextContents();
  const numbers=await find('.v-num').allTextContents();
  const at=english.indexOf('borrow');
  assert.ok(at>=0);
  await page.fill('#v-search','Tidak ada kata semacam ini');
  await find('.v-none').waitFor();
  assert.equal(await find('.v-row:visible').count(),0);
  await page.fill('#v-search','meminjam');
  await find('.v-row:visible').filter({hasText:'borrow'}).click();
  assert.equal(await term.innerText(),'borrow');
  assert.equal(await find('.study-card h3').count(),0);
  await study('flip');
  assert.equal(await find('.study-card h3').innerText(),'meminjam');
  await find('.study-sample strong').waitFor();
  await study('remember');
  assert.equal(await term.innerText(),english[at+1]);
  await study('flip');
  await study('again');
  await study('undo');
  assert.equal(await term.innerText(),english[at+1]);
  await study('again');
  await page.reload();
  assert.equal(await term.innerText(),english[at+2]);
  await fit();
  await go('review');
  await page.click('a[href="#review/kata"]');
  assert.equal(await term.innerText(),english[at+1]);
  await go('kamus/semua');
  await page.click('.v-resume');
  assert.equal(await term.innerText(),english[at+2]);
  await page.click('a[href="#kamus/A2/cetak"]');
  await page.check('[name=pending]');
  const pending=numbers.filter((_,i)=>i!==at);
  assert.deepEqual((await printed()).map(row=>row[0]),pending);
  await page.selectOption('select[name=scope]','semua');
  assert.deepEqual(await printed(),words.filter(([n])=>n!==numbers[at]));
  await page.reload();
  await find('.v-sheet').first().waitFor();
  assert.deepEqual(await printed(),words.filter(([n])=>n!==numbers[at]));

  await go('flashcard/mine');
  await page.waitForURL('**/#kamus/mine');
  const phrase='W'.repeat(65)+' <&>"', meaning='M'.repeat(100);
  await page.fill('[name=en]',phrase);
  await page.fill('[name=meaning]',meaning);
  await page.fill('[name=example]','An example.');
  await page.click('#study-create button');
  await find('.v-personal').waitFor();
  await page.click('.wb-tabs a[href="#kamus/semua"]');
  await page.click('.v-levels a[href="#kamus/mine"]');
  await find('.wb-tabs [href="#kamus/mine"][aria-current]').waitFor();
  assert.equal(await rows.count(),1);
  assert.equal(await find('.v-english').innerText(),phrase);
  await fit();
  await page.click('a[href="#kamus/mine/cetak"]');
  await find('.v-sheet').first().waitFor();
  assert.deepEqual(await printed(),[[String(words.length+1),phrase,meaning]]);
  await inspect('pribadi');
  await go('kamus/mine');
  await page.click('.v-focus button');
  await study('flip');
  await fit();
  await study('remember');
  await find('.study-card h2').filter({hasText:'akhir daftar'}).waitFor();
  await page.click('a[href="#kamus/mine/cetak"]');
  await page.check('[name=pending]');
  assert.equal(await find('.v-sheet').count(),0);
  assert.ok(await find('[data-study=print-words]').isDisabled());
  await go('bank');
  await page.fill('.controls input[type=search]','Pencarian tanpa hasil R16');
  await find('#listings .empty').waitFor();
  await page.click('[data-action=search]');
  await page.fill('#modal input[type=search]','borrow');
  await find('#hits a[href="#kamus/cari/borrow"]').first().click();
  await find('.wb-result strong').filter({hasText:'meminjam'}).first().waitFor({timeout:30000});
  assert.equal(await find('.wb-query input').inputValue(),'borrow');
  await go('kamus/mine');
  page.once('dialog',d=>d.accept());
  await page.click('[data-study="remove/0"]');
  await find('.v-personal').waitFor({state:'detached'});
  await page.reload();
  await find('#study-create').waitFor();
  assert.equal(await find('.v-personal').count(),0);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(`Lulus ${width}px · ${words.length} kata, posisi, Review, pilihan cetak, lipatan, warna, hitam putih, kata pribadi.`);
}
try {
  for (const width of [360,1280]) await check(width);
} finally { await browser.close(); }
