import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';

const site=resolve('tmp/materials-qa');
const endpoint='http://127.0.0.1:57511';
await buildReact(endpoint,'sb_publishable_local_test',site);
const html=readFileSync(resolve(site,'index.html'),'utf8');
assert.doesNotMatch(html,/data-local|src="\.\/(drive-links|reading)\.js/);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
const published=[{revision:2,document:{
  id:'pagi',lesson:'present',title:'Rutinitas pagi',material:'Teks pengelola <em>pagi</em>',
  track:'general',level:1,source:'Redaksi QA',questions:[],
  audio:'./assets/a-change-of-plans.mp3',transcript:'Morning routine'
}}];
const aliases={
  present:'present',parts:'parts',tenses:'past','daily-words':'daily-words',idioms:'learning',
  affixes:'affixes','itp-structure':'present','toefl-words':'context',dinosaurs:'toefl-detail',
  mediterranean:'sequence',tourism:'truth',boredom:'headings',artists:'opinions'
};

async function verify(local){
  const origin=local?endpoint:'https://rung.example.test';
  const page=await browser.newPage({viewport:{width:local?390:1280,height:844},hasTouch:local,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.setDefaultTimeout(10000);
  const user={id:'fixture',email:'pelajar@example.test',app_metadata:{},user_metadata:{}};
  const history=[{pack:'present',time:1700000000000,order:['present-01'],answers:[0],score:1}];
  let saved={revision:1,payload:{
    learn:{saved:['m-parts','m-tenses','m-ed_pagi_1','b-5','p-parts'],history},
    study:{saved:['parts'],notes:{parts:'catatan lama'},memory:{'lesson/parts':{level:1}}},drill:{}
  }};
  await page.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.origin===endpoint&&u.pathname.startsWith('/auth/')){
      return r.fulfill({json:u.pathname.endsWith('/user')?user:{
        access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user
      }});
    }
    if(u.origin===endpoint&&u.pathname==='/rest/v1/rung_progress'){
      if(req.method()==='GET')return r.fulfill({json:[saved]});
      saved=req.postDataJSON();
      return r.fulfill({json:{revision:saved.revision}});
    }
    if(u.origin===endpoint&&u.pathname.startsWith('/rest/v1/')){
      return r.fulfill({json:({rung_catalog:published,rung_session_status:'recent',rung_can_edit:false})[u.pathname.split('/').at(-1)]??[]});
    }
    if(u.origin!==origin)return r.abort();
    if(local&&u.pathname==='/')return r.fulfill({contentType:'text/html',body:html.replace('<script defer src="./lessons.js',
      '<script defer src="./drive-links.js"></script><script defer src="./reading.js"></script><script defer src="./lessons.js')});
    if(local&&['/drive-links.js','/reading.js'].includes(u.pathname))return r.fulfill({path:'rung/dist'+u.pathname});
    const path=resolve(site,u.pathname==='/'?'index.html':u.pathname.slice(1));
    assert.ok(path.startsWith(site+sep));
    return r.fulfill({path});
  });
  const go=async (from,to=from)=>{
    await page.goto(origin+'/#'+from);
    await page.waitForURL(origin+'/#'+to);
    await page.waitForFunction(hash=>location.hash==='#'+hash && document.querySelector('main h1'),to);
  };
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url());
  const use=selector=>local?page.tap(selector):page.click(selector);
  await page.goto(origin+'/#baca/parts');
  await page.waitForURL(origin+'/#akun');
  await page.fill('input[type=email]',user.email);
  await page.fill('[name=password]','valid-for-test');
  await page.click('.account-box [type=submit]');
  await page.waitForURL(origin+'/#beranda');
  await use('.hero .cta');
  await page.locator('.lesson-entry').first().waitFor();
  assert.equal(await page.locator('.lesson-entry').count(),25);
  assert.deepEqual(await page.locator('nav a').allTextContents(),['Beranda','Belajar','Kamus','Bank Soal','Progres']);
  assert.equal(await page.locator('main a[href^="#materi"],main a[href^="#latihan"]').count(),0);

  const stats=await page.evaluate(()=>{
    const wrapper=document.createElement('div');
    wrapper.innerHTML=lessons.map(l=>materialIndex.extra(l)+materialIndex.references(l)).join('');
    const expected=availablePacks.flatMap(p=>p.notes.map(n=>n[2]));
    const actual=[...wrapper.querySelectorAll('.s-example span')].map(x=>x.textContent);
    const links=[...wrapper.querySelectorAll('.lesson-references a')].map(a=>a.href);
    return {
      count:actual.length,unique:new Set(actual).size,match:JSON.stringify(expected.sort())===JSON.stringify(actual.sort()),
      books:books.filter(b=>wrapper.querySelector('#b-'+b.index) && (!b.url||links.includes(b.url))).length,
      folders:folders.filter(([,url])=>links.includes(url)).length,urls:new Set(links).size
    };
  });
  const count=local?39:21;
  assert.deepEqual(stats,{count,unique:count,match:true,books:14,folders:local?3:0,urls:local?17:0});
  console.log(local?'Local':'Public',stats);
  for(const [id,lesson] of Object.entries(aliases)){
    await go('baca/'+id,'belajar/'+lesson);
    await page.locator('.study-article').waitFor();
    assert.equal(await page.locator('main a[href^="#latihan"],main form,main .answer').count(),0);
    await fit();
  }
  for(const [id,n] of Object.entries({grammar:12,vocab:6,toefl:3,ielts:4})){
    await go('materi/'+id,'belajar/'+id);
    assert.equal(await page.locator('.lesson-entry').count(),n);
    await fit();
  }
  await go('materi/grammar/tenses','belajar/past');
  assert.deepEqual(await page.locator('.lesson-related a').evaluateAll(rows=>rows.map(a=>a.hash).sort()),
    ['#belajar/future','#belajar/ongoing','#belajar/passive','#belajar/present']);
  await go('materi','belajar');
  const search=page.getByRole('searchbox',{name:'Cari materi atau rujukan'});
  await search.fill('Geraldine Woods');
  assert.equal(await page.locator('.lesson-entry').count(),1);
  await use('.lesson-tabs a[href="#belajar/grammar"]');
  assert.equal(await search.inputValue(),'Geraldine Woods');
  await use('.lesson-entry a');
  await page.locator('.study-article').waitFor();
  await page.waitForURL('**/#belajar/parts/b-0');
  await page.locator('#b-0').waitFor();
  await fit();
  assert.equal(await page.locator('[data-study-note]').inputValue(),'catatan lama');
  await page.goBack();
  assert.equal(await search.inputValue(),'Geraldine Woods');
  await search.fill('Nina lost her keys');
  await use('.lesson-entry a');
  await page.locator('#contoh[open]').waitFor();
  await page.goBack();
  await search.fill('Rutinitas pagi');
  await use('.lesson-entry a');
  await page.locator('.lesson-supplement').waitFor();
  await go('belajar/parts/ed_pagi_1','belajar/present/ed_pagi_2');
  assert.equal(await page.locator('#ed_pagi_2').count(),1);
  await go('belajar');
  await go('baca/ed_pagi_1','belajar/present/ed_pagi_2');
  assert.equal(await page.locator('.ed-copy').textContent(),'Teks pengelola <em>pagi</em>');
  assert.equal(await page.locator('.ed-copy em').count(),0);
  assert.equal(await page.locator('.ed-audio audio').count(),1);
  await use('.ed-audio summary');
  await page.getByText('Morning routine').waitFor();
  await use('.lesson-more summary');
  await fit();
  await use('[data-study="rate-lesson/known"]');
  await go('tersimpan');
  assert.deepEqual(await page.locator('.lesson-row a').evaluateAll(rows=>rows.map(a=>a.hash).sort()),
    ['#belajar/parts','#belajar/past','#belajar/present']);
  await use('a[href="#belajar/parts/b-5"]');
  await page.locator('#b-5').waitFor();
  assert.equal(await page.locator('#b-5 a').count(),local?1:0);
  if(local){
    await use('#b-0 [data-save]');
    await go('tersimpan');
    await use('a[href="#belajar/parts/b-0"]');
    await page.locator('#b-0').waitFor();
  }
  await use('[data-study="pin/parts"]');
  await go('tersimpan');
  assert.equal(await page.locator('.lesson-row a[href="#belajar/parts"]').count(),0);
  assert.ok(await page.locator('a[href="#latihan/parts"]').count());
  await go('belajar');
  await use('[data-study="pin/parts"]');
  await page.reload();
  await page.locator('.lesson-entry').first().waitFor();
  for(const id of ['parts','present']){
    const row=page.locator('.lesson-entry').filter({has:page.locator('a[href="#belajar/'+id+'"]')});
    await row.getByText('Dibaca').waitFor();
    assert.equal(await row.locator('[aria-pressed=true]').count(),1);
  }
  assert.deepEqual(await page.evaluate(()=>db.history),history);
  assert.equal(await page.locator('main a[href^="#materi"]').count(),0);
  await use('[data-action="search"]');
  await page.locator('dialog[open] input[type=search]').fill('Nina lost her keys');
  await use('dialog[open] a[href="#belajar/parts/contoh"]');
  await page.locator('#contoh[open]').waitFor();
  await go('belajar');
  for(const width of [360,390,757,1280]){
    await page.setViewportSize({width,height:844});
    await fit();
    await go('belajar/parts');
    await use('.lesson-more:not(.lesson-references) summary');
    await use('.lesson-references summary');
    await fit();
    await go('belajar');
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS legacy routes, filters, search, notes, pins, progress, fit 360–1280');
}
try{await verify(false);await verify(true)}finally{await browser.close()}
