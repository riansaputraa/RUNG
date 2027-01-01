import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';
import {createClient} from '@supabase/supabase-js';

export async function verify(site,url,mail){
  await withAccounts(url,mail,'laporan',async({device,go,login,logout})=>{
    const p=await device(390);
    await login(p,'dua@example.test',true);
    await go(p,'belajar/parts');await p.fill('[data-study-note=parts]','CATATAN PRIBADI R33');
    await go(p,'kamus/cari/borrow');await p.locator('.wb-results [data-report]').first().click();
    const draft=p.locator('.wb-report');
    await draft.locator('textarea').fill('Perlu cek perbedaan borrow dan lend.');
    let failed=false,denyRead=false,receiptId;
    const transport='**/rest/v1/rung_reports*';
    await p.route(transport,async route=>{
      const method=route.request().method();
      if(method==='POST'&&!failed){
        const payload=route.request().postDataJSON();
        receiptId=payload.id;
        assert.equal(payload.kind,'dictionary-sense');
        assert.doesNotMatch(JSON.stringify(payload),/CATATAN PRIBADI/);
        const result=await route.fetch();assert.equal(result.status(),201);
        failed=true;denyRead=true;
        return route.abort();
      }
      if(method==='GET'&&denyRead)return route.fulfill({status:400,json:{message:'Pemeriksaan sementara gagal'}});
      return route.continue();
    });
    await draft.getByRole('button',{name:'Kirim laporan'}).click();
    await draft.getByRole('button',{name:'Coba lagi'}).waitFor();
    denyRead=false;
    await draft.getByRole('button',{name:'Coba lagi'}).click();
    await draft.getByText(new RegExp(receiptId)).waitFor();
    await draft.getByRole('link',{name:'Lihat status laporan'}).click();
    await p.locator('.report-number').waitFor();
    assert.equal(await p.locator('article.report-card').count(),1);

    await go(p,'belajar/listening/parcel');
    await p.locator('.listen-player audio').waitFor({state:'attached'});
    await p.locator('.listen-player audio').evaluate(audio=>audio.currentTime=4);
    await p.getByRole('button',{name:'Laporkan audio',exact:true}).click();
    assert.equal(await p.inputValue('dialog [name=seconds]'),'4');
    await p.fill('dialog [name=seconds]','6');
    await p.fill('dialog textarea','Audio terputus di tengah.');
    await p.getByRole('button',{name:'Kirim laporan'}).click();
    await p.getByRole('button',{name:'Lanjut belajar'}).click();
    await p.locator('.audio-lesson').waitFor();
    await go(p,'latihan/read-song');await p.click('[data-training=test]');
    await p.locator('#answer label').first().click();
    const saved=await p.locator('#answer input:checked').inputValue();
    await p.getByRole('button',{name:'Laporkan soal',exact:true}).click();
    assert.equal(await p.locator('dialog .feedback,dialog input[name=option]').count(),0);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#answer input:checked').inputValue(),saved);

    const other=await device(390);await login(other,'tiga@example.test',true);
    const token=await other.evaluate(()=>Object.entries(localStorage).map(([k,v])=>{try{return JSON.parse(v)}catch{}}).find(v=>v?.access_token)?.access_token);
    const api=createClient(url,'sb_publishable_local_test',{auth:{persistSession:false},global:{headers:{Authorization:'Bearer '+token}}});
    const result=await api.from('rung_reports').select('id').eq('id',receiptId);
    assert.ifError(result.error);assert.deepEqual(result.data,[]);
    const changed=await api.from('rung_reports').update({status:'resolved'}).eq('id',receiptId).select();
    assert.ok(changed.error||changed.data.length===0);
    await go(other,'laporan');await other.getByText('Belum ada laporan untuk pilihan ini.').waitFor();

    const admin=await device(1280);await login(admin,'satu@example.test',true);
    await go(admin,'laporan/kelola');
    const row=admin.locator('article.report-card').filter({hasText:receiptId});
    await row.locator('select').selectOption('details');
    await row.locator('[name=group]').fill('makna-borrow');
    await row.locator('[name=message]').fill('Bisa beri contoh kalimat yang dimaksud?');
    await row.getByRole('button',{name:'Simpan penanganan'}).click();
    await row.getByText('Perubahan disimpan.').waitFor();
    await row.locator('select').selectOption('resolved');
    await row.locator('[name=message]').fill('Terjemahan sudah diperiksa.');
    await row.getByRole('button',{name:'Simpan penanganan'}).click();
    await row.getByText('Perubahan disimpan.').waitFor();
    await go(p,'laporan');
    await p.getByText(/Terjemahan sudah diperiksa/).waitFor();
    assert.equal(await p.locator('article.report-card').count(),2);
    await go(p,'belajar/parts');
    for(const width of [320,390,757,1280]){
      await p.setViewportSize({width,height:844});
      for(const theme of ['light','dark']){
        await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);
        await p.getByRole('button',{name:'Laporkan halaman',exact:true}).click();
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
        await p.getByRole('button',{name:'Tutup laporan',exact:true}).click();
        await p.locator('dialog[open]').waitFor({state:'hidden'});
      }
    }
    console.log('R33: arti, audio 6 detik, retry satu laporan, tes tetap berjalan, RLS, pengelola dan dua tema lulus.');
  });
}
