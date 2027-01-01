import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';
import {createClient} from '@supabase/supabase-js';

export async function verify(site,url,mail){
  await withAccounts(url,mail,'belajar',async({device,go,login,logout})=>{
    const hp=await device(390), first='satu@example.test', second='dua@example.test';
    const profile='[data-action=profile]';
    const image=page=>page.locator(profile+' img');
    const photo=page=>page.waitForFunction(()=>document.querySelector('[data-action=profile] img')?.src.startsWith('blob:'));
    const save=page=>page.getByRole('button',{name:'Simpan',exact:true}).click();
    const pick='dialog input[type=file]';
    await hp.click('header [aria-label=Pengaturan]');
    await hp.getByLabel('Tema',{exact:true}).selectOption('system');
    await hp.emulateMedia({colorScheme:'light'});
    await hp.waitForSelector('html[data-theme=light]');
    await hp.reload();
    assert.equal(await hp.getByLabel('Tema',{exact:true}).inputValue(),'system');
    await go(hp,'belajar');await hp.waitForURL(url+'/#akun');
    await login(hp,first,true);
    const png=await hp.evaluate(()=>{
      const c=document.createElement('canvas');c.width=24;c.height=24;
      const painter=c.getContext('2d');painter.fillStyle='#593bd0';painter.fillRect(0,0,24,24);
      return c.toDataURL().split(',')[1];
    });
    const file={name:'avatar.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')};
    await hp.tap(profile);
    assert.equal(await hp.locator('dialog [name=target],dialog a[href="#tersimpan"]').count(),0);
    await hp.setInputFiles(pick,{name:'invalid.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg/>')});
    await hp.locator('dialog [role=alert]').filter({hasText:'maksimal 5 MB'}).waitFor();
    await hp.setInputFiles(pick,file);
    await hp.locator('dialog img[src^="blob:"]').waitFor();
    await hp.fill('dialog [name=nickname]','Pelajar Satu');
    const upload='**/storage/v1/object/rung-avatars/**';
    const reject=route=>route.fulfill({status:503,json:{message:'Unavailable'}});
    await hp.route(upload,reject);
    await save(hp);
    await hp.locator('dialog [role=alert]').filter({hasText:'belum tersimpan'}).waitFor();
    assert.match(await image(hp).getAttribute('src'),/profile\.svg/);
    await hp.unroute(upload,reject);
    await save(hp);
    await photo(hp);
    const id=await hp.evaluate(()=>rungAccount.identity());
    await hp.press(profile,'Enter');
    await hp.click('dialog a[href="#pengaturan"]');
    await hp.waitForURL(url+'/#pengaturan');
    await hp.getByLabel('Tema',{exact:true}).selectOption('light');
    await hp.getByLabel('Ukuran teks').selectOption('125');
    await hp.getByLabel('Jarak antarbaris').selectOption('longgar');
    await hp.getByLabel('Efek animasi').uncheck();
    for(const width of [320,390,757,1280]){
      await hp.setViewportSize({width,height:844});
      for(const theme of ['dark','light']){
        await hp.getByLabel('Tema',{exact:true}).selectOption(theme);
        assert.equal(await hp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      }
    }
    await hp.setViewportSize({width:320,height:844});
    for(const theme of ['dark','light']){
      await go(hp,'pengaturan');
      await hp.getByLabel('Tema',{exact:true}).selectOption(theme);
      for(const [hash,selector] of [['belajar/listening/parcel','.listen-script'],['progres','.summaries'],['belajar/parts','.study-article']]){
        await go(hp,hash);await hp.waitForSelector(selector);
        assert.equal(await hp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,hash+' '+theme);
      }
    }
    await hp.press(profile,'Enter');await hp.keyboard.press('Escape');
    await hp.waitForFunction(()=>document.activeElement.matches('[data-action=profile]'));
    await hp.press('[data-action=search]','Enter');await hp.waitForSelector('dialog input:focus');await hp.keyboard.press('Escape');
    await go(hp,'kamus/cetak/1');
    const print=hp.locator('[data-study=print-words]');
    await print.waitFor();
    await hp.evaluate(()=>window.print=()=>{window.printCalls=(window.printCalls||0)+1;window.dispatchEvent(new Event('afterprint'))});
    await print.click();
    await hp.waitForFunction(()=>window.printCalls===1);
    const pdf=await hp.pdf({preferCSSPageSize:true});
    assert.ok(pdf.length>3000);
    await go(hp,'pengaturan');
    await hp.getByRole('link',{name:'Audio',exact:true}).click();
    await hp.getByLabel('Aksen pelafalan').selectOption('UK');
    await hp.getByLabel('Kecepatan latihan').selectOption('1.25');
    await go(hp,'belajar/listening/parcel');await hp.waitForSelector('.listen-toggle:enabled');
    assert.equal(await hp.inputValue('.listen-tools select'),'1.25');
    await go(hp,'latihan/listen-shuttle');await hp.click('[data-training=test]');
    await hp.waitForSelector('.listen-toggle:enabled');
    assert.equal(await hp.locator('audio').evaluate(n=>n.playbackRate),1);
    assert.equal(await hp.locator('.listen-tools select').count(),0);
    await logout(hp);
    await login(hp,second,true);
    assert.match(await image(hp).getAttribute('src'),/profile\.svg/);
    assert.equal(await hp.locator('html').getAttribute('data-theme'),'dark');
    const token=await hp.evaluate(()=>Object.entries(localStorage).map(([k,v])=>{try{return JSON.parse(v)}catch{}}).find(v=>v?.access_token)?.access_token);
    assert.ok(token);
    const api=createClient(url,'sb_publishable_local_test',{auth:{persistSession:false},global:{headers:{Authorization:'Bearer '+token}}});
    const other=api.storage.from('rung-avatars'),path=id+'/avatar.jpg';
    assert.ok((await other.download(path)).error);
    assert.ok((await other.upload(path,new Blob(['fixture'],{type:'image/jpeg'}),{upsert:true})).error);
    await other.remove([path]);
    const pc=await device(1280);
    await login(pc,first,false);
    await photo(pc);
    await go(pc,'pengaturan');
    assert.equal(await pc.getByLabel('Ukuran teks').inputValue(),'125');
    assert.equal(await pc.getByLabel('Jarak antarbaris').inputValue(),'longgar');
    assert.equal(await pc.getByLabel('Efek animasi').isChecked(),false);
    await pc.reload();
    await pc.getByLabel('Tema',{exact:true}).waitFor();
    await photo(pc);
    await pc.click(profile);
    assert.equal(await pc.inputValue('[name=nickname]'),'Pelajar Satu');
    await pc.setInputFiles(pick,file);
    await pc.locator('dialog img[src^="blob:"]').waitFor();
    await save(pc);
    await photo(pc);
    await pc.click(profile);
    await pc.getByRole('button',{name:'Hapus foto'}).click();
    await save(pc);
    await pc.waitForFunction(()=>document.querySelector('[data-action=profile] img')?.src.endsWith('profile.svg'));
    await pc.click('button:has-text("Kembalikan pengaturan awal")');
    assert.equal(await pc.getByLabel('Ukuran teks').inputValue(),'100');
    console.log('R29 profil, foto, isolasi RLS, preferensi dua perangkat, Mode Tes 1x dan dua tema lulus.');
  });
}
