import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';

export async function verify(site,url,mail){
  await withAccounts(url,mail,'belajar',async({device,go,login,logout})=>{
    const p=await device(390),first='satu@example.test',second='dua@example.test';
    const trigger='header [data-action=search]',dialog='dialog.global-search[open]';
    const results=page=>page.locator(dialog+' .global-search-results');
    const field=page=>page.locator(dialog+' input[type=search]');
    const kind=page=>page.locator(dialog+' .search-filters select').first();
    const search=async(page,query)=>{
      if(!await page.locator(dialog).count())await page.locator(trigger).click();
      await field(page).fill(query).catch(async error=>{
        console.log(page.url(),await page.evaluate(()=>({dialog:document.querySelector('dialog')?.className,open:document.querySelector('dialog')?.open,focus:document.activeElement?.outerHTML.slice(0,120)})));
        throw error;
      });
      await results(page).locator('[role=status]').waitFor();
    };
    const requests=[];
    p.on('response',r=>{
      const path=new URL(r.url()).pathname;
      if(path.includes('search-lexicon')||/\/(dictionary|wordnet-ind|collocations)\.json$/.test(path))
        requests.push({path,length:Number(r.headers()['content-length'])});
    });
    assert.equal(await p.locator(trigger).count(),0);
    await login(p,first,true);
    const geometry=await p.locator('#header').boundingBox();
    await p.press(trigger,'Enter');
    await p.locator(dialog+' input:focus').waitFor();
    await search(p,'borrow');
    await kind(p).selectOption('Kamus');
    await results(p).getByText('meminjam',{exact:true}).first().waitFor();
    await p.waitForSelector('.global-search-results[aria-busy=false]');
    assert.equal(requests.length,1);
    assert.ok(requests[0].path.includes('search-lexicon')&&requests[0].length<250000);
    assert.deepEqual(await p.locator('#header').boundingBox(),geometry);
    await search(p,'meminjam');
    const borrow=results(p).getByRole('link').filter({has:p.getByText('borrow',{exact:true})}).first();
    await borrow.waitFor();
    await p.waitForSelector('.global-search-results[aria-busy=false]');
    assert.equal(requests.length,2);
    await borrow.press('Enter');
    await p.waitForURL('**/#kamus/cari/borrow');
    await p.goBack();
    await field(p).waitFor();
    assert.equal(await field(p).inputValue(),'meminjam');
    assert.equal(await kind(p).inputValue(),'Kamus');
    await p.keyboard.press('Escape');
    await p.waitForFunction(()=>document.activeElement.matches('header [data-action=search]'));
    await go(p,'belajar/parts');
    const note='catatan-privat-31 <img src=x onerror=alert(1)>';
    await p.fill('[data-study-note=parts]',note);
    await p.locator('main h1').click();
    await search(p,'catatan-privat-31');await kind(p).selectOption('Catatan');
    await results(p).getByText(/<img src=x/).waitFor();
    assert.equal(await results(p).locator('img,script').count(),0);
    await results(p).getByRole('link').first().press('Enter');
    await p.waitForURL('**/#belajar/parts/catatan');
    await p.waitForFunction(()=>document.activeElement.id==='catatan');
    await search(p,'TOEFL ITP');
    await kind(p).selectOption('Bank Soal');
    const filters=p.locator(dialog+' .search-filters select');
    await filters.nth(3).selectOption('itp');
    await filters.nth(1).selectOption('Listening');
    await results(p).getByRole('link').filter({hasText:'TOEFL ITP · Listening'}).waitFor();
    assert.equal(await results(p).getByRole('link').count(),1);
    assert.equal(await results(p).locator('a[href="#simulasi/listening"]').count(),1);
    await search(p,'zqxzzx');
    await results(p).getByText(/Tidak ada hasil/).waitFor();
    await p.keyboard.press('Escape');
    for(const width of [320,390,757,1280]){
      await p.setViewportSize({width,height:844});
      for(const theme of ['dark','light']){
        await go(p,'pengaturan');
        await p.waitForURL('**/#pengaturan');
        await p.locator('#setting-theme').selectOption(theme);
        await p.locator(dialog).waitFor({state:'hidden'});
        await search(p,'parts of speech');
        await kind(p).selectOption('Materi');
        await filters.nth(1).selectOption('');
        await filters.nth(3).selectOption('');
        await filters.nth(2).selectOption('Pre-basic');
        await results(p).getByRole('link').filter({hasText:'Parts of speech'}).first().waitFor();
        assert.equal(await p.evaluate(()=>{
          const d=document.querySelector('dialog[open]'),r=d.getBoundingClientRect();
          return d.scrollWidth<=d.clientWidth+1&&r.left>=0&&r.right<=innerWidth;
        }),true,width+' '+theme);
        await p.keyboard.press('Escape');
        await p.locator(dialog).waitFor({state:'hidden'});
      }
    }
    await go(p,'latihan/read-song');await p.click('[data-training=learn]');
    for(let i=0;i<4;i++){
      await p.locator('#answer label').first().click();
      await p.locator('.feedback').waitFor();
      await p.click('#answer button[type=submit]');
    }
    await p.locator('.results').waitFor();
    await search(p,'The Last Line');
    await p.getByRole('button',{name:'Bersihkan pencarian'}).click();
    await field(p).fill('The Last Line');await kind(p).selectOption('Riwayat');
    await results(p).getByRole('link').filter({hasText:'The Last Line'}).waitFor();
    await p.keyboard.press('Escape');
    await go(p,'latihan/read-song');await p.click('[data-training=test]');
    await p.locator('[data-countdown]').waitFor();
    await search(p,'The Last Line');await kind(p).selectOption('Riwayat');
    await results(p).getByText(/Tidak ada hasil/).waitFor();
    assert.equal(await p.locator('dialog a[href^="#hasil/"],dialog .feedback').count(),0);
    await p.keyboard.press('Escape');
    await logout(p);
    await login(p,second,true);
    await search(p,'catatan-privat-31');await kind(p).selectOption('Catatan');
    await results(p).getByText(/Tidak ada hasil/).waitFor();
    await search(p,'The Last Line');await kind(p).selectOption('Riwayat');
    await results(p).getByText(/Tidak ada hasil/).waitFor();
    await p.keyboard.press('Escape');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.press(trigger,'Enter');
    assert.equal(await p.locator('dialog label.search').evaluate(n=>getComputedStyle(n).animationDuration),'0.2s');
    console.log('R31: pencarian dua bahasa, dua shard, filter, riwayat, kembali, keyboard dan isolasi dua akun lulus.');
  });
}
