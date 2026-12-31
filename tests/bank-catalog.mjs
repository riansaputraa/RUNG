import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';

// The live check only reads static assets. Auth, catalog and progress stay in this process.
const live=process.env.QA_PACK_URL;
if(live)assert.match(live,/^https:\/\/rung-r17-(hp|preview-[a-z0-9]+)-rung10\.vercel\.app$/);
const site=resolve('tmp/pack-qa'),base=live||'https://rung.example.test';
if(!live)await buildReact('http://127.0.0.1:57511','sb_publishable_local_test',site);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function check(width,theme,exercise){
  const touch=width<1000;
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce',hasTouch:touch});
  const errors=[];
  p.setDefaultTimeout(live?24000:9500);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const user={id:'fixture',email:'pelajar@example.test',app_metadata:{},user_metadata:{}};
  let saved;
  await p.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.origin===base&&req.method()==='GET'){
      if(live)return r.continue();
      const file=resolve(site,u.pathname==='/'?'index.html':u.pathname.slice(1));
      assert.ok(file.startsWith(site+sep));
      return r.fulfill({path:file});
    }
    if(u.pathname==='/auth/v1/user')return r.fulfill({json:user});
    if(u.pathname==='/auth/v1/token')return r.fulfill({json:{access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user}});
    if(u.pathname==='/rest/v1/rung_progress'){
      if(req.method()==='GET')return r.fulfill({json:saved?[saved]:[]});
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
  const drill=async()=>{await nav('bank');await p.waitForSelector('.drill-topics')};
  await p.addInitScript(theme=>localStorage.setItem('rung.theme',theme),theme);
  await go('bank/paket');
  await p.waitForURL(base+'/#akun');
  await p.fill('[type=email]',user.email);
  await p.fill('[name=password]','test-example');
  await p.click('.account-box [type=submit]');
  await p.waitForURL(base+'/#beranda');
  await nav('belajar');
  await p.waitForSelector('.lesson-search');
  assert.equal(await p.locator('.lesson-entry').count(),25);
  await go('materi/grammar');
  await p.waitForURL(base+'/#belajar/grammar');
  await drill();
  if(touch)await p.addStyleTag({content:'.glass,.seg,nav{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:var(--solid)!important}'});
  assert.equal(await p.locator('nav a').count(),5);
  assert.equal(await p.locator('.drill-topics button').count(),10);
  assert.equal(await p.evaluate(()=>drillBank.items.size),11000);
  await use('.bank-modes [href="#bank/paket"]');
  await p.waitForSelector('#bank-search');
  assert.equal(await p.locator('.pack-catalog .classic,.bank .check-lesson,.bank [href="#tes-awal"],.bank [href="#latihan/daily"]').count(),0);
  assert.doesNotMatch(await p.innerText('main'),/Latihan tambahan|Cek penguasaan/);
  assert.equal(await p.locator('#listings .row, #listings .listen-banner').count(),await p.evaluate(()=>catalogPacks().length));
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),theme);
  const colors=await p.evaluate(()=>['.pack-catalog','.pack-catalog .row','.listen-banner','#bank-search'].map(sel=>{
    const style=getComputedStyle(document.querySelector(sel));
    return [style.colorScheme,style.getPropertyValue('--ink').trim(),style.backgroundColor];
  }));
  for(const [scheme,ink,bg] of colors){
    assert.equal(scheme,theme);
    assert.equal(ink,theme==='dark'?'#f8f6ff':'#191b40');
    if(theme==='dark')assert.notEqual(bg,'rgb(255, 255, 255)');
  }
  await fit();
  await p.focus('#bank-search');
  assert.notEqual(await p.locator('.pack-catalog .search').evaluate(el=>getComputedStyle(el).outlineStyle),'none');
  await p.fill('#bank-search','listening');
  assert.equal(await p.locator('main a[href="#latihan/listening"]').count(),1);
  await p.fill('#bank-search','xyz QA');
  await p.waitForSelector('.pack-catalog .empty');
  await fit();
  await use('[data-clear-search]');
  await use('.filters a[href="#bank/grammar"]');
  await p.waitForSelector('.filters a[href="#bank/grammar"][aria-current]');
  assert.equal(await p.locator('.listen-banner').count(),0);
  await p.fill('#bank-search','Parts of Speech');
  assert.equal(await p.locator('#listings .row').count(),1);
  await use('[data-save="p-parts"]');
  await p.waitForSelector('[data-save="p-parts"][aria-pressed=true]');
  await use('#listings .row .btn');
  await use('[data-training=learn]');
  await p.waitForSelector('#answer');
  await p.goBack();
  await p.waitForSelector('#bank-search');
  assert.equal(await p.inputValue('#bank-search'),'Parts of Speech');
  await use('[data-save="p-parts"]');
  await p.fill('#bank-search','');
  await use('.filters [href="#bank/paket"]');
  await p.waitForSelector('.filters [href="#bank/paket"][aria-current]');
  await use('.listen-banner a');
  await use('[data-training=learn]');
  await p.waitForSelector('.listen-player');
  await drill();
  await use('.check-lesson>summary');
  await p.waitForSelector('.check-topic select');
  assert.equal(await p.locator('.check-topic option').count(),25);
  await p.selectOption('.check-topic select','sentence');
  await use('.check-prompt summary');
  await fit();
  if(exercise){
    assert.deepEqual(await p.evaluate(()=>{
      const orders=lessons.map(l=>lessonChecks.pick(l.id));
      return [orders.every(a=>a.length===5&&new Set(a).size===5&&a.every(id=>lessonChecks.resolve(id))),
        orders.flat().filter(id=>id.startsWith('check/v1/')).length, new Set(lessons.map(l=>l.deck)).size];
    }),[true,65,10]);
    await use('[href="#bank/hafalan/sentence"]');
    await p.waitForSelector('.study-card');
    await use('[data-study="flip"]');
    await use('[data-study="remember"]');
    await drill();
    await use('.drill-shortcuts a[href="#tes-awal"]');
    await use('[data-placement="start"]');
    await p.waitForSelector('#placement-answer');
    await drill();
    await use('[href="#tes-awal/soal"]');
    await p.waitForSelector('#placement-answer');
    await drill();
    await use('[href="#latihan/daily"]');
    await use('[data-training=learn]');
    await p.waitForSelector('#answer');
    const daily=await p.evaluate(()=>db.drafts.daily.order);
    assert.equal(daily.length,10);
    await drill();
    await use('[href="#latihan/daily"]');
    await p.waitForSelector('#answer');
    assert.deepEqual(await p.evaluate(()=>db.drafts.daily.order),daily);
    await drill();
    await use('.check-lesson>summary');
    await p.selectOption('.check-topic select','phrase');
    await use('[href="#latihan/cek-phrase"]');
    await use('[data-training=learn]');
    for(let i=0;i<5;i++){
      await p.locator('#answer .answer').first().click();
      await p.waitForSelector('.feedback');
      await p.click('#answer button');
      if(i===0){
        await nav('progres');
        await use('main a[href="#latihan/cek-phrase"]');
        await p.waitForSelector('#answer');
        assert.equal(await p.evaluate(()=>study.checks.drafts['cek-phrase'].answers.length),1);
      }
    }
    await p.waitForSelector('.finish');
    await nav('progres');
    await p.reload();
    await p.waitForSelector('main a[href^="#hasil/"]');
    assert.equal(await p.locator('main a[href^="#hasil/"]').count(),1);
    assert.equal(await p.locator('main a[href="#latihan/daily"]').count(),1);
    await use('main a[href^="#hasil/"]');
    await p.waitForSelector('.finish');
    console.log('PASS check pools, vocabulary, placement and daily drafts, resume, progress and review');
  }
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('PASS',width,theme,'Belajar, package theme, filters, listening, pins, navigation, checks');
}
try{
  for(const width of live?[390,1280]:[390,1280,360,757]){
    for(const theme of ['dark','light'])await check(width,theme,width===390&&theme==='dark');
  }
}finally{await browser.close()}
