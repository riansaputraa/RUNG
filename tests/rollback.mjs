import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {extname} from 'node:path';
import {chromium} from 'playwright-core';

const base='http://127.0.0.1:4175/';
const previous='2695136777a0deb1e8717b5f5b3402180b40014e';
const git=(...args)=>execFileSync('git',args,{maxBuffer:32*1024*1024});
const files=new Set(git('ls-tree','-r','--name-only','-z',previous,'rung/dist').toString().split('\0'));
const cache=new Map();
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml',
  '.webp':'image/webp','.woff2':'font/woff2','.mp3':'audio/mpeg'};

// Only the test browser sees R14. Never put its extra materials in the preview directory.
async function previousVersion(route){
  const name='rung/dist/'+(new URL(route.request().url()).pathname.slice(1)||'index.html');
  if(!files.has(name))return route.fulfill({status:404});
  if(!cache.has(name))cache.set(name,git('show',previous+':'+name));
  return route.fulfill({body:cache.get(name),contentType:types[extname(name)]});
}

const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function check(width){
  const mobile=width<600;
  const p=await browser.newPage({viewport:{width,height:mobile?800:850},hasTouch:mobile,isMobile:mobile});
  p.setDefaultTimeout(10000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  let rollback=false;
  await p.route('**/*',route=>{
    if(!route.request().url().startsWith(base))return route.abort();
    return rollback?previousVersion(route):route.continue();
  });
  const go=hash=>p.goto(base+'#'+hash);
  const note=p.locator('[data-study-note="parts"]');
  const question=p.locator('#answer');
  const state=()=>p.evaluate(()=>({history:db.history,draft:draftFor('cek-parts')}));
  async function respond(index){
    await question.locator('.answer').nth(index).click();
    await question.locator('button').click();
    await question.locator('.feedback').waitFor();
  }
  async function finish(pack){
    await go('latihan/'+pack);
    await question.waitFor();
    const count=await p.evaluate(id=>draftFor(id).order.length,pack);
    for(let i=0;i<count;i++){
      await respond(0);
      await question.locator('button').click();
    }
    await p.locator('.finish').waitFor();
  }

  await go('belajar/parts');
  await note.fill('Catatan dari R15');
  await p.click('[data-study="rate-lesson/known"]');
  assert.equal(await p.evaluate(()=>packs.some(x=>x.id==='tourism')),false);
  await finish('itp-structure');
  await go('latihan/cek-parts');
  await respond(1);
  const first=await state();
  assert.equal(first.history.length,1);
  assert.equal(first.history[0].pack,'itp-structure');
  assert.deepEqual(first.draft.answers,[1]);

  rollback=true;
  await p.reload();
  await question.locator('.feedback').waitFor();
  assert.equal(await p.evaluate(()=>packs.some(x=>x.id==='tourism')),true);
  assert.deepEqual(await state(),first);
  assert.equal(await p.inputValue('#answer input:checked'),'1');
  await question.locator('button').click();
  await p.locator('.question .section-head').getByText(/2 dari 5/).waitFor();
  await go('belajar/parts');
  assert.equal(await note.inputValue(),'Catatan dari R15');
  await note.fill('Diperbarui di R14');
  await finish('tourism');
  await go('progres');
  await p.locator('.progress .score').nth(1).waitFor();
  const updated=await state();
  assert.equal(updated.draft.index,1);
  assert.ok(updated.history.some(h=>h.pack==='tourism'));

  rollback=false;
  await p.reload();
  await p.getByText(/Sebagian riwayat disimpan/).waitFor();
  assert.equal(await p.evaluate(()=>packs.some(x=>x.id==='tourism')),false);
  assert.deepEqual(await state(),updated);
  assert.deepEqual(await p.locator('.progress .score').allTextContents(),[first.history[0].score+'%']);
  await go('belajar/parts');
  assert.equal(await note.inputValue(),'Diperbarui di R14');
  await go('latihan/cek-parts');
  assert.equal(await question.getAttribute('data-question'),first.draft.order[1]);
  await respond(0);
  await p.reload();
  await question.locator('.feedback').waitFor();
  const resumed=await state();
  assert.deepEqual(resumed.draft.answers,[1,0]);
  assert.deepEqual(resumed.history,updated.history);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px · R15 → R14 → R15, catatan, draf, skor dan riwayat paket lama.`);
}

try{
  for(const width of [360,1280])await check(width);
}finally{await browser.close()}
