import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';
import {mockForms} from '../src/ui/mock-content.mjs';

const button=(page,name)=>page.getByRole('button',{name,exact:true});
async function finish(page,last=false){
  await button(page,last?'Akhiri sesi':'Akhiri bagian').click();
  await button(page,'Tutup bagian').click();
}

export async function verify(site,url,mail){
  await withAccounts(url,mail,'bank/tryout/ielts-gt-01',async({device,go,login})=>{
    const page=await device(390);
    const telemetry=[];
    page.on('request',request=>{
      if(request.method()==='POST'&&request.url().includes('rung_observe'))telemetry.push(request.postData());
    });
    await login(page,'satu@example.test',true);
    for(const form of mockForms){
      console.log('R38 run',form.id);
      await go(page,'bank');
      await page.getByRole('link',{name:'Tryout',exact:true}).click();
      await page.locator(`[href="#bank/tryout/${form.id}"]`).click();
      await button(page,'Mulai Mode Tes').click();
      for(let i=0;i<form.sections.length;i++){
        const section=form.sections[i];
        await page.locator('.mock-time h2').filter({hasText:section.name}).waitFor();
        assert.equal(await page.getByText(/^Pembahasan dan bukti/).count(),0);
        assert.equal(await page.getByText('Naskah audio',{exact:true}).count(),0);
        if(section.name==='Listening'||section.name==='Speaking'&&form.id==='ibt-01'){
          const audio=page.locator('.mock-audio audio').first();
          await button(page,section.name==='Listening'?'Putar audio sekali':'Putar prompt sekali').first().click();
          await audio.evaluate(a=>new Promise((resolve,reject)=>{
            if(a.currentTime>0)return resolve();
            a.addEventListener('timeupdate',()=>resolve(),{once:true});
            setTimeout(()=>reject(Error('Audio failed to advance')),4500);
          }));
          assert.equal(await audio.getAttribute('controls'),null);
          assert.ok(await button(page,'Audio sedang diputar').first().isDisabled());
          if(section.name==='Listening'&&form.id==='itp-02'){
            await page.locator('.mock-item').first().getByRole('radio').first().check();
            const time=await audio.evaluate(a=>a.currentTime);
            await page.reload();
            await button(page,'Sambung audio').click();
            assert.ok(await audio.evaluate(a=>a.currentTime)>time);
            await page.locator('.mock-item').first().getByRole('radio').first().isChecked().then(assert.ok);
          }
        }
        if(section.name==='Speaking'){
          await page.getByRole('checkbox',{name:'Saya sudah menjawab lisan'}).check();
          await button(page,'Giliran berikutnya').click();
          await page.reload();
          await page.getByText(/Giliran 2\//).waitFor();
          const next=button(page,'Giliran berikutnya');
          while(await next.count())await next.click();
        }
        if(section.name==='Writing'){
          await page.locator('textarea').first().fill('Private draft marker. A reasoned answer goes here.');
          await page.reload();
          assert.equal(await page.locator('textarea').first().inputValue(),'Private draft marker. A reasoned answer goes here.');
        }
        if(section.name==='Reading'){
          const first=page.locator('.mock-item').first();
          const choices=first.getByRole('radio');
          if(await choices.count())await choices.last().check();
          else await first.locator('input[type=text]').fill('iew');
          for(const width of [320,390,757,1280]){
            await page.setViewportSize({width,height:844});
            for(const theme of ['light','dark']){
              await page.evaluate(theme=>{document.documentElement.dataset.theme=theme},theme);
              assert.ok(await page.locator('.mock-exam').evaluate(el=>{
                const bounds=el.getBoundingClientRect();
                const root=document.documentElement;
                return root.scrollWidth<=innerWidth&&bounds.left>=0&&bounds.right<=innerWidth+1;
              }));
            }
          }
        }
        await finish(page,i===form.sections.length-1);
      }
      await page.waitForURL('**/#progres/tryout/*');
      await page.getByRole('heading',{name:'Hasil '+form.title}).waitFor();
      await page.getByText(/^Pembahasan dan bukti/).first().waitFor();
      if(form.id==='itp-02')await page.getByText('1/10 benar',{exact:true}).waitFor();
      if(form.id==='ibt-01')await page.getByText('1/12 benar',{exact:true}).waitFor();
      if(form.id.startsWith('ielts'))await page.getByText('Waktu bagian habis',{exact:true}).count().then(count=>assert.equal(count,0));
    }
    assert.doesNotMatch(telemetry.join('\n'),/Private draft marker|blob:|audio\/webm/);
    const progress=page.locator('.progress a[href^="#progres/tryout/"]');
    await go(page,'progres');
    await progress.first().waitFor();
    await page.reload();
    await progress.first().waitFor();
    assert.equal(await progress.count(),4);
    await go(page,'pengaturan/akun');
    await button(page,'Keluar dari akun').click();
    await button(page,'Daftar akun').waitFor();
    await go(page,'bank/tryout/itp-02');
    await page.waitForURL('**/#akun');
    const other=await device(1280);
    await login(other,'dua@example.test',true);
    await go(other,'progres');
    await other.getByText('Hasil latihan dan tryout akan muncul di sini.').waitFor();
    await go(other,'bank/tryout/itp-02');
    await button(other,'Mulai Mode Tes').waitFor();
    const fresh=await device(1280);
    await login(fresh,'satu@example.test',false);
    await go(fresh,'progres');
    const synced=fresh.locator('.progress a[href^="#progres/tryout/"]');
    await synced.first().waitFor();
    assert.equal(await synced.count(),4);
    await go(fresh,'bank/tryout/itp-02');
    await button(fresh,'Mulai Mode Tes').click();
    await fresh.locator('.mock-time h2').filter({hasText:'Listening'}).waitFor();
    await fresh.clock.install();
    await fresh.clock.fastForward(30*60*1000);
    await fresh.waitForURL('**/#progres/tryout/*');
    assert.equal(await fresh.getByText('Waktu bagian habis',{exact:true}).count(),3);
    await go(fresh,'progres');
    assert.equal(await synced.count(),5);
    console.log('R38 four full pilot runs, five isolated results, actual audio, resume, expiry and four widths passed.');
  });
}
