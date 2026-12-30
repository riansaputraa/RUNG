import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
import {chromium} from 'playwright-core';

// Only the managed socket gateway is simulated. Forward the actual SQL trigger's
// payload through the SDK, never copy browser state between the two devices.
async function gateway(context){
  const listeners=new Map();
  await context.routeWebSocket('**/realtime/v1/websocket*',ws=>{
    ws.onClose(()=>listeners.delete(ws));
    ws.onMessage(raw=>{
      const packet=JSON.parse(raw.toString()),v2=Array.isArray(packet);
      const [join,ref,topic,event,data]=v2?packet:
        [packet.join_ref,packet.ref,packet.topic,packet.event,packet.payload];
      const send=(event,payload,id)=>ws.send(JSON.stringify(v2?[join,id,topic,event,payload]:
        {join_ref:join,ref:id,topic,event,payload}));
      if(event==='phx_join'){
        assert.equal(data.config.private,true);
        assert.match(topic,/^realtime:streak:[a-f0-9-]{36}$/);
        listeners.set(ws,{topic,send});
      }
      if(event==='phx_leave')listeners.delete(ws);
      if(ref)send('phx_reply',{status:'ok',response:{}},ref);
    });
  });
  return row=>{
    const targets=[...listeners.values()].filter(c=>c.topic==='realtime:'+row.topic);
    assert.equal(targets.length,1);
    for(const c of targets)c.send('broadcast',{type:'broadcast',event:row.event,payload:row.payload},null);
  };
}

