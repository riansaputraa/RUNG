import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';

const site=resolve('tmp/r23a-qa'),url='http://127.0.0.1:57511';
process.env.GOOGLE_OAUTH_ENABLED='true';
delete process.env.GOOGLE_WEB_CLIENT_ID;
await buildReact(url,'sb_publishable_local_test',site);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function check(width,theme){
  const touch=width<1000,height=width===360?640:width===390?844:width===757?1024:720;
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const at=hash=>page.goto(url+'/#'+hash);
  const use=selector=>touch?page.tap(selector):page.press(selector,'Enter');
  const visible=selector=>page.locator(selector).first().waitFor();
  const email='pelajar@example.test';
  let saved=null;
  await page.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url());
    assert.equal(u.origin,url);
    if(u.pathname==='/auth/v1/authorize')return route.fulfill({status:302,headers:{location:url+'/?error=access_denied'}});
    if(['/auth/v1/token','/auth/v1/signup'].includes(u.pathname)){
      assert.equal(u.pathname,theme==='dark'?'/auth/v1/token':'/auth/v1/signup');
      return route.fulfill({json:{access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',
        user:{id:'fixture',email,app_metadata:{},user_metadata:{}}}});
    }
    if(u.pathname==='/rest/v1/rung_progress'){
      if(req.method()==='GET')return route.fulfill({json:saved?[saved]:[]});
      saved={payload:req.postDataJSON().payload,revision:(saved?.revision||0)+1};
      return route.fulfill({json:{revision:saved.revision}});
    }
    if(u.pathname.startsWith('/rest/v1/'))return route.fulfill({json:u.pathname.endsWith('rung_can_edit')?false:[]});
    const file=resolve(site,u.pathname==='/'?'index.html':u.pathname.slice(1));
    assert.ok(file.startsWith(site+sep));
    return route.fulfill({path:file});
  });
  const home=async(started=false)=>{
    await visible('.hero .cta');
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('nav a').count(),6);
    assert.equal(await page.locator('main .cta').count(),1);
    assert.equal(await page.innerText('.hero .cta'),started?'Lanjut belajar':'Mulai belajar');
    assert.ok(await page.locator('.hero .cta').evaluate(e=>{
      const b=e.getBoundingClientRect();
      return b.top>=0&&b.bottom<=innerHeight&&b.height>=44&&scrollY===0&&
        e.contains(document.elementFromPoint(b.left+b.width/2,b.bottom-1))&&document.documentElement.scrollWidth<=innerWidth;
    }));
    assert.equal(await page.locator('main .topics,main .tasks,main .daily,main .list').count(),0);
  };
  await at('beranda');
  await visible('html[data-theme="dark"] .hero');
  if(theme==='light')await use('[aria-label="Mode terang"]');
  if(theme==='dark')await page.addStyleTag({content:'*{backdrop-filter:none!important}.glass{background:var(--solid)!important}'});
  await home();
  assert.equal(await page.innerText('.hero h2'),'Parts of speech');
  assert.ok(await page.innerText('.hero p'));
  await use('.hero .cta');
  await visible('[data-study-note="parts"]');
  await at('belajar/present');
  await visible('[data-study-note="present"]');
  await page.fill('[data-study-note]','Catatan tamu');
  await at('beranda');
  await home(true);
  assert.equal(await page.getAttribute('.hero .cta','href'),'#belajar/present');
  await use('.hero .cta');
  await visible('[data-study-note="present"]');
  await page.reload();
  await visible('[data-study-note="present"]');
  assert.equal(await page.getAttribute('html','data-theme'),theme);
  assert.equal(await page.inputValue('[data-study-note]'),'Catatan tamu');
  for(const hash of ['tes-awal','rencana']){
    await at('beranda');
    await use('main [href="#'+hash+'"]');
    await visible('main.classic h1');
    assert.equal(page.url(),url+'/#'+hash);
  }
  await at('akun');
  await use('.google-continue');
  await visible('[role=alert]');
  assert.equal(page.url(),url+'/#akun');
  if(theme==='light')await page.getByRole('button',{name:'Daftar akun',exact:true}).click();
  await page.fill('[type=email]',email);
  await page.fill('[name=password]','contoh-password-01');
  if(theme==='light')await page.fill('[name=confirmation]','contoh-password-01');
  await use('.account-box [type=submit]');
  await page.waitForURL(url+'/#beranda');
  await home();
  await visible('.home-note [href="#akun"]');
  assert.equal(saved,null);
  await use('.hero .cta');
  await visible('[data-study-note="parts"]');
  await page.reload();
  await visible('[data-study-note="parts"]');
  assert.equal(page.url(),url+'/#belajar/parts');
  await at('beranda');
  await use('.home-note [href="#akun"]');
  await visible('.guest-choice');
  assert.equal(await page.locator('.guest-choice button').count(),2);
  assert.match(await page.evaluate(()=>localStorage.getItem('rung.study.v1')),/Catatan tamu/);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Lulus R23A',width,theme,'· mulai, lanjut, agenda, tes awal, batal Google, sesi aktif, catatan tamu dan muat ulang');
}
try{
  for(const w of [360,390,757,1280])for(const theme of ['light','dark'])await check(w,theme);
}finally{await browser.close()}
