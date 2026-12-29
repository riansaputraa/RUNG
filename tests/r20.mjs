import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';

const base='http://rung.test/';
const site=resolve('tmp/r20-qa/site');
await buildReact(undefined,undefined,site);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
const sizes=[1280,757,390,360];
async function check(width){
  const touch=width<1000;
  const p=await browser.newPage({viewport:{width,height:width<=390?844:940},
    isMobile:width<=390,hasTouch:touch,reducedMotion:'reduce',acceptDownloads:true});
  p.setDefaultTimeout(9000);
  const errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(base).origin||route.request().method()!=='GET'){
      requests.push(url.origin);
      return route.abort();
    }
    const path=resolve(site,url.pathname==='/'?'index.html':url.pathname.slice(1));
    assert.ok(path.startsWith(site+sep));
    return route.fulfill({path});
  });
  const use=el=>touch?el.tap():el.press('Enter');
  const ask=async value=>{
    const field=p.locator('.wb-query input');
    await field.fill(value);
    await field.press('Enter');
  };
  const report=p.locator('.wb-report');
  const audit=async name=>{
    const failures=await p.evaluate(()=>{
      const problems=[];
      if(document.documentElement.scrollWidth>innerWidth+1)problems.push('page');
      for(const n of document.querySelectorAll('.wb-result,.wb-report,.wb-save button,.wb-report :is(select,textarea,button)')){
        const b=n.getBoundingClientRect();
        if(b.left<0||b.right>innerWidth+1||b.width<44||b.height<44||n.scrollWidth>n.clientWidth+2)
          problems.push(n.tagName+' '+n.className);
      }
      return problems;
    });
    assert.deepEqual(failures,[],name);
    await p.screenshot({path:resolve('tmp/r20-qa',width+'-'+name+'.png')});
  };
  await p.goto(base+'#kamus/cari/bank');
  await p.locator('.wb-reviewed').first().waitFor();
  await use(p.locator('[aria-label="Mode terang"]'));
  const results=p.locator('.wb-result');
  const meanings=p.locator('.wb-result strong');
  const button=results.nth(1).locator('[data-report]');
  for(const theme of ['light','dark']){
    if(theme==='dark'){
      await use(p.locator('[aria-label="Mode gelap"]'));
      await p.addStyleTag({content:'*{backdrop-filter:none!important}'});
    }
    await ask('bank');
    assert.deepEqual(await meanings.allTextContents(),['bank','tepi sungai']);
    assert.equal(await p.locator('.wb-reviewed').count(),2);
    await audit(theme+'-bank');
    await use(button);
    await report.waitFor();
    assert.equal(await report.locator('select').inputValue(),'tepi sungai');
    assert.match(await report.innerText(),/bank · Noun · RUNG/);
    const note=report.locator('textarea');
    assert.ok(await note.evaluate(el=>document.activeElement===el));
    await audit(theme+'-laporan');
    await note.fill('   ');
    await use(report.locator('[type=submit]'));
    assert.match(await report.locator('[role=status]').innerText(),/Tulis usulan/);
    await note.fill('Cek contoh di tepi sungai.');
    const pending=p.waitForEvent('download');
    await use(report.locator('[type=submit]'));
    const file=await pending;
    const data=JSON.parse(readFileSync(await file.path(),'utf8'));
    assert.deepEqual(data,{type:'dictionary-sense',version:'2026-12-28',
      contentId:'["RUNG","bank","Noun","","tepi sungai"]',source:'RUNG',en:'bank',pos:'Noun',
      meaning:'tepi sungai',note:'Cek contoh di tepi sungai.'});
    if(touch)await use(report.locator('[data-close-report]'));
    else await p.keyboard.press('Escape');
    assert.equal(await report.count(),0);
    assert.equal(await button.getAttribute('aria-expanded'),'false');
    assert.ok(await button.evaluate(el=>el===document.activeElement));
    assert.equal(await p.inputValue('.wb-query input'),'bank');
  }
  for(const [en,id] of [['bank account','rekening bank'],['river bank','tepi sungai'],['lie','berbaring'],
    ['lie','berbohong'],['lie','kebohongan'],['make sense','masuk akal'],['lie in ruins','tinggal puing-puing']]){
    for(const q of [en,id]){
      await ask(q);
      const card=results.filter({has:p.locator(`[data-term="${en}"][data-meaning="${id}"]`)}).first();
      assert.equal(await card.locator('.wb-reviewed').count(),1,q);
      assert.equal(await card.locator('.wb-example p').count(),2,q);
    }
  }
  await ask('lie in ruins');
  assert.match(await results.first().innerText(),/Dikoreksi AI/);
  await use(results.first().locator('[data-report]'));
  assert.match(await report.innerText(),/ParaCrawl/);
  await ask('lie');
  assert.equal(await report.count(),0);
  assert.deepEqual(await results.first().locator('.wb-variants b').allTextContents(),['lie','lay','lain','lying']);
  assert.deepEqual(await results.nth(1).locator('.wb-variants b').allTextContents(),['lie','lied','lied','lying']);
  await use(p.locator('[data-more]'));
  assert.ok(await p.locator('.wb-unchecked').count());
  const multi=results.filter({has:p.locator('[data-meaning="bohong"]')}).first();
  await use(multi.locator('[data-report]'));
  await report.locator('select').selectOption({label:'kebohongan'});
  assert.equal(await report.locator('select').inputValue(),'kebohongan');
  if(width===1280){
    // Verify the HTML actually shown, including senses hidden under "hasil lain".
    const missing=await p.evaluate(async()=>{
      const {reviews}=await wordLookup.index();
      const form=document.querySelector('.wb-query');
      const failures=[];
      for(const r of reviews.rows){
        form.querySelector('input').value=r.en;
        form.requestSubmit();
        document.querySelector('[data-more]')?.click();
        const ok=[...document.querySelectorAll('.wb-result')].some(card=>
          card.querySelector('[data-term]')?.dataset.term===r.en&&
          card.querySelector('small').textContent.endsWith(r.source)&&
          card.querySelector('.wb-context')?.textContent===r.context&&
          card.querySelector('.wb-reviewed')?.textContent===(r.status==='corrected'?'Dikoreksi AI':'Ditinjau AI')&&
          [...card.querySelectorAll('.wb-example p')].every((n,i)=>n.textContent===r.example[i])&&
          card.querySelectorAll('.wb-example p').length===2);
        if(!ok)failures.push([r.source,r.pos,r.en]);
      }
      return failures;
    });
    assert.deepEqual(missing,[]);
    await ask('bohong');
    await p.selectOption('.wb-query select','Verb');
    assert.match(await p.locator('.wb-results').innerText(),/She lied about the price/);
    assert.doesNotMatch(await p.locator('.wb-results').innerText(),/It was a lie\./);
    await p.selectOption('.wb-query select','');
    await ask('bank');
    await use(results.first().locator('[data-term]'));
    await p.locator('#study-create [name=meaning]').fill('Contoh privat');
    await use(p.locator('#study-create button'));
    await p.locator('.v-personal .v-english').first().waitFor();
    await use(p.locator('.wb-tabs a[href="#kamus"]'));
    await results.first().waitFor();
    await ask('bank');
    assert.match(await results.first().innerText(),/Contoh privat/);
    assert.equal(await results.first().locator('[data-report],.wb-reviewed,.wb-unchecked').count(),0);
  }
  assert.deepEqual(requests,[]);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(width,'px · dua tema, konteks, laporan lokal dan pencarian dua arah lulus');
}
try{for(const width of sizes)await check(width)}finally{await browser.close()}
