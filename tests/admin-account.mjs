import assert from 'node:assert/strict';
import {withAccounts} from './reading-account.mjs';
import {template} from '../src/content/model.mjs';

export async function verify(site,url,mail){
  await withAccounts(url,mail,'admin',async({device,go,login})=>{
    const student=await device(390);
    const anonymous=await student.request.post(url+'/rest/v1/rpc/rung_admin_dashboard',{
      headers:{apikey:'sb_publishable_local_test'},data:{p_days:30,p_topic:'',p_track:''}
    });
    assert.ok([401,403].includes(anonymous.status()));
    await login(student,'dua@example.test',true);
    await go(student,'admin');
    await student.getByText('Akses pengelola diperlukan').waitFor();
    await go(student,'admin/konten');
    assert.equal(await student.locator('#editor-view').count(),0);
    const denied=await student.evaluate(async()=>{
      const replies=[];
      for(const [rpc,params] of [
        ['rung_admin_dashboard',{p_days:30,p_topic:'',p_track:''}],
        ['rung_admin_reviews',undefined],
        ['rung_admin_publish_sense',{p_review:crypto.randomUUID(),p_replacement:'ditolak',p_expected:0}]
      ]){
        try{await rungAccount.admin(rpc,params);replies.push('accepted')}
        catch(e){replies.push(e.message)}
      }
      return replies;
    });
    assert.deepEqual(denied,['EDITOR_ONLY','EDITOR_ONLY','EDITOR_ONLY']);
    await go(student,'belajar/parts');
    await student.locator('[data-study-note=parts]').waitFor();
    await go(student,'kamus/cari/borrow');
    const borrow=student.locator('.wb-result').filter({has:student.getByRole('heading',{name:/^borrow/})}).first();
    await borrow.getByRole('button',{name:'Laporkan arti'}).click();
    await student.locator('.wb-report textarea').fill('Padanan perlu diperjelas.');
    await student.locator('.wb-report').getByRole('button',{name:'Kirim laporan'}).click();
    await student.locator('.wb-report').getByText(/RUNG-/).waitFor();
    await student.locator('.wb-report').getByRole('button',{name:'Tutup'}).click();

    const observation=student.waitForRequest(req=>req.url().includes('/rpc/rung_observe')&&
      req.postDataJSON().p_events.some(e=>e.kind==='miss'));
    await student.locator('.wb-query input').fill('zzqxx aaqqzx');
    const request=(await observation).postDataJSON();
    assert.doesNotMatch(JSON.stringify(request),/zzqxx|aaqqzx/);
    const miss=request.p_events.find(event=>event.kind==='miss');
    assert.equal(miss.content,'phrase');
    await student.evaluate(async event=>{
      await rungAccount.admin('rung_observe',{p_events:[event,event],p_presence:false});
    },miss);

    const admin=await device(1280);
    const firstPulse=admin.waitForResponse(response=>response.url().includes('/rpc/rung_observe')&&
      response.ok()&&response.request().postDataJSON().p_presence===true);
    await login(admin,'satu@example.test',true);
    await firstPulse;
    await go(admin,'admin');
    await admin.locator('[data-metric=total]').waitFor();
    assert.equal(await admin.locator('[data-metric=total]').innerText(),'2');
    assert.equal(await admin.locator('[data-metric=dau]').innerText(),'2');
    assert.equal(await admin.locator('[data-metric=wau]').innerText(),'2');
    assert.equal(await admin.locator('[data-metric=mau]').innerText(),'2');
    assert.equal(await admin.locator('[data-metric=online]').innerText(),'2');
    await admin.locator('.admin-misses').getByText('1',{exact:true}).waitFor();
    const parts=admin.locator('.admin-rank').getByText('Parts of speech',{exact:true});
    const topics=admin.locator('.admin-filters label').filter({hasText:/^Topik/}).locator('select');
    await parts.waitFor();
    await topics.selectOption('present');
    await parts.waitFor({state:'hidden'});
    await topics.selectOption('');

    await admin.getByRole('link',{name:'Laporan',exact:true}).click();
    await admin.getByRole('link',{name:'Buka tinjauan'}).click();
    await admin.getByLabel('Alasan perubahan').fill('Perjelas sisi peminjam.');
    await admin.getByRole('button',{name:'Simpan tinjauan'}).click();
    await admin.getByRole('button',{name:'Sunting tinjauan'}).click();
    await admin.getByLabel('Padanan Indonesia baru').fill('meminjam untuk dipakai sementara');
    await admin.getByRole('button',{name:'Pratinjau arti',exact:true}).click();
    await admin.getByRole('region',{name:'Pratinjau arti'}).getByText('meminjam untuk dipakai sementara').waitFor();
    await admin.getByRole('button',{name:'Terbitkan koreksi'}).click();
    await admin.getByText('Arti Kamus · Selesai').waitFor();
    await go(student,'beranda');
    await go(student,'kamus/cari/borrow');
    await student.locator('.wb-query input').fill('borrow');
    await student.getByText('meminjam untuk dipakai sementara',{exact:true}).waitFor();
    await student.locator('.wb-query input').fill('meminjam untuk dipakai sementara');
    await student.getByRole('heading',{name:/^borrow/}).first().waitFor();
    await go(student,'laporan');
    await student.getByText(/Padanan Kamus sudah diperbarui/).waitFor();

    await go(admin,'admin/konten');
    await admin.locator('#editor-view input[type=file]').setInputFiles({
      name:'paket.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(template))
    });
    await admin.locator('[name=notes]').fill('Paket disetujui untuk pengujian.');
    await admin.getByRole('button',{name:'Terbitkan',exact:true}).click();
    await admin.getByText('Versi 1 sudah terbit.').waitFor();
    await student.reload();
    await go(student,'latihan/ed_rutinitas_1');
    await student.click('[data-training=learn]');
    await student.locator('#answer label').first().click();
    await student.locator('.feedback.wrong').waitFor();
    await student.locator('#answer button').click();
    await student.locator('#answer label').first().click();
    await student.locator('.feedback.right').waitFor();
    await student.locator('#answer button').click();
    await student.locator('.finish').waitFor();
    const oldResult=student.url();
    await admin.locator('[name=prompt]').fill('Mia ___ to the station each morning.');
    await admin.locator('[name=notes]').fill('Revisi konteks kalimat pertama.');
    await admin.getByRole('button',{name:'Terbitkan',exact:true}).click();
    await admin.getByText('Versi 2 sudah terbit.').waitFor();

    await go(admin,'admin');
    await admin.locator('.admin-rankings').getByText('ed_rutinitas_1_pagi-01',{exact:true}).last().waitFor();
    await admin.getByRole('link',{name:'Tinjau',exact:true}).click();
    await admin.getByLabel('Versi asal').fill('1');
    await admin.getByLabel('Sumber').fill(template.source);
    await admin.getByLabel('Alasan perubahan').fill('Perjelas konteks subjek dan bentuk kata kerja.');
    await admin.getByLabel('Paket koreksi terbit').selectOption('rutinitas');
    await admin.getByRole('button',{name:'Simpan tinjauan'}).click();
    await admin.getByText('Paket koreksi · rutinitas · v2').waitFor();
    await admin.getByRole('button',{name:'Sunting tinjauan'}).first().click();
    await admin.getByRole('link',{name:'Buka editor dan pratinjau paket'}).click();
    await admin.getByRole('button',{name:'Soal (2)'}).click();
    assert.equal(await admin.locator('[name=prompt]').inputValue(),'Mia ___ to the station each morning.');

    await student.reload();
    await student.goto(oldResult);
    await student.locator('.review summary').filter({hasText:'Mia ___ to school every day.'}).waitFor();
    assert.match(await student.locator('.finish').innerText(),/50%[\s\S]*v1/);
    await go(admin,'admin');
    await admin.locator('[data-metric=total]').waitFor();
    for(const width of [320,390,757,1280]){
      await admin.setViewportSize({width,height:844});
      for(const theme of ['light','dark']){
        await admin.evaluate(t=>document.documentElement.dataset.theme=t,theme);
        assert.equal(await admin.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
        assert.equal(await admin.locator('.admin-filters select').first().isVisible(),true);
        assert.equal(await admin.locator('.admin-tabs').evaluate(n=>getComputedStyle(n).position),'static');
        if(process.env.QA_ADMIN_SHOTS)await admin.screenshot({path:'tmp/r34-'+width+'-'+theme+'.png',fullPage:true});
      }
    }
    console.log('R34: login, hak pengelola, statistik, dedup, Kamus, laporan, penerbitan dan riwayat lulus.');
  });
}
