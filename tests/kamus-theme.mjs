import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';

const site=resolve('tmp/qa-kamus-theme'),base='https://rung.example.test';
await buildReact('http://127.0.0.1:57511','sb_publishable_local_test',site);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function check(width,theme){
  const touch=width<1000;
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce',hasTouch:touch});
  const errors=[];
  p.setDefaultTimeout(22000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const user={id:'fixture',email:'pelajar@example.test',app_metadata:{},user_metadata:{}};
  let saved={revision:1,payload:{learn:{},study:{},drill:{}}};
  await p.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.origin===base&&req.method()==='GET'){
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
    if(u.pathname.startsWith('/rest/v1/rpc/'))return r.fulfill({json:({rung_session_status:'recent',rung_can_edit:false})[u.pathname.split('/').at(-1)]??[]});
    return r.abort();
  });
  const use=sel=>touch?p.tap(sel):p.press(sel,'Enter');
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
  const go=hash=>p.goto(base+'/#'+hash);
  const nav=id=>use('nav a[href="#'+id+'"]');
  await p.addInitScript(theme=>localStorage.setItem('rung.theme',theme),theme);
  await go('kamus');
  await p.waitForURL(base+'/#akun');
  await p.fill('[type=email]',user.email);
  await p.fill('[name=password]','test-example');
  await p.click('.account-box [type=submit]');
  await p.waitForURL(base+'/#beranda');
  await nav('kamus');
  const tabs='.wb-tabs a';
  const capture=async name=>{
    await p.evaluate(()=>scrollTo(0,0));
    await p.screenshot({path:'tmp/qa-kamus-'+width+'-'+theme+'-'+name+'.png'});
  };
  const positions=async()=>p.locator(tabs).evaluateAll(ns=>ns.map(n=>{
    const {x,y,width,height}=n.getBoundingClientRect();
    return [x+scrollX,y-document.querySelector('main').getBoundingClientRect().y,width,height];
  }));
  await p.waitForSelector('.wb-query:not([aria-busy]) input:enabled');
  await p.evaluate(()=>document.fonts.ready);
  const reference=await positions();
  const paint=async selector=>{
    await fit();
    assert.deepEqual(await positions(),reference);
    const bad=await p.evaluate(({selector,theme})=>{
      const dark=theme==='dark',errors=[];
      const rgb=c=>c.match(/[\d.]+/g).map(Number);
      const light=c=>rgb(c)[0]>160;
      for(const el of document.querySelectorAll('.dictionary .inset, .dictionary .inset *')){
        if(!el.offsetWidth||!el.offsetHeight||el.closest('svg'))continue;
        const style=getComputedStyle(el);
        if(dark&&rgb(style.backgroundColor)[3]!==0&&light(style.backgroundColor)&&!el.matches('input[type=checkbox]'))
          errors.push(el.tagName+'.'+el.className+' '+style.backgroundColor);
      }
      for(const el of document.querySelectorAll(selector)){
        const style=getComputedStyle(el);
        if(light(style.color)!==dark)errors.push(el.className+' text '+style.color);
      }
      return errors.slice(0,10);
    },{selector,theme});
    assert.deepEqual(bad,[],theme+' '+width+' '+selector);
  };
  const tab=async prefix=>{await use('.wb-tabs a[href^="#kamus/'+prefix+'"]')};
  const ask=async value=>{await p.fill('.wb-query input',value);await p.press('.wb-query input','Enter')};
  const preview=async selector=>{
    await p.waitForSelector(selector);
    await fit();
    const boxes=await p.evaluate(selector=>{
      const box=s=>{
        const el=document.querySelector(s);
        const {left,right,height,width}=el.getBoundingClientRect();
        return {left,right:innerWidth-right,width,height,overflow:el.scrollWidth-el.clientWidth};
      };
      return Object.fromEntries(['main','.study-head','h1','.study-btn.solid','.v-options','.v-caption',selector,
        ...document.querySelector('.wb-options')?['#wb-chapter','[name=range]']:[]].map(s=>[s,box(s)]));
    },selector);
    const sheet=boxes[selector];
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1,`${p.url()} ${width}px · ${a} ≠ ${b}`);
    assert.ok(sheet.left-boxes.main.left>=12);
    near(sheet.left,sheet.right);
    near(sheet.height,sheet.width*(selector.includes('wb-')?210/297:297/210));
    for(const s of ['.study-head','.v-options','.v-caption']){
      near(boxes[s].left,sheet.left);
      near(boxes[s].right,sheet.right);
    }
    near(boxes.h1.left,sheet.left);
    near(boxes['.study-btn.solid'].right,sheet.right);
    if(width<=600)near(boxes['.study-btn.solid'].left,sheet.left);
    for(const [s,b] of Object.entries(boxes))assert.ok(b.overflow<=1,s+' overflow '+b.overflow);
    if(boxes['#wb-chapter']&&width<=800){
      near(boxes['#wb-chapter'].left,boxes['[name=range]'].left);
      near(boxes['#wb-chapter'].right,boxes['[name=range]'].right);
    }
    assert.equal(await p.locator('.v-options').evaluate(n=>getComputedStyle(n).colorScheme),theme);
    assert.equal(await p.locator(selector).first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(255, 255, 255)');
  };
  const pdf=async selector=>{
    await use('.print-slot a');
    await preview(selector);
    if(selector.includes('wb-')){
      for(const n of ['1','54','200']){
        await p.selectOption('#wb-chapter',n);
        await p.waitForURL('**/#kamus/cetak/'+n+'/bab');
        await preview(selector);
      }
    }
    await capture(selector.includes('wb-')?'print-topic':'print-mine');
    await p.check('.v-options [name=mono]');
    await preview(selector);
    await p.emulateMedia({media:'print'});
    assert.equal(await p.locator('.study-head,.v-options,.v-caption,header').filter({visible:true}).count(),0);
    assert.equal(await p.locator(selector).first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(255, 255, 255)');
    const bytes=await p.pdf({preferCSSPageSize:true,printBackground:true});
    assert.ok(bytes.length>3000&&bytes.toString('ascii',0,5)==='%PDF-');
    const content=bytes.toString('latin1');
    assert.equal(content.match(/\/Type\s*\/Page\b/g)?.length,1);
    const [,w,h]=content.match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/);
    assert.ok(Math.abs(w-(selector.includes('wb-')?842:595))<2&&Math.abs(h-(selector.includes('wb-')?595:842))<2);
    await p.emulateMedia({media:'screen'});
    await p.goBack();
    await p.waitForSelector('.wb-tabs');
  };
  await paint('.wb-query input,.wb-stats,.wb-info summary');
  await tab('mine');
  await p.waitForSelector('#study-create input');
  await paint('.v-caption,#study-create input');
  await capture('mine');
  await tab('bab');
  await p.waitForSelector('.wb-reader .wb-paper');
  await paint('.wb-reader .wb-paper,.wb-toolbar select,.wb-group th');
  await capture('tematik');
  await p.click('#wb-hide');
  await p.waitForSelector('.wb-hidden');
  await use('[aria-label="Bab berikutnya"]');
  await p.waitForSelector('.wb-reader .wb-paper');
  await pdf('.wb-sheets .wb-paper');
  await use('.wb-tabs a[href="#kamus"]');
  await ask('bank');
  await p.waitForSelector('.wb-result [data-report]');
  await paint('.wb-result,.wb-result h3,.wb-result button');
  await capture('bank');
  const report=p.locator('.wb-result [data-report]').first();
  await report.focus();
  await report.press('Enter');
  await p.waitForSelector('.wb-report textarea');
  await paint('.wb-report textarea,.wb-report select');
  await p.focus('.wb-report textarea');
  assert.equal(await p.locator('.wb-report textarea').evaluate(n=>getComputedStyle(n).outlineStyle),'solid');
  await p.locator('.wb-result [data-term]').first().click();
  await p.fill('#study-create [name=meaning]','bank uji');
  await use('#study-create button');
  await p.waitForSelector('.v-personal');
  await capture('saved');
  await paint('.v-summary p,.v-row,.v-tools input,.v-meaning');
  await p.fill('#v-search','tidak-ada-ini');
  await p.waitForSelector('.v-none:visible');
  await paint('.v-none');
  await pdf('.v-sheets .v-sheet');
  assert.deepEqual(errors,[]);
  console.log('OK',width,theme,'Kamus, tiga tab tetap, bank, laporan, simpan, kosong, dua PDF');
  await p.close();
}
try{
  for(const width of [320,390,1280,757,360,430])for(const theme of ['dark','light'])await check(width,theme);
}finally{await browser.close()}
