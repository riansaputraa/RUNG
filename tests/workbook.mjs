import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
const base=process.env.QA_URL||'http://127.0.0.1:4173/';
async function check(width) {
  const mobile=width<600;
  const p=await browser.newPage({viewport:{width,height:mobile?800:860},isMobile:mobile,hasTouch:mobile});
  const errors=[],loads=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.url().endsWith('/wordnet-ind.json'))loads.push(r.url())});
  p.setDefaultTimeout(10000);
  const go=hash=>p.goto(new URL('#'+hash,base).href);
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
  const papers=p.locator('.wb-sheets .wb-paper');
  const term=p.locator('.study-term h2');
  const title=p.locator('.wb-reader .wb-title h2');
  await go('vocabulary');
  assert.equal(await title.innerText(),'In the bathroom');
  const summary=await p.evaluate(()=>workbook.chapters.map(c=>({
    counts:c.groups.map(g=>g.length),
    complete:c.groups.every((g,i)=>g.every(w=>w.id && w.forms.length===(i===0?4:1) && w.forms.every(([en,ipa])=>en&&ipa))),
    unique:new Set(c.words.map(w=>w.key)).size
  })));
  assert.equal(summary.length,50);
  for(const chapter of summary)assert.deepEqual(chapter,{counts:[10,5,5,5],complete:true,unique:25});
  const bath=p.locator('.wb-group tbody tr').filter({hasText:'mandi berendam'});
  assert.deepEqual(await bath.locator('[lang=en]').allTextContents(),['take a bath','took a bath','taken a bath','taking a bath']);
  await p.check('#wb-hide');
  assert.equal(await p.locator('.wb-id').first().isVisible(),false);
  await p.uncheck('#wb-hide');
  await fit();
  await p.click('a[aria-label="Bab berikutnya"]');
  await p.waitForURL('**/#vocabulary/bab/2');
  await p.selectOption('#wb-chapter','8');
  await p.waitForURL('**/#vocabulary/bab/8');
  const read=p.locator('.wb-group tbody tr').filter({hasText:'membaca'});
  assert.deepEqual(await read.locator('i').allTextContents(),['/ɹid/','/ɹɛd/','/ɹɛd/','/ˈɹidɪŋ/']);
  await read.locator('button').click();
  assert.equal(await term.innerText(),'read');
  assert.equal(await p.locator('.study-card h3').count(),0);
  await p.click('[data-study=flip]');
  assert.equal(await p.locator('.study-card h3').innerText(),'membaca');
  assert.equal(await p.locator('.wb-forms span').count(),4);
  await p.click('[data-study=again]');
  await p.reload();
  assert.equal(await term.innerText(),'write');
  await p.click('[data-study=flip]');
  await p.click('[data-study=remember]');
  await go('review');
  await p.click('[href="#flashcard/due"]');
  assert.equal(await term.innerText(),'read');
  await go('vocabulary');
  await p.locator('.wb-counter').filter({hasText:'1 dari 25'}).waitFor();
  await p.click('.wb-toolbar button');
  assert.equal(await term.innerText(),'listen');
  await go('vocabulary/semua/cetak/semua');
  await papers.nth(49).waitFor();
  assert.equal(loads.length,0);
  await fit();
  for(const [mono,name] of [[false,'warna'],[true,'hitam-putih']]){
    if(mono)await p.check('.wb-options [name=mono]');
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await papers.count(),50);
    assert.equal(await p.locator('.wb-sheets.mono').count(),Number(mono));
    await p.emulateMedia({media:'print'});
    const bad=await papers.evaluateAll(sheets=>sheets.flatMap((s,i)=>{
      const {bottom}=s.getBoundingClientRect();
      const foot=s.querySelector('.wb-foot').getBoundingClientRect();
      const tables=[...s.querySelectorAll('table')];
      const invalid=s.scrollHeight>s.clientHeight+1 || foot.bottom>bottom ||
        tables.length!==4 || tables.some((t,k)=>t.tBodies[0].rows.length!==[10,5,5,5][k] ||
         t.getBoundingClientRect().bottom>foot.top+1 || t.scrollWidth>t.clientWidth+1) ||
        s.querySelectorAll('td i').length!==55;
      return invalid?[i+1]:[];
    }));
    assert.deepEqual(bad,[]);
    if(!mobile&&process.argv.includes('--pdf')){
      await mkdir('output/pdf',{recursive:true});
      await p.pdf({path:`output/pdf/RUNG-Vocabulary-50-bab-${name}.pdf`,preferCSSPageSize:true,printBackground:true});
    }
    await p.emulateMedia({media:'screen'});
  }
  await p.selectOption('.wb-options #wb-chapter','50');
  assert.equal(await papers.count(),1);
  assert.equal(await papers.locator('h2').innerText(),'Academic writing');
  await p.selectOption('.wb-options [name=range]','seri');
  assert.equal(await papers.count(),10);
  await go('vocabulary/kamus');
  await p.locator('.wb-result').first().waitFor();
  await p.click('[data-example=towel]');
  await p.selectOption('.wb-query select','Verb');
  await p.locator('.wb-result strong').filter({hasText:'mengelap'}).first().waitFor();
  await p.click('[data-example="sikat gigi"]');
  await p.locator('.wb-result h3').filter({hasText:'toothbrush'}).first().waitFor();
  await fit();
  assert.equal(loads.length,1);
  await p.locator('[data-term=toothbrush]').first().click();
  await p.locator('#study-create [name=en]').waitFor();
  assert.equal(await p.inputValue('#study-create [name=meaning]'),'sikat gigi');
  await p.click('#study-create button');
  assert.equal(await term.innerText(),'toothbrush');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px · 50 bab, 1.250 entri, 2.750 pelafalan, hafalan, Review, kamus, kartu dan cetak.`);
}
try{for(const width of [360,1280])await check(width)}finally{await browser.close()}
