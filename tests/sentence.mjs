import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const url=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
const title='Susunan kalimat dan pemilihan predikat';
const filename='RUNG-Susunan-Kalimat.pdf';
const asset=await readFile(new URL('../rung/dist/assets/'+filename,import.meta.url));
const correct=[
  'Rani is at home now.',
  'Do they work here? · Does Rani work here?',
  'Who called you? · Who did you call?',
  'The reports are being checked now.',
  'has been writing'
];

async function checkPrint(p,download){
  const actions=p.locator('.sentence-actions');
  const link=actions.getByRole('link',{name:'Unduh PDF'});
  assert.ok(await link.isVisible());
  assert.equal(await link.getAttribute('href'),'./assets/'+filename);
  assert.ok(await actions.evaluate(el=>el.getBoundingClientRect().right<=innerWidth+1));
  await p.evaluate(()=>{window.print=()=>{window.printCalled=true};window.printCalled=false});
  await actions.getByRole('button',{name:'Cetak'}).click();
  assert.equal(await p.evaluate(()=>window.printCalled),true);
  if(download){
    const [file]=await Promise.all([p.waitForEvent('download'),link.click()]);
    assert.equal(file.suggestedFilename(),filename);
    assert.ok((await readFile(await file.path())).equals(asset));
  }
  assert.ok(await p.locator('.sentence-handout').isHidden());
  await p.emulateMedia({media:'print'});
  const sheets=p.locator('.sentence-sheet');
  assert.equal(await sheets.count(),2);
  assert.deepEqual(await sheets.locator('tbody').evaluateAll(rows=>rows.map(t=>t.rows.length)),[4,4,6]);
  const content=await p.innerText('body');
  assert.match(content,/Who called you\?[\s\S]+Who did you call\?[\s\S]+Present perfect continuous/);
  assert.doesNotMatch(content,/Who wrote the report|Unduh PDF|Cek penguasaan/);
  assert.equal(await p.locator('textarea:visible,nav:visible,#lesson-status:visible,.study-line:visible,.sentence:visible').count(),0);
  const pdf=await p.pdf({format:'A4',preferCSSPageSize:true});
  assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,2);
  await p.emulateMedia({media:'screen'});
  return content;
}

async function check(width){
  const p=await browser.newPage({viewport:{width,height:844}});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(20000);
  const go=async route=>p.goto(new URL('#'+route,url).href);
  const fit=async()=>{
    await p.evaluate(()=>document.fonts.ready);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 &&
      [...document.querySelectorAll('.sentence :is(td,th,a,.sentence-parts div)')].every(el=>
        el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<=innerWidth+1)),`Lebar ${width}`);
  };
  await go('belajar/phrase');
  await p.locator('.study-article').waitFor();
  assert.equal(await p.locator('.sentence-actions,.sentence-handout').count(),0);
  await p.click('.study-aside a[href="#belajar/sentence"]');
  await p.locator('.sentence-parts').waitFor();
  assert.equal(await p.innerText('h1'),title);
  assert.equal(await p.locator('.sentence-parts strong').count(),4);
  await fit();
  const note='Who wrote the report?';
  await p.fill('textarea',note);
  const printed=await checkPrint(p,true);
  await p.click('.sentence-next');
  await p.locator('.sentence-forms').waitFor();
  assert.deepEqual(await p.locator('.sentence tbody').evaluateAll(rows=>rows.map(t=>t.rows.length)),[4,6]);
  const pairs=p.locator('.sentence table').nth(1).locator('tbody tr');
  assert.match(await pairs.nth(4).innerText(),/Rani is checking the report now\.[\s\S]*The report is being checked now\./);
  assert.match(await pairs.last().innerText(),/been being.*jarang/);
  for(const id of ['present','past','future','ongoing','passive'])
    assert.equal(await p.locator(`.sentence a[href="#belajar/${id}"]`).count(),1);
  await fit();
  assert.equal(await checkPrint(p,false),printed);
  for(const form of ['write','wrote','written','writing']){
    const link=p.locator(`.sentence-forms a[href="#kamus/cari/${form}"]`);
    assert.equal(await link.count(),1);
    if(width===390){
      await link.click();
      const hit=await p.locator('.wb-result').first().innerText();
      assert.ok(hit.toLowerCase().includes(form),hit);
      await p.goBack();
      await p.locator('.sentence-forms').waitFor();
    }
  }
  await p.click('.sentence-next');
  await p.locator('.sentence .s-example').first().waitFor();
  assert.deepEqual(await p.locator('.sentence .s-example strong').allInnerTexts(),['Who called you?','Who did you call?']);
  const article=await p.innerText('.sentence');
  for(const q of ['Do they check?','Does she check?','Did Rani write it?'])assert.ok(article.includes(q));
  await fit();
  assert.equal(await checkPrint(p,false),printed);
  await p.reload();
  assert.equal(await p.inputValue('textarea'),note);
  await p.click('.study-aside a[href="#belajar/present"]');
  await p.getByRole('heading',{name:'Simple present',exact:true}).waitFor();
  assert.equal(await p.locator('.sentence-actions,.sentence-handout').count(),0);
  await go('belajar/sentence');
  await p.click('[data-study="rate-lesson/known"]');
  await p.click('#lesson-status a[href="#latihan/cek-sentence"]');
  const seen=new Set();
  for(let i=0;i<5;i++){
    const id=await p.getAttribute('#answer','data-question');
    assert.match(id,/^check\/v1\/sentence\/0[1-5]$/);
    seen.add(id);
    const q=await p.evaluate(id=>lessonChecks.resolve(id),id);
    assert.equal(q.options[q.answer],correct[Number(id.slice(-1))-1]);
    await p.locator('#answer .answer').nth(id.endsWith('/04')?(q.answer+1)%3:q.answer).click();
    await p.click('#answer button');
    assert.ok((await p.innerText('.feedback')).includes(q.why));
    await p.click('#answer button');
    await p.waitForFunction(id=>document.querySelector('#answer')?.dataset.question!==id,id);
  }
  assert.equal(seen.size,5);
  assert.equal(await p.innerText('.finish .ring b'),'80%');
  assert.match(await p.innerText('.path-result'),/Dikuasai/);
  await p.reload();
  await go('peta');
  assert.equal(await p.innerText('[data-lesson="sentence"] .path-status'),'Dikuasai');
  await go('belajar/sentence/pola');
  assert.equal(await p.inputValue('textarea'),note);
  assert.match(await p.innerText('#lesson-status'),/Dikuasai/);
  for(const route of ['review','kesalahan','progres']){
    await go(route);
    await p.waitForFunction(([route,title])=>document.querySelector('main').innerText.includes(
      route==='kesalahan'?'Rani is checking the reports now':title),[route,title]);
  }
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px — tiga tab, cetak 2 halaman, unduh PDF, 4/5, catatan, review, kesalahan dan progres.`);
}

try {
  for(const width of [390,757,1280,360])await check(width);
}finally{await browser.close()}
