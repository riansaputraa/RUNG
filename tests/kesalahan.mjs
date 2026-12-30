import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const url=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

async function scenario(width) {
  const p=await browser.newPage({viewport:{width,height:840}});
  p.setDefaultTimeout(8500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const go=path=>p.goto(new URL('#'+path,url).href);
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await go('kesalahan');
  await p.waitForURL('**/#progres');
  assert.equal(await p.locator('[data-retry],.mistake-list,[href^="#kesalahan"]').count(),0);
  await fit();

  // Two regular sources of different topics and independent in-progress work.
  await p.evaluate(()=>{
    const history=[
      {pack:'present',time:1000,order:[['present',0],['present',1]],answers:[0,2],score:50,index:1},
      {pack:'daily',time:500,order:[['parts',0]],answers:[0],score:0,index:0}
    ];
    const drafts={parts:{pack:'parts',order:[['parts',1]],answers:[],index:0}};
    localStorage.setItem('rung.learn.v1',JSON.stringify({history,drafts}));
  });
  await p.reload();
  const original=await p.evaluate(()=>JSON.parse(localStorage.getItem('rung.learn.v1')));
  await go('kesalahan/selesai/semua/1');
  await p.waitForURL('**/#progres');
  await p.click('a[href="#hasil/1000"]');
  await p.locator('.finish').waitFor();
  assert.equal(await p.locator('.review').count(),2);
  await p.locator('.review[open] .incorrect').first().waitFor();
  await fit();
  await go('hasil/500/1');
  await p.locator('.review[open] .review-reason').waitFor();
  await p.reload();
  await p.locator('.review[open] .review-reason').waitFor();
  await go('latihan/ulang-salah');
  await p.waitForURL('**/#progres');
  assert.doesNotMatch(await p.innerText('main'),/Buku kesalahan/i);
  const restored=await p.evaluate(()=>JSON.parse(localStorage.getItem('rung.learn.v1')));
  assert.deepEqual(restored.history,original.history);
  assert.deepEqual(restored.drafts,original.drafts);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('Lulus',width,'px · tautan lama, pembahasan, riwayat dan draf.');
}

async function mixed() {
  const p=await browser.newPage({viewport:{width:390,height:840}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  await p.goto(new URL('#bank',url).href);
  const keys=await p.evaluate(()=>{
    const q=[...drillBank.items.values()].find(q=>q.topic==='proof');
    const phrase=lessonChecks.pick('phrase')[0];
    const ids=['tourism-01',phrase,q.id];
    function old(pack,id,order,time) {
      const item=lessonChecks.resolve(id);
      return {pack,order,index:0,answers:[(item.answer+1)%item.options.length],time,score:0};
    }
    localStorage.setItem('rung.drill.v1',JSON.stringify({history:[old('drill',q.id,[q.id],1)],draft:null}));
    const pending={pack:'ulang-salah',order:ids,index:0,answers:[],started:10};
    localStorage.setItem('rung.study.v1',JSON.stringify({
      checks:{drafts:{},history:[old('cek-phrase',phrase,[phrase],2)]},
      retries:{drafts:{'ulang-salah':pending},history:[]}
    }));
    localStorage.setItem('rung.learn.v1',JSON.stringify({history:[old('tourism',ids[0],[['tourism',0]],3)]}));
    return ids;
  });
  await p.reload();
  await p.goto(new URL('#latihan/ulang-salah',url).href);
  await p.locator('.passage[open]').waitFor();
  for(const [i,id] of keys.entries()){
    const answer=p.locator(`#answer[data-question="${id}"]`);
    await answer.waitFor();
    if(i===1){
      await p.reload();
      assert.match(await p.locator('.question .section-head').innerText(),/2 dari 3/);
    }
    if(i===2)await p.locator('.drill-context').waitFor();
    const idx=await p.evaluate(key=>lessonChecks.resolve(key).answer,id);
    await answer.locator('.answer').nth(idx).click();
    await answer.locator('button').click();
    await p.locator('.feedback').waitFor();
    await answer.locator('button').click();
  }
  assert.equal(await p.locator('.finish .ring b').innerText(),'100%');
  await p.goto(new URL('#drilling',url).href);
  await p.check('input[value="wrong"]');
  assert.ok(await p.locator('#drill-settings button').isDisabled());
  await p.goto(new URL('#kesalahan',url).href);
  await p.waitForURL('**/#progres');
  const retry=await p.evaluate(()=>study.retries.history[0]);
  assert.deepEqual(retry.order,keys);
  await p.goto(new URL('#hasil/'+retry.time,url).href);
  await p.locator('.finish').waitFor();
  assert.equal(await p.locator('.review').count(),3);
  assert.equal(await p.locator('[href^="#kesalahan"]').count(),0);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('Lulus — bacaan, cek penguasaan dan drilling dalam satu sesi. Antrean drilling ikut diperbarui.');
}
try{
  for(const width of [360,1280])await scenario(width);
  await mixed();
}finally{
  await browser.close();
}
