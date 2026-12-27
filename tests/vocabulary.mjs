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
      const dir='tmp/r16';
      await mkdir(dir,{recursive:true});
      await page.pdf({path:`${dir}/RUNG-Vocabulary-${name}.pdf`,preferCSSPageSize:true,printBackground:true});
    }
    await page.emulateMedia({media:'screen'});
  }

  const tabs=async active=>{
    await find(`.wb-tabs a[href="#${active}"][aria-current]`).waitFor();
    assert.deepEqual(await find('.wb-tabs a').allInnerTexts(),['Cari arti','Per tema','Kata saya']);
    assert.equal(await find('.v-picker,.v-resume,a[href^="#kamus/semua"]').count(),0);
    await fit();
  };
  await go('belajar/vocab');
  await page.click('.vocab-entry');
  await tabs('kamus/bab/1');
  await page.click('.wb-tabs a[href="#kamus"]');
  await tabs('kamus');
  await page.click('.wb-tabs a[href="#kamus/mine"]');
  await tabs('kamus/mine');
  assert.equal(await rows.count(),0);

  for (const hash of ['flashcard','kamus/semua','kamus/semua/cetak/daftar','kamus/A1','kamus/A2/hafal',
    'vocabulary/B1','kamus/B2/cetak','kamus/C1','vocabulary/C2/hafal']){
    await go(hash);
    await page.waitForURL('**/#kamus');
    await find('.wb-query').waitFor();
    assert.equal(await find('main h1').innerText(),'Kamus');
    await tabs('kamus');
  }
  // Every old lesson list must open a complete chapter, even with an unrelated saved position.
  const topics=await page.evaluate(()=>vocabDecks.map(d=>[d.id,d.chapter]));
  for(const [topic,n] of topics){
    await go('kamus/topik/'+topic);
    await page.waitForURL('**/#kamus/bab/'+n);
    await tabs('kamus/bab/'+n);
    assert.equal(await page.inputValue('#wb-chapter'),String(n));
    assert.deepEqual(await find('.wb-group h3').allInnerTexts(),['Verb','Noun','Adjective','Adverb']);
    assert.equal(await find('.wb-group tbody tr').count(),25);
    assert.equal(await find('.v-library,.v-focus,.v-row').count(),0);
    assert.equal(await find('.wb-reader [href="#kamus/cetak/'+n+'"]').count(),1);
  }
  await go('vocabulary/topik/daily/hafal');
  await page.waitForURL('**/#kamus/bab/54');
  await page.click('.wb-tabs [aria-current]');
  await tabs('kamus/bab/54');
  await page.reload();
  await tabs('kamus/bab/54');
  await go('belajar/present');
  await page.getByRole('button',{name:'Latih 10 kata'}).click();
  assert.equal(await term.innerText(),'borrow');
  assert.equal(await find('.study-card h3').count(),0);
  await study('flip');
  assert.equal(await find('.study-card h3').innerText(),'meminjam');
  await find('.study-sample strong').waitFor();
  await study('remember');
  assert.equal(await term.innerText(),'lend');
  await study('flip');
  await study('again');
  await study('undo');
  assert.equal(await term.innerText(),'lend');
  await study('again');
  await page.reload();
  assert.equal(await term.innerText(),'usually');
  await fit();
  await go('review');
  await page.click('a[href="#review/kata"]');
  assert.equal(await term.innerText(),'lend');
  await go('belajar/present');
  await page.getByRole('button',{name:'Lanjut dari kata ke-3'}).click();
  assert.equal(await term.innerText(),'usually');

  await page.click('.v-back');
  await page.waitForURL('**/#belajar/present');
  await go('flashcard/mine');
  await page.waitForURL('**/#kamus/mine');
  const phrase='W'.repeat(65)+' <&>"', meaning='M'.repeat(100);
  await page.fill('[name=en]',phrase);
  await page.fill('[name=meaning]',meaning);
  await page.fill('[name=example]','An example.');
  await page.click('#study-create button');
  await find('.v-personal').waitFor();
  await page.click('.wb-tabs a[href="#kamus/bab"]');
  await tabs('kamus/bab/1');
  await page.click('.wb-tabs a[href="#kamus/mine"]');
  await find('.wb-tabs [href="#kamus/mine"][aria-current]').waitFor();
  assert.equal(await rows.count(),1);
  assert.equal(await find('.v-english').innerText(),phrase);
  await page.fill('#v-search','Tidak ada kata semacam ini');
  await find('.v-none').waitFor();
  assert.equal(await find('.v-row:visible').count(),0);
  await page.fill('#v-search',meaning);
  assert.equal(await find('.v-row:visible').count(),1);
  await fit();
  await page.click('a[href="#kamus/mine/cetak"]');
  await find('.v-sheet').first().waitFor();
  assert.equal(await find('.v-options select,.v-preview .wb-tabs').count(),0);
  assert.deepEqual(await printed(),[['1',phrase,meaning]]);
  await inspect('pribadi');
  await page.check('[name=mono]');
  await find('.v-sheets.mono').waitFor();
  await page.reload();
  await find('.v-sheets.mono').waitFor();
  assert.deepEqual(await printed(),[['1',phrase,meaning]]);
  await inspect('pribadi-hitam-putih');
  await page.evaluate(()=>{window.print=()=>{window.printRequested=true}});
  await study('print-words');
  assert.equal(await page.evaluate(()=>window.printRequested),true);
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

  // Reproduce the saved position shown in the report without grading any words.
  await page.evaluate(()=>{
    const sessions={'words-topik/daily':{key:'daily/remind',finished:false},'topic-7':{key:'unused',time:1}};
    localStorage.setItem('rung.study.v1',JSON.stringify({sessions}));
  });
  await page.reload();
  await go('kamus/topik/daily');
  await tabs('kamus/bab/54');
  assert.equal(await find('.wb-toolbar button').innerText(),'Mulai hafalan');
  assert.match(await find('.wb-counter').innerText(),/0 dari 25 kata hafal/);
  await go('belajar/parts');
  await page.getByRole('button',{name:'Lanjut dari kata ke-10',exact:true}).click();
  assert.equal(await term.innerText(),'remind');
  assert.match(await find('.card-status').innerText(),/Kata 10 dari 10.*0 sudah hafal/s);
  await study('flip');
  await study('remember');
  await find('.study-card h2').filter({hasText:'akhir daftar'}).waitFor();
  await study('memorize/0');
  assert.equal(await term.innerText(),'borrow');
  await go('belajar/daily-words');
  await page.click('.study-aside [href="#kamus/bab/7"]');
  await tabs('kamus/bab/7');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(`Lulus ${width}px · 3 tab, tautan lama, posisi, Review, pilihan cetak, lipatan, warna, hitam putih, kata pribadi.`);
}
try {
  for (const width of [360,1280]) await check(width);
} finally { await browser.close(); }
