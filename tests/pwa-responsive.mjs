import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {buildReact} from '../scripts/build-react.mjs';
import {chromium,webkit} from 'playwright-core';
import postcss from 'postcss';

const remote=process.argv.find(arg=>arg.startsWith('https://'));
const fallback=process.argv.includes('--fallback');
const useWebKit=process.argv.includes('--webkit');
const base=remote||'https://rung.test';
assert.match(base,/^https:\/\/(?:rung\.test|rung-r17-(?:hp|preview-[a-z0-9]+)-rung10\.vercel\.app)$/);
const site=resolve(fallback||useWebKit?'tmp/responsive-compat-qa':'tmp/responsive-qa');
if(!remote)await buildReact('https://account.rung.test','sb_publishable_local_test',site);
const browser=useWebKit?await webkit.launch():await chromium.launch({channel:'chrome',args:['--disable-quic']});
const widths=remote||fallback||useWebKit?[360,375,390,430,1280]:[320,360,375,390,393,400,412,414,428,430,480,667,757,1280];
const routes=[
  ['beranda','.hero'],['belajar','.lesson-entry'],['belajar/grammar','.lesson-entry'],['belajar/peta','.heading'],['belajar/parts','.study-article'],
  ['belajar/sentence/pola','.sentence'],['belajar/reading/song','.reader'],['belajar/listening/parcel','.audio-lesson'],
  ['belajar/pelafalan','.pronunciation-page,.heading'],['kamus/cari/borrow','.wb-query'],['kamus/bab/1','.wb-reader'],
  ['kamus/cetak/1','.wb-paper'],['kamus/mine','.personal-page'],['bank/paket','#bank-search'],['bank/skill','.exam-tabs'],
  ['bank/drill','.drill-menu'],['bank/tryout','.tryout-archive'],['bank/tryout/ielts-gt-03-full','.mock-exam'],
  ['bank/menulis','.writing-catalog'],['bank/menulis/paragraph','textarea'],['bank/berbicara/campus','.writing-page'],['simulasi','.exam-intro'],
  ['progres','.exam-records'],['pengaturan','.settings-page'],['pengaturan/audio','.settings-card'],
  ['pengaturan/akun','.account-page'],['pengaturan/privasi','.account-page'],['offline','.offline-list'],
  ['laporan','.heading'],['admin','[data-metric=total]']
];
const failures=[];
let checks=0;
async function run(theme,editor){
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(remote?36000:9000);
  const user={id:'fixture',email:'responsive.fixture.with.a.long.address.for.wrap@example.test',app_metadata:{},user_metadata:{}};
  let saved={revision:1,payload:{learn:{},study:{},drill:{}}};
  let syncFails=false;
  const noises=[];
  p.on('pageerror',e=>noises.push(e.message));
  await p.routeWebSocket('**/*',ws=>ws.close());
  await p.route(/^https?:\/\//,r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.origin===base){
      if(remote)return r.continue({headers:{...req.headers(),'x-vercel-skip-toolbar':'1'}});
      const file=resolve(site,u.pathname==='/'?'index.html':u.pathname.slice(1));
      assert.ok(file.startsWith(site+sep));
      if(fallback&&/react-(base|ui)\.css$/.test(file)){
        const css=postcss.parse(readFileSync(file,'utf8'));
        css.walkAtRules('scope',rule=>rule.remove());
        return r.fulfill({contentType:'text/css',body:css.toString()});
      }
      return r.fulfill({path:file});
    }
    if(u.pathname==='/auth/v1/token')return r.fulfill({json:{access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user}});
    if(u.pathname==='/auth/v1/user')return r.fulfill({json:user});
    if(u.pathname==='/rest/v1/rung_progress'){
      if(req.method()!=='GET')saved=req.postDataJSON();
      return r.fulfill({json:req.method()==='GET'?[saved]:{revision:saved.revision}});
    }
    if(u.pathname.startsWith('/rest/v1/')){
      const name=u.pathname.split('/').at(-1);
      if(name==='rung_session_status'&&syncFails)return r.fulfill({status:400,json:{message:'Fixture offline'}});
      return r.fulfill({json:{rung_session_status:'recent',rung_can_edit:editor,rung_catalog:[],rung_observe:null,
        rung_admin_dashboard:{total:0,online:0,dau:0,days7:0,days30:0,wau:0,mau:0,lessons:[],popular:[],wrong:[],misses:{}}
      }[name]??[]});
    }
    return r.abort();
  });
  const go=hash=>p.goto(base+'/#'+hash,{waitUntil:'domcontentloaded'});
  const fit=async (name,sizes=widths)=>{
    for(const width of sizes){
      await p.setViewportSize({width,height:width===667?375:width===320?568:width>750?900:844});
      const issues=await p.evaluate(()=>{
        const hits=[],w=document.documentElement.clientWidth,root=document.querySelector('dialog[open]')||document.querySelector('main');
        const visible=n=>n.checkVisibility?.({visibilityProperty:true})??n.getClientRects().length>0;
        if(document.documentElement.scrollWidth>w+2){
          hits.push('document '+document.documentElement.scrollWidth+' > '+w);
          const edge=[...root.querySelectorAll('*')].filter(n=>n instanceof HTMLElement&&n.getBoundingClientRect().right>w+2);
          hits.push(...edge.slice(0,5).map(n=>'edge '+n.tagName+' '+n.className));
        }
        const nodes=[...root.querySelectorAll('input:not([type=hidden]),select,textarea,button,summary,h1,h2,.mock-prompt,.mock-choice span,.account-box,.account-info,.print-preview,fieldset'),...document.querySelectorAll('#header .tools button,#header nav a')];
        for(const n of nodes){
          if(!visible(n)||n.closest('dialog:not([open]),[aria-hidden=true],.paper,.sentence table,.table-scroll'))continue;
          const r=n.getBoundingClientRect();
          if(!r.width||!r.height)continue;
          if(r.right>w+2||r.left< -2)hits.push('outside '+n.tagName+' '+(n.getAttribute('aria-label')||n.className||n.textContent.trim().slice(0,45)));
          if(n.matches('.mock-choice span')&&r.width<90)hits.push('cramped answer '+Math.round(r.width));
        }
        for(const selector of ['#header nav a','.settings-tabs a','.mock-choice input,.mock-choice span']){
          const parts=[...document.querySelectorAll(selector)].filter(visible);
          for(let i=1;i<parts.length;i++){
            const a=parts[i-1].getBoundingClientRect(),b=parts[i].getBoundingClientRect();
            if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)hits.push('overlap '+selector);
          }
        }
        return [...new Set(hits)].slice(0,10);
      });
      checks++;
      if(issues.length)failures.push({name,width,theme,issues});
    }
  };
  try{
    if(fallback)await p.addInitScript(()=>Object.defineProperty(window,'CSSScopeRule',{value:undefined}));
    await p.addInitScript(t=>localStorage.setItem('rung.theme',t),theme);
    await go('belajar/parts');
    await p.waitForURL('**/#akun');
    const email=p.locator('input[type=email]');
    await email.waitFor();
    await fit('Masuk');
    await p.getByRole('button',{name:'Daftar akun',exact:true}).click();await fit('Daftar');
    await p.getByRole('button',{name:'Kembali ke masuk',exact:true}).click();
    await p.getByRole('button',{name:'Pulihkan akses',exact:true}).click();await fit('Pemulihan');
    await p.getByRole('button',{name:'Kembali ke masuk',exact:true}).click();
    await email.fill(user.email);await p.fill('[name=password]','fixture-only');await p.click('.account-box [type=submit]');
    await p.locator('.hero').waitFor();
    await p.evaluate(t=>{db.preferences={...rungUI.prefs(),theme:t};save();rungUI.applyPreferences()},theme);
    await p.waitForSelector('html[data-theme="'+theme+'"]');
    assert.match(await p.locator('meta[name=viewport]').getAttribute('content'),/viewport-fit=cover/);
    for(const [hash,selector] of routes){
      if(!editor&&!hash.startsWith('pengaturan'))continue;
      await go(hash);
      try{await p.locator(selector).first().waitFor()}
      catch(error){throw Error(`${theme} #${hash} ${await p.locator('main').innerText().then(s=>s.slice(0,240))}`,{cause:error})}
      await fit(hash);
      if(hash==='pengaturan/akun'){
        await p.getByRole('heading',{name:user.email,exact:true}).waitFor();
        assert.equal(await p.getByRole('link',{name:'Dasbor pengelola'}).count(),Number(editor));
        assert.equal(await p.getByRole('button',{name:'Sinkronkan sekarang'}).count(),0);
      }
      if(hash==='pengaturan/privasi'){
        assert.equal(await p.getByText(user.email,{exact:true}).count(),0);
        assert.equal(await p.getByRole('link',{name:'Dasbor pengelola'}).count(),0);
        const sync=p.getByRole('button',{name:'Sinkronkan sekarang'});
        const status=p.locator('.settings-privacy').getByRole('status');
        await sync.click();
        await status.filter({hasText:'Tersinkron di akun'}).waitFor();
        syncFails=true;
        await sync.click();
        await status.filter({hasText:'Belum bisa memuat progres akun'}).waitFor();
        syncFails=false;
        await sync.click();
        await status.filter({hasText:'Tersinkron di akun'}).waitFor();
      }
      if(hash==='beranda'){
        await p.getByRole('button',{name:/Pilih bulan dan tahun/}).click();await fit('Pilih bulan');
        await p.getByRole('button',{name:/Pilih bulan dan tahun/}).click();
      }
      if(hash==='bank/tryout/ielts-gt-03-full'){
        await p.getByRole('button',{name:'Mulai Mode Tes'}).click();
        try{await p.locator('.mock-choice span').first().waitFor()}
        catch(error){throw Error((await p.locator('main').innerText()).slice(0,550)+' | '+noises.join(' | '),{cause:error})}
        await fit('IELTS Listening aktif');
      }
      if(hash==='bank/drill'){
        await p.locator('[data-topic="tense"]').click();
        await p.locator('#answer').waitFor();
        await fit('Drilling aktif');
      }
    }
    if(!editor)return;
    await go('beranda');await p.locator('[data-action=search]').click();await p.locator('dialog[open] [type=search]').fill('verb');
    await fit('Pencarian global');
    if(!remote){
      await p.setViewportSize({width:390,height:720});
      assert.ok(await p.evaluate(()=>{
        const vp=window.visualViewport;
        Object.defineProperty(vp,'height',{configurable:true,value:420});
        vp.dispatchEvent(new Event('resize'));
        const keyboard=document.documentElement.hasAttribute('data-keyboard');
        const nav=getComputedStyle(document.querySelector('#header nav')).visibility;
        const panelBottom=document.querySelector('dialog[open]').getBoundingClientRect().bottom;
        delete vp.height;
        vp.dispatchEvent(new Event('resize'));
        return keyboard&&nav==='hidden'&&panelBottom<=420&&!document.documentElement.hasAttribute('data-keyboard');
      }));
    }
    await p.keyboard.press('Escape');
    await p.locator('[data-action=profile]').click();await p.locator('dialog[open]').waitFor();await fit('Profil');
    assert.deepEqual(noises,[]);
  }finally{await p.close()}
}
try{
  for(const theme of ['dark','light'])await run(theme,true);
  if(!remote&&!fallback&&!useWebKit){
    for(const theme of ['dark','light'])await run(theme,false);
  }
}finally{
  await browser.close();
  console.log(checks,'pemeriksaan',failures.length,'dengan temuan');
  for(const failure of failures)console.log(JSON.stringify(failure));
}
assert.deepEqual(failures,[]);
