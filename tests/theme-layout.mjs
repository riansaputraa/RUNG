import assert from 'node:assert/strict';
import {practiceModes} from './practice-modes.mjs';
import {resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';
const readingOnly=process.argv[2]==='--reading';
const listeningOnly=process.argv[2]==='--listening';
const base=readingOnly||listeningOnly?'https://rung.test':process.argv[2]||'https://rung.test';
const site=resolve('tmp/look-qa');
const remote=base!=='https://rung.test';
if(!remote)await buildReact('http://127.0.0.1:57511','sb_publishable_local_test',site);
assert.ok(base==='https://rung-r17-hp-rung10.vercel.app'||base==='https://rung.test'||/^https:\/\/rung-r17-preview-[a-z0-9]+-rung10\.vercel\.app$/.test(base));
const browser=await chromium.launch({args:['--disable-quic'],channel:process.env.QA_BROWSER||'chrome'});
async function check(width,theme,modes=false,scenario){
  const touch=width<1000;
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce',hasTouch:touch});
  const errors=[];
  // Offline account and progress keep tests independent of any real learner.
  let catalogPause,dropAudio=false;
  p.setDefaultTimeout(remote?85000:10000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const user={id:'fixture',email:'pelajar@example.test',app_metadata:{},user_metadata:{}};
  let saved={revision:1,payload:{learn:{},study:{},drill:{}}};
  await p.routeWebSocket('**/*',ws=>ws.close());
  await p.route('**/*',async r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.origin===base&&req.method()==='GET'){
      if(dropAudio&&u.pathname.endsWith('.mp3'))return r.abort();
      if(remote)return r.continue();
      const file=resolve(site,u.pathname==='/'?'index.html':u.pathname.slice(1));
      assert.ok(file.startsWith(site+sep));
      return r.fulfill({path:file});
    }
    if(u.pathname==='/auth/v1/user')return r.fulfill({json:user});
    if(u.pathname==='/auth/v1/token')return r.fulfill({json:{access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user}});
    if(u.pathname==='/rest/v1/rung_progress'){
      if(req.method()==='GET')return r.fulfill({json:[saved]});
      saved=req.postDataJSON();
      return r.fulfill({json:{revision:saved.revision}});
    }
    if(catalogPause&&u.pathname==='/rest/v1/rpc/rung_catalog'){
      await catalogPause;
      return r.fulfill({status:503,json:{}});
    }
    if(u.pathname.startsWith('/rest/v1/rpc/'))return r.fulfill({json:({rung_session_status:'recent',rung_can_edit:false})[u.pathname.split('/').at(-1)]??[]});
    return r.abort();
  });
  const use=sel=>touch&&p.viewportSize().width<=430?p.tap(sel):p.press(sel,'Enter');

  const go=hash=>p.goto(base+'/#'+hash,{waitUntil:'domcontentloaded'});
  const nav=id=>use('nav a[href="#'+id+'"]');
  await p.addInitScript(theme=>localStorage.setItem('rung.theme',theme),theme);
  await go('belajar/parts');
  await p.waitForURL(base+'/#akun');
  await p.fill('[type=email]',user.email);
  await p.fill('[name=password]','test-example');
  await p.click('.account-box [type=submit]');
  await p.waitForURL(base+'/#beranda');
  await p.waitForSelector('.hero .cta');

  const failures=new Map();
  let checks=0;
  const sizes=remote?[390,1280]:[320,360,390,430,757,1280];
  const wait=sel=>p.waitForSelector(sel);
  const route=async (hash,sel)=>{
    await go(hash);
    await wait(sel);
  };
  const toggle=async target=>{
    if(await p.getAttribute('html','data-theme')!==target)await p.click('header [aria-label^="Mode "]');
    await p.waitForSelector('html[data-theme="'+target+'"]');
  };
  // Use the real switch, except when an open dialog makes the header inert.
  const inspect=async (name,detail=false)=>{
    const modal=await p.locator('dialog[open]').count();
    for(const w of (detail?sizes:[390,1280])){
      if(w!==p.viewportSize().width)await p.setViewportSize({width:w,height:w>430?1024:844});
      for(const mode of ['dark','light']){
        if(!modal)await toggle(mode);
        else await p.evaluate(t=>document.documentElement.dataset.theme=t,mode);
        const faults=await p.evaluate(mode=>{
          const issues=[],bad=(what,n,info)=>issues.push([what,n.tagName+'.'+n.className,info]);
          const bbox=n=>n.getBoundingClientRect();
          const centered=n=>Math.abs(bbox(n).x+bbox(n).right-innerWidth)<1.1;
          const main=document.querySelector('main'),dialog=document.querySelector('dialog[open]');
          if(document.documentElement.scrollWidth>innerWidth+1)bad('page',main,document.documentElement.scrollWidth);
          if(!centered(main)||Math.abs(bbox(main).x-bbox(document.querySelector('#header')).x)>1)
            bad('shell',main,[bbox(main).x,bbox(document.querySelector('#header')).x]);
          if(dialog&&!centered(dialog))bad('modal',dialog,bbox(dialog).x);
          const rgb=s=>s.match(/[\d.]+/g)?.map(Number)||[];
          const light=([r,g,b])=>.2126*r+.7152*g+.0722*b;
          const content=dialog||main;
          for(const n of [content,...content.querySelectorAll('*')]){
            if(!(n instanceof HTMLElement)||n.matches('option,optgroup,script,svg *,[hidden]'))continue;
            const r=bbox(n);
            if(!r.width||!r.height)continue;
            const css=getComputedStyle(n);
            if(n.matches('.listen-script button b')){
              const range=document.createRange();
              range.selectNodeContents(n.lastChild);
              if(range.getClientRects().length!==1)bad('timestamp-wrap',n,n.textContent);
            }
            if(n.closest('.sentence thead')&&getComputedStyle(n.closest('thead')).clipPath!=='none')continue;
            if(css.visibility==='hidden'||css.clip!=='auto'||+css.opacity===0)continue;
            if((r.left< -1||r.right>innerWidth+1)&&!n.closest('[aria-hidden=true]'))bad('outside',n,[r.left,r.right]);
            if(n.scrollWidth>n.clientWidth+2&&css.display!=='inline'&&!n.matches('input,textarea,select,summary,svg,progress,audio')&&css.overflowX!=='auto')
              bad('overflow',n,n.scrollWidth-n.clientWidth);
            const bg=rgb(css.backgroundColor);
            if(mode==='dark'&&((bg[3]??1)>.65&&light(bg)>174||/gradient/.test(css.backgroundImage)&&
              [...css.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].some(m=>light(rgb(m[0]))>190&&(rgb(m[0])[3]??1)>.65)))
              bad('light-bg',n,css.backgroundColor);
            if(mode==='dark'&&n.childNodes.length&&[...n.childNodes].some(t=>t.nodeType===3&&t.textContent.trim())&&
              light(rgb(css.color))<130&&!n.matches('button:disabled'))bad('dark-ink',n,css.color);
          }
          // The edge-to-edge dictionary list puts its inset on each interactive row.
          for(const n of content.querySelectorAll('.study-article,.s-panel:not(.v-group),.v-group .v-row,.exam-intro,.exam-audio,.exam-question,.question,.passage,.finish,.review,.exam-story,.exam-map,.exam-scores>div')){
            const style=getComputedStyle(n);
            if(n.offsetWidth&&(parseFloat(style.paddingInlineStart)<10||style.paddingInlineStart!==style.paddingInlineEnd))bad('inset',n,style.padding);
          }
          for(const n of content.querySelectorAll('.exam-home,.study-split,.session,.exam-layout,.results,.exam-result,.placement-page,.guided,.pack-catalog')){
            if(n.offsetWidth&&!centered(n))bad('off-center',n,[bbox(n).left,innerWidth-bbox(n).right]);
          }
          return issues.slice(0,12);
        },mode);
        if(faults.length)for(const [what,sel,info] of faults){
          const key=what+' '+sel;
          if(!failures.has(key)){failures.set(key,name);console.log('FAIL',name,w,mode,key,info)}
        }
        if(['parts','itp','question','feedback','reading','exam-result','results','lesson','dialog'].includes(name)&&[390,1280].includes(w)){
          await p.evaluate(()=>scrollTo(0,0));
          await p.screenshot({path:'tmp/'+(remote?'online':'local')+'-'+name+'-'+w+'-'+mode+'.png'});
        }
        checks++;
      }
    }
    if(modal)await p.evaluate(()=>document.documentElement.dataset.theme=localStorage.getItem('rung.theme'));
  };
  try{
    if(scenario){
      await scenario({p,width,go,drop:value=>dropAudio=value});
      assert.deepEqual(errors,[]);
      return;
    }
    if(listeningOnly){
      const {verifyAudio}=await import('./listening-library.mjs');
      await verifyAudio({p,route,wait,inspect,nav,toggle,drop:value=>dropAudio=value});
      assert.deepEqual(errors,[]);
      assert.equal(failures.size,0);
      console.log('Listening Library layout checks',checks);
      return;
    }
    if(readingOnly){
      const {readingCorner}=await import('./reading-corner.mjs');
      await readingCorner({p,route,wait,inspect,nav,toggle,progress:()=>saved.payload});
      assert.deepEqual(errors,[]);
      assert.equal(failures.size,0);
      console.log('Reading Corner layout checks',checks);
      return;
    }
    if(modes){
      await practiceModes({p,route,wait,inspect,nav});
      assert.deepEqual(errors,[]);
      assert.equal(failures.size,0);
      return;
    }
    await nav('belajar');await wait('.lesson-entry');await inspect('learn');
    await use('.lesson-entry [href="#belajar/parts"]');await wait('.study-article');await wait('.study-aside textarea');await inspect('parts',true);
    await nav('bank');await wait('.drill-menu');await inspect('bank',true);
    await use('.bank-modes [href="#bank/tryout"]');await wait('main [href="#simulasi"]');
    await use('main [href="#simulasi"]');await wait('.exam-home');await wait('.exam-audio');
    assert.match(await p.innerText('.exam-intro'),/140 soal dalam 115 menit/);
    await inspect('itp',true);
    await route('belajar/daily-words','.study-article');await inspect('lesson',true);
    await route('belajar/grammar','.lesson-tabs [aria-current][href="#belajar/grammar"]');
    await p.fill('.lesson-search input','simple present');await use('[href="#belajar/present"]');
    await wait('.grammar-form');await inspect('grammar');
    await use('.lesson-feedback a');await wait('.chapter-practice');await inspect('practice');
    await use('.chapter-actions .cta');await inspectIntro();await use('[data-training=learn]');await wait('#answer');await inspect('question',true);
    await p.locator('#answer label').first().click();await inspect('checked');
    await wait('.feedback');await inspect('feedback',true);
    for(let i=1;i<=5;i++){
      await p.click('#answer [type=submit]');
      if(i===5)break;
      await p.waitForSelector('#answer fieldset:not([disabled])');
      await p.locator('#answer label').first().click();await wait('.feedback');
    }
    await wait('.finish');await inspect('results',true);
    await route('bank/skill','.exam-tabs');await use('[href="#simulasi/reading"]');
    await wait('[data-exam=begin]');await inspect('skill-intro');
    await use('[data-exam=begin]');await wait('.exam-story');await inspect('reading',true);
    await p.locator('.exam-question label').first().click();await use('[data-exam=flag]');await inspect('flag');
    await p.locator('[data-exam=finish]').first().click();await wait('dialog[open]');await inspect('dialog',true);
    await p.click('[data-exam=confirm]');await wait('.exam-result');await inspect('exam-result',true);
    await route('bank/paket','#bank-search');await inspect('packages',true);
    await p.fill('#bank-search','tidak ditemukan 123');await wait('#listings .empty');await inspect('empty');
    await route('bank/drill','.drill-menu');await p.click('.drill-options summary');await p.fill('[name=count]','1');
    await use('[data-topic="tense"]');await wait('#answer');await inspect('drill-active',true);
    dropAudio=!remote;
    await route('latihan/listening','.session-mode');await use('[data-training=learn]');await wait('.listen-player');
    if(dropAudio){
      await wait('.listen-notice button:visible');await inspect('audio-failed',true);
      dropAudio=false;
      await p.click('.listen-notice button');await wait('.listen-toggle:enabled');
    }
    await inspect('listening',true);
    await route('bank/sesi/ielts/writing','.guided');await use('.guided .cta');await wait('.guided form');await inspect('writing',true);
    await route('progres','.progress');await inspect('progress');
    if(!remote)await more();
    assert.deepEqual(errors,[]);
    console.log('Theme matrix',checks,'views;',failures.size,'layout/paint problems');
    assert.equal(failures.size,0);
  }catch(e){
    console.error(p.url(),(await p.innerText('main')).slice(0,160),errors);
    await p.screenshot({path:'tmp/look-problem.png'});
    throw e;
  }finally{await p.close()}
  // Extra coverage on the isolated build, including failed catalog requests.
  async function inspectIntro(){
    await wait('.session-mode');await inspect('choose-mode',true);
  }
  async function more(){
    const ids=await p.evaluate(()=>lessons.map(l=>l.id));
    assert.ok(ids.length>=25);
    for(const id of ids){
      await route('belajar/'+id,'[data-study-note="'+id+'"]');
      await p.evaluate(()=>document.querySelectorAll('.study-article details').forEach(d=>d.open=true));
      await inspect(id+'-detail',id==='sentence');
    }
    await p.fill('[data-study-note]','catatan'.repeat(90));
    await inspect('notes');
    await route('belajar/sentence/tanya','.sentence');await inspect('sentence-questions',true);
    await route('belajar/sentence/pola','.sentence');
    await inspect('sentence-table',true);
    await p.click('header [data-action=search]');
    await p.fill('dialog[open] input[type=search]','learn');
    await inspect('search',true);
    await p.keyboard.press('Escape');
    await route('tersimpan','.controls');
    await inspect('saved',true);
    await route('bank/paket','#bank-search');
    let release;
    catalogPause=new Promise(resolve=>{release=resolve});
    await p.click('.pack-catalog [data-reload-catalog]');
    await wait('.pack-catalog [data-reload-catalog]:disabled');
    await inspect('catalog-loading');
    release();
    await wait('.pack-catalog [role=alert]');
    await inspect('catalog-failed');
    catalogPause=null;
    await use('.pack-catalog [data-reload-catalog]');
    await p.waitForSelector('.pack-catalog [role=alert]',{state:'hidden'});
    await p.fill('#bank-search','Parts of Speech');
    await use('#listings .row .btn');await use('[data-training=test]');await wait('#answer');await inspect('pack-active',true);
    await route('latihan/daily','.session-mode');await use('[data-training=learn]');await wait('#answer');await inspect('daily');
    await route('tes-awal','[data-placement=start]');await inspect('placement');
    await use('[data-placement=start]');await wait('#placement-answer');await inspect('placement-answer',true);
    for(let i=0;i<6;i++){
      const id=await p.getAttribute('#placement-answer','data-question');
      await p.locator('#placement-answer label').first().click();await p.click('#placement-answer [type=submit]');
      await p.waitForFunction(key=>document.querySelector('#placement-answer')?.dataset.question!==key,id);
    }
    await wait('.placement-target');await inspect('placement-result',true);
    await route('bank/hafalan/parts','.study-card');await inspect('cards');
    await use('[data-study=flip]');await wait('.grade-known');await inspect('cards-reveal',true);
    for(const test of ['ibt','ielts']){
      await route('bank/skill/'+test,'[href="#bank/sesi/'+test+'/reading"]');
      await inspect(test+'-skills');
      for(const skill of ['','/writing','/speaking','/listening','/reading']){
        await route('bank/sesi/'+test+skill,'.guided .cta');
        await inspect(test+skill+'-intro');
        await use('.guided .cta');await wait('.guided form');await inspect(test+skill+'-active');
      }
    }
    for(const skill of ['structure','listening']){
      await route('simulasi/'+skill,'[data-exam=begin]');
      await use('[data-exam=begin]');await wait('.exam-layout');await inspect('itp-'+skill,true);
      if(skill==='structure'){
        await p.locator('[data-exam=finish]').first().click();await p.click('[data-exam=confirm]');await wait('.exam-result');
      }
    }
  }
}
export async function runScenarios(widths,scenario){
  try{for(const width of widths)await check(width,'dark',false,scenario)}
  finally{await browser.close()}
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url))try{
  if(process.env.QA_MODES_ONLY!=='1')await check(390,'dark');
  if(!remote&&!readingOnly&&!listeningOnly)await check(390,'dark',true);
}finally{await browser.close()}
