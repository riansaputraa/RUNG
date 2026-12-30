import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const url=process.env.QA_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

async function scenario(width){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:mobile?800:850},isMobile:mobile,hasTouch:mobile});
  p.setDefaultTimeout(8500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const go=hash=>p.goto(new URL('#'+hash,url).href);
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rung.study.v1')).listening);
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const ready=()=>p.locator('.listen-toggle:enabled').waitFor();
  const position=()=>p.locator('audio').evaluate(a=>a.currentTime);
  const playing=from=>p.waitForFunction(start=>{
    const a=document.querySelector('audio');
    return !a.paused&&a.currentTime>start+0.06&&a.currentTime<start+1.5;
  },from);
  const select=n=>p.locator('#answer .answer').nth(n).click();
  const submit=()=>p.click('#answer [type=submit]');
  const selected=()=>p.locator('#answer input:checked').inputValue();
  const feedback=()=>p.locator('.feedback .listen-evidence').waitFor();
  const advance=async()=>{
    const id=await p.locator('#answer').getAttribute('data-question');
    await submit();
    await p.waitForFunction(key=>document.querySelector('#answer')?.dataset.question!==key,id);
  };
  let fail=false;
  await p.route('**/a-change-of-plans.mp3',route=>fail?route.abort():route.continue());

  await go('bank');
  await p.fill('.controls input','listening');
  await p.locator('#listings a[href="#latihan/listening"]').waitFor();
  await p.click('.listen-banner a');
  await ready();
  await fit();
  const seconds=await p.locator('audio').evaluate(a=>a.duration);
  assert.ok(Math.abs(seconds-33.626)<0.1);
  await p.selectOption('.listen-tools select','0.75');
  await p.click('.listen-toggle');
  await playing(0);
  assert.equal(await p.locator('audio').evaluate(a=>a.playbackRate),0.75);
  await p.click('.listen-toggle');
  assert.ok(await p.locator('audio').evaluate(a=>a.paused));
  await p.locator('.listen-wave input').press('End');
  assert.ok(await position()>33);
  await p.click('.listen-replay');
  await playing(0);
  await p.click('.listen-script summary');
  assert.equal(await p.locator('.listen-script [data-cue]').count(),6);
  await p.click('.listen-script [data-cue="4"]');
  await playing(23.14);
  await p.locator('.listen-script .speaking[data-cue="4"]').waitFor();
  await fit();
  await p.click('.listen-script summary');
  await select(0);
  await submit();
  await feedback();
  assert.ok(await position()>23);
  await p.selectOption('.listen-tools select','1.5');
  await p.click('.listen-evidence');
  await playing(0);
  await p.waitForFunction(()=>document.querySelector('audio').paused);
  const stop=await position();
  assert.ok(stop>=4.4&&stop<4.75,`Cuplikan berhenti pada ${stop}`);
  await fit();

  // Failure after a checked response and before submitting another choice.
  fail=true;
  await p.reload();
  await p.locator('.listen-notice button').waitFor();
  assert.equal(await selected(),'0');
  assert.equal(await p.locator('.feedback.wrong').count(),1);
  const before=await state();
  await p.click('.listen-notice button');
  await p.locator('.listen-notice button').waitFor();
  assert.deepEqual(await state(),before);
  await advance();
  await p.locator('.listen-notice button').waitFor();
  await select(0);
  fail=false;
  await p.click('.listen-notice button');
  await ready();
  assert.equal(await selected(),'0');
  assert.deepEqual((await state()).drafts.listening.answers,[0]);
  await submit();
  await feedback();
  await p.click('.listen-evidence');
  await playing(4.43);
  await p.click('.session-title a');
  await p.locator('.listen-banner').waitFor();
  assert.match(await p.locator('.listen-banner').innerText(),/Lanjut listening/);
  await p.click('.listen-banner a');
  await feedback();
  assert.equal(await selected(),'0');
  await advance();
  for(const [answer,start] of [[3,10.57],[2,16.92],[2,28.17]]){
    await ready();
    await select(answer);
    await submit();
    await feedback();
    await p.click('.listen-evidence');
    await playing(start);
    await advance();
  }

  await p.locator('.finish').waitFor();
  assert.equal(await p.locator('.finish .ring b').innerText(),'80%');
  assert.equal(await p.locator('.path-result').count(),0);
  const first=(await state()).history[0];
  assert.equal(first.kind,'practice');
  assert.deepEqual(first.answers,[0,0,3,2,2]);
  await go('progres');
  await p.click('.progress a[href^="#hasil/"]');
  await ready();
  await p.click('.review[data-number="1"] .listen-evidence');
  await playing(0);
  await fit();
  await go('kesalahan');
  await p.waitForURL('**/#progres');
  await p.click('.progress a[href^="#hasil/"]');
  await ready();
  await p.locator('.review[open] .review-reason').first().waitFor();
  await p.click('.review[data-number="1"] .listen-evidence');
  await playing(0);
  assert.equal(await p.locator('[href^="#kesalahan"]').count(),0);
  assert.deepEqual((await state()).history,[first]);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('Lulus',width,'px · audio, transkrip, lima bukti, pemulihan jawaban dan pembahasan di riwayat.');
}
try{
  for(const width of [360,1280])await scenario(width);
}finally{await browser.close()}
