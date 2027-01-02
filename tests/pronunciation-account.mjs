import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {resolve} from 'node:path';
import {withAccounts} from './reading-account.mjs';
import chapters from '../src/ui/pronunciation.json' with {type:'json'};
import {pronunciationPacks} from '../src/ui/pronunciation-practice.mjs';

export async function verify(site,url,mail){
  for(const chapter of chapters)for(const [i] of chapter.samples.entries())
    for(const accent of ['us','uk'])
      assert.ok(statSync(resolve(site,'assets',`pron-${chapter.id}-${i+1}-${accent}.mp3`)).size>1000);
  const ids=new Set();
  for(const pack of pronunciationPacks)for(const question of pack.questions){
    assert.ok(!ids.has(question.id));
    ids.add(question.id);
    assert.equal(new Set(question.options).size,question.options.length);
    assert.ok(question.options[question.answer]&&question.why);
    assert.ok(statSync(resolve(site,pack.clips[question.cue].src)).size>1000);
  }
  await withAccounts(url,mail,'belajar/pelafalan/vowels',async({device,go,login})=>{
    const page=await device(390);
    const writes=[];
    page.on('request',request=>{
      if(request.method()==='POST'&&/\/rest\/v1\/(rung_progress|rpc\/rung_observe)/.test(request.url()))
        writes.push(request.postData()||'');
    });
    await login(page,'dua@example.test',true);
    await go(page,'belajar');
    await page.getByRole('link',{name:/Pelafalan/}).click();
    await page.getByRole('link',{name:/Vokal/}).click();
    const chapter=page.locator('.pronunciation-page');
    await chapter.getByText(/Contoh audio sintetis masih menunggu validasi penilai/).waitFor();
    const example=page.getByLabel('Putar contoh pelafalan');
    const capture=page.getByRole('button',{name:'Mulai rekam'});
    const audio=async file=>{
      assert.match(await example.getAttribute('src'),file);
      await example.evaluate(n=>n.play());
      await page.waitForFunction(()=>document.querySelector('.pronunciation-page audio').currentTime>0);
    };
    await audio(/pron-vowels-1-us\.mp3$/);
    await page.getByLabel('Contoh aksen').selectOption('uk');
    await audio(/pron-vowels-1-uk\.mp3$/);
    await chapter.getByRole('button',{name:'sheep',exact:true}).click();
    await audio(/pron-vowels-2-uk\.mp3$/);
    await page.getByLabel('Contoh aksen').selectOption('us');
    await audio(/pron-vowels-2-us\.mp3$/);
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
    await page.evaluate(()=>window.recordingContext.close());
    await capture.click();
    await chapter.getByText(/Merekam hingga/).waitFor();
    await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
    await capture.waitFor();
    assert.equal(await page.evaluate(()=>window.recordingStream.getTracks().every(t=>t.readyState==='ended')),true);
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
    await go(page,'bank/paket');
    await page.getByRole('link',{name:/Latihan pelafalan/}).click();
    await page.getByRole('link',{name:/Pasangan bunyi/}).click();
    await page.getByRole('heading',{name:'Pelafalan Beta · Pasangan bunyi'}).waitFor();
    await page.getByText(/Hasil hanya mencerminkan jawaban identifikasi/).waitFor();
    await page.getByRole('button',{name:/Mode Belajar/}).click();
    const sound=page.getByRole('button',{name:'Putar cuplikan'});
    await sound.click();
    await page.waitForFunction(()=>document.querySelector('.listen-player audio').currentTime>0);
    await page.getByRole('button',{name:'Dari awal'}).click();
    assert.equal(await page.locator('[data-countdown]').count(),0);
    const [sounds,endings]=pronunciationPacks;
    for(const [i,question] of sounds.questions.entries()){
      await page.locator('#answer label').nth(i?question.answer:1).click();
      await page.locator('.feedback.'+(i?'right':'wrong')).waitFor();
      await page.getByRole('button',{name:i===5?'Lihat hasil':'Soal berikutnya',exact:true}).click();
    }
    await page.locator('.finish').getByText('83%').waitFor();
    await page.locator('.finish').getByText(/Persentase ini hanya mengukur jawaban identifikasi bunyi/).waitFor();
    await page.getByRole('link',{name:'Lihat progres'}).click();
    const result=page.locator('.progress a[href^="#hasil/"]').filter({hasText:'Pasangan bunyi'});
    await result.waitFor();
    assert.equal(await result.count(),1);
    assert.match(await result.innerText(),/Mode Belajar.*83%/s);
    await page.reload();
    await result.waitFor();
    assert.equal(await result.count(),1);
    await result.click();
    await page.getByLabel('Putar bukti soal 1').waitFor();
    assert.equal(await page.getByLabel('Putar rekaman saya').count(),0);

    await go(page,'bank/pelafalan');
    await page.getByRole('link',{name:/Akhiran -s dan -ed/}).click();
    await page.getByRole('button',{name:/Mode Tes/}).click();
    await page.locator('[data-countdown]').waitFor();
    assert.equal(await page.locator('.listen-player input,.listen-player select,.listen-script,.listen-quote').count(),0);
    await sound.click();
    await page.getByText('Audio selesai. Lanjutkan menjawab.').waitFor();
    await page.reload();
    await page.getByText('Audio selesai. Lanjutkan menjawab.').waitFor();
    assert.equal(await sound.isDisabled(),true);
    await page.locator('#answer label').nth(endings.questions[0].answer).click();
    await page.getByRole('button',{name:'Berikutnya',exact:true}).click();
    assert.equal(await page.locator('.feedback,.listen-quote').count(),0);
    for(let i=1;i<endings.questions.length;i++)
      await page.getByRole('button',{name:i===endings.questions.length-1?'Selesaikan tes':'Lewati soal',exact:true}).click();
    await page.locator('.finish').getByText('17%').waitFor();
    assert.equal(await page.locator('.review audio').count(),6);
    await go(page,'akun');
    await page.locator('.account-box [role=status]').filter({hasText:'Tersinkron di akun'}).waitFor();
    assert.ok(writes.length);
    assert.doesNotMatch(writes.join('\n'),/blob:|audio\/webm|recordingStream|permissionCalls/);

    const desktop=await device(1280);
    await login(desktop,'dua@example.test',false);
    await go(desktop,'progres');
    const learned=desktop.locator('.progress a[href^="#hasil/"]').filter({hasText:'Pasangan bunyi'});
    await learned.waitFor();
    assert.equal(await learned.count(),1);
    const tested=desktop.locator('.progress a[href^="#hasil/"]').filter({hasText:'Akhiran -s dan -ed'});
    await tested.waitFor();
    assert.match(await tested.innerText(),/Mode Tes.*17%/s);
    await go(desktop,'bank/pelafalan');
    await desktop.getByRole('link',{name:/Pasangan bunyi/}).waitFor();
    for(const width of [320,390,757,1280]){
      await desktop.setViewportSize({width,height:844});
      for(const theme of ['light','dark']){
        await desktop.evaluate(t=>document.documentElement.dataset.theme=t,theme);
        assert.equal(await desktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      }
    }
    const other=await device(390);
    await login(other,'satu@example.test',true);
    await go(other,'progres');
    await other.getByText('Hasil latihan dan tryout akan muncul di sini.').waitFor();
    console.log('R35: 42 aset, 20 soal, audio, simulasi mikrofon, Mode Belajar/Tes, satu hasil per sesi, dua akun dan dua tema lulus.');
  });
}
