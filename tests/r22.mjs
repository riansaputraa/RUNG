import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';

const base='http://rung.test/',site=resolve('tmp/r22-qa/site');
await buildReact(undefined,undefined,site);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

async function check(width,theme){
  const touch=width<1000;
  const p=await browser.newPage({viewport:{width,height:width<720?844:950},
    isMobile:width<720,hasTouch:touch,reducedMotion:'reduce'});
  p.setDefaultTimeout(15000);
  const errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));
  const attempts=[Promise.withResolvers(),Promise.withResolvers()];
  let audioFailed=true,phrases=0;
  await p.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(base).origin)return route.abort();
    requests.push(url.pathname);
    const path=resolve(site,url.pathname==='/'?'index.html':url.pathname.slice(1));
    assert.ok(path.startsWith(site+sep));
    if(url.pathname.endsWith('/collocations.json')){
      const n=phrases++;
      await attempts[n]?.promise;
      if(n===0)return route.abort('connectionreset');
    }
    if(url.pathname.endsWith('.mp3')&&audioFailed)return route.abort('connectionreset');
    return route.fulfill({path});
  });
  const el=s=>p.locator(s).first();
  const use=s=>touch?el(s).tap():el(s).press('Enter');
  const audit=async name=>{
    const problems=await p.evaluate(()=>{
      const result=[];
      if(document.documentElement.scrollWidth>innerWidth+1)result.push('page');
      for(const n of document.querySelectorAll('.wb-extra,.listen-notice,.listen-notice button,[data-retry-dictionary],.listen-tools select,.session-title .btn')){
        const b=n.getBoundingClientRect();
        if(!b.width)continue;
        if(b.left<0||b.right>innerWidth+1||n.scrollWidth>n.clientWidth+2||
          (n.matches('button,select,a')&&(b.height<44||b.width<44)))result.push(n.outerHTML.slice(0,100));
      }
      return result;
    });
    assert.deepEqual(problems,[],name);
    await p.screenshot({path:resolve('tmp/r22-qa',`${width}-${theme}-${name}.png`)});
  };
  const ask=async q=>{
    await p.fill('.wb-query input',q);
    await p.press('.wb-query input','Enter');
  };
  await p.goto(base+'#beranda');
  await el('.home-summary').waitFor();
  if(theme==='light')await use('[aria-label="Mode terang"]');
  else{
    await p.addStyleTag({content:'*{backdrop-filter:none!important}'});
  }
  assert.ok(!requests.some(v=>/\.(json|mp3)$/.test(v)));
  await p.goto(base+'#kamus/cari/went');
  await el('[data-term="go"]').waitFor();
  assert.match(await p.innerText('.wb-stats'),/72\.104.*Memuat/s);
  await audit('loading');
  await ask('bank');
  assert.deepEqual(await p.locator('.wb-result strong').allTextContents(),['bank','tepi sungai']);
  attempts[0].resolve();
  await el('[data-retry-dictionary]').waitFor();
  await audit('retry');
  assert.equal(await p.inputValue('.wb-query input'),'bank');
  assert.ok(!requests.some(v=>v.endsWith('.mp3')));
  await use('[data-retry-dictionary]');
  await el('.wb-extra').filter({hasText:'Memuat'}).waitFor();
  if(theme==='dark'){
    await use('[data-report]');
    await p.fill('.wb-report textarea','Catatan lokal');
  }else if(width===390){
    await ask('went');
    await use('[data-more]');
    await use('[data-step="1"]');
  }else{
    await ask('customer satisfaction');
  }
  attempts[1].resolve();
  await el('.wb-stats').filter({hasText:'250.000'}).waitFor();
  assert.equal(phrases,2);
  for(const file of ['dictionary','wordnet-ind','dictionary-reviews']){
    assert.equal(requests.filter(x=>x==='/assets/'+file+'.json').length,1);
  }
  if(theme==='dark'){
    assert.equal(await p.inputValue('.wb-report textarea'),'Catatan lokal');
    assert.ok(await el('.wb-report textarea').evaluate(n=>n===document.activeElement));
    await use('[data-close-report]');
    assert.ok(await el('[data-report]').evaluate(n=>n===document.activeElement));
  }else if(width===390){
    assert.equal(await p.inputValue('.wb-query input'),'went');
    assert.match(await p.innerText('.wb-dict [role=status]'),/^21–/);
  }else{
    assert.equal(await p.inputValue('.wb-query input'),'customer satisfaction');
    assert.match(await p.innerText('.wb-results'),/kepuasan pelanggan/);
  }
  await p.selectOption('.wb-query select','Kolokasi');
  await ask('customer satisfaction');
  assert.match(await p.innerText('.wb-results'),/kepuasan pelanggan/);
  await p.goto(base+'#latihan/listening');
  const retry='.listen-notice button';
  await el(retry).waitFor();
  const item=p.locator('#answer .answer').nth(1);
  if(touch)await item.tap();
  else await item.locator('input').press('Space');
  await audit('audio-error');
  const draft=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rung.study.v1')).listening.drafts.listening);
  const saved=await draft();
  assert.equal(saved.pending,1);
  audioFailed=false;
  await use(retry);
  await el('.listen-toggle:enabled').waitFor();
  await p.selectOption('.listen-tools select','0.75');
  // Decoder error after seeking. Re-fetch fails once, then succeeds.
  audioFailed=true;
  await p.evaluate(()=>{
    const slider=document.querySelector('.listen-wave input');
    slider.value='12.5';
    slider.dispatchEvent(new Event('input'));
    document.querySelector('audio').dispatchEvent(new Event('error'));
  });
  await use(retry);
  await el(retry).waitFor();
  assert.deepEqual(await draft(),saved);
  audioFailed=false;
  await use(retry);
  await el('.listen-toggle:enabled').waitFor();
  assert.deepEqual(await draft(),saved);
  assert.equal(await p.inputValue('#answer input:checked'),'1');
  assert.deepEqual(await p.locator('audio').evaluate(a=>[a.currentTime,a.playbackRate]),[12.5,0.75]);
  await use('.listen-toggle');
  await p.waitForFunction(()=>document.querySelector('audio').currentTime>12.6);
  await use('.listen-toggle');
  await use('#answer [type=submit]');
  await el('.feedback').waitFor();
  assert.deepEqual((await draft()).answers,[1]);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`${width} px · ${theme} · hasil awal, coba lagi, pencarian, posisi dan jawaban aman`);
}
try{
  for(const width of [1280,757,390,360])for(const theme of ['light','dark'])await check(width,theme);
}finally{await browser.close()}
