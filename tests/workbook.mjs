import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
const base=process.env.QA_URL||'http://127.0.0.1:4173/';
async function check(width) {
  const mobile=width<600;
  const p=await browser.newPage({viewport:{width,height:mobile?800:860},isMobile:mobile,hasTouch:mobile});
  const errors=[],loads=[],phrases=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.url().endsWith('/wordnet-ind.json'))loads.push(r.url())});
  p.on('request',r=>{if(r.url().endsWith('/collocations.json'))phrases.push(r.url())});
  p.setDefaultTimeout(30000);
  const go=hash=>p.goto(new URL('#'+hash,base).href);
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
  const papers=p.locator('.wb-sheets .wb-paper');
  const term=p.locator('.study-term h2');
  const title=p.locator('.wb-reader .wb-title h2');
  await go('kamus/bab');
  assert.equal(await title.innerText(),'In the bathroom');
  const summary=await p.evaluate(()=>workbook.chapters.map(c=>({
    counts:c.groups.map(g=>g.length),
    complete:c.groups.every((g,i)=>g.every(w=>w.id && w.forms.length===(i===0?4:1) && w.forms.every(([en,ipa])=>en&&ipa&&!/[?\uFFFD]/.test(ipa)))),
    unique:new Set(c.words.map(w=>w.key)).size
  })));
  assert.equal(summary.length,200);
  assert.deepEqual(await p.locator('#wb-chapter optgroup').evaluateAll(rows=>rows.map(r=>r.children.length)),[40,40,40,40,40]);
  assert.deepEqual(await p.evaluate(()=>workbook.chapters.flatMap(c=>c.words).find(w=>w.en==='wag a tail').forms.map(f=>f[0])),
    ['wag a tail','wagged a tail','wagged a tail','wagging a tail']);
  for(const chapter of summary)assert.deepEqual(chapter,{counts:[10,5,5,5],complete:true,unique:25});
  const bath=p.locator('.wb-group tbody tr').filter({hasText:'mandi berendam'});
  assert.deepEqual(await bath.locator('[lang=en]').allTextContents(),['take a bath','took a bath','taken a bath','taking a bath']);
  await p.check('#wb-hide');
  assert.equal(await p.locator('.wb-id').first().isVisible(),false);
  await p.uncheck('#wb-hide');
  await fit();
  await p.click('a[aria-label="Bab berikutnya"]');
  await p.waitForURL('**/#kamus/bab/2');
  await p.selectOption('#wb-chapter','10');
  await title.filter({hasText:'At the market'}).waitFor();
  await p.click('a[aria-label="Bab berikutnya"]');
  await p.waitForURL('**/#kamus/bab/51');
  await title.filter({hasText:'At the sink'}).waitFor();
  assert.equal(await title.innerText(),'At the sink');
  await p.selectOption('#wb-chapter','8');
  await p.waitForURL('**/#kamus/bab/8');
  const read=p.locator('.wb-group tbody tr').filter({hasText:'membaca'});
  assert.deepEqual(await read.locator('i').allTextContents(),['/ɹid/','/ɹɛd/','/ɹɛd/','/ˈɹidɪŋ/']);
  await read.locator('button').click();
  assert.equal(await term.innerText(),'read');
  assert.equal(await p.locator('.study-card h3').count(),0);
  await p.click('[data-study=flip]');
  assert.equal(await p.locator('.study-card h3').innerText(),'membaca');
  assert.equal(await p.locator('.wb-forms span').count(),4);
  await p.click('[data-study=again]');
  await p.reload();
  assert.equal(await term.innerText(),'write');
  await p.click('[data-study=flip]');
  await p.click('[data-study=remember]');
  await go('review');
  await p.click('[href="#review/kata"]');
  assert.equal(await term.innerText(),'read');
  await go('kamus/bab');
  await p.locator('.wb-counter').filter({hasText:'1 dari 25'}).waitFor();
  await p.click('.wb-toolbar button');
  assert.equal(await term.innerText(),'listen');
  await go('kamus/semua/cetak/semua');
  await p.waitForURL('**/#kamus/cetak');
  await papers.nth(199).waitFor();
  assert.equal(await p.locator('.wb-preview .wb-tabs').count(),0);
  assert.deepEqual(await papers.evaluateAll(rows=>rows.map(c=>c.querySelector('.wb-mast span').textContent)),
    ['Pre-basic','Basic','Intermediate','Upper-intermediate','Advanced'].flatMap(s=>Array(40).fill(s+' Vocabulary')));
  assert.equal(loads.length,0);
  await fit();
  for(const [mono,name] of [[false,'warna'],[true,'hitam-putih']]){
    if(mono)await p.check('.wb-options [name=mono]');
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await papers.count(),200);
    assert.equal(await p.locator('.wb-sheets.mono').count(),Number(mono));
    await p.emulateMedia({media:'print'});
    const bad=await papers.evaluateAll(sheets=>sheets.flatMap((s,i)=>{
      const {bottom}=s.getBoundingClientRect();
      const foot=s.querySelector('.wb-foot').getBoundingClientRect();
      const tables=[...s.querySelectorAll('table')];
      const invalid=s.scrollHeight>s.clientHeight+1 || foot.bottom>bottom ||
        tables.length!==4 || tables.some((t,k)=>t.tBodies[0].rows.length!==[10,5,5,5][k] ||
         t.getBoundingClientRect().bottom>foot.top+1 || t.scrollWidth>t.clientWidth+1) ||
        s.querySelectorAll('td i').length!==55;
      return invalid?[i+1]:[];
    }));
    assert.deepEqual(bad,[]);
    if(!mobile&&process.argv.includes('--pdf')){
      await mkdir('output/pdf',{recursive:true});
      await p.pdf({path:`output/pdf/RUNG-Vocabulary-200-bab-${name}.pdf`,preferCSSPageSize:true,printBackground:true});
    }
    await p.emulateMedia({media:'screen'});
  }
  await p.selectOption('.wb-options #wb-chapter','50');
  assert.equal(await papers.count(),1);
  assert.equal(await papers.locator('h2').innerText(),'Academic writing');
  await p.selectOption('.wb-options [name=range]','seri');
  assert.equal(await papers.count(),40);
  assert.equal(phrases.length,0);
  await go('kamus');
  await p.locator('.wb-result').first().waitFor();
  const audit=await p.evaluate(async()=>{
    const {search,stats,suggest}=await wordLookup.index();
    const missing=[],unique=new Set();
    let checks=0;
    const normalize=s=>s.toLowerCase().replaceAll('’',"'");
    function check(en,id,forms=[]){
      unique.add(normalize(en)+'|'+normalize(id));
      for(const query of new Set([en,id,...forms])){
        const found=search(query,'',[],true).hits;
        if(!found.some(({row})=>row.source==='RUNG'&&row.en.includes(en)&&row.id.includes(id)))missing.push({query,en,id});
        checks++;
      }
    }
    for(const d of vocabDecks)for(const [en,,id] of d.cards)check(en,id);
    for(const c of workbook.chapters)for(const w of c.words)check(w.en,w.id,w.forms.map(f=>f[0]));
    for(const scene of drillScenes)for(const {role,verb,object,who,meaning,what} of scene.events){
      check(role,who);
      check(verb,meaning);
      check(object.replace(/^(a|an|the) /,''),what,[object]);
      check(verb+' '+object,meaning+' '+what);
    }
    for(const l of lessons)for(const [en,id] of l.examples)check(en,id);
    const tokens=new Set([...lessons.flatMap(l=>l.examples.map(r=>r[0])),...vocabDecks.flatMap(d=>d.cards.map(r=>r[3]))].flatMap(e=>e.toLowerCase().match(/[\p{L}'\u2019-]+/gu)));
    return {missing:missing.slice(0,10),missingCount:missing.length,unique:unique.size,stats,checks,
      vocab:vocabDecks.flatMap(d=>d.cards).length,scenes:drillScenes.flatMap(d=>d.events).length,
      tokens:tokens.size,other:[...tokens].filter(w=>w!=='lina'&&!search(w,'',[],true).exact),tips:suggest('helo')};
  });
  assert.deepEqual(audit.missing,[]);
  assert.deepEqual(audit.other,[]); // Lina is a person's name.
  assert.equal(audit.vocab,100);
  assert.equal(audit.scenes,100);
  assert.ok(audit.stats.english>=250000 && audit.stats.forms>30000 && audit.stats.collocations>177000);
  assert.equal(audit.tips[0],'hello');
  console.log(audit.stats,audit.checks,'pemeriksaan pencarian materi');
  const ask=async q=>{
    await p.fill('.wb-query input',q);
    await p.press('.wb-query input','Enter');
  };
  for(const [q,en,meaning] of [['went','go','pergi'],['is','be','adalah'],['hello','hello','halo'],
    ['because','because','karena'],['feedback','feedback','masukan'],['children','child','anak'],
    ['ran out of','run out of','kehabisan'],['broke the ice','break the ice','mencairkan suasana'],
    ['sudah berpakaian','dressed','sudah berpakaian'],['smartphone','smartphone','ponsel pintar']]){
    await ask(q);
    assert.equal(await p.locator('.wb-result [data-term]').first().getAttribute('data-term'),en,q);
    assert.ok((await p.locator('.wb-result strong').first().innerText()).includes(meaning),q);
  }
  await ask('bank');
  assert.deepEqual(await p.locator('.wb-result strong').allInnerTexts(),['bank','tepi sungai']);
  assert.match(await p.locator('.wb-example').last().innerText(),/tepi sungai/);
  for(const [q,id,forms] of [['lied','berbohong',['lie','lied','lied','lying']],
    ['lain','berbaring',['lie','lay','lain','lying']]]){
    await ask(q);
    const first=p.locator('.wb-result').first();
    assert.equal(await first.locator('strong').innerText(),id);
    assert.deepEqual(await first.locator('.wb-variants b').allTextContents(),forms);
  }
  await p.click('[data-example="personal experience"]');
  await p.selectOption('.wb-query select','Kolokasi');
  for(const q of ['personal experience','pengalaman pribadi']){
    await ask(q);
    const card=p.locator('.wb-result').first();
    assert.equal(await card.locator('[data-term]').getAttribute('data-term'),'personal experience');
    assert.equal(await card.locator('strong').innerText(),'pengalaman pribadi');
    assert.match(await card.locator('small').innerText(),/Wikimedia.*WikiMatrix.*ParaCrawl/);
    assert.match(await card.locator('.wb-evidence').innerText(),/Padanan otomatis/);
    await fit();
  }
  await ask('personal experence');
  await p.click('[data-fix="personal experience"]');
  await ask('customer ');
  await p.locator('[data-step="1"]').click();
  assert.match(await p.locator('.wb-dict [role=status]').innerText(),/^21/);
  await p.selectOption('.wb-query select','');
  await ask('recieve');
  await p.click('[data-fix=receive]');
  assert.equal(await p.inputValue('.wb-query input'),'receive');
  await ask('went');
  assert.equal(await p.locator('.wb-result').count(),1);
  assert.deepEqual(await p.locator('.wb-result').first().locator('.wb-variants b').allTextContents(),['go','went','gone','going']);
  await p.click('[data-more]');
  assert.ok(await p.locator('.wb-result').count()>1);
  await ask('break the ice');
  assert.match(await p.locator('.wb-result').first().innerText(),/B2/);
  assert.match(await p.locator('.wb-example').first().innerText(),/Permainan singkat/);
  await fit();
  await p.click('[data-example=towel]');
  await p.selectOption('.wb-query select','Verb');
  await p.locator('.wb-result strong').filter({hasText:'mengelap'}).first().waitFor();
  await p.click('[data-example="sikat gigi"]');
  await p.locator('.wb-result h3').filter({hasText:'toothbrush'}).first().waitFor();
  await fit();
  assert.equal(loads.length,1);
  assert.equal(phrases.length,1);
  await p.locator('[data-term=toothbrush]').first().click();
  await p.locator('#study-create [name=en]').waitFor();
  assert.equal(await p.inputValue('#study-create [name=meaning]'),'sikat gigi');
  await p.click('#study-create button');
  assert.equal(await p.locator('.v-personal .v-english').innerText(),'toothbrush');
  await go('kamus');
  await p.locator('.wb-result').first().waitFor();
  await ask('toothbrush');
  assert.match(await p.locator('.wb-result').first().innerText(),/Pribadi/);
  assert.equal(phrases.length,1);
  await fit();
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`Lulus ${width}px · 200 bab, 5.000 entri, 11.000 pelafalan, hafalan, Review, kamus, kartu dan cetak.`);
}
try{for(const width of [360,1280])await check(width)}finally{await browser.close()}
