import assert from 'node:assert/strict';

// Continue with the second disposable account after one completed Simple present check.
export async function verifyGrammar(p){
  async function fit(){
    assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll(
      '.grammar-form,.grammar-form tr,.grammar-form th,.grammar-form td,.grammar-fix,.lesson-entry .grow'
    )].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.tagName+' '+n.className)),[]);
  }
  const ids=await p.evaluate(()=>lessons.filter(l=>l.topic==='Grammar').map(l=>l.id).sort());
  const open=selector=>p.viewportSize().width<720?p.tap(selector):p.press(selector,'Enter');
  const query=p.getByRole('searchbox',{name:'Cari materi atau rujukan'});
  const back=()=>open('.grammar-rule a[href="#belajar/grammar"]');
  async function read(id){
    await open('.lesson-entry [href="#belajar/'+id+'"]');
    await p.waitForSelector('.grammar-rule');
    assert.equal(await p.locator('.lesson-feedback a').getAttribute('href'),'#bank/bab/'+id);
    assert.equal(await p.locator('.grammar-rule a[href^="#kamus/cari/"]').count(),1);
    assert.equal(await p.locator('main form,main .answer').count(),0);
    await fit();
  }
  for(const width of [390,320,360,430,757,1280]){
    await p.setViewportSize({width,height:width<720?844:1024});
    for(const theme of ['dark','light']){
      if(await p.getAttribute('html','data-theme')!==theme)await open('header button[aria-label^="Mode "]');
      await p.waitForSelector('html[data-theme="'+theme+'"]');
      await open('nav [href="#belajar"]');
      await open('main .grammar-index');
      await p.waitForURL('**/#belajar/grammar');
      await p.getByRole('heading',{name:'Grammar Book',exact:true}).waitFor();
      await query.fill('');
      const entries=await p.locator('.lesson-entry a').evaluateAll(ns=>ns.map(n=>n.hash.split('/')[1]).sort());
      assert.deepEqual(entries,ids);
      await fit();
      await query.fill('simple present');
      await read('present');
      assert.equal(await p.locator('.study-article').evaluate(n=>getComputedStyle(n).colorScheme),theme);
      assert.equal(await p.locator('.grammar-form').evaluate(n=>parseInt(getComputedStyle(n).color.slice(4))>155),theme==='dark');
      assert.deepEqual(await p.locator('.grammar-form td strong').allTextContents(),
        ['She studies.','She does not study.','Does she study?']);
      await open('.lesson-feedback a');
      await p.waitForURL('**/#bank/bab/present');
      await open('.chapter-actions [href="#belajar/present"]');
      await p.waitForSelector('.grammar-rule');
      await back();
      await query.fill('Does she study?');
      await read('present');
      await open('.grammar-rule a[href="#kamus/cari/study"]');
      await p.waitForSelector('.wb-result');
      assert.equal(await p.inputValue('.wb-query input'),'study');
      await p.goBack();
      await p.waitForSelector('.grammar-rule');
      await back();
      if(width===320||width===1280){
        for(const id of ids){
          await read(id);
          assert.ok(await p.locator('.grammar-form').count());
          for(const form of await p.locator('.grammar-form').all()){
            assert.deepEqual(await form.locator('th').allTextContents(),['Positif','Negatif','Interogatif']);
            assert.equal((await form.locator('td span').allTextContents()).filter(Boolean).length,3);
          }
          assert.equal(await p.locator('.grammar-fix del').count(),1);
          if(id==='sentence'&&width===320&&theme==='dark'){
            await open('.sentence-tabs [href="#belajar/sentence/tanya"]');
            await p.waitForSelector('.sentence-tabs [href$="/tanya"][aria-current]');
            const pdf=await p.pdf({preferCSSPageSize:true,printBackground:true});
            assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,2);
          }
          await back();
        }
      }
      console.log('Grammar Book',width,theme,'indeks, contoh, Kamus, latihan dan kembali lulus');
    }
  }
  await open('nav [href="#progres"]');
  await p.waitForSelector('main a[href^="#hasil/"]');
  assert.equal(await p.locator('main a[href^="#hasil/"]').count(),1);
  await p.setViewportSize({width:390,height:844});
}
