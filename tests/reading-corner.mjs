import assert from 'node:assert/strict';
import {mergeProgress,empty} from '../src/account/progress.mjs';
import {readings,levels,kinds} from '../src/ui/readings.mjs';

function verifyContent(){
  const ids=new Set();
  for(const level of levels)for(const kind of kinds){
    const p=readings.find(item=>item.level===level&&item.kind===kind);
    assert.ok(p?.ref&&p.topic&&p.words&&p.readTime);
    if(kind===kinds[2])assert.match(p.source[1],/^https:\/\/([a-z]+\.)?(un\.org|nasa\.gov)\//);
    for(const [term,meaning] of p.terms)assert.ok(meaning&&p.passage.some(t=>t.toLowerCase().includes(term)),term);
    for(const q of p.questions){
      assert.ok(!ids.has(q.id)&&q.id.startsWith(p.id+'-')&&q.why&&q.prompt);
      ids.add(q.id);
      assert.equal(new Set(q.options).size,3);
      assert.ok(q.options[q.answer]&&q.evidence&&p.paragraphs[q.paragraph-1].includes(q.evidence));
    }
  }
  assert.equal(ids.size,36);
  for(const format of ['GT','Academic']){
    const types=new Set(readings.filter(p=>p.format===format).flatMap(p=>p.questions.map(q=>q.type)));
    for(const type of ['Fakta','Pendapat','Judul','Inferensi','Detail','Gagasan utama'])assert.ok(types.has(type));
  }
}

export async function readingCorner({p,route,wait,inspect,nav,toggle,progress}){
  verifyContent();
  const click=sel=>p.click(sel);
  const absent=async sel=>assert.equal(await p.locator(sel).count(),0,sel);
  const resume=async sel=>{await p.reload();await wait(sel)};
  const shot=async name=>{
    if(!process.env.R27_SHOTS)return;
    await p.evaluate(()=>scrollTo(0,0));
    await p.screenshot({path:'tmp/r27-'+name+'.png'});
  };
  await nav('belajar');await wait('.course-link');
  for(const w of [320,360,390,430,757,1280]){
    await p.setViewportSize({width:w,height:844});
    for(const theme of ['dark','light']){
      await toggle(theme);
      const [bar,tabs,btn]=await Promise.all(['.lesson-toolbar','.lesson-tabs','.course-link'].map(s=>p.locator(s).boundingBox()));
      assert.ok(Math.abs(btn.x+btn.width-bar.x-bar.width)<1&&btn.height>=44,w+' align');
      assert.ok(w<=757?btn.y>=tabs.y+tabs.height:Math.abs(btn.y+btn.height/2-tabs.y-tabs.height/2)<1,w+' row');
      const tops=await p.locator('.lesson-tabs a').evaluateAll(nodes=>nodes.map(n=>n.offsetTop));
      assert.equal(tops.length,5);assert.equal(new Set(tops).size,1,w+' tabs');
    }
  }
  await inspect('r27-belajar',true);
  await shot('learn');
  await p.press('.course-link','Enter');await wait('.course-levels');
  assert.match(await p.innerText('.course-focus'),/bab dikuasai/);
  await click('.course a[href="#belajar"]');
  await p.setViewportSize({width:390,height:844});await toggle('dark');
  await p.tap('.course-link');await wait('.course-focus');
  await click('.course a[href="#belajar"]');
  await p.tap('.reading-link[href="#belajar/reading"]');await wait('.read-card');await shot('shelf');
  for(const theme of ['dark','light']){
    await toggle(theme);
    const color=await p.locator('.read-tools .seg [aria-pressed=true]').evaluate(n=>getComputedStyle(n).color);
    assert.equal(color,'rgb(255, 255, 255)');
  }
  assert.equal(await p.locator('.read-card').count(),9);
  await p.selectOption('.read-tools select','Artikel');
  await p.getByRole('button',{name:'Lanjut',exact:true}).click();
  assert.equal(await p.locator('.read-card').count(),1);
  await p.selectOption('.read-tools select','Semua jenis');
  await click('.read-tools button');await inspect('r27-shelf',true);
  await click('[href="#belajar/reading/song"]');await wait('.read-body');await shot('article');
  await inspect('r27-reader',true);
  await absent('#answer,.results');
  await click('#line-2 button');await resume('#line-2[data-current=true]');
  await p.setViewportSize({width:320,height:844});await toggle('dark');await shot('small');
  const select=async()=>{
    await p.locator('#line-1 p').evaluate(n=>{
      const start=n.textContent.indexOf('by heart');
      window.getSelection().setBaseAndExtent(n.firstChild,start,n.firstChild,start+8);
    });
    await p.tap('.read-selection');await wait('.read-context');
    assert.match(await p.innerText('.read-context'),/di luar kepala/);
    assert.equal(await p.inputValue('.wb-query input'),'by heart');
    if(await p.locator('.read-context button').count())await click('.read-context button');
    await click('.read-context a[href="#kamus/mine"]');await wait('.read-citation');
  };
  await select();await shot('mine');
  await click('.read-citation a');await wait('#line-1[data-current=true]');
  await select();await resume('.read-citation');
  assert.equal(await p.locator('.read-citation').count(),1);
  assert.match(await p.innerText('.personal-card blockquote'),/school song by heart/);
  await inspect('r27-mine',true);
  await click('.read-citation a');await wait('#line-1[data-current=true]');
  await click('#line-3 button');await resume('#line-3[data-current=true]');
  await click('.read-side .small-btn');await wait('.read-side button:disabled');
  await click('.read-side .cta');await wait('.session-mode');await inspect('r27-intro',true);
  await click('[data-training=learn]');await wait('#answer');
  await click('.read-flag');await click('#answer label:nth-of-type(2)');await wait('.feedback.wrong .read-evidence');
  await absent('[data-countdown],#answer input:enabled');
  await resume('.feedback .read-evidence');
  await wait('.read-flag[aria-pressed=true]');await inspect('r27-feedback',true);await shot('feedback');
  const next=()=>click('#answer [type=submit]');
  await click('.read-evidence a');await wait('#line-3[data-current=true]');
  await nav('bank');await click('.bank-modes [href="#bank/paket"]');await click('.reading-link[href="#bank/reading"]');
  await wait('.read-flags');await absent('.drill-menu');
  await click('.read-tools .small-btn');assert.equal(await p.locator('.read-card').count(),1);
  await inspect('r27-bank',true);
  await click('[href="#latihan/read-song"]');await wait('.feedback.wrong');await next();
  for(const i of [2,1,1]){
    await p.locator('#answer label').nth(i).click();await wait('.feedback.right .read-evidence');await next();
  }
  await wait('.results');assert.match(await p.innerText('.finish'),/75%/);
  await resume('.results');assert.equal(await p.locator('.review .read-evidence').count(),4);
  await inspect('r27-results',true);
  await click('.finish a[href="#latihan/read-song"]');await click('[data-training=test]');await wait('[data-countdown]');
  await click('#answer label');await next();await resume('[data-countdown]');
  await inspect('r27-test',true);
  for(let i=1;i<4;i++){
    await absent('.feedback,.read-evidence,.lesson-link,.right,.wrong');
    await next();
  }
  await wait('.results');assert.match(await p.innerText('.finish'),/25%/);
  assert.equal(await p.locator('.review .incorrect').count(),3);
  await nav('progres');await resume('.exam-records');
  assert.equal(await p.locator('.exam-records a[href^="#hasil/"]').count(),2);
  assert.match(await p.innerText('.exam-records'),/Mode Belajar/);
  assert.match(await p.innerText('.exam-records'),/Mode Tes/);
  assert.equal(progress().learn.history.length,2);
  assert.ok(progress().learn.reading.song.done);
  assert.equal(progress().study.custom.length,1);
  await route('kamus/cari/by%20heart/reading/song/1','.read-context');
  await inspect('r27-lookup',true);
  await route('kamus/cari/song/reading/song/1','.read-context');
  const choice=p.locator('.wb-results [data-term="song" i]').first();
  const meaning=await choice.getAttribute('data-meaning');
  await choice.click();await wait('.read-citation');
  const entry=p.locator('article.personal-card').filter({hasText:meaning}).last();
  assert.match(await entry.innerText(),/Mila knows the school song by heart/);
  await entry.locator('.read-citation a').click();
  await wait('#line-1[data-current=true]');
  await click('.read-side a[href*="heart"]');await wait('.read-context');
  const cards=await p.evaluate(()=>{
    const c=rungUI.citation();
    study.saveReadingWord(c,'hafal di luar kepala');
    for(const slug of ['song','shelf'])study.saveReadingWord({term:'the',pack:rungUI.readingBySlug(slug),n:1,
      quote:rungUI.readingBySlug(slug).paragraphs[0][0]},'itu');
    return JSON.parse(account.store.getItem('rung.study.v1')).custom;
  });
  assert.equal(cards.length,4);
  assert.equal(cards.find(card=>card[0]==='the')[6].citations.length,2);
  const a=empty(),b=empty();
  a.study.custom=cards.slice(0,3);b.study.custom=cards.slice(1);
  assert.equal(mergeProgress(empty(),a,b).study.custom.length,4);
  console.log('9 bacaan, 36 soal, 18 kosakata, kutipan, posisi, penanda, 2 sesi dan sinkronisasi koleksi lulus');
}
