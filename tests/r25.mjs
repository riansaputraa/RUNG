import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {verifyGrammar} from './grammar-book.mjs';

// Served by local-account in a disposable database with a local mail sink.
export async function verify(site,url,mail){
  const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(10500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const pw=randomBytes(18).toString('hex')+'!9aA';
  const dir='tmp/r25';
  await mkdir(dir,{recursive:true});
  const button=name=>p.getByRole('button',{name,exact:true});
  const use=async selector=>p.locator(selector).tap();
  const go=hash=>p.goto(url+'/#'+hash);
  async function login(email,signup){
    await button('Daftar akun').waitFor();
    if(signup)await button('Daftar akun').click();
    await p.fill('[type=email]',email);
    await p.fill('[name=password]',pw);
    if(signup){
      await p.fill('[name=confirmation]',pw);
      await button('Buat akun').click();
      await p.click('.code-option summary');
      await p.fill('[name=token]',await mail(email));
      await button('Konfirmasi email').click();
    }else await button('Masuk').click();
    await p.waitForURL(url+'/#beranda');
    await p.locator('.hero .cta').press('Enter');
    await use('.course-link');
    await p.waitForSelector('.course-focus');
  }
  async function logout(){
    await go('akun');
    await p.locator('.account-box [role=status]').filter({hasText:'Tersinkron di akun'}).waitFor();
    await button('Keluar dari akun').click();
    await button('Daftar akun').waitFor();
  }
  async function target(href,action){
    await p.locator('.course-focus a[href="#'+href+'"]').waitFor();
    assert.match(await p.innerText('.course-focus a'),action);
  }
  async function respond(right,placementTest=false){
    const form=p.locator(placementTest?'#placement-answer':'#answer');
    const id=await form.getAttribute('data-question');
    const q=await p.evaluate(([id,test])=>(test?placement:lessonChecks).resolve(id),[id,placementTest]);
    await form.locator('.answer').nth(right?q.answer:(q.answer+1)%q.options.length).click();
    if(placementTest)await form.locator('[type=submit]').click();
    else{
      await p.waitForSelector('.feedback');
      await form.locator('[type=submit]').click();
    }
    await p.waitForFunction(key=>document.querySelector('#answer,#placement-answer')?.dataset.question!==key,id);
  }
  async function grade(n,start=0){
    for(let i=start;i<5;i++)await respond(i<n);
    await p.waitForSelector('.course-result');
    assert.match(await p.innerText('.finish'),new RegExp(n+' dari 5 jawaban benar'));
    assert.equal(await p.locator('.review[open] .review-reason').count(),5);
    assert.equal(await p.locator('.review[open] .incorrect').count(),5-n);
  }
  try{
    await go('belajar/peta/4');
    const first='satu@example.test';
    await login(first,true);
    await target('belajar/parts',/Mulai belajar/);
    assert.equal(await p.locator('nav a').count(),5);
    const mapping=await p.evaluate(()=>curriculum.units.map(({lesson,level,chapters,hint,id})=>({
      id,ok:!!(lesson.id===id&&lesson.rule&&lesson.summary&&lesson.examples.length>=2&&hint&&lesson.prompt&&
        lesson.answer&&lesson.why&&chapters.length===8&&chapters.every(n=>workbook.chapters[n-1].series===level.name)),
      chapters
    })));
    assert.deepEqual(mapping.filter(x=>!x.ok),[]);
    assert.equal(new Set(mapping.map(x=>x.id)).size,25);
    assert.deepEqual(mapping.flatMap(x=>x.chapters).sort((a,b)=>a-b),Array.from({length:200},(_,i)=>i+1));
    for(let i=1;i<=5;i++){
      await use('.course-levels a[href="#belajar/peta/'+i+'"]');
      await p.waitForSelector('.course-levels [aria-current][href="#belajar/peta/'+i+'"]');
      assert.deepEqual(await p.locator('.course-list .item').evaluateAll(ns=>ns.map(n=>n.hash)),
        mapping.slice((i-1)*5,i*5).map(({id})=>'#belajar/'+id));
    }
    await use('.course-list a[href="#belajar/synthesis"]');
    await use('.course-resources summary');
    assert.equal(await p.locator('.course-resources details a').count(),8);
    await use('.course-resources [href="#kamus/bab/200"]');
    await p.waitForSelector('.wb-reader');
    await go('peta');
    await target('belajar/synthesis',/Lanjut membaca/);
    await use('.course-levels a[href="#belajar/peta/1"]');
    await use('.course-focus .cta');
    await p.waitForSelector('.course-goal');
    assert.equal(await p.locator('main form,main .answer').count(),0);
    await use('[data-study="rate-lesson/known"]');
    await use('.lesson-feedback a');
    await p.waitForURL('**/#bank/bab/parts');
    await use('.chapter-practice details:first-of-type summary');
    await use('.chapter-practice details:last-of-type summary');
    assert.equal(await p.locator('.chapter-practice details[open] p').count(),2);
    await use('.chapter-actions .cta');
    await use('[data-training=learn]');
    await respond(true);
    await use('.session-title a');
    await logout();
    await login(first,false);
    await target('latihan/cek-parts',/Lanjut cek/);
    await use('.course-focus .cta');
    assert.match(await p.innerText('.section-head'),/Soal 2 dari 5/);
    await grade(3,1);
    assert.match(await p.innerText('.course-result'),/Pelajari lagi/);
    await use('.course-result a[href^="#belajar/peta"]');
    await target('belajar/parts',/Pelajari lagi/);
    await use('.course-focus .cta');
    await use('.lesson-feedback a');
    await use('.chapter-actions .cta');
    await use('[data-training=learn]');
    await grade(4);
    assert.match(await p.innerText('.course-result'),/Dikuasai/);
    await use('.course-result a.primary');
    await p.waitForURL('**/#belajar/phrase');
    await p.reload();
    await use('.course-resources a.study-btn');
    await target('belajar/phrase',/Lanjut membaca/);
    assert.match(await p.innerText('.course-focus'),/1 dari 25/);
    await go('progres');
    await p.waitForFunction(()=>document.querySelectorAll('main a[href^="#hasil/"]').length===2);
    console.log('25 bab dan 200 tema, tautan lama, draf setelah login ulang, 3/5 ulang, 4/5 lanjut, pembahasan dan progres lulus.');
    await logout();
    await login('dua@example.test',true);
    await target('belajar/parts',/Mulai belajar/);
    await use('.course-rule a');
    await use('[data-placement=start]');
    for(let i=0;i<6;i++)await respond(i>=2,true);
    await p.waitForSelector('.placement-target[data-target=present]');
    await use('.placement-target .soft');
    await target('belajar/present',/saran tes awal/);
    assert.match(await p.innerText('.course-focus'),/0 dari 25/);
    await p.reload();
    await target('belajar/present',/saran tes awal/);
    await use('.course-focus .cta');
    await use('[data-study="rate-lesson/known"]');
    await use('.lesson-feedback a');
    await use('.chapter-actions .cta');
    await use('[data-training=learn]');
    await grade(5);
    await use('.course-result a.primary');
    await p.waitForURL('**/#belajar/ongoing');
    await verifyGrammar(p);
    await logout();
    await login(first,false);
    await target('belajar/phrase',/Lanjut membaca/);
    assert.deepEqual(errors,[]);
    console.log('Tes awal tidak memberi kelulusan, 5/5 lanjut ke present continuous, posisi dua akun terpisah.');
  }catch(e){
    console.log(errors,p.url().split('#').at(-1),(await p.innerText('main',{timeout:1000}).catch(()=>'' )).slice(0,310));
    await p.screenshot({path:dir+'/problem.png'});
    throw e;
  }finally{await browser.close()}
}
