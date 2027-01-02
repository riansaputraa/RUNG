import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';
import {empty,mergeProgress} from '../src/account/progress.mjs';
import {writingTask,writingTasks} from '../src/ui/writing-tasks.mjs';
import {writingSuggestions} from '../src/ui/writing-revisions.mjs';

const original='The list of quiet rooms are on the library website. Students can reserve them after class.';
const corrected=original.replace(' are ',' is ');
const finished='The list of quiet rooms is on the library website. Students can reserve them in order to study together.';

function verifyData(){
  const found=writingSuggestions(original);
  assert.equal(found.length,1);
  assert.deepEqual([found[0].before,found[0].after],['are','is']);
  assert.equal(writingSuggestions(corrected).length,0);
  assert.equal(writingSuggestions('More bus routes could connect remote areas. By contrast, walking paths help nearby residents.',[],'Esai')[0].after,'\n\nBy contrast,');
  assert.equal(new Set(writingTasks.map(x=>x.id)).size,10);
  assert.match(writingTask('ibt-email').criteria[1][1],/jam/);
  assert.match(writingTask('academic-chart').criteria[0][1],/pola/);
  assert.deepEqual(writingTask('academic-chart').chart.rows[1].slice(1),[160,145,120]);
  assert.equal(writingTask('general-letter').cues.length,3);
  const base=empty(),onPhone=empty(),onDesktop=empty();
  const item={kind:'writing',id:'same-attempt',pack:'paragraph',started:1,text:original,updated:10};
  base.learn.writing={drafts:{paragraph:item},history:[]};
  onPhone.learn.writing={drafts:{paragraph:{...item,text:corrected,updated:20}},history:[]};
  onDesktop.learn.writing={drafts:{},history:[{...item,time:30,text:finished}]};
  const combined=mergeProgress(base,onPhone,onDesktop);
  assert.deepEqual(combined.learn.writing.drafts,{});
  assert.equal(combined.learn.writing.history.length,1);
  assert.equal(combined.learn.writing.history[0].text,finished);
  assert.equal(mergeProgress(base,onDesktop,onDesktop).learn.writing.history.length,1);
  const duplicate=structuredClone(onDesktop);
  duplicate.learn.writing.history[0].time=40;
  assert.equal(mergeProgress(base,onDesktop,duplicate).learn.writing.history.length,1);
}

