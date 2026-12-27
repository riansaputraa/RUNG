import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
const widths=[390,360,757,1280];
const root='http://127.0.0.1:4187/';
let server;
async function start(){
  const response=await fetch(root).catch(()=>null);
  if(response){
    assert.match(await response.text(),/Pratinjau R17A/);
    return;
  }
  server=spawn('python',['-u','scripts/serve-r17a.py'],{windowsHide:true,stdio:['ignore','pipe','inherit']});
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server R17A gagal dimulai')})]);
}

async function check(width){
  const touch=width<1000;
  const p=await browser.newPage({viewport:{width,height:844},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.on('response',res=>{if(res.status()>=400)errors.push(res.url())});
  p.setDefaultTimeout(12000);
  const go=async path=>{await p.goto(root+'#'+path);await p.waitForFunction(r=>document.querySelector('nav [aria-current]')?.hash==='#'+r.split('/')[0],path)};
  const press=async selector=>touch?p.tap(selector):p.click(selector);
  const fit=async()=>{
    const result=await p.evaluate(async()=>{
      await document.fonts.ready;
      const failures=[];
      if(document.documentElement.scrollWidth>innerWidth+1)failures.push('halaman');
      for(const n of document.querySelectorAll('nav a, main a, main button, header button, main h1, main h2, main .grow, main .word, main .sheet')){
        const box=n.getBoundingClientRect();
        if(!box.width)continue;
        if(box.x<-.5||box.right>innerWidth+1||n.scrollWidth>n.clientWidth+2&&getComputedStyle(n).display!=='inline')failures.push(n.outerHTML.slice(0,90));
        if(n.matches('nav a,header button,.cta,.small-btn,.seg a')&&(box.height<43.9||box.width<43.9))failures.push('kontrol kecil '+n.textContent);
        if(n.matches('a,button')&&!(n.getAttribute('aria-label')||n.textContent.trim()))failures.push('tanpa label');
      }
      return failures;
    });
    assert.deepEqual(result,[],width+' '+p.url()+' '+result);
  };
  await go('beranda');
  await fit();
  await p.waitForFunction(()=>performance.getEntriesByName('first-contentful-paint').length>0);
  const metrics=await p.evaluate(()=>({
    paint:Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
    bytes:[...performance.getEntriesByType('resource'),...performance.getEntriesByType('navigation')].reduce((sum,r)=>sum+r.encodedBodySize,0),
    words:dictionary.length,chapters:chapterData.length
  }));
  console.log('Chrome',width,metrics);
  assert.equal(metrics.chapters,200);
  assert.ok(await p.evaluate(()=>document.getAnimations().length===0));
  assert.equal(await p.locator('nav a').count(),6);
  await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(()=>document.activeElement.matches('a.skip')&&getComputedStyle(document.activeElement).outlineStyle!=='none'),true);
  await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'main');
  await go('beranda');
  await press('[data-action=target]');await press('[data-action=minutes-20]');
  assert.match(await p.innerText('.meter'),/12 menit lagi/);
  await press('.hero .cta');
  await p.locator('.article').waitFor();
  assert.equal(await p.innerText('h1'),'Noun phrases');
  await press('[data-action=read-1]');
  await p.locator('.selected').waitFor();
  assert.match(await p.innerText('.selected'),/Susunan kalimat/);
  await press('.selected');
  await press('.sentence-next');
  await p.waitForSelector('.sentence-forms');
  await fit();
  await press('.sentence-forms a[href$="wrote"]');
  await p.waitForSelector('#query');
  assert.equal(await p.inputValue('#query'),'wrote');
  assert.equal(await p.locator('#results .word').count(),1);
  await p.fill('#query','zznoresultzz');
  await p.waitForSelector('.empty');
  await p.fill('#query','menulis');
  await p.waitForSelector('#results .word');
  assert.match(await p.innerText('#results'),/write/);
  await press('#results button[aria-label^="Hapus"]');
  await press('a[href="#kamus/mine"]');
  await p.waitForSelector('.mine');
  assert.equal(await p.locator('.mine .word').count(),2);
  await press('a[href="#kamus/bab"]');
  await p.selectOption('.choose select','200');
  await p.waitForURL('**/#kamus/bab/200');
  assert.equal(await p.locator('.sheet h3').count(),4);
  await fit();
  await go('bank/sentence');
  for(let i=0;i<5;i++){
    await press('[data-action=option-0]');
    await press('[data-action=next]');
    await p.waitForSelector('[data-action=next]',{state:'detached'});
  }
  assert.match(await p.innerText('.quiz'),/2 dari 5/);
  await press('nav [href="#progres"]');
  await p.waitForSelector('.goal');
  assert.match(await p.innerText('main'),/2 dari 5 benar/);
  await press('nav [href="#review"]');
  await press('summary');
  await press('button[data-action^="review-"]');
  await press('[data-action=search]');
  await p.fill('#global-search','predikat');
  await press('#matches a[href="#belajar/sentence"]');
  await p.waitForSelector('.sentence');
  assert.equal(await p.locator('dialog[open]').count(),0);
  for(const mode of ['light','dark']){
    if(mode==='dark'){
      await press('[data-action=theme]');
      await p.waitForSelector('html[data-theme=dark]');
    }
    for(const path of ['beranda','belajar','kamus','kamus/bab','kamus/mine','bank','review','progres']){
      await go(path);await fit();
    }
    assert.equal(await p.getAttribute('html','data-theme'),mode);
  }
  await go('beranda');
  await p.reload();await p.waitForSelector('.hero');
  assert.deepEqual(await p.evaluate(()=>[state.results.length,state.target,localStorage.length,sessionStorage.length]),[0,15,0,0]);
  const session=await p.context().newCDPSession(p);
  await session.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value:'reduce'}]});
  assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.goal')).backdropFilter),'none');
  await fit();
  assert.deepEqual(errors,[]);
  console.log('Lulus',width,'px · navigasi, materi, kamus, soal, tema, fokus dan data sementara');
  await p.close();
}
try{
  await start();
  for(const w of widths)await check(w);
}finally{
  await browser.close();
  server?.kill();
}
