import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';
import texts from '../src/ui/listening-texts.json' with {type:'json'};

export async function verify(site,url,mail){
  return withAccounts(url,mail,'belajar/listening/shuttle',async({device,go,login,logout})=>{
    const hp=await device(390),first='satu@example.test',second='dua@example.test';
    const ready='.listen-toggle:enabled',field='textarea[name=dictation]',submit='#answer [type=submit]';
    await login(hp,first,true);
    await hp.tap('.hero .cta'); await hp.tap('.audio-link');await hp.tap('[href="#belajar/listening/shuttle"]');
    await hp.waitForSelector(ready);await hp.selectOption('.listen-tools select','0.75');
    await hp.tap('[data-cue="2"]');await hp.waitForSelector('[data-cue="2"].speaking');await hp.tap(ready);
    await hp.tap('.read-side .cta');await hp.tap('[href="#latihan/dict-shuttle"]');await hp.tap('[data-training=learn]');
    await hp.waitForSelector(ready);
    await hp.context().setOffline(true);
    await hp.tap(ready);await hp.waitForFunction(()=>document.querySelector('audio').currentTime>.25);
    await hp.fill(field,'the bus');await hp.tap(submit);
    await hp.waitForSelector('.feedback.wrong');
    await hp.tap('.listen-evidence');await hp.waitForFunction(()=>!document.querySelector('audio').paused);
    await hp.tap(submit);await hp.waitForSelector(field+':enabled');
    const lines=texts.find(t=>t.slug==='shuttle').lines;
    await hp.fill(field,lines[1][1]);
    await hp.context().setOffline(false);
    await logout(hp);
    await login(hp,second,true);
    await go(hp,'latihan/dict-shuttle');await hp.waitForSelector('.session-mode');
    await go(hp,'belajar/listening/shuttle');await hp.waitForSelector(ready);
    assert.equal(await hp.inputValue('.listen-tools select'),'1');
    assert.equal(await hp.locator('audio').evaluate(a=>a.currentTime),0);
    await logout(hp);
    const pc=await device(1280);
    await login(pc,first,false);
    await go(pc,'belajar/listening/shuttle');await pc.waitForSelector(ready);
    assert.equal(await pc.inputValue('.listen-tools select'),'0.75');
    assert.ok(await pc.locator('audio').evaluate(a=>a.currentTime)>=7);
    await go(pc,'progres');await pc.click('[href="#latihan/dict-shuttle"]');
    await pc.waitForSelector(field);
    assert.equal(await pc.inputValue(field),lines[1][1]);
    for(const [,text] of lines.slice(1)){
      await pc.fill(field,text);await pc.click(submit);await pc.waitForSelector('.feedback.right');await pc.click(submit);
    }
    await pc.waitForSelector('.results');await logout(pc);
    await login(hp,first,false);await go(hp,'progres');await hp.waitForSelector('.exam-records a');
    assert.equal(await hp.locator('.exam-records a').count(),1);
    await hp.tap('.exam-records a');await hp.waitForSelector('.results');await hp.reload();await hp.waitForSelector('.results');
    assert.match(await hp.innerText('.finish'),/80%/);
    assert.equal(await hp.locator('.review .dict-compare').count(),5);
    console.log('Dua akun, dua perangkat emulasi, audio terbuffer saat offline, sinkron posisi, kecepatan, draf dan satu hasil lulus.');
  });
}
