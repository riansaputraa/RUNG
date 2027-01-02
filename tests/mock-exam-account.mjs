import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';
import {expandedIeltsForms,fullMockForms,mockForms} from '../src/ui/mock-content.mjs';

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
    for(const form of mockForms.filter(form=>form.pilot)){
      console.log('R38 run',form.id);
      await go(page,'bank');
      await page.getByRole('link',{name:'Tryout',exact:true}).click();
      await page.locator('.tryout-archive summary').click();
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

export async function verifyFull(site,url,mail){
  const expanded=process.env.RUNG_IELTS_EXPANDED_ONLY==='1';
  const forms=expanded?expandedIeltsForms:fullMockForms;
  await withAccounts(url,mail,'bank/tryout/itp-02-full',async({device,go,login})=>{
    const page=await device(390);
    await login(page,'satu@example.test',true);
    for(const form of forms){
      console.log('R38 full',form.id);
      await go(page,'bank/tryout');
      const formLink=page.locator(`[href="#bank/tryout/${form.id}"]`);
      if(!await formLink.isVisible())await page.locator('.tryout-archive summary').click();
      await formLink.click();
      await page.getByText('Mode Tes · Paket latihan lengkap',{exact:true}).waitFor();
      if(form.id.startsWith('ielts')){
        await page.getByText(expanded?'40 soal · Audio 15:38':'40 soal · Maks. 30 menit',{exact:true}).waitFor();
      }
      await button(page,'Mulai Mode Tes').click();
      for(const [index,section] of form.sections.entries()){
        await page.locator('.mock-time h2').filter({hasText:section.name}).waitFor();
        assert.equal(await page.getByText(/^Pembahasan dan bukti/).count(),0);
        if(section.audio){
          const audio=page.locator('.mock-audio audio');
          await button(page,'Putar audio sekali').click();
          await page.waitForFunction(()=>document.querySelector('.mock-audio audio')?.currentTime>0);
          const duration=await audio.evaluate(a=>a.duration);
          assert.ok(duration>600&&duration<=section.minutes*60,form.id+' '+duration);
          if(expanded){assert.ok(duration>900);console.log('IELTS MP3',duration.toFixed(1),'seconds')}
          assert.equal(await audio.getAttribute('controls'),null);
          if(form.id.startsWith('ielts')){
            const question=page.locator('.mock-item').filter({hasText:'Why will the responses be numbered?'});
            const choice=question.locator('.mock-choice').first();
            for(const width of [320,390,757,1280]){
              await page.setViewportSize({width,height:844});
              for(const theme of ['light','dark']){
                await page.evaluate(value=>document.documentElement.dataset.theme=value,theme);
                assert.ok(await choice.evaluate(label=>{
                  const control=label.querySelector('input').getBoundingClientRect();
                  const option=label.querySelector('span').getBoundingClientRect();
                  return control.width<=24&&control.height<=24&&option.width>=120
                    &&option.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth+1;
                }),width+' '+theme+' jawaban IELTS');
              }
            }
            await page.setViewportSize({width:390,height:844});
            await choice.click();
            assert.equal(await choice.locator('input').isChecked(),true);
            await page.locator('.mock-item input[type=text]').first().fill('speaker');
            await page.reload();
            assert.equal(await page.locator('.mock-item input[type=text]').first().inputValue(),'speaker');
            await button(page,'Sambung audio').click();
            assert.ok(await audio.evaluate(a=>a.currentTime)>0);
          }else{
            await page.locator('.mock-item').first().getByRole('radio').first().check();
          }
        }
        if(section.name==='Reading'){
          const last=page.locator('.mock-item').last();
          await last.getByRole('radio').first().check();
          await page.reload();
          assert.equal(await last.getByRole('radio').first().isChecked(),true);
          assert.ok(await page.locator('.mock-exam').evaluate(node=>document.documentElement.scrollWidth<=innerWidth&&node.getBoundingClientRect().left>=0));
        }
        if(section.name==='Writing'){
          await page.locator('textarea').first().fill('An original practice response.');
        }
        if(section.name==='Speaking'&&form.id.startsWith('ielts')){
          await button(page,'Giliran berikutnya').click();
          await page.getByText(/^Persiapan /).waitFor();
          assert.equal(await button(page,'Giliran berikutnya').isDisabled(),true);
          await page.reload();
          await page.getByText(/^Persiapan /).waitFor();
        }
        await finish(page,index===form.sections.length-1);
      }
      await page.waitForURL('**/#progres/tryout/*');
      await page.getByRole('heading',{name:'Hasil '+form.title}).waitFor();
      const listening=sectionResult(page,'Listening');
      await listening.getByText(form.id==='ibt-02-full'?'0/47 benar':form.id==='itp-02-full'?'1/50 benar':'1/40 benar',{exact:true}).waitFor();
      assert.equal(await listening.getByText('Naskah audio',{exact:true}).count(),1);
    }
    await go(page,'progres');
    const links=page.locator('.progress a[href^="#progres/tryout/"]');
    await links.first().waitFor();
    assert.equal(await links.count(),forms.length);
    const other=await device(1280);
    await login(other,'dua@example.test',true);
    await go(other,'progres');
    await other.getByText('Hasil latihan dan tryout akan muncul di sini.').waitFor();
    const fresh=await device(1280);
    await login(fresh,'satu@example.test',false);
    await go(fresh,'progres');
    const synced=fresh.locator('.progress a[href^="#progres/tryout/"]');
    await synced.first().waitFor();
    assert.equal(await synced.count(),forms.length);
    await go(fresh,'bank/tryout/'+forms[0].id);
    await button(fresh,'Mulai Mode Tes').click();
    await fresh.locator('.mock-time h2').filter({hasText:'Listening'}).waitFor();
    await fresh.clock.install();
    await fresh.clock.fastForward(36*60*1000);
    await fresh.locator('.mock-time h2').filter({hasText:expanded?'Reading':'Structure & Written Expression'}).waitFor();
    await finish(fresh);
    if(expanded)await finish(fresh);
    await finish(fresh,true);
    await fresh.waitForURL('**/#progres/tryout/*');
    assert.equal(await fresh.getByText('Waktu bagian habis',{exact:true}).count(),1);
    console.log('R38 full forms: '+forms.length+' sessions, real MP3 playback, resume, expiry, two-account separation and sync passed.');
  });
}

function sectionResult(page,name){
  return page.locator('.mock-exam section').filter({has:page.getByRole('heading',{name,exact:true})});
}
