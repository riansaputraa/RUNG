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
  const item=id=>p.locator(`[data-mistake="${id}"]`);
  const topic=p.locator('#mistake-topic');
  const original=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rung.learn.v1')).history);
  async function answer(choice) {
    const id=await p.locator('#answer').getAttribute('data-question');
    const option=choice??await p.evaluate(key=>lessonChecks.resolve(key).answer,id);
    await p.locator('#answer .answer').nth(option).click();
    await p.click('#answer button');
    await p.locator('.feedback').waitFor();
    await p.click('#answer button');
    await p.waitForFunction(key=>document.querySelector('#answer')?.dataset.question!==key,id);
  }
  await go('review');
  await p.click('.mistake-banner .study-btn');
  await p.locator('.mistake-empty').waitFor();
  assert.equal(await p.locator('[data-retry]').count(),0);
  assert.equal(await p.locator('#mistake-topic option').count(),1);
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
  await item('present-01').waitFor();
  const history=await original();
  await topic.selectOption('present');
  await p.locator('.mistake-list h2').filter({hasText:'Simple present'}).waitFor();
  assert.equal(await p.locator('.mistake-item').count(),1);
  await p.click('.mistake-list-head button');
  assert.equal(await p.locator('#answer').getAttribute('data-question'),'present-01');
  await answer(2);
  await p.click('.finish a[href^="#kesalahan"]');
  await item('present-01').waitFor();
  assert.equal(await topic.inputValue(),'present');
  assert.equal(await p.locator('.mistake-item').count(),1);
  const entry=item('present-01');
  assert.match(await entry.innerText(),/2 percobaan/);
  await entry.locator('summary').click();
  assert.equal(await entry.locator('.mistake-history a').count(),2);
  assert.match(await entry.locator('.mistake-history a').last().innerText(),/Jawaban awal/);
  assert.equal(await entry.locator('a[href="#belajar/present"]').count(),1);
  await fit();
  await entry.locator('[data-retry]').click();
  await p.click('.session-title a');
  await p.reload();
  await p.click('.mistake-resume a');
  await answer();
  assert.equal(await p.locator('.finish .ring b').innerText(),'100%');
  await p.click('.finish a[href^="#kesalahan"]');
  await p.locator('.mistake-empty').waitFor();
  assert.equal(await entry.count(),0);
  await p.click('a[href^="#kesalahan/selesai/"]');
  await entry.waitFor();
  await p.reload();
  assert.match(await entry.innerText(),/3 percobaan/);
  await entry.locator('summary').click();
  assert.equal(await entry.locator('.mistake-history a').count(),3);
  await entry.locator('.mistake-history a').last().click();
  await p.waitForURL('**/#hasil/1000/1');
  assert.equal(await p.locator('.finish .ring b').innerText(),'50%');
  assert.match(await p.locator('.review[open][data-number="1"]').innerText(),/Jawabanmu study/);
  assert.deepEqual(await original(),history);
  await go('review');
  await p.click('.mistake-banner [data-retry]');
  assert.equal(await p.locator('#answer').getAttribute('data-question'),'parts-01');
  await answer();
  await p.click('.finish a[href^="#kesalahan"]');
  await p.locator('.mistake-empty').waitFor();
  assert.match(await p.locator('.mistake-controls .study-tabs').innerText(),/Sudah diperbaiki · 2/);
  await go('progres');
  await p.locator('.progress a[href^="#hasil/"]').first().waitFor();
  assert.equal(await p.locator('.progress a[href^="#hasil/"]').count(),5);
  assert.equal(await p.evaluate(()=>db.drafts.parts.order[0][1]),1);
  await fit();
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px — filter, 2 salah jadi 1 entri, lanjut, koreksi, riwayat asli dan antrean kosong.`);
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
    localStorage.setItem('rung.study.v1',JSON.stringify({checks:{drafts:{},history:[old('cek-phrase',phrase,[phrase],2)]}}));
    localStorage.setItem('rung.learn.v1',JSON.stringify({history:[old('tourism',ids[0],[['tourism',0]],3)]}));
    return ids;
  });
  await p.reload();
  await p.goto(new URL('#kesalahan',url).href);
  await p.click('.mistake-list-head button');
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
  await p.locator('.mistake-empty').waitFor();
  assert.match(await p.locator('.mistake-controls .study-tabs').innerText(),/Sudah diperbaiki · 3/);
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