export async function verify(site,url,mail){
  verifyData();
  await withAccounts(url,mail,'bank/menulis/paragraph',async({device,go,login})=>{
    const phone=await device(390);
    const observations=[];
    phone.on('request',request=>{
      if(request.url().includes('/rpc/rung_observe'))observations.push(request.postData()||'');
    });
    await login(phone,'dua@example.test',true);
    await go(phone,'bank/paket');
    await phone.getByRole('link',{name:/Latihan menulis/}).click();
    await phone.getByRole('link',{name:/Paragraf tentang ruang belajar/}).click();
    const editor=phone.getByLabel('Tulisanmu');
    await editor.fill(original);
    await phone.getByRole('status').filter({hasText:'Draf tersimpan di perangkat'}).waitFor();
    await phone.reload();
    await editor.waitFor();
    assert.equal(await editor.inputValue(),original);

    await go(phone,'progres');
    await phone.getByText('Hasil latihan dan tryout akan muncul di sini.').waitFor();
    await go(phone,'bank/menulis/paragraph');
    await phone.getByRole('button',{name:'Tinjau tulisan'}).click();
    const suggestions=phone.locator('.writing-suggestion');
    assert.equal(await suggestions.count(),1);
    assert.match(await suggestions.first().innerText(),/Inti subjeknya “list”/);
    await phone.getByRole('button',{name:'Terima saran'}).click();
    assert.equal(await editor.inputValue(),corrected);
    await phone.getByRole('button',{name:'Bandingkan versi'}).click();
    assert.equal(await phone.locator('[data-writing-before]').innerText(),original);
    assert.equal(await phone.locator('[data-writing-after]').innerText(),corrected);
    assert.equal(await phone.locator('.writing-compare select').evaluate(select=>{
      const a=select.getBoundingClientRect(),b=select.closest('.writing-compare').getBoundingClientRect();
      return a.left>=b.left&&a.right<=b.right+1;
    }),true);
    await phone.getByRole('button',{name:'Batalkan tindakan terakhir'}).click();
    assert.equal(await editor.inputValue(),original);
    await phone.getByRole('button',{name:'Terima saran'}).click();
    await editor.fill(finished);
    const optional=suggestions.filter({hasText:'Pilihan kata'});
    await optional.getByRole('button',{name:'Tolak saran'}).click();
    assert.equal(await editor.inputValue(),finished);
    assert.equal(await suggestions.count(),0);
    await phone.getByRole('button',{name:'Batalkan tindakan terakhir'}).click();
    await optional.getByRole('button',{name:'Tolak saran'}).click();
    await phone.getByRole('checkbox',{name:/Ide utama/}).check();
    await go(phone,'akun');
    await phone.locator('.account-box [role=status]').filter({hasText:'Tersinkron di akun'}).waitFor();

    const desktop=await device(1280);
    await login(desktop,'dua@example.test',false);
    await go(desktop,'bank/menulis/paragraph');
    assert.equal(await desktop.getByLabel('Tulisanmu').inputValue(),finished);
    await desktop.getByRole('button',{name:'Tinjau tulisan'}).click();
    assert.equal(await desktop.locator('.writing-suggestion').count(),0);
    await desktop.getByRole('button',{name:'Selesaikan latihan'}).click();
    await desktop.getByRole('heading',{name:'Latihan menulis selesai'}).waitFor();
    assert.match(await desktop.locator('.writing-final').innerText(),/quiet rooms is/);
    const href=new URL(desktop.url()).hash;
    await desktop.reload();
    await desktop.getByRole('heading',{name:'Latihan menulis selesai'}).waitFor();
    await desktop.getByRole('link',{name:/Progres/}).last().click();
    const completed=desktop.locator('.progress a[href^="#progres/menulis/"]');
    await completed.waitFor();
    assert.equal(await completed.count(),1);
    assert.match(await completed.innerText(),/Tinjauan mandiri/);
    await go(desktop,'akun');
    await desktop.locator('.account-box [role=status]').filter({hasText:'Tersinkron di akun'}).waitFor();
    await phone.reload();
    await go(phone,'progres');
    await phone.locator('.progress a[href^="#progres/menulis/"]').waitFor();
    assert.equal(await phone.locator('.progress a[href^="#progres/menulis/"]').count(),1);
    assert.ok(observations.length>0);
    assert.doesNotMatch(observations.join('\n'),/quiet rooms|reserve them|library website/);

    const other=await device(390);
    await login(other,'satu@example.test',true);
    await go(other,href.slice(1));
    await other.getByRole('heading',{name:'Hasil menulis belum tersedia'}).waitFor();
    await go(other,'bank/menulis/paragraph');
    assert.equal(await other.getByLabel('Tulisanmu').inputValue(),'');
    const isolated=await other.evaluate(async()=>{
      const auth=Object.values(localStorage).flatMap(value=>{
        try{return [JSON.parse(value)]}catch{return []}
      }).find(value=>value?.access_token);
      const response=await fetch('/rest/v1/rung_progress?select=payload',{
        headers:{apikey:'sb_publishable_local_test',Authorization:'Bearer '+auth.access_token}
      });
      if(!response.ok)throw Error('Progress request failed: '+response.status);
      return response.text();
    });
    assert.doesNotMatch(isolated,/quiet rooms|reserve them/);

    for(const [id,text] of [['ibt-email','Tindakan'],['academic-chart','Overview'],['general-letter','Nada surat']]){
      await go(desktop,'bank/menulis/'+id);
      await desktop.getByText(text,{exact:true}).waitFor();
      for(const width of [320,390,757,1280]){
        await desktop.setViewportSize({width,height:844});
        for(const theme of ['light','dark']){
          await desktop.evaluate(t=>document.documentElement.dataset.theme=t,theme);
          assert.equal(await desktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,id+' '+width+' '+theme);
        }
      }
    }
    console.log('R36: 10 tugas, draf persis, terima/tolak/undo, satu hasil lintas browser, isolasi dan 24 tampilan lulus.');
  });
}
