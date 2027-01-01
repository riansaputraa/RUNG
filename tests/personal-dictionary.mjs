import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {withAccounts} from './reading-account.mjs';
import {readingBySlug} from '../src/ui/readings.mjs';
import {wordGroups} from '../src/ui/word-senses.mjs';
import {empty,mergeProgress} from '../src/account/progress.mjs';

export async function verify(site,url,mail){
  await withAccounts(url,mail,'kamus/mine',async({device,go,login,logout})=>{
    const phone=await device(390);
    const first='satu@example.test',second='dua@example.test';
    await login(phone,first,true);
    await go(phone,'kamus/mine');
    await phone.locator('.personal-page').waitFor();
    async function add(meaning,folder){
      const form=phone.locator('#study-create');
      if(!await form.isVisible())await phone.getByText('Tambah kata sendiri',{exact:true}).click();
      await form.locator('[name=en]').fill('bank');
      await form.locator('[name=meaning]').fill(meaning);
      await form.locator('[name=folder]').fill(folder);
      await form.locator('[name=note]').fill('Catatan '+meaning);
      await form.getByRole('button',{name:'Simpan kata'}).click();
      await phone.getByText('Kata tersimpan.',{exact:true}).waitFor();
    }
    await add('lembaga keuangan','Ekonomi');
    await add('tepi sungai','Geografi');
    const card=phone.locator('article.personal-card');
    assert.equal(await card.count(),2);
    const keys=await phone.evaluate(()=>study.personalLibrary().flatMap(row=>row.keys));
    assert.equal(new Set(keys).size,2);
    await card.filter({hasText:'tepi sungai'}).getByRole('button',{name:'Sunting makna'}).click();
    await phone.locator('#edit-personal-word [name=example]').fill('We walked along the river bank.');
    await phone.locator('#edit-personal-word button[type=submit]').click();
    await phone.getByText('We walked along the river bank.').waitFor();
    assert.deepEqual(await phone.evaluate(()=>study.personalLibrary().flatMap(row=>row.keys)),keys);
    const song=readingBySlug('song');
    await go(phone,'kamus/cari/by%20heart/reading/song/1/1');
    await phone.getByRole('button',{name:'Simpan ke Kata saya',exact:true}).click();
    await phone.waitForFunction(()=>study.personalLibrary().some(row=>row.word==='by heart'&&row.sources.length===1)).catch(async error=>{
      console.log(await phone.locator('.read-context').innerText(),await phone.evaluate(()=>study.personalLibrary()));
      throw error;
    });
    await phone.locator('.read-context a[href="#kamus/mine"]').click();
    await card.filter({hasText:'by heart'}).getByText(/Paragraf 1/).waitFor();
    const downloaded=phone.waitForEvent('download');
    await phone.getByRole('button',{name:'Ekspor JSON'}).click();
    const file=JSON.parse(await readFile(await (await downloaded).path(),'utf8'));
    const original=file.rows.find(row=>row.word==='by heart');
    original.reviews=[{level:2,due:'2027-01-07'}];
    const citation={slug:'song',paragraph:1,quote:song.paragraphs[0][1]};
    original.sources.push(citation);
    file.rows.push({...file.rows[0],word:'',meaning:'broken'});
    await phone.getByLabel('Impor JSON').setInputFiles({name:'import.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))});
    await phone.getByText(/Duplikat, gabungkan kutipan/).first().waitFor();
    await phone.getByText(/Kata dan arti wajib diisi/).waitFor();
    await phone.getByRole('button',{name:'Simpan impor'}).click();
    await card.filter({hasText:'by heart'}).getByText('Kutipan · 2',{exact:true}).waitFor();
    assert.equal(await card.count(),3);
    await phone.locator('.personal-tools select').selectOption('Geografi');
    assert.equal(await card.count(),1);
    await phone.locator('.personal-tools select').selectOption('');
    for(const width of [320,390,757,1280]){
      await phone.setViewportSize({width,height:844});
      for(const theme of ['light','dark']){
        await phone.evaluate(t=>document.documentElement.dataset.theme=t,theme);
        assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      }
    }
    await logout(phone);
    await login(phone,second,true);
    await go(phone,'kamus/mine');await phone.locator('.personal-page').waitFor();
    assert.equal(await card.count(),0);
    await phone.getByLabel('Impor JSON').setInputFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))});
    await phone.getByRole('button',{name:'Simpan impor'}).click();
    await phone.getByText('Impor selesai.',{exact:true}).waitFor();
    assert.equal(await card.count(),3);
    assert.equal(await phone.evaluate(()=>study.personalLibrary().find(row=>row.word==='by heart').reviews[0]?.level),2);
    const pc=await device(1280);
    await login(pc,first,false);
    await go(pc,'kamus/mine');
    await pc.getByText('Kutipan · 2',{exact:true}).waitFor();
    assert.equal(await pc.locator('article.personal-card').count(),3);
    const legacy=['bank','Noun','lembaga keuangan','',''];
    assert.equal(wordGroups([legacy],{'mine/bank':{level:2,due:'2027-01-02'}})[0].reviews[0].level,2);
    const base=empty(),mine=empty(),remote=empty();
    const make=citations=>['by heart','Reading Corner','di luar kepala','','',null,{key:'sense/test',citations}];
    mine.study.custom=[make([original.sources[0]])];remote.study.custom=[make([citation])];
    assert.equal(wordGroups(mergeProgress(base,mine,remote).study.custom)[0].sources.length,2);
    console.log('R32: makna ganda, edit ID stabil, folder, kutipan, impor duplikat, dua akun dan tata letak lulus.');
  });
}
