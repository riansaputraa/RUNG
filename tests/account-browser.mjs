import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {resolve,sep} from 'node:path';
import {verifyContent} from './content-browser.mjs';

export async function verify(site,url,mail){
  const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
  const errors=[];
  async function device(width){
    const mobile=width<500;
    const p=await browser.newPage({viewport:{width,height:820},isMobile:mobile,hasTouch:mobile});
    p.setDefaultTimeout(9000);
    p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
    p.on('response',r=>{
      if(r.status()>=400)console.log('HTTP',r.status(),new URL(r.url()).pathname);
    });
    await p.route(url+'/**',route=>{
      const {pathname}=new URL(route.request().url());
      if(/^\/(rest|auth)\/v1\//.test(pathname))return route.continue();
      const path=resolve(site,pathname==='/'?'index.html':pathname.slice(1));
      if(!path.startsWith(site+sep))return route.abort();
      return route.fulfill({path});
    });
    return p;
  }
  const go=(p,route)=>p.goto(url+'/#'+route);
  const btn=(p,name)=>p.getByRole('button',{name,exact:true});
  const synced=p=>p.locator('.account-box [role=status]').filter({hasText:'Tersinkron di akun'}).waitFor();
  const fit=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const login=async(p,email,recovery=false)=>{
    await go(p,'akun');
    if(recovery)await btn(p,'Pulihkan akses').click();
    await p.fill('input[type=email]',email);
    await btn(p,'Kirim kode').click();
    await p.locator('input[name=token]').waitFor();
    const token=await mail(email);
    await p.fill('input[name=token]',token);
    await btn(p,'Masuk').click();
    await p.locator('.account-box h2').filter({hasText:email}).waitFor();
    await synced(p);
    await fit(p);
  };
  const history=async(p,n)=>{
    await go(p,'progres');
    await p.locator('.progress').waitFor();
    assert.equal(await p.locator('.progress [href^="#hasil/"]').count(),n);
  };
  const note=async(p,text)=>{
    await go(p,'belajar/parts');
    await p.locator('[data-study-note]').waitFor();
    assert.equal(await p.inputValue('[data-study-note]'),text);
  };
  try{
    const laptop=await device(1280),mobile=await device(360);
    await go(laptop,'beranda');
    await laptop.click('[data-action=profile]');
    await laptop.click('#settings a[href="#akun"]');
    await laptop.locator('input[type=email]').waitFor();
    await note(laptop,'');
    await laptop.fill('[data-study-note]','Catatan dari tamu');
    await go(laptop,'latihan/itp-structure');
    for(const i of [1,3,0]){
      await laptop.locator('.answer').nth(i).click();
      await laptop.click('#answer button');
      await laptop.locator('.feedback.right').waitFor();
      await laptop.click('#answer button');
    }
    await laptop.locator('.finish').waitFor();
    await history(laptop,1);
    const first='satu@example.test',second='dua@example.test';
    await login(laptop,first);
    assert.equal(await laptop.evaluate(()=>db.history.length),0);
    await laptop.context().setOffline(true);
    await btn(laptop,'Gabungkan progres tamu').click();
    await laptop.locator('.account-box [role=status]').filter({hasText:'Belum tersinkron'}).waitFor();
    assert.equal(await laptop.evaluate(()=>JSON.parse(localStorage.getItem('rung.learn.v1')).history.length),1);
    await laptop.context().setOffline(false);
    await synced(laptop);
    await laptop.waitForFunction(()=>localStorage.getItem('rung.learn.v1')===null);
    await history(laptop,1);
    await login(mobile,first,true);
    await history(mobile,1);
    await note(mobile,'Catatan dari tamu');
    await mobile.context().setOffline(true);
    await mobile.fill('[data-study-note]','Suntingan saat luring');
    await mobile.locator('#account-status').filter({hasText:'Belum tersinkron'}).waitFor();
    await go(laptop,'rencana');
    await laptop.fill('[name=score]','82');
    await laptop.click('#plan-settings button');
    await go(laptop,'akun');
    await synced(laptop);
    await mobile.context().setOffline(false);
    await go(mobile,'akun');
    await synced(mobile);
    await go(mobile,'rencana');
    assert.equal(await mobile.inputValue('[name=score]'),'82');
    await go(laptop,'akun');
    await btn(laptop,'Sinkronkan sekarang').click();
    await synced(laptop);
    await note(laptop,'Suntingan saat luring');
    await history(laptop,1);
    await go(laptop,'simulasi');
    await laptop.click('[data-exam=begin]');
    await laptop.locator('.exam-question label').nth(1).click();
    await laptop.click('[data-exam=flag]');
    const end=await laptop.evaluate(()=>db.itpExam.draft.end);
    await go(laptop,'akun');
    await synced(laptop);
    await go(mobile,'akun');
    await btn(mobile,'Sinkronkan sekarang').click();
    await synced(mobile);
    await go(mobile,'simulasi');
    await mobile.locator('.exam-work').waitFor();
    assert.equal(await mobile.evaluate(()=>db.itpExam.draft.end),end);
    assert.equal(await mobile.evaluate(()=>db.itpExam.draft.answers[0]),1);
    assert.deepEqual(await mobile.evaluate(()=>db.itpExam.draft.flags),[0]);
    await go(mobile,'akun');
    await btn(mobile,'Keluar dari akun').click();
    await mobile.locator('input[type=email]').waitFor();
    await note(mobile,'');
    await login(mobile,second);
    await btn(mobile,'Tetap pisahkan').click();
    await history(mobile,0);
    assert.equal(await mobile.evaluate(()=>db.itpExam),undefined);
    await note(mobile,'');
    await mobile.fill('[data-study-note]','Catatan kedua');
    await go(mobile,'akun');
    await synced(mobile);
    await mobile.reload();
    await note(mobile,'Catatan kedua');
    await go(laptop,'akun');
    await btn(laptop,'Sinkronkan sekarang').click();
    await synced(laptop);
    await note(laptop,'Suntingan saat luring');
    await history(laptop,1);
    assert.deepEqual(errors,[]);
    console.log('Lulus — tamu, masuk, gabung, pemulihan, dua perangkat, luring, keluar, pisahkan dan ganti akun.');
    await go(laptop,'akun');
    await synced(laptop);
    await verifyContent({admin:laptop,student:mobile,go,btn,fit,synced});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
