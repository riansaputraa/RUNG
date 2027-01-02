import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';

export async function verify(site,url,mail){
  await withAccounts(url,mail,'bank/berbicara/campus',async({device,go,login})=>{
    const page=await device(390);
    await login(page,'dua@example.test',true);
    await go(page,'bank/paket');
    await page.getByRole('link',{name:/Latihan berbicara/}).click();
    await page.getByRole('link',{name:/Memesan ruang belajar/}).click();
    await page.getByText(/Which quiet study room/).waitFor();
    await page.getByRole('button',{name:'Giliran berikutnya'}).click();
    await page.reload();
    await page.getByRole('heading',{name:'Giliran 2 dari 2'}).waitFor();
    assert.equal(await page.locator('audio[aria-label="Putar rekaman saya"]:visible').count(),0);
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
    console.log('R37 smoke kampus, reload, dua rekaman simulasi, hapus per giliran dan satu hasil lulus.');
  });
}
