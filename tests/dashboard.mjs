import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const url=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
async function testDashboard(width){
  const p=await browser.newPage({viewport:{width,height:840},isMobile:width<600,hasTouch:width<600});
  p.setDefaultTimeout(8000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const go=async route=>p.goto(new URL('#'+route,url).href);
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const mode=async id=>p.click(`[data-mode="${id}"]`);
  const skill=async name=>p.click(`[data-skill-name="${name}"]`);
  const bars=p.locator('.trend-bars > *');
  const last=p.locator('.trend-last');
  const history=p.locator('.progress a[href^="#hasil/"]');
  const next=p.locator('.trend-next a');

  async function finish(n){
    await next.click();
    for(let i=0;i<5;i++){
      const form=p.locator('#answer');
      const id=await form.getAttribute('data-question');
      const index=await p.evaluate(({id,good})=>{
        const q=lessonChecks.resolve(id);
        return good?q.answer:(q.answer+1)%q.options.length;
      },{id,good:i<n});
      await form.locator('.answer').nth(index).click();
      await form.locator('button').click();
      await form.locator('.feedback').waitFor();
      await form.locator('button').click();
      await p.waitForFunction(key=>document.querySelector('#answer')?.dataset.question!==key,id);
    }
    await p.locator('.finish').waitFor();
    assert.match(await p.locator('.finish').innerText(),new RegExp(n+' dari 5 jawaban benar'));
    await go('progres');
    await last.waitFor();
  }
  await go('progres');
  await p.locator('.trend-empty').waitFor();
  assert.equal(await p.locator('.trend-empty h3').innerText(),'Belum diuji');
  await fit();
  await p.click('.trend-goal a');
  await p.fill('#plan-settings [name=score]','80');
  await p.click('#plan-settings button.primary');
  await go('progres');
  assert.equal(await next.getAttribute('href'),'#latihan/cek-parts');
  await finish(3);
  assert.match(await p.locator('.trend-goal').innerText(),/Kurang 20 poin/);
  await finish(4);
  await p.reload();
  await p.selectOption('.trend-topic','parts');
  assert.match(await last.innerText(),/80%[\s\S]*\+20 poin[\s\S]*4 dari 5 benar/);
  assert.match(await p.locator('.trend-goal').innerText(),/80%.*Tercapai/);
  assert.deepEqual(await bars.locator('b').allTextContents(),['60%','80%']);
  assert.deepEqual(await bars.locator('strong').allTextContents(),['3/5','4/5']);
  assert.deepEqual(await history.locator('.score').allTextContents(),['80%','60%']);
  assert.equal(await bars.first().getAttribute('href'),await history.last().getAttribute('href'));
  assert.equal(await bars.last().getAttribute('href'),await history.first().getAttribute('href'));
  await fit();
  await bars.first().click();
  assert.match(await p.locator('.finish').innerText(),/3 dari 5 jawaban benar/);
  await go('progres');
  await p.selectOption('.trend-topic','past');
  await p.locator('.trend-empty').waitFor();
  assert.equal(await next.getAttribute('href'),'#latihan/cek-past');
  await skill('Listening');
  assert.equal(await next.getAttribute('href'),'#latihan/listening');
  await fit();

  // Use the same placement evaluator and the same expired simulation form as the app.
  await p.evaluate(()=>{
    for(const id of ['general','itp','ibt','ielts']){
      const draft=placement.start(id,0);
      draft.answers=draft.order.map((key,i)=>i<2?null:placement.resolve(key).answer);
      study.placement[id]={history:[placement.evaluate(draft,placement.tracks[id][0])]};
    }
    study.plans.itp={minutes:15,score:550};
    study.savePractice();
    const now=Date.now(), draft=itpExam.begin(now-7200000);
    for(let i=50;i<60;i++)draft.answers[i]=itpExam.items[i].answer;
    db.itpExam={history:[],draft};
    itpExam.advance(db.itpExam,now);
    save();
  });
  await p.reload();
  await mode('placement');
  assert.match(await last.innerText(),/4 dari 4 benar/);
  await skill('Grammar');
  await p.locator('.trend-empty').waitFor();
  for(const track of ['itp','ibt','ielts']){
    await p.selectOption('.trend-track',track);
    assert.match(await last.innerText(),/100%/);
    await fit();
  }
  await mode('simulation');
  await skill('Structure');
  assert.match(await last.innerText(),/25%[\s\S]*10 dari 40 benar/);
  assert.match(await p.locator('.trend-goal').innerText(),/550/);
  assert.doesNotMatch(await p.locator('.trend-goal').innerText(),/Tercapai|Kurang/);
  assert.equal(await bars.first().getAttribute('href'),await p.locator('.exam-records a').getAttribute('href'));
  await fit();
  await bars.first().click();
  await p.locator('.exam-review').first().waitFor();
  await go('progres');
  assert.equal(await history.count(),2);
  assert.match(await last.innerText(),/4 dari 5 benar/);
  assert.match(await p.locator('.stats').last().innerText(),/70%/);
  await p.selectOption('.trend-track','itp');
  await p.locator('.trend-empty').waitFor();
  await p.selectOption('.trend-topic','present');
  await finish(2);
  assert.equal(await p.locator('.trend-track').inputValue(),'itp');
  assert.match(await last.innerText(),/40%/);
  await p.selectOption('.trend-track','general');
  assert.match(await last.innerText(),/80%/);
  assert.equal(await p.evaluate(()=>currentTrack().id),'general');
  await fit();
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px — grafik 60% ke 80%, target, riwayat, latihan berikutnya, tes awal dan simulasi terpisah.`);
}

try{
  for(const width of [360,1280])await testDashboard(width);
}finally{
  await browser.close();
}
