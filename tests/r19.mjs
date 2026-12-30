import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdirSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {buildReact} from '../scripts/build-react.mjs';

const base='http://rung.test/';
const root=resolve('tmp/r19-qa'),site=resolve(root,'site');
mkdirSync(root,{recursive:true});
await buildReact(undefined,undefined,site);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

async function check(width){
  const touch=width<1000;
  const p=await browser.newPage({viewport:{width,height:width<720?844:950},
    isMobile:width<720,hasTouch:touch,reducedMotion:'reduce'});
  p.setDefaultTimeout(9000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
  let fail=true,release;
  const hold=new Promise(r=>release=r);
  await p.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(base).origin)return route.abort();
    const file=resolve(site,url.pathname==='/'?'index.html':url.pathname.slice(1));
    assert.ok(file.startsWith(site+sep));
    if(fail&&url.pathname==='/assets/dictionary.json'){
      await hold;
      return route.fulfill({status:503,body:''});
    }
    return route.fulfill({path:file});
  });
  const el=s=>p.locator(s).first();
  const visible=s=>el(s).waitFor();
  const use=async s=>touch?el(s).tap():el(s).press('Enter');
  const focused=async s=>assert.ok(await el(s).evaluate(n=>n===document.activeElement),s);
  const go=async (url,s)=>{await p.goto(base+'#'+url);await visible(s)};
  const nav=async (url,s)=>{
    await use('nav a[href="#'+url+'"]');
    await visible('nav a[href="#'+url+'"][aria-current="page"]');
    await visible(s);
  };
  const audit=async name=>{
    await p.evaluate(()=>document.fonts.ready);
    const problems=await p.evaluate(()=>{
      const issues=[];
      if(document.documentElement.scrollWidth>innerWidth+1)issues.push('overflow');
      if(document.querySelectorAll('main h1').length!==1)issues.push('heading');
      if(document.querySelectorAll('header nav [aria-current]').length!==1)issues.push('menu');
      const elements=document.querySelectorAll('header nav a,.tools>*,.wb-tabs a,.wb-switch a,.wb-toolbar button,.wb-samples button,.modern .small-btn,.pin,.catalog .bookmark,.filters a,.trend-controls button,.review-filters button');
      for(const n of elements){
        const b=n.getBoundingClientRect();
        if(!b.width)continue;
        if(b.width<43.9||b.height<43.9||b.x<-.5||b.right>innerWidth+.5||n.scrollWidth>n.clientWidth+2)
          issues.push([n.className,n.textContent.trim().slice(0,24),b.width,b.height,b.x,n.scrollWidth]);
      }
      for(const n of document.querySelectorAll('.wb-paper td,.wb-paper th,.wb-reader select,.wb-title h2,.lesson-entry .grow,.review-card h2')){
        if(n.clientWidth&&n.scrollWidth>n.clientWidth+2&&n.tagName!=='SELECT')issues.push(n.outerHTML.slice(0,85));
      }
      return issues;
    });
    await p.screenshot({path:resolve(root,width+'-'+name+'.png')});
    assert.deepEqual(problems,[],width+' '+name+' '+JSON.stringify(problems.slice(0,6)));
  };
  const back=async s=>{await p.goBack();await visible(s)};
  const selected=()=>p.evaluate(()=>document.querySelector('#answer :checked')?.value);
  async function checkCatalog(page,theme){
    await go(page,`main.classic>.catalog [href="#${page}/grammar"]`);
    await visible('main .catalog .row');
    await p.evaluate(()=>document.fonts.ready);
    const panel=await p.locator('main').boundingBox();
    for(const selector of ['.page-intro','.controls','#listings','.row']){
      const box=await el('main .catalog '+selector).boundingBox();
      const left=box.x-panel.x,right=panel.x+panel.width-box.x-box.width;
      assert.ok(left>=15.9&&Math.abs(left-right)<1,
        `${page} ${width}px ${selector} · tepi kiri ${left}px, kanan ${right}px`);
    }
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.screenshot({path:resolve(root,`${width}-${page}-${theme}.png`)});
  }
  // scrollIntoView() can succeed even when CSS prevents users from scrolling.
  async function scrollPage(){
    assert.ok(await p.evaluate(()=>document.documentElement.scrollHeight>innerHeight+100));
    if(touch){
      const client=await p.context().newCDPSession(p);
      const swipe=(type,y)=>client.send('Input.dispatchTouchEvent',{
        type,touchPoints:y?[{x:Math.round(width/2),y}]:[]
      });
      await swipe('touchStart',600);
      for(const y of [550,480,400,320,240])await swipe('touchMove',y);
      await swipe('touchEnd');
      await client.detach();
    }else{
      await p.mouse.move(width/2,450);
      await p.mouse.wheel(0,480);
    }
    await p.waitForFunction(()=>scrollY>100);
    await p.keyboard.press('Home');
    await p.waitForFunction(()=>scrollY===0);
  }
  await go('beranda','.hero');
  await use('[aria-label="Mode terang"]');
  await audit('beranda');
  await use('[data-action="search"]');
  await visible('dialog[open]');
  await p.keyboard.press('Escape');
  await p.locator('dialog').waitFor({state:'hidden'});
  await nav('bank','#bank-search');
  await scrollPage();
  const bookmark='[data-save="p-parts"]';
  await use(bookmark);
  await visible(bookmark+'[aria-pressed=true]');
  await checkCatalog('tersimpan','light');
  await go('materi','.lesson-entry');
  assert.equal(new URL(p.url()).hash,'#belajar');
  await nav('belajar','.lesson-entry');
  await audit('belajar');
  await use('[data-study="pin/parts"]');
  await visible('[data-study="pin/parts"][aria-pressed=true]');
  await focused('[data-study="pin/parts"]');
  await use('.lesson-entry [href="#belajar/parts"]');
  await visible('[data-study-note]');
  await p.fill('[data-study-note]','Catatan uji R19');
  await use('.study-line [href="#belajar"]');
  await visible('.lesson-entry');
  await nav('bank','#bank-search');
  await audit('bank');
  await scrollPage();
  await use('.catalog .heading button');
  await focused('#bank-search');
  await p.fill('#bank-search','xxx R19');
  await use('[data-clear-search]');
  await focused('#bank-search');
  assert.equal(await p.inputValue('#bank-search'),'');
  await p.fill('#bank-search','present');
  await use('.filters [href="#bank/grammar"]');
  await visible('.filters [href="#bank/grammar"][aria-current]');
  assert.equal(await p.inputValue('#bank-search'),'present');
  await focused('.filters [href="#bank/grammar"]');
  await audit('filtered');
  const pack='#listings .row-title [href="#latihan/present"]';
  await use(pack);
  await visible('#answer');
  await el('.answer').click();
  await back('#bank-search');
  assert.equal(await p.inputValue('#bank-search'),'present');
  await focused(pack);
  await use(pack);
  await visible('#answer');
  await p.reload();
  await visible('#answer');
  assert.equal(await selected(),'0');
  assert.equal(await p.locator('.feedback').count(),0);
  assert.equal(await p.evaluate(()=>db.drafts.present.answers.length),0);
  await use('#answer button');
  await visible('.feedback');
  assert.equal(await p.evaluate(()=>db.drafts.present.answers.length),1);
  await use('.session-title a');
  await visible('#bank-search');
  await nav('review','.review-filters');
  await use('[data-study="review-filter/notes"]');
  await visible('.review-card blockquote');
  await use('.review-card [href="#belajar/parts"]');
  await visible('[data-study-note]');
  await back('[data-study="review-filter/notes"][aria-pressed=true]');
  assert.equal(await p.innerText('.review-card blockquote p'),'Catatan uji R19');
  await use('.review-card summary');
  await use('[data-study="review-known/parts"]');
  await focused('.review-card summary');
  await nav('progres','#dashboard');
  await audit('progres');
  assert.equal(await p.locator('main .goal a[href="#progres"]').count(),0);
  await nav('kamus','.wb-query[aria-busy=true]');
  await p.fill('.wb-query input','went');
  await audit('loading');
  fail=false;
  release();
  await visible('.wb-results button');
  await audit('error');
  await use('.wb-results button');
  await el('.wb-result [data-term="go"]').waitFor({timeout:50000});
  await focused('.wb-query input');
  await audit('kamus');
  await go('kamus/topik/daily','.wb-reader');
  assert.equal(new URL(p.url()).hash,'#kamus/bab/54');
  assert.deepEqual(await p.locator('.wb-tabs [aria-current]').allTextContents(),['Per tema']);
  assert.deepEqual(await p.locator('.wb-reader h3').allTextContents(),['Verb','Noun','Adjective','Adverb']);
  assert.equal(await p.locator('.wb-reader tbody tr').count(),25);
  assert.deepEqual((await p.locator('.wb-group').first().locator('th').allTextContents()).slice(2),['V1','V2','V3','V-ing']);
  await audit('daily');
  await back('.wb-query input');
  assert.equal(await p.inputValue('.wb-query input'),'went');
  await use('[data-more]');
  await use('.wb-results [data-step="1"]');
  await p.locator('.wb-dict [role=status]').filter({hasText:'21–'}).waitFor();
  await nav('belajar','.lesson-entry');
  await back('.wb-dict .wb-result');
  assert.match(await p.innerText('.wb-dict [role=status]'),/^21–/);
  await use('.wb-tabs [href="#kamus/bab/54"]');
  await visible('.wb-reader');
  await p.check('#wb-hide');
  await el('.wb-reader [data-study="memorize/8"]').scrollIntoViewIfNeeded();
  const offset=await p.evaluate(()=>scrollY);
  assert.ok(offset>0);
  await use('.wb-reader [data-study="memorize/8"]');
  await visible('[data-study=flip]');
  await back('.wb-reader.wb-hidden');
  assert.ok(await p.isChecked('#wb-hide'));
  assert.ok(Math.abs(await p.evaluate(()=>scrollY)-offset)<16,'posisi bab '+width);
  await use('.wb-tabs [href="#kamus/mine"]');
  await visible('#study-create');
  await use('.wb-tabs [href="#kamus/bab/54"]');
  await visible('.wb-reader');
  assert.equal(await p.inputValue('#wb-chapter'),'54');
  await go('flashcard/mine','.v-add');
  assert.equal(new URL(p.url()).hash,'#kamus/mine');
  await go('vocabulary/bab/1','.wb-reader');
  assert.equal(await p.inputValue('#wb-chapter'),'1');
  await go('latihan/itp-structure','#answer');
  for(let i=0;i<3;i++){
    await el('.answer').click();
    await use('#answer button');
    await visible('.feedback');
    await use('#answer button');
  }
  await visible('.finish');
  await audit('hasil');
  const lesson='.review[data-number="1"] a[href^="#belajar/"]';
  if(!await el(lesson).isVisible())await use('.review[data-number="1"] summary');
  await use(lesson);
  await visible('[data-study-note]');
  await back('.finish');
  await use('.finish [href="#progres"]');
  await visible('.progress [href^="#hasil/"]');
  await use('.progress [href^="#hasil/"]');
  await visible('.finish');
  await use('.results [href="#review"]');
  await visible('.review-filters');
  await use('[aria-label="Mode gelap"]');
  await visible('[data-theme=dark]');
  await p.addStyleTag({content:'*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.glass,nav,.seg{background:var(--solid)!important}'});
  await go('materi/grammar','.lesson-entry');
  assert.equal(new URL(p.url()).hash,'#belajar/grammar');
  await checkCatalog('tersimpan','dark');
  for(const [name,s] of [['belajar','.lesson-entry'],['bank','#bank-search'],['review','.review-filters'],['progres','#dashboard']]){
    await nav(name,s);
    await audit(name+'-dark');
  }
  await go('hasil/tidak-ada','.empty h1');
  await use('main [href="#beranda"]');
  await visible('.hero');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('Lulus R19',width,'px',touch?'sentuh':'keyboard','· menu, pencarian, kembali, draf, Review, status, bab 54 dan hasil');
}
try{
  for(const w of [360,1280,390,757])await check(w);
}finally{await browser.close()}
