import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {resolve} from 'node:path';
import {withAccounts} from './reading-account.mjs';
import chapters from '../src/ui/pronunciation.json' with {type:'json'};

export async function verify(site,url,mail){
  for(const chapter of chapters)for(const [i] of chapter.samples.entries())
    for(const accent of ['us','uk'])
      assert.ok(statSync(resolve(site,'assets',`pron-${chapter.id}-${i+1}-${accent}.mp3`)).size>1000);
  await withAccounts(url,mail,'belajar/pelafalan/vowels',async({device,go,login})=>{
    const page=await device(390);
    await login(page,'dua@example.test',true);
    await go(page,'belajar');
    await page.getByRole('link',{name:/Pelafalan/}).click();
    await page.getByRole('link',{name:/Vokal/}).click();
    const chapter=page.locator('.pronunciation-page');
    const example=page.getByLabel('Putar contoh pelafalan');
    const capture=page.getByRole('button',{name:'Mulai rekam'});
    const audio=async file=>{
      assert.match(await example.getAttribute('src'),file);
      await example.evaluate(n=>n.play());
      await page.waitForFunction(()=>document.querySelector('.pronunciation-page audio').currentTime>0);
    };
    await audio(/pron-vowels-1-us\.mp3$/);
    await chapter.getByRole('button',{name:'sheep',exact:true}).click();
    await page.getByLabel('Contoh aksen').selectOption('uk');
    await audio(/pron-vowels-2-uk\.mp3$/);
    assert.equal(await chapter.getByText('/ʃiːp/',{exact:true}).count(),1);
    assert.match(await chapter.getByRole('link',{name:'Cari di Kamus'}).getAttribute('href'),/sheep$/);

    await page.evaluate(()=>{
      const outcomes=['NotAllowedError','NotFoundError'];
      window.permissionCalls=0;
      navigator.mediaDevices.getUserMedia=async()=>{
        window.permissionCalls++;
        const error=outcomes.shift();
        if(error)throw new DOMException('Perangkat uji',error);
        const context=new AudioContext(),out=context.createMediaStreamDestination();
        await context.resume();
        const oscillator=context.createOscillator();
        oscillator.connect(out);oscillator.start();
        window.recordingStream=out.stream;
        window.recordingContext=context;
        return out.stream;
      };
    });
    assert.equal(await page.evaluate(()=>window.permissionCalls),0);
    await capture.click();await chapter.getByText(/Izin mikrofon ditolak/).waitFor();
    await capture.click();await chapter.getByText(/Mikrofon tidak ditemukan/).waitFor();
    await capture.click();await chapter.getByText(/Merekam hingga/).waitFor();
    await page.waitForTimeout(300);
    await chapter.getByRole('button',{name:'Hentikan rekaman'}).click();
    const recording=chapter.getByLabel('Putar rekaman saya');
    await recording.waitFor();
    assert.match(await recording.getAttribute('src'),/^blob:/);
    await recording.evaluate(n=>n.play());
    await page.waitForFunction(()=>document.querySelector('audio[aria-label="Putar rekaman saya"]').currentTime>0);
    assert.equal(await page.evaluate(()=>window.recordingStream.getTracks().every(t=>t.readyState==='ended')),true);
    await chapter.getByRole('button',{name:'Hapus rekaman'}).click();
    await recording.waitFor({state:'detached'});
    await page.evaluate(()=>{delete window.MediaRecorder;window.recordingContext.close()});
    await capture.click();
    await chapter.getByText(/Perekam tidak tersedia/).waitFor();
    for(const width of [320,390,757,1280]){
      await page.setViewportSize({width,height:844});
      for(const theme of ['light','dark']){
        await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      }
    }
    await chapter.getByRole('link',{name:/Lanjut ke Konsonan/}).click();
    await chapter.getByRole('heading',{name:'Konsonan /θ/ dan /t/'}).waitFor();
    console.log('R35: 42 aset tersedia, audio UK/US, izin mikrofon, rekam-putar-hapus dan dua tema lulus.');
  });
}
