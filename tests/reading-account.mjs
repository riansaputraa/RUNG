import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {chromium} from 'playwright-core';

// Disposable local Auth, PostgREST and database. A fresh browser cannot rely on the account cache.
export async function withAccounts(url,mail,entry,check){
  const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
  const pw=randomBytes(18).toString('hex')+'!9aA';
  const errors=[];
  async function device(width){
    const p=await browser.newPage({viewport:{width,height:844},hasTouch:width<600,reducedMotion:'reduce'});
    p.setDefaultTimeout(15000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url+'/#'+entry);
    await p.waitForURL(url+'/#akun');
    return p;
  }
  const go=(p,h)=>p.goto(url+'/#'+h);
  const button=(p,name)=>p.getByRole('button',{name,exact:true});
  async function login(p,email,register){
    if(register)await button(p,'Daftar akun').click();
    await p.fill('[type=email]',email);
    await p.fill('[name=password]',pw);
    if(register){
      await p.fill('[name=confirmation]',pw);
      await button(p,'Buat akun').click();
      await p.click('.code-option summary');
      await p.fill('[name=token]',await mail(email));
      await button(p,'Konfirmasi email').click();
    }else await button(p,'Masuk').click();
    await p.waitForURL(url+'/#beranda');
    await p.waitForSelector('.hero');
  }
  async function logout(p){
    await go(p,'akun');
    await p.locator('.account-box [role=status]').filter({hasText:'Tersinkron di akun'}).waitFor();
    await button(p,'Keluar dari akun').click();
    await button(p,'Daftar akun').waitFor();
  }
  try{
    await check({device,go,login,logout});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
export async function verify(site,url,mail){
  return withAccounts(url,mail,'belajar/reading/song',async({device,go,login,logout})=>{
    const hp=await device(390);
    await login(hp,'satu@example.test',true);
    await hp.tap('.hero .cta');await hp.tap('.reading-link');await hp.tap('[href="#belajar/reading/song"]');
    await hp.tap('.read-side a[href*="heart"]');await hp.tap('.read-context button');
    await hp.tap('.read-context a[href="#kamus/mine"]');await hp.tap('.read-citation a');
    await hp.tap('#line-2 button');await hp.tap('.read-side .small-btn');
    await hp.tap('.read-side .cta');await hp.tap('[data-training=learn]');
    await hp.tap('.read-flag');await hp.tap('#answer label');await hp.waitForSelector('.feedback.right');
    await logout(hp);
    await login(hp,'dua@example.test',true);
    await go(hp,'kamus/mine');await hp.waitForSelector('.personal-page');
    assert.equal(await hp.locator('.read-citation').count(),0);
    await go(hp,'bank/reading');await hp.waitForSelector('.read-card');
    assert.equal(await hp.locator('.read-flags').count(),0);
    await hp.tap('[href="#latihan/read-song"]');await hp.waitForSelector('.session-mode');
    await logout(hp);
    const pc=await device(1280);
    await login(pc,'satu@example.test',false);
    await go(pc,'kamus/mine');await pc.waitForSelector('.read-citation');
    await go(pc,'belajar/reading/song');await pc.waitForSelector('#line-2[data-current=true]');
    await pc.waitForSelector('.read-side button:disabled');
    await pc.click('.read-side .cta');await pc.waitForSelector('.feedback.right');
    await pc.waitForSelector('.read-flag[aria-pressed=true]');
    for(const n of [2,1,1]){
      await pc.click('#answer [type=submit]');
      await pc.locator('#answer label').nth(n).click();await pc.waitForSelector('.feedback.right');
    }
    await pc.click('#answer [type=submit]');await pc.waitForSelector('.results');
    await logout(pc);
    await login(hp,'satu@example.test',false);
    await go(hp,'progres');await hp.waitForSelector('.exam-records a');
    assert.equal(await hp.locator('.exam-records a').count(),1);
    await hp.tap('.exam-records a');await hp.waitForSelector('.results');
    assert.match(await hp.innerText('.finish'),/100%/);
    console.log('R27 akun lokal lulus. Dua akun, dua konteks Chrome, posisi, kutipan, penanda, draf, satu hasil.');
  });
}
