import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {withAccounts} from './reading-account.mjs';

export async function verify(site,url,mail){
  const installedBrowser=await chromium.launchPersistentContext('',{channel:'chrome'});
  try{
    const page=installedBrowser.pages()[0];
    await page.goto(url);
    await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
    const devtools=await installedBrowser.newCDPSession(page);
    assert.deepEqual((await devtools.send('Page.getInstallabilityErrors')).installabilityErrors,[]);
  }finally{await installedBrowser.close()}
  await withAccounts(url,mail,'offline',async({device,go,login,logout})=>{
    const p=await device(390),first='satu@example.test',second='dua@example.test';
    await login(p,first,true);
    await p.tap('.hero .cta');await p.tap('[href="#offline"]');
    const installed=p.getByRole('link',{name:/Buka unduhan · 0/});
    await installed.waitFor();
    await p.evaluate(()=>navigator.serviceWorker.ready);
    const manifest=await (await p.request.get(url+'/rung.webmanifest')).json();
    assert.equal(manifest.display,'standalone');
    assert.equal(manifest.start_url,'./');
    const card=name=>p.locator('article').filter({has:p.getByRole('heading',{name,exact:true})});
    const save=async name=>{
      await card(name).getByRole('button',{name:'Unduh',exact:true}).click();
      await card(name).getByRole('link',{name:'Buka unduhan',exact:true}).waitFor();
    };
    await save('Parts of speech');
    await p.getByRole('button',{name:'Bacaan',exact:true}).click();await save('The Last Line');
    await p.getByRole('button',{name:'Audio',exact:true}).click();await save('A Parcel for Sam');
    const shell=await p.evaluate(async()=>{
      const keys=await caches.keys(),paths=[];
      for(const key of keys)for(const request of await (await caches.open(key)).keys())paths.push(new URL(request.url).pathname);
      return paths;
    });
    assert.equal(shell.length,7);
    assert.ok(shell.every(path=>/^\/(offline[.-]|rung\.webmanifest|assets\/rung[.\-])/.test(path)));
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    await p.context().setOffline(true);
    await p.goto(url+'/',{waitUntil:'domcontentloaded'});
    await p.getByRole('heading',{name:'Unduhan saya'}).waitFor();
    assert.equal(await p.locator('article').count(),3);
    for(const width of [320,390,757,1280]){
      await p.setViewportSize({width,height:844});
      for(const theme of ['light','dark']){
        await p.evaluate(value=>document.documentElement.dataset.theme=value,theme);
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      }
    }
    await p.setViewportSize({width:390,height:844});
    await card('A Parcel for Sam').getByRole('link',{name:'Buka materi'}).tap();
    await p.locator('audio[src^="blob:"]').evaluate(audio=>audio.play());
    await p.waitForFunction(()=>document.querySelector('audio')?.currentTime>.15).catch(async error=>{
      console.log(await p.locator('audio').evaluate(audio=>({paused:audio.paused,duration:audio.duration,current:audio.currentTime,ready:audio.readyState,error:audio.error?.code})));
      throw error;
    });
    await p.getByRole('link',{name:'Unduhan saya'}).click();
    await card('The Last Line').getByRole('link',{name:'Buka materi'}).tap();
    await p.getByLabel('Jawaban').fill('ungkapan');
    await p.getByRole('button',{name:'Cek jawaban'}).click();
    await p.getByText(/1 hasil menunggu sinkronisasi/).waitFor();
    await p.reload();
    await p.getByText(/1 hasil menunggu sinkronisasi/).waitFor();
    await p.getByRole('link',{name:'Unduhan saya'}).click();
    await card('Parts of speech').getByRole('button',{name:'Hapus unduhan'}).tap();
    await card('Parts of speech').waitFor({state:'detached'});
    await p.context().setOffline(false);
    await go(p,'progres');
    const entry=page=>page.locator('.exam-records a').filter({hasText:'The Last Line'});
    await entry(p).waitFor();
    await p.reload();await entry(p).waitFor();
    assert.equal(await entry(p).count(),1);
    const pc=await device(1280);
    await login(pc,first,false);
    await go(pc,'progres');await entry(pc).waitFor();
    assert.equal(await entry(pc).count(),1);
    await logout(p);
    await p.goto(url+'/offline.html');
    await p.getByRole('heading',{name:'Masuk untuk membuka unduhan'}).waitFor();
    assert.equal(await p.locator('article').count(),0);
    const remaining=await p.evaluate(()=>new Promise((resolve,reject)=>{
      const request=indexedDB.open('rung-downloads',1);
      request.onsuccess=()=>{
        const db=request.result,tx=db.transaction('materials');
        const count=tx.objectStore('materials').count();
        tx.oncomplete=()=>{resolve(count.result);db.close()};
        tx.onerror=()=>reject(tx.error);
      };
      request.onerror=()=>reject(request.error);
    }));
    assert.equal(remaining,0);
    await go(p,'akun');await login(p,second,true);
    await p.goto(url+'/offline.html');
    await p.getByText('Belum ada materi tersimpan.',{exact:false}).waitFor();
    assert.equal(await p.locator('article').count(),0);
    await go(p,'progres');await p.locator('.exam-records').waitFor();
    assert.equal(await entry(p).count(),0);
    console.log('R30 installability, offline reload, audio, hasil sekali di dua sesi dan isolasi akun lulus.');
  });
}