export async function verify(site,url,mail,sql){
  const browser=await chromium.launch({channel:'chrome'});
  const setup={timezoneId:'Asia/Jakarta',reducedMotion:'reduce'};
  const desktop=await browser.newContext({...setup,viewport:{width:1280,height:850}});
  const mobile=await browser.newContext({...setup,viewport:{width:360,height:800},hasTouch:true});
  const errors=[];
  for(const c of [desktop,mobile])c.on('page',p=>p.on('pageerror',e=>errors.push(p.url()+' '+e.stack)));
  await gateway(desktop);
  const broadcast=await gateway(mobile);
  const main=await desktop.newPage(),phone=await mobile.newPage();
  const pw=randomBytes(18).toString('hex')+'!9aA';
  const button=(p,name)=>p.getByRole('button',{name,exact:true});
  const go=(p,hash)=>p.goto(url+'/#'+hash);
  const today='.day-grid time[aria-current=date]';
  async function jump(p,year,month){
    await p.locator('#month-title button').click();
    await p.selectOption('.month-picker select',String(month-1));
    await p.fill('.month-picker input',String(year));
    await button(p,'Buka').click();
  }
  async function calendar(p,year,month,size){
    const keys=await p.locator('.day-grid time').evaluateAll(days=>days.map(d=>[d.dateTime,d.textContent]));
    const ym=year+'-'+String(month).padStart(2,'0');
    assert.deepEqual(keys,Array.from({length:size},(_,i)=>[ym+'-'+String(i+1).padStart(2,'0'),String(i+1)]));
    const offset=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7;
    assert.equal(await p.locator('.day-grid time').first().evaluate(d=>Number(d.style.gridColumnStart)),offset+1);
    assert.equal(await p.locator('.week-rail span').count(),Math.ceil((offset+size)/7));
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  async function login(p,email,newUser=false){
    await go(p,'akun');
    await button(p,'Daftar akun').waitFor();
    if(newUser)await button(p,'Daftar akun').click();
    await p.fill('[type=email]',email);
    await p.fill('[name=password]',pw);
    if(newUser){
      await p.fill('[name=confirmation]',pw);
      await button(p,'Buat akun').click();
      await p.click('.code-option summary');
      await p.fill('[name=token]',await mail(email));
      await button(p,'Konfirmasi email').click();
    }else await button(p,'Masuk').click();
    await p.waitForURL('**/#beranda');
    await p.waitForSelector(today);
  }
  async function stats(p,active,run=active,best=run){
    await p.waitForSelector(today);
    const size=await p.evaluate(()=>{
      const d=new Date();
      return new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
    });
    await p.waitForFunction(([n,total])=>document.querySelectorAll('.day-grid time').length===total&&
      document.querySelectorAll('.day-grid .on').length===n,[active,size],{timeout:5500});
    assert.deepEqual(await p.locator('.streak-stats dd').allTextContents(),
      [run+' hari',best+' hari',active+' / '+size]);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  async function until(statement){
    for(let i=0;i<35;i++){
      const result=sql(statement);
      if(result)return result;
      await wait(150);
    }
    throw Error('Perubahan progres belum tersimpan');
  }
  const total=()=>Number(sql('select count(*) from realtime.messages'));
  async function notify(id){
    const row=JSON.parse(await until('select row_to_json(m) from realtime.messages m where id='+id));
    assert.equal(row.private,true);
    assert.equal(row.event,'activity');
    assert.deepEqual(Object.keys(row.payload),['revision']);
    broadcast(row);
    return row;
  }
  try{
    browser.contexts().forEach(c=>c.setDefaultTimeout(11000));
    const first='satu@example.test';
    await login(main,first,true);
    const tab=await desktop.newPage();
    await go(tab,'beranda');
    await login(phone,first);
    await stats(phone,0);
    await stats(tab,0);
    await go(main,'belajar/parts');
    await main.waitForSelector('[data-study="rate-lesson/known"]');
    assert.equal(total(),0);
    await main.click('[data-study="rate-lesson/known"]');
    await stats(tab,1);
    await stats(phone,0);
    const row=await notify(1);
    await stats(phone,1);
    assert.match(await phone.getAttribute(today,'aria-label'),/belajar materi/);
    let requests=0;
    phone.on('request',r=>{if(r.url().includes('/rest/v1/rung_progress'))requests++});
    broadcast(row);
    await wait(250);
    assert.equal(requests,0);
    await go(main,'beranda');
    await stats(main,1);
    await go(main,'belajar/parts');
    await main.click('[data-study="rate-lesson/known"]');
    await go(main,'beranda');
    await stats(main,1);
    console.log('Baca materi, dua tab, sesi HP terpisah dan notifikasi berulang lulus.');

    await go(main,'bank');
    await main.click('.drill-options summary');
    await main.fill('.drill-controls [name=count]','1');
    await main.click('[data-topic="forms"]');
    await main.locator('#answer .answer').first().click();
    await main.click('#answer button[type=submit]');
    await until("select 1 from rung_progress where payload#>'{learn,practiceDays}' is not null");
    assert.equal(total(),1);
    assert.doesNotMatch(await tab.getAttribute(today,'aria-label'),/latihan|menjawab/);
    await main.click('#answer button[type=submit]');
    await main.waitForSelector('.finish');
    await notify(2);
    await phone.waitForSelector(today+'[aria-label*="menyelesaikan latihan"]');
    await stats(phone,1);
    // Miss the next event while the phone is not watching its calendar.
    await phone.click('nav a[href="#bank"]');
    await phone.waitForSelector('.bank-modes');
    await go(main,'simulasi/reading');
    await main.click('[data-exam=begin]');
    await main.locator('.exam-question label').first().click();
    await main.locator('[data-exam=finish]').first().click();
    await button(main,'Ya, akhiri ujian').press('Enter');
    await main.waitForSelector('.exam-result');
    await until('select 1 from realtime.messages where id=3');
    await phone.click('nav a[href="#beranda"]');
    await phone.waitForSelector(today+'[aria-label*="latihan ujian"]');
    await phone.reload();
    await stats(phone,1);
    assert.match(await phone.getAttribute(today,'aria-label'),/latihan ujian, menyelesaikan latihan, belajar materi/);
    assert.equal(total(),3);
    console.log('Jawaban sementara, drilling selesai, Reading ITP, sambung ulang dan reload tetap satu hari.');

    const owner=sql("select id from auth.users where email='satu@example.test'");
    const session=uid=>sql("select id from auth.sessions where user_id='"+uid+"' order by created_at desc limit 1");
    const allowed=(sub,session_id,topic)=>sql(`begin; set local role authenticated;
      set local "request.jwt.claims"='${JSON.stringify({sub,session_id})}';
      set local "realtime.topic"='${topic}';
      select count(*) from realtime.messages; rollback;`);
    assert.equal(row.topic,'streak:'+owner);
    const sid=session(owner);
    assert.equal(allowed(owner,sid,row.topic),'3');
    assert.equal(allowed(owner,sid,'streak:another'),'0');
    assert.equal(allowed(owner,owner,row.topic),'0');
    assert.equal(sql("select has_table_privilege('anon','realtime.messages','select')"),'f');
    await go(main,'beranda');
    await stats(main,1);
    for(const p of [phone,main]){
      await jump(p,2023,12);
      await button(p,'Bulan berikutnya').click();
      await calendar(p,2024,1,31);
      await button(p,'Bulan sebelumnya').click();
      await calendar(p,2023,12,31);
      for(const [year,n] of [[1900,28],[2000,29],[2100,28],[2400,29],[2024,29]]){
        await jump(p,year,2);
        await calendar(p,year,2,n);
      }
      assert.equal(await p.locator(today).count(),0);
      await p.locator('#month-title button').click();
      await p.keyboard.press('Escape');
      assert.equal(await p.locator('.month-picker').count(),0);
    }
    // A delayed sync brings a real change to the selected month in this
    // disposable database. A future date must never light up the calendar.
    sql(`begin; set local role authenticated;
      set local "request.jwt.claims"='${JSON.stringify({sub:owner,session_id:sid})}';
      update public.rung_progress set revision=revision+1,
        payload=jsonb_set(payload,'{study,days}',(payload#>'{study,days}') ||
          '{"2024-02-29":["lesson/parts"],"2400-02-29":["lesson/parts"]}'::jsonb)
        where user_id='${owner}'; commit;`);
    await notify(4);
    await phone.waitForSelector('time.on[datetime="2024-02-29"]');
    assert.deepEqual(await phone.locator('.streak-stats dd').allTextContents(),['1 hari','1 hari','1 / 29']);
    await jump(phone,2400,2);
    assert.equal(await phone.locator('.day-grid time.future').count(),29);
    assert.equal(await phone.locator('.day-grid .on').count(),0);
    await button(phone,'Hari ini').click();
    await stats(phone,1);
    await phone.reload();
    await jump(phone,2024,2);
    await phone.waitForSelector('time.on[datetime="2024-02-29"]');
    await button(phone,'Hari ini').click();
    console.log('Kalender HP dan desktop, lintas tahun, kabisat, riwayat, waktu mendatang dan pembaruan bulan terbuka lulus.');
    await go(main,'akun');
    await main.locator('.account-box [role=status]').filter({hasText:'Tersinkron di akun'}).waitFor();
    const sessions=()=>Number(sql("select count(*) from auth.sessions where user_id='"+owner+"'"));
    assert.equal(sessions(),2);
    const logout=main.waitForResponse(r=>r.url().startsWith(url+'/auth/v1/logout')&&r.request().method()==='POST');
    await button(main,'Keluar dari akun').click();
    assert.ok((await logout).ok());
    await button(tab,'Daftar akun').waitFor();
    assert.equal(sessions(),1);
    await phone.reload();
    await stats(phone,1);
    assert.equal(await tab.locator('.day-grid').count(),0);
    await login(main,'dua@example.test',true);
    await stats(main,0);
    const other=sql("select id from auth.users where email='dua@example.test'");
    assert.equal(allowed(other,session(other),row.topic),'0');
    await main.reload();
    await stats(main,0);
    console.log('RLS pemilik, topik salah, sesi tidak aktif, logout lintas tab dan akun lain lulus.');

    // First two days end yesterday. Older history may fall in other months.
    const days=await main.evaluate(()=>[0,1,-1,-2,-29,...Array.from({length:34},(_,i)=>-50-i)].map(i=>dateKey(i-1)));
    const [before,after,...history]=days;
    const payload={learn:{dates:Object.fromEntries(history.map(k=>[k,1]))},study:{},drill:{}};
    sql(`insert into rung_progress(user_id,payload) values ('${other}','${JSON.stringify(payload)}')
      on conflict(user_id) do update set payload=excluded.payload,revision=rung_progress.revision+1`);
    // Reopen using yesterday as the clock's starting point, keeping auth valid.
    const midnight=new Date(after+'T00:00:00+07:00').getTime();
    const clockPage=await desktop.newPage();
    await clockPage.clock.install({time:new Date(midnight-60000)});
    await clockPage.clock.pauseAt(new Date(midnight-2000));
    await go(clockPage,'beranda');
    const inMonth=date=>history.filter(k=>k.slice(0,7)===date.slice(0,7)).length;
    await stats(clockPage,inMonth(before),2,34);
    assert.equal(await clockPage.getAttribute(today,'datetime'),before);
    await clockPage.clock.fastForward(2500);
    await clockPage.waitForSelector(today+'[datetime="'+after+'"]');
    await stats(clockPage,inMonth(after),0,34);
    await clockPage.clock.resume();
    console.log('Pergantian hari Jakarta, jeda sehari, riwayat lama dan rekor 34 hari lulus.');
    await go(main,'bank/sesi/ibt');
    await main.click('.guided .cta');
    for(const skill of ['Reading','Listening','Writing','Speaking']){
      const section=main.locator('.guided form');
      await section.locator('h2').filter({hasText:skill}).waitFor();
      if(['Reading','Listening'].includes(skill))await section.locator('input').fill('5');
      else await section.locator('textarea').last().fill('Evaluasi uji lokal');
      await stats(clockPage,inMonth(after),0,34);
      await main.click('.guided form .cta');
    }
    await main.waitForURL('**/#progres/*');
    await stats(clockPage,inMonth(after)+1,1,34);
    assert.deepEqual(errors,[]);
    console.log('Tryout terpandu hanya mengaktifkan hari ini setelah bagian terakhir.');
  }finally{await browser.close()}
}
