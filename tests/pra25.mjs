import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {verifyExam} from './itp.mjs';

export async function verify(site,url,mail){
  const browser=await chromium.launch({channel:'chrome'});
  const dir='tmp/pra25';
  await mkdir(dir,{recursive:true});
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
  p.setDefaultTimeout(10000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const btn=name=>p.getByRole('button',{name,exact:true});
  const go=async hash=>{await p.goto(url+'/#'+hash)};
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
  const capture=async name=>{await fit();await p.screenshot({path:dir+'/'+name+'.png'})};
  const pw=randomBytes(18).toString('hex')+'!9aA';
  const first='satu@example.test',second='dua@example.test';
  async function enter(email,signup){
    await btn('Daftar akun').waitFor();
    if(signup)await btn('Daftar akun').click();
    await p.fill('[type=email]',email);
    await p.fill('[name=password]',pw);
    if(signup){
      await p.fill('[name=confirmation]',pw);
      await btn('Buat akun').click();
      await p.click('.code-option summary');
      await p.fill('[name=token]',await mail(email));
      await btn('Konfirmasi email').click();
    }else await btn('Masuk').click();
    await p.waitForURL(url+'/#beranda');
    await p.locator('.hero').waitFor();
    assert.equal(await p.locator('.day-grid time').count(),await p.evaluate(()=>{
      const now=new Date();
      return new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
    }));
    assert.equal(await p.locator('.track-switch').count(),0);
    assert.deepEqual(await p.locator('nav a').allTextContents(),['Beranda','Belajar','Kamus','Bank Soal','Progres']);
  }
  async function exit(){
    await go('akun');
    await p.locator('.account-box [role=status]').filter({hasText:'Tersinkron di akun'}).waitFor();
    await btn('Keluar dari akun').click();
    await btn('Daftar akun').waitFor();
  }
  async function guided(exam,skill){
    await go('bank/sesi/'+exam+(skill?'/'+skill:''));
    await p.click('.guided .cta');
    const parts=skill?[skill]:exam==='ibt'?['reading','listening','writing','speaking']:['listening','reading','writing','speaking'];
    if(!skill){
      for(const id of parts){
        const section=p.locator('.guided form');
        await section.locator('h2').filter({hasText:new RegExp(id,'i')}).waitFor();
        await section.locator('[role=timer]').waitFor();
        assert.equal(await section.locator('.text-link,input[type=number]').count(),0);
        await section.locator('.cta').click();
      }
    }
    for(const [i,id] of parts.entries()){
      const section=p.locator('.guided form');
      await section.locator('h2').filter({hasText:new RegExp(id,'i')}).waitFor();
      const src=new URL(await section.locator('a').first().getAttribute('href'));
      assert.ok(['www.ets.org','takeielts.britishcouncil.org'].includes(src.hostname));
      if(['listening','reading'].includes(id))await section.locator('input').fill(String(10+i));
      else await section.locator('textarea').last().fill('Umpan balik uji '+id);
      if(!i&&!skill){
        await p.reload();
        await p.locator('.guided form').waitFor();
        assert.equal(await p.locator('.guided input').inputValue(),'10');
      }
      await p.click('.guided form .cta');
    }
    await p.waitForURL('**/#progres/*');
    await p.waitForSelector('.guided section');
    assert.equal(await p.locator('.guided section').count(),parts.length);
  }
  try{
    // Isolate the two session types so duplicate rows cannot hide behind a correct total.
    if(process.argv.includes('--history')){
      await go('bank');
      await enter(first,true);
      await p.click('nav a[href="#bank"]');
      await p.click('.drill-options summary');
      await p.fill('.drill-controls [name=count]','1');
      await p.tap('[data-topic="forms"]');
      await p.waitForSelector('#answer');
      const topic=await p.evaluate(()=>drillBank.topics.forms);
      await p.locator('#answer .answer').first().click();
      await p.waitForSelector('.feedback');
      await p.click('#answer button[type=submit]');
      await p.waitForSelector('.finish');
      await p.locator('.review[open] .review-reason').waitFor();
      await p.click('nav a[href="#bank"]');
      await p.click('.bank-modes [href="#bank/skill"]');
      await p.click('[href="#simulasi/reading"]');
      await p.click('[data-exam=begin]');
      await p.locator('.exam-question label').first().click();
      await p.locator('[data-exam=finish]').first().click();
      await p.getByRole('button',{name:'Ya, akhiri ujian'}).press('Enter');
      await p.waitForSelector('.exam-result');
      assert.equal(await p.locator('.exam-explain').count(),50);
      const checkRows=async()=>{
        const items=p.locator('.progress .item');
        await items.first().waitFor();
        assert.equal(await items.count(),2);
        const drill=items.filter({hasText:'Drilling'}).filter({hasText:topic});
        const reading=items.filter({hasText:'TOEFL ITP · Reading'});
        assert.equal(await drill.count(),1);
        assert.equal(await reading.count(),1);
        assert.match(await drill.innerText(),/Selesai[\s\S]*\d+%/);
        assert.match(await reading.innerText(),/Keterampilan[\s\S]*Selesai[\s\S]*\d+\/50 benar/);
      };
      await p.click('nav a[href="#progres"]');
      await checkRows();
      await p.reload();
      await checkRows();
      await exit();
      await enter(first,false);
      assert.equal(await p.locator('.day-grid .on').count(),1);
      assert.equal(await p.evaluate(()=>streak()),1);
      await go('review');
      await p.waitForURL('**/#progres');
      await checkRows();
      assert.deepEqual(errors,[]);
      console.log('Lulus · satu drilling',topic,'dan satu Reading ITP, masing-masing satu hasil setelah reload dan login ulang. Streak satu hari.');
      return;
    }
    for(const route of ['latihan/parts','admin','progres','kamus/bab/8','simulasi','belajar/parts','bank/sesi/ibt','review','drilling']){
      await go(route);
      await p.waitForURL('**/#akun');
      await btn('Daftar akun').waitFor();
      assert.equal(await p.locator('nav,.hero,.wb-reader,.exam-entry,#answer').count(),0);
    }
    await capture('login');
    await enter(first,true);
    assert.equal(await p.locator('.day-grid .on').count(),0);
    assert.equal(await p.evaluate(()=>drillBank.items.size),11000);
    console.log('Login wajib, daftar, Beranda, 11.000 ID');
    const widths=[360,390,600,757,918,1280];
    for(const width of widths){
      await p.setViewportSize({width,height:width===1280?1060:width>=600?1024:844});
      for(const theme of ['dark','light']){
        if(await p.getAttribute('html','data-theme')!==theme)await btn(theme==='dark'?'Mode gelap':'Mode terang').click();
        await go('beranda');
        await p.waitForSelector('.hero .cta');
        await p.evaluate(()=>document.fonts.ready);
        const calendar=await p.evaluate(()=>{
          const bounds=s=>document.querySelector(s).getBoundingClientRect();
          const art=bounds('.hero .scene'),hero=bounds('.hero');
          const days=[...document.querySelectorAll('.day-grid time')];
          return {
            artFillsCard:Math.abs(art.right-hero.right)<2&&Math.abs(art.bottom-hero.bottom)<2&&
              getComputedStyle(document.querySelector('.hero .scene')).backgroundSize==='cover',
            round:days.every(d=>Math.abs(d.offsetWidth-d.offsetHeight)<=1),
            today:days.find(d=>d.ariaCurrent==='date')?.getAttribute('datetime')===dateKey(),
            weeks:new Set(days.map(d=>d.offsetTop)).size,
            markers:document.querySelectorAll('.week-rail span').length,
            clearsNav:bounds('.streak-flame').bottom+scrollY<=document.documentElement.scrollHeight-(innerHeight-bounds('nav').top)
          };
        });
        assert.ok(calendar.artFillsCard&&calendar.round&&calendar.today,JSON.stringify(calendar));
        assert.equal(calendar.markers,calendar.weeks);
        if(width<=720)assert.ok(calendar.clearsNav);
        await capture(theme+width+'home');
        if(width===1280)await p.locator('.hero .cta').press('Enter');
        else await p.tap('.hero .cta');
        await p.waitForSelector('.lesson-entry');
        assert.equal(await p.locator('.lesson-entry').count(),await p.evaluate(()=>lessons.length));
        assert.doesNotMatch(await p.innerText('main'),/Latihan terkait|Kata hari ini|Review/);
        const groups=p.locator('.lesson-groups>section');
        const cards=await groups.evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
        assert.equal(cards.length,4);
        if(width>760){
          for(const [left,right] of [[cards[0],cards[1]],[cards[2],cards[3]]]){
            assert.equal(left.top,right.top);
            assert.equal(left.bottom,right.bottom);
            assert.ok(left.right<right.left);
          }
          assert.equal(cards[1].left,cards[3].left);
          assert.ok(cards[0].bottom<cards[2].top);
        }else{
          assert.ok(cards.every((card,i)=>card.left===cards[0].left&&(!i||card.top>cards[i-1].bottom)));
        }
        await capture(theme+width+'learn');
        const vocabulary=p.locator('.lesson-tabs a[href="#belajar/vocab"]');
        if(width===1280)await vocabulary.press('Enter');
        else await vocabulary.tap();
        await p.locator('.lesson-tabs a[href="#belajar/vocab"][aria-current]').waitFor();
        assert.equal(await groups.count(),1);
        assert.equal((await groups.boundingBox()).width,(await p.locator('.lesson-groups').boundingBox()).width);
        await fit();
        let start;
        for(const route of ['kamus','kamus/bab/1','kamus/mine']){
          await go(route);
          await p.locator('.wb-tabs [aria-current]').waitFor();
          await p.evaluate(()=>document.fonts.ready);
          await p.waitForFunction(route=>document.querySelector('.wb-tabs [aria-current]')?.hash.startsWith('#'+route.split('/').slice(0,2).join('/')),route);
          const boxes=await p.locator('.wb-tabs a').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
          if(!start)start=boxes;
          assert.deepEqual(boxes,start);
          await fit();
        }
        await go('bank');
        await p.waitForSelector('.bank-modes');
        assert.equal(await p.locator('.drill-topics button').count(),10);
        assert.doesNotMatch(await p.innerText('main'),/Buku kesalahan|Per submateri/i);
        await capture(theme+width+'bank');
      }
    }
    console.log(widths.length*2,'kombinasi tema dan layar, ilustrasi dan kalender Beranda, posisi tab Kamus identik');
    await go('belajar/parts');
    await p.fill('[data-study-note]','Catatan uji akun satu');
    await p.click('[data-study="rate-lesson/known"]');
    assert.doesNotMatch(await p.innerText('main'),/Latihan terkait|Buka Review/);
    await go('beranda');
    await p.waitForSelector('.day-grid .on');
    assert.equal(await p.locator('.day-grid .on').count(),1);
    assert.match(await p.getAttribute('.day-grid .on','aria-label'),/belajar materi/);
    assert.equal(await p.locator('.week-rail .earned').count(),1);
    assert.deepEqual(await p.locator('.streak-stats dd').allTextContents(),['1 hari','1 hari','1 / '+await p.locator('.day-grid time').count()]);
    assert.equal(await p.evaluate(()=>streak()),1);
    await go('bank/drill');
    await p.locator('.check-lesson>summary').click();
    await p.locator('.check-lesson a[href^="#latihan/cek-"]').first().click();
    await p.click('[data-training=learn]');
    for(let i=0;i<5;i++){
      await p.locator('#answer .answer').first().click();
      await p.waitForSelector('.feedback');
      await p.click('#answer button[type=submit]');
    }
    await p.waitForSelector('.finish');
    await go('bank/drill');
    await p.locator('.check-lesson>summary').click();
    await p.locator('.check-lesson a[href^="#bank/hafalan/"]').first().click();
    await p.waitForSelector('.study-card');
    await p.click('[data-study=flip]');
    await p.click('[data-study=remember]');
    await p.click('[data-study=undo]');
    await p.waitForSelector('[data-study=remember]');
    assert.ok(await p.locator('nav [href="#bank"][aria-current]').count());
    await go('review/kata');await p.waitForURL('**/#kamus');
    await go('review');await p.waitForURL('**/#progres');
    for(const old of ['kesalahan/aktif/semua/1','latihan/ulang-salah','drilling/topik','drilling/campuran','latihan/drill']){
      await go(old);
      await p.waitForURL('**/#'+(old.includes('salah')?'progres':'bank/drill'));
      assert.equal(await p.locator('#drill-settings,.mistake-list,[href^="#kesalahan"]').count(),0);
    }
    for(const topic of ['tense','']){
      await go('bank/drill');
      await p.locator('[data-topic="'+topic+'"]').press('Enter');
      await p.waitForSelector('#answer');
      const questions=await p.evaluate(()=>drilling.draft.order.map(id=>drillBank.items.get(id)));
      assert.equal(new Set(questions.map(q=>q.id)).size,10);
      assert.equal(new Set(questions.map(q=>q.topic)).size,topic?1:10);
      if(topic){
        assert.ok(questions.every(q=>q.topic===topic));
        await p.click('.session-title a');
        await p.waitForSelector('.drill-resume');
        p.once('dialog',dialog=>dialog.dismiss());
        await p.click('[data-topic="vocab"]');
        await p.click('.drill-resume a');
        await p.waitForSelector('#answer');
        assert.deepEqual(await p.evaluate(()=>drilling.draft.order),questions.map(q=>q.id));
      }
      for(const [i,q] of questions.entries()){
        await p.locator('#answer .answer').nth(i?q.answer:(q.answer+1)%q.options.length).click();
        await p.waitForSelector('.feedback');
        await p.click('#answer button[type=submit]');
      }
      await p.waitForSelector('.finish');
      assert.equal(await p.locator('.review[open] .incorrect').count(),1);
      assert.equal(await p.locator('.review[open] .correct').count(),9);
      assert.deepEqual(await p.locator('.review[open] .review-reason').allTextContents(),questions.map(q=>q.why));
      await p.reload();
      await p.waitForSelector('.finish');
      assert.equal(await p.locator('.review[open]').count(),10);
      await fit();
    }
    console.log('Submateri dan campuran sekali klik, draf terlindungi, pembahasan 20 jawaban lulus.');
    await go('bank/skill/itp');
    assert.equal(await p.locator('.bank .item').count(),3);
    assert.doesNotMatch(await p.innerText('.bank .list'),/Speaking/);
    await p.click('[href="#simulasi/structure"]');
    await p.click('[data-exam=begin]');
    await p.locator('.exam-question label').first().click();
    await p.click('[data-exam=finish]');await p.click('[data-exam=confirm]');
    await p.waitForSelector('.exam-result');
    assert.equal(await p.locator('.exam-explain').count(),40);
    await guided('ibt','speaking');
    await guided('ielts','writing');
    await guided('ibt');
    await guided('ielts');
    await go('progres');await p.waitForSelector('.progress .item');
    await capture('progres');
    assert.equal(await p.locator('.progress .item').count(),8);
    await exit();await enter(second,true);
    assert.equal(await p.locator('.day-grid .on').count(),0);
    await go('progres');await p.waitForSelector('.progress');
    assert.equal(await p.locator('.progress .item').count(),0);
    await exit();await enter(first,false);
    await go('progres');await p.waitForSelector('.progress .item');
    assert.equal(await p.locator('.progress .item').count(),8);
    await go('belajar/parts');
    assert.equal(await p.inputValue('[data-study-note]'),'Catatan uji akun satu');
    console.log('Dua akun terpisah, 8 sesi dan catatan pulih setelah masuk lagi.');
    await p.goto('about:blank');
    await verifyExam(p,{base:url+'/',mobile:false});
    assert.deepEqual(errors,[]);
    console.log('Simulasi ITP lengkap lulus, 140 jawaban.');
  }catch(e){
    console.log(p.url().split('#').pop(),(await p.innerText('main',{timeout:1000}).catch(()=>'' )).slice(0,270));
    await p.screenshot({path:dir+'/gagal.png'}).catch(()=>{});
    throw e;
  }finally{await browser.close()}
}
