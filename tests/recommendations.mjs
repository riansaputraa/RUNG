import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const base=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

async function run(width){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:mobile?780:850},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  const go=hash=>p.goto(new URL('#'+hash,base).href);
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const card=p.locator('.suggestion');
  const primary=card.locator('.primary');
  const change=card.locator('[data-suggest="change"]');
  async function check(kind,lesson){
    await p.locator(`.suggestion[data-kind="${kind}"][data-topic="${lesson}"]`).waitFor();
    assert.equal(await primary.count(),1);
    assert.ok((await card.locator('p').innerText()).length>15);
    await fit();
  }
  async function seed(learn,study,hash){
    await p.evaluate(({learn,study})=>{
      localStorage.setItem('rung.learn.v1',JSON.stringify(learn));
      localStorage.setItem('rung.study.v1',JSON.stringify(study));
      sessionStorage.removeItem('rung.suggestion.v1');
    },{learn,study});
    await p.reload();
    await go(hash);
  }
  async function answer(id){
    await p.locator(`#answer[data-question="${id}"]`).waitFor();
    const correct=await p.evaluate(key=>mistakeBook.resolve(key)[1].answer,id);
    await p.locator('.answer').nth(correct).click();
    await p.click('#answer [type=submit]');
    await p.locator('.feedback.right').waitFor();
    await p.click('#answer [type=submit]');
    await p.waitForFunction(key=>document.querySelector('#answer')?.dataset.question!==key,id);
  }
  await go('beranda');
  await check('path','parts');
  assert.equal(await primary.getAttribute('href'),'#belajar/parts');

  const history=answers=>({history:[{pack:'daily',kind:'practice',order:[['present',0],['daily-words',0]],answers,score:50,time:1000}]});
  await seed(history([1,0]),{},'hasil/1000');
  await check('mistake','daily-words');
  assert.equal(await p.locator('.finish .ring b').innerText(),'50%');
  assert.equal(await card.locator('.suggestion-lesson').getAttribute('href'),'#belajar/daily-words');
  await primary.click();
  await answer('daily-words-01');
  await check('path','parts');

  const prior={pack:'ulang-salah',order:['present-01'],answers:[],index:0,started:2000};
  await seed(history([0,1]),{retries:{history:[],drafts:{'ulang-salah':prior}}},'hasil/1000');
  await check('mistake','present');
  assert.equal(await p.locator('.finish .ring b').innerText(),'50%');
  assert.match(await card.innerText(),/She studies/);
  assert.ok(await primary.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
  await change.click();
  await check('path','parts');
  await p.reload();
  await check('path','parts');
  await change.click();
  await change.click();
  await check('mistake','present');
  await card.locator('.suggestion-lesson').click();
  await p.locator('.study-article h1').filter({hasText:'Simple present'}).waitFor();
  await go('hasil/1000');
  await primary.click();
  await p.locator('#answer').waitFor();
  const order=await p.evaluate(()=>draftFor('fokus-present').order);
  assert.equal(order.length,3);
  assert.equal(order[0],'present-01');
  for(const key of order.slice(1))assert.match(key,/\/agreement\/habit$/);
  await answer(order[0]);
  await p.click('.session-title a');
  await check('resume','present');
  await p.reload();
  await check('resume','present');
  await primary.click();
  await answer(order[1]);
  await answer(order[2]);
  await p.locator('.finish').waitFor();
  await check('path','parts');
  assert.equal(await p.locator('.finish .ring b').innerText(),'100%');
  assert.deepEqual(await p.evaluate(()=>study.retries.drafts['ulang-salah']),prior);
  await go('kesalahan');
  await p.waitForURL('**/#progres');
  assert.equal(await p.locator('[href^="#kesalahan"]').count(),0);
  await go('hasil/1000');
  await check('path','parts');
  assert.equal(await p.locator('.finish .ring b').innerText(),'50%');

  // The initial weakness gives way to today's reviews, then reappears
  // once both reviews are done. Recording a new result invalidates it.
  const initial=await p.evaluate(()=>{
    const a=placement.start('general',0);
    a.answers=a.order.map((id,i)=>{
      const q=placement.resolve(id);
      return i===2?(q.answer+1)%q.options.length:q.answer;
    });
    return placement.evaluate(a,'parts');
  });
  const saved={placement:{general:{history:[initial]}},memory:{
    'lesson/affixes':{level:1,due:'2020-01-01'},'daily/borrow':{level:0,due:'2020-01-01'}
  }};
  await seed({},saved,'beranda');
  await check('review','affixes');
  await primary.click();
  await p.locator('#study-question').waitFor();
  assert.equal(await p.evaluate(()=>document.activeElement.id),'study-question');
  await p.click('[data-study="rate-lesson/known"]');
  await go('beranda');
  await check('cards','cards');
  await primary.click();
  await p.locator('.study-term').filter({hasText:'borrow'}).waitFor();
  await p.click('[data-study=flip]');
  await p.click('[data-study=remember]');
  await go('beranda');
  await check('placement','daily-words');
  await primary.click();
  for(let i=0;i<5;i++)await answer(await p.locator('#answer').getAttribute('data-question'));
  await check('path','parts');
  await p.reload();
  await check('path','parts');

  // New learners who directly practise a placement suggestion should
  // also leave that starting point once the weakness has been corrected.
  await seed({},{placement:saved.placement},'beranda');
  await check('placement','daily-words');
  assert.equal(await p.locator('.hero .primary').getAttribute('href'),'#belajar/daily-words');
  await primary.click();
  for(let i=0;i<5;i++)await answer(await p.locator('#answer').getAttribute('data-question'));
  await check('path','parts');
  await go('beranda');
  await check('path','parts');
  assert.equal(await p.locator('.hero .primary').getAttribute('href'),'#belajar/parts');

  await seed({track:'general',history:[]},{listening:{drafts:{},history:[{
    pack:'listening',time:76,order:['listen-plans-01'],answers:[0],score:0
  }]}},'hasil/76');
  await check('mistake','listening');
  await primary.click();
  await p.locator('.listen-toggle:enabled').waitFor();
  await answer('listen-plans-01');
  await check('path','parts');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px — dua nilai 50%, variasi kata kerja, ganti saran, draf, koreksi, jadwal review, tes awal dan audio.`);
}
try{
  for(const width of [360,1280])await run(width);
}finally{await browser.close()}
