import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';

export async function verify(site,url,mail){
  await withAccounts(url,mail,'bank/berbicara/campus',async({device,go,login})=>{
    const page=await device(390);
    const payloads=[];
    page.on('request',r=>{
      if(r.method()!=='GET'&&/rung_progress|rung_observe/.test(r.url()))payloads.push(r.postData()||'');
    });
    await login(page,'dua@example.test',true);
    await go(page,'bank/paket');
    await page.getByRole('link',{name:/Latihan berbicara/}).click();
    await page.getByRole('link',{name:/Memesan ruang belajar/}).click();
    await page.getByText(/Which quiet study room/).waitFor();
    await page.getByRole('button',{name:'Giliran berikutnya'}).click();
    await page.reload();
    await page.getByRole('heading',{name:'Giliran 2 dari 2'}).waitFor();
    assert.equal(await page.locator('audio[aria-label="Putar rekaman saya"]:visible').count(),0);
    assert.doesNotMatch(payloads.join('\n'),/blob:|audio\/webm|Which quiet study room/);
    await go(page,'progres');
    await page.getByText('Hasil latihan dan tryout akan muncul di sini.').waitFor();
    await go(page,'bank/berbicara/campus');
    await page.getByRole('button',{name:'Giliran sebelumnya'}).click();
    await page.evaluate(()=>{
      navigator.mediaDevices.getUserMedia=async()=>{
        const context=new AudioContext(),sink=context.createMediaStreamDestination(),tone=context.createOscillator();
        tone.connect(sink);tone.start();await context.resume();
        sink.stream.getTracks()[0].addEventListener('ended',()=>context.close());
        return sink.stream;
      };
    });
    const record=async()=>{
      await page.getByRole('button',{name:/^(Mulai rekam|Rekam ulang)$/}).click();
      await page.getByText(/Merekam hingga/).waitFor();
      await page.waitForTimeout(700);
      await page.getByRole('button',{name:'Hentikan rekaman'}).click();
      const audio=page.locator('audio[aria-label="Putar rekaman saya"]:visible');
      await audio.waitFor();
      await audio.evaluate(n=>n.play());
      await page.waitForFunction(()=>[...document.querySelectorAll('audio')].some(n=>n.currentTime>0));
    };
    await record();
    await page.getByRole('button',{name:'Giliran berikutnya'}).click();
    await record();
    await record();
    await page.getByRole('button',{name:'Hapus rekaman'}).click();
    await page.getByRole('button',{name:'Giliran sebelumnya'}).click();
    await page.locator('audio[aria-label="Putar rekaman saya"]:visible').waitFor();
    await page.getByRole('button',{name:'Giliran berikutnya'}).click();
    await page.getByRole('button',{name:'Selesaikan percakapan'}).click();
    const entry=page.locator('.progress a[href^="#progres/berbicara/"]');
    await entry.waitFor();
    await page.reload();
    await entry.waitFor();
    assert.equal(await entry.count(),1);
    assert.equal(await page.locator('audio[aria-label="Putar rekaman saya"]:visible').count(),0);
    assert.ok(payloads.length>0);
    assert.doesNotMatch(payloads.join('\n'),/blob:|audio\/webm|Which quiet study room/);
    const other=await device(1280);
    await login(other,'satu@example.test',true);
    await go(other,'progres');
    await other.getByText('Hasil latihan dan tryout akan muncul di sini.').waitFor();
    await go(other,'bank/berbicara');
    await other.getByRole('link',{name:/Listen and Repeat/}).click();
    const audio=other.locator('audio[aria-label="Putar kalimat"]:visible');
    await audio.evaluate(a=>a.play());
    await other.waitForFunction(()=>document.querySelector('[aria-label="Putar kalimat"]').currentTime>0);
    await other.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{
      throw new DOMException('Izin uji','NotAllowedError');
    }});
    await other.getByRole('button',{name:'Mulai rekam'}).click();
    await other.getByText(/Izin mikrofon ditolak/).waitFor();
    await other.getByRole('button',{name:'Giliran berikutnya'}).click();
    await other.getByText('Kata dan urutan sesuai contoh').waitFor();
    await go(other,'bank/berbicara/ibt-interview');
    await other.getByText(/Which campus facility/).waitFor();
    for(let i=0;i<3;i++)await other.getByRole('button',{name:'Giliran berikutnya'}).click();
    await other.getByRole('button',{name:'Selesaikan percakapan'}).click();
    await other.locator('.progress a[href^="#progres/berbicara/"]').filter({hasText:'Take an Interview'}).waitFor();
    await go(other,'bank/berbicara/ielts');
    await other.getByRole('button',{name:'Giliran berikutnya'}).click();
    await other.getByRole('heading',{name:/Bagian 2/}).waitFor();
    await other.getByRole('button',{name:'Giliran berikutnya'}).click();
    await other.getByRole('heading',{name:/Bagian 3/}).waitFor();
    for(const width of [320,390,757,1280]){
      await other.setViewportSize({width,height:844});
      for(const theme of ['light','dark']){
        await other.evaluate(t=>document.documentElement.dataset.theme=t,theme);
        assert.ok(await other.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
    }
    console.log('R37 kampus, rekaman simulasi, iBT, IELTS, isolasi akun dan dua tema lulus.');
  });
}
