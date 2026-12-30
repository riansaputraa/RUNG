import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdirSync,readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {buildPreview} from '../scripts/build-preview.mjs';
import {buildReact} from '../scripts/build-react.mjs';

const base='http://rung.test/';
const root=resolve('tmp/r17-qa'),legacy=resolve(root,'old'),react=resolve(root,'new');
mkdirSync(root,{recursive:true});
buildPreview(legacy);
await buildReact(undefined,undefined,react);
await assert.rejects(buildReact('https://example.invalid',undefined,react),/SUPABASE/);
await assert.rejects(buildReact('https://example.invalid','sb_secret_invalid',react),/publishable/);
const html=readFileSync(resolve(react,'index.html'),'utf8');
assert.match(html,/react-ui.js/);
assert.doesNotMatch(html,/data-local|drive-links|\.\/reading\.js/);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

async function check(width){
  const mobile=width<=390;
  const page=await browser.newPage({viewport:{width,height:mobile?844:950},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  let site=legacy;
  // Replace files between navigations on one origin. Neither build gets to seed
  // storage directly. All progress is created using the previous UI.
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(base).origin)return route.abort();
    const file=resolve(site,url.pathname==='/'?'index.html':url.pathname.slice(1));
    assert.ok(file.startsWith(site+sep));
    return route.fulfill({path:file});
  });
  const go=async (path,marker)=>{
    await page.goto(base+'#'+path);
    await page.locator(marker).first().waitFor();
  };
  const use=async selector=>{
    const el=page.locator(selector).first();
    if(mobile)await el.tap();
    else await el.click();
  };
  const read=()=>page.evaluate(()=>{
    const {custom,memory,notes,sessions,saved}=JSON.parse(localStorage.getItem('rung.study.v1'));
    const {drafts,name,target}=JSON.parse(localStorage.getItem('rung.learn.v1'));
    return {custom,memory,notes,sessions,saved,drafts,name,target};
  });
  const note='Catatan lama <b>tetap teks</b>';
  await go('beranda','.brand');
  await use('[data-action=profile]');
  await page.fill('#settings [name=name]','Ayu');
  await page.fill('#settings [name=target]','25');
  await use('#settings button');
  await go('belajar/sentence','[data-study-note]');
  await page.fill('[data-study-note]',note);
  await use('[data-study="pin/sentence"]');
  await use('[data-study="rate-lesson/again"]');
  await go('kamus/mine','#study-create');
  await page.fill('[name=en]','personal notebook');
  await page.fill('[name=meaning]','buku catatan pribadi');
  await use('#study-create button');
  await go('kamus/bab/1/hafal','[data-study=flip]');
  await use('[data-study=flip]');
  await use('[data-study=remember]');
  const word=await page.innerText('.study-term h2');
  await go('latihan/present','#answer');
  await page.locator('.answer').nth(1).click();
  await use('#answer button');
  const feedback=await page.innerText('.feedback');
  const before=await read();
  assert.equal(before.notes.sentence,note);
  assert.ok(before.memory['lesson/sentence'].due&&before.sessions['topic-1'].key);
  assert.equal(before.custom[0][0],'personal notebook');
  assert.equal(before.drafts.present.answers.length,1);
  site=react;
  await page.reload();
  await page.waitForSelector('header.modern nav');
  assert.equal(await page.getAttribute('html','data-theme'),'dark');
  assert.equal(await page.evaluate(()=>localStorage.getItem('rung.theme')),null);
  await use('[aria-label="Mode terang"]');
  await page.reload();
  await page.waitForSelector('html[data-theme="light"] header.modern nav');
  assert.equal(await page.innerText('.feedback'),feedback);
  assert.deepEqual(await read(),before);

  const layout=async name=>{
    await page.evaluate(()=>document.fonts.ready);
    const problems=await page.evaluate(()=>{
      const out=[];
      if(document.documentElement.scrollWidth>innerWidth+1)out.push('page');
      for(const el of document.querySelectorAll('nav a,header.modern .tools>*,.modern .cta,.modern .topic,.modern .pin,.modern .seg a')){
        const r=el.getBoundingClientRect();
        if(r.width&&(r.x<-.5||r.right>innerWidth+.5||r.height<43.9||r.width<43.9||el.scrollWidth>el.clientWidth+2))
          out.push([el.outerHTML.slice(0,70),r.x,r.width,r.height,el.scrollWidth]);
      }
      return out;
    });
    assert.deepEqual(problems,[],width+' '+name+' '+JSON.stringify(problems));
    await page.screenshot({path:resolve(root,width+'-'+name+'.png')});
  };
  const menu=async (path,marker)=>{
    await use('nav [href="#'+path+'"]');
    await page.waitForSelector('nav [href="#'+path+'"][aria-current]');
    await page.locator('main.modern '+marker).first().waitFor();
    await layout(path);
  };
  await menu('beranda','.hero');
  assert.match(await page.innerText('h1'),/Ayu/);
  assert.match(await page.innerText('.home-summary'),/25 soal/);
  assert.match(await page.locator('body').evaluate(e=>getComputedStyle(e).fontFamily),/Jakarta/);
  await menu('belajar','.lesson-entry');
  assert.equal(await page.locator('.lesson-entry').count(),25);
  await use('.topic.grammar');
  await page.waitForSelector('.topic.grammar[aria-current]');
  assert.equal(await page.locator('.groups .list').count(),1);
  await use('.lesson-entry [href="#belajar/sentence"]');
  await page.waitForSelector('.sentence-parts');
  assert.equal(await page.inputValue('[data-study-note]'),note);
  await menu('kamus','.wb-query');
  assert.equal(await page.locator('.wb-tabs a').count(),3);
  await page.locator('.wb-result').first().waitFor({timeout:45000});
  await page.locator('.wb-stats').filter({hasText:'250.000'}).waitFor({timeout:45000});
  assert.match(await page.innerText('.wb-stats'),/250\.000/);
  await page.fill('.wb-query input','went');
  await page.press('.wb-query input','Enter');
  await page.waitForSelector('.wb-result [data-term="go"]');
  assert.deepEqual(await page.locator('.wb-variants b').allTextContents(),['go','went','gone','going']);
  await use('.wb-tabs [href="#kamus/mine"]');
  await page.getByText('personal notebook',{exact:true}).first().waitFor();
  await use('.wb-tabs [href="#kamus"]');
  await page.waitForSelector('.wb-result [data-term="go"]');
  assert.equal(await page.inputValue('.wb-query input'),'went');
  await go('kamus/topik/daily','.wb-reader');
  assert.equal(new URL(page.url()).hash,'#kamus/bab/54');
  await go('vocabulary/bab/1','.wb-reader');
  await use('.wb-toolbar [data-study="memorize/1"]');
  await page.waitForSelector('.study-term h2');
  assert.equal(await page.innerText('.study-term h2'),word);
  // Resuming a chapter makes it the latest chapter without moving its cursor.
  const resumed=(await read()).sessions['topic-1'];
  assert.ok(resumed.time>=before.sessions['topic-1'].time);
  before.sessions['topic-1'].time=resumed.time;
  await menu('review','.review-card');
  await use('[data-study="review-filter/notes"]');
  assert.equal(await page.innerText('.review-card blockquote p'),note);
  assert.equal(await page.locator('blockquote p b').count(),0);
  await menu('bank','#listings');
  await page.fill('.controls input','present');
  await use('#listings [href="#latihan/present"]');
  assert.equal(await page.innerText('.feedback'),feedback);
  await page.reload();
  assert.equal(await page.inputValue('#answer input:checked'),'1');
  assert.deepEqual(await read(),before);
  await menu('progres','#dashboard');
  await page.locator('[aria-label="Mode gelap"]').press('Enter');
  await page.reload();
  await page.waitForSelector('[data-theme="dark"] .progress');
  for(const path of ['beranda','belajar','kamus','review','bank','progres']){
    await go(path,'main.modern h1');
    await page.waitForSelector('nav [href="#'+path+'"][aria-current]');
    await layout(path+'-dark');
  }
  await go('beranda','.home-summary');
  await page.addStyleTag({content:'*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.glass,nav{background:var(--solid)!important}'});
  await layout('opaque');
  assert.deepEqual(await read(),before);
  await use('[data-action=goal]');
  await page.fill('#settings input','15');
  await use('#settings button');
  assert.match(await page.innerText('.home-summary'),/15 soal/);
  await use('.track-switch');
  await use('[data-track="itp"]');
  assert.match(await page.innerText('.hero'),/ITP/);
  await go('kamus/mine','.v-add');
  await use('.v-add summary');
  await page.fill('#study-create [name=en]','another entry');
  await page.fill('#study-create [name=meaning]','entri lain');
  await use('#study-create button');
  assert.equal((await read()).custom.length,2);
  if(width===360){
    await page.addInitScript(()=>{delete window.CSSScopeRule});
    await page.reload();
    await page.waitForSelector('header .brand');
    assert.equal((await read()).custom.length,2);
    await go('latihan/present','#answer');
    assert.equal(await page.innerText('.feedback'),feedback);
    assert.equal(await page.locator('link[href="./style.css"]').count(),1);
    assert.equal(await page.locator('link[href^="./react-ui.css"]').count(),0);
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Lulus '+width+' px · enam menu, data tamu lama, R18, tautan lama, Kamus, Review, draf, tema dan target.');
}
try{
  for(const width of [360,1280,757,390])await check(width);
}finally{await browser.close()}
