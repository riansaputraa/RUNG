import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {resolve,sep} from 'node:path';
import {randomBytes} from 'node:crypto';
import {verifyContent} from './content-browser.mjs';

export async function verify(site,url,mail,links=false){
  const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
  const errors=[];
  async function device(width){
    const mobile=width<500;
    const context=await browser.newContext({viewport:{width,height:820},isMobile:mobile,hasTouch:mobile});
    const p=await context.newPage();
    p.setDefaultTimeout(9000);
    p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
    p.on('response',r=>{
      if(r.status()>=400)console.log('HTTP',r.status(),new URL(r.url()).pathname);
    });
    await p.route(url+'/**',route=>{
      const {pathname}=new URL(route.request().url());
      if(pathname==='/auth/v1/otp'){
        errors.push('Permintaan tautan masuk tidak diizinkan');
        return route.abort();
      }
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
  const afterSignIn=async p=>{
    await p.waitForURL(url+'/#beranda');
    await p.locator('.hero').waitFor();
    await fit(p);
    await p.click('[data-action=profile]');
    await p.click('#settings a[href="#akun"]');
  };
  const confirmEmail=async(p,email,recovery=false)=>{
    if(links){
      const link=await mail(email);
      // The hosted project's Site URL differs from the preview URL.
      assert.equal(new URL(link).searchParams.get('redirect_to'),url+'/');
      const callback=await p.context().newPage();
      callback.on('pageerror',e=>errors.push(e.message));
      await callback.goto(link);
      if(!recovery)await afterSignIn(callback);
      await callback.locator('.account-box h2').filter({hasText:email}).waitFor({timeout:9000});
      assert.equal(await callback.evaluate(()=>location.search===''&&location.hash==='#akun'),true);
      await synced(callback);
      if(recovery)await callback.locator('.password-settings').waitFor();
      await callback.close();
    }else{
      await p.locator('.code-option summary').click();
      await p.locator('input[name=token]').waitFor();
      const token=await mail(email);
      await p.fill('input[name=token]',token);
      await btn(p,recovery?'Verifikasi kode':'Konfirmasi email').click();
      if(recovery)await p.locator('.password-settings').waitFor();
    }
    if(!recovery)await afterSignIn(p);
    await p.locator('.account-box h2').filter({hasText:email}).waitFor();
    await synced(p);
    await fit(p);
  };
  const setupAccount=async(p,email,recovery=false)=>{
    await go(p,'akun');
    await btn(p,'Daftar akun').waitFor();
    assert.equal(await btn(p,'Tautan email').count(),0);
    await btn(p,recovery?'Pulihkan akses':'Daftar akun').click();
    await p.fill('input[type=email]',email);
    if(!recovery){
      const pw=randomBytes(20).toString('base64url')+'!9aA';
      await p.fill('[name=password]',pw);
      await p.fill('[name=confirmation]',pw);
    }
    await btn(p,recovery?'Kirim email pemulihan':'Buat akun').click();
    await p.getByRole('heading',{name:recovery?'Periksa emailmu':'Konfirmasi emailmu',exact:true}).waitFor();
    await confirmEmail(p,email,recovery);
  };
  const register=async(p,email)=>{
    const password=randomBytes(20).toString('base64url')+'!9aA';
    const signup=url+'/auth/v1/signup**';
    let requests=0;
    await p.route(signup,route=>{
      requests++;
      if(requests===1)return route.fulfill({status:429,json:{error_code:'over_email_send_rate_limit',msg:'limit'}});
      if(requests===2)return route.fulfill({status:400,json:{error_code:'email_address_not_authorized',msg:'Not allowed'}});
      return route.continue();
    });
    await go(p,'akun');
    await p.fill('[type=email]',email);
    await p.fill('[name=password]','not-reused');
    await btn(p,'Daftar akun').tap();
    assert.equal(await p.inputValue('[type=email]'),email);
    assert.equal(await p.inputValue('[name=password]'),'');
    assert.equal(await p.locator('[autocomplete=new-password]').count(),2);
    await fit(p);
    for(const name of ['password','confirmation'])await p.fill('[name='+name+']','short');
    await btn(p,'Buat akun').tap();
    assert.equal(await p.locator('[name=password]').evaluate(el=>el.validity.tooShort),true);
    await p.fill('[name=password]',password);
    await p.fill('[name=confirmation]',password+'x');
    await btn(p,'Buat akun').tap();
    await p.getByText('Kedua kata sandi belum sama.').waitFor();
    assert.equal(requests,0);
    await p.fill('[name=confirmation]',password);
    await p.press('[name=confirmation]','Enter');
    await p.getByText(/Batas pengiriman email tercapai/).waitFor();
    await btn(p,'Buat akun').tap();
    await p.getByText(/terbatas untuk tim penguji/).waitFor();
    await btn(p,'Buat akun').tap();
    const confirm=p.getByRole('heading',{name:'Konfirmasi emailmu',exact:true});
    await confirm.waitFor();
    assert.equal(requests,3);
    assert.equal(await p.locator('[type=password]').count(),0);
    assert.equal(await p.evaluate(p=>[...Object.values(localStorage),...Object.values(sessionStorage),location.href].some(v=>v.includes(p)),password),false);
    await fit(p);
    if(links){
      // Exercise the unconfirmed sign-in path and use only the newest PKCE link.
      await mail(email);
      await btn(p,'Kembali ke masuk').tap();
      await p.fill('[name=password]',password);
      await btn(p,'Masuk').tap();
      await confirm.waitFor();
      // The isolated local mail server enforces a one-second delay between sends.
      await new Promise(r=>setTimeout(r,1100));
      await btn(p,'Kirim ulang konfirmasi').tap();
      await p.getByText(/Periksa email terbaru/).waitFor();
    }
    await confirmEmail(p,email);
    const other=await device(757);
    await go(other,'akun');
    await other.fill('[type=email]',email);
    await other.fill('[name=password]',password);
    await btn(other,'Masuk').click();
    await afterSignIn(other);
    await synced(other);
    await fit(other);
    await other.context().close();
    console.log('Lulus — daftar email dan kata sandi, validasi, 429, konfirmasi, lalu masuk di profil lain.');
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
    if(links){
      for(const suffix of ['?code=missing-verifier','#error=access_denied&error_code=otp_expired']){
        // Follow a full navigation from outside the app, as an email client does.
        await mobile.goto('about:blank');
        await mobile.goto(url+'/'+suffix);
        await mobile.locator('[role=alert]').filter({hasText:'Tautan tidak bisa digunakan'}).waitFor();
        assert.equal(mobile.url(),url+'/#akun');
        await fit(mobile);
      }
      console.log('Lulus — kode tanpa verifier dan pesan tautan kedaluwarsa.');
    }
    await go(laptop,'beranda');
    assert.equal(await laptop.locator('script[data-local]').count(),0);
    assert.deepEqual(await laptop.evaluate(()=>[packs.length,books.filter(b=>b.url).length]),[7,0]);
    await laptop.click('[data-action=profile]');
    await laptop.click('#settings a[href="#akun"]');
    await laptop.locator('input[type=email]').waitFor();
    await note(laptop,'');
    await laptop.fill('[data-study-note]','Catatan dari tamu');
    await go(laptop,'belajar/present');
    await laptop.click('.study-aside [data-study="memorize/0"]');
    await laptop.click('[data-study=flip]');
    await laptop.click('[data-study=remember]');
    const nextWord=await laptop.locator('.study-term h2').innerText();
    await go(laptop,'vocabulary/bab/1');
    await laptop.click('.wb-toolbar button');
    await laptop.click('[data-study=flip]');
    await laptop.click('[data-study=remember]');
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
    await setupAccount(laptop,first);
    await laptop.click('.account-page a[href="#data"]');
    await laptop.locator('.data-info').waitFor();
    assert.match(await laptop.locator('.data-info').innerText(),/disinkronkan ke server/);
    await go(laptop,'akun');
    await synced(laptop);
    assert.equal(await laptop.evaluate(()=>db.history.length),0);
    await laptop.context().setOffline(true);
    await btn(laptop,'Gabungkan progres tamu').click();
    await laptop.locator('.account-box [role=status]').filter({hasText:'Belum tersinkron'}).waitFor();
    assert.equal(await laptop.evaluate(()=>JSON.parse(localStorage.getItem('rung.learn.v1')).history.length),1);
    await laptop.context().setOffline(false);
    await synced(laptop);
    await laptop.waitForFunction(()=>localStorage.getItem('rung.learn.v1')===null);
    await history(laptop,1);
    // Set the password on an already verified login. Use a new browser profile without email access.
    await go(laptop,'akun');
    await synced(laptop);
    await btn(laptop,'Atur kata sandi').click();
    const password=randomBytes(20).toString('base64url')+'!9aA';
    await laptop.fill('[name=password]',password);
    await laptop.fill('[name=confirmation]',password+'x');
    await btn(laptop,'Simpan kata sandi').click();
    await laptop.getByText('Kedua kata sandi belum sama.').waitFor();
    await laptop.fill('[name=confirmation]',password);
    await btn(laptop,'Simpan kata sandi').click();
    await laptop.getByText(/Kata sandi tersimpan/).waitFor();
    const phone=await device(390);
    await go(phone,'akun');
    assert.equal(await phone.locator('script[src*="accounts.google.com"]').count(),0);
    let emails=0;
    await phone.route(url+'/auth/v1/recover**',route=>{
      emails++;
      return route.fulfill({status:429,json:{code:429,error_code:'over_email_send_rate_limit',msg:'Rate limit'}});
    });
    await btn(phone,'Pulihkan akses').tap();
    await phone.fill('[type=email]',first);
    await btn(phone,'Kirim email pemulihan').tap();
    await phone.getByText(/Batas pengiriman email tercapai/).waitFor();
    await btn(phone,'Kembali ke masuk').tap();
    assert.equal(await phone.inputValue('[type=email]'),first);
    await phone.fill('[name=password]','salah');
    await btn(phone,'Masuk').tap();
    await phone.getByText(/Email atau kata sandi tidak cocok/).waitFor();
    await phone.fill('[name=password]',password);
    await phone.press('[name=password]','Enter');
    await afterSignIn(phone);
    await synced(phone);
    assert.equal(emails,1);
    assert.equal(await phone.evaluate(p=>Object.values(localStorage).some(v=>v.includes(p))||location.href.includes(p),password),false);
    await fit(phone);
    await phone.reload();
    await synced(phone);
    await history(phone,1);
    await note(phone,'Catatan dari tamu');
    await phone.context().close();
    console.log('Lulus — atur kata sandi, batas email, tolak sandi salah, masuk tanpa email dan muat ulang progres.');
    await setupAccount(mobile,first,true);
    await go(mobile,'belajar/present');
    await mobile.getByRole('button',{name:'Lanjut dari kata ke-2',exact:true}).click();
    assert.equal(await mobile.locator('.study-term h2').innerText(),nextWord);
    assert.match(await mobile.locator('.card-status').innerText(),/Kata 2 dari 10.*1 sudah hafal/s);
    await go(mobile,'vocabulary/bab/1/hafal');
    assert.equal(await mobile.locator('.study-term h2').innerText(),'brush teeth');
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
    await register(mobile,second);
    await btn(mobile,'Tetap pisahkan').click();
    await go(mobile,'belajar/present');
    await mobile.getByRole('button',{name:'Latih 10 kata',exact:true}).waitFor();
    assert.equal(await mobile.locator('.study-aside [data-study="memorize/1"]').count(),0);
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
    console.log('Lulus — tamu, masuk, gabung, pemulihan, dua perangkat, hafalan, luring, keluar, pisahkan dan ganti akun.');
    await go(laptop,'akun');
    await synced(laptop);
    await verifyContent({admin:laptop,student:mobile,go,btn,fit,synced});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
