import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {chromium} from 'playwright-core';
import {createClient} from '@supabase/supabase-js';

export async function verify(site,url,mail,db){
  assert.equal(url,'http://127.0.0.1:57441');
  const client=()=>createClient(url,'sb_publishable_local_test',{auth:{persistSession:false,autoRefreshToken:false}});
  const guest=client();
  const accounts=await Promise.all(['satu','dua','tiga'].map(async (name,i)=>{
    const api=client(),email=name+'@example.test',password=randomBytes(20).toString('hex')+'!Z9';
    const signup=await api.auth.signUp({email,password});
    assert.ifError(signup.error);
    const {data,error}=await api.auth.verifyOtp({email,type:'email',token:await mail(email)});
    assert.ifError(error);
    const id=data.user.id;
    const payload={learn:{history:[{pack:'parts',kind:'practice',score:80,time:Date.now(),order:[0],answers:[1]}]},
      study:{notes:{parts:'Catatan '+name},memory:{'lesson/parts':{level:i+1,due:'2027-01-03'}}},
      drill:{history:[]}};
    assert.ifError((await api.from('rung_progress').insert({user_id:id,payload})).error);
    return {id,api,email,password,payload};
  }));
  const [editor,first,second]=accounts;
  assert.ok((await guest.from('rung_progress').select()).error);
  assert.ok((await guest.rpc('rung_catalog')).error);
  for(const {api,id} of accounts){
    const read=await api.from('rung_progress').select('user_id');
    assert.deepEqual(read.data,[{user_id:id}]);
    assert.equal((await api.rpc('rung_can_edit')).data,id===editor.id);
    assert.deepEqual((await api.rpc('rung_catalog')).data,[]);
    const list=await api.rpc('rung_editor_list');
    if(id===editor.id)assert.ifError(list.error);
    else assert.equal(list.status,403);
    const other=id===first.id?second.id:first.id;
    const write=await api.from('rung_progress').update({payload:{}}).eq('user_id',other).select();
    assert.deepEqual(write.data,[]);
  }
  const deletion=(account,params={})=>account.api.functions.invoke('rung-delete-account',{
    body:{expectedUser:account.id,confirmation:'HAPUS AKUN',acknowledged:true,...params}
  });
  assert.equal((await deletion({api:guest,id:first.id})).error.context.status,401);
  assert.equal((await deletion(editor,{expectedUser:first.id})).error.context.status,403);
  assert.equal((await deletion(first,{acknowledged:false})).error.context.status,400);
  assert.equal((await deletion(first,{confirmation:'hapus'})).error.context.status,400);
  db.ageSession();
  assert.ifError((await first.api.auth.refreshSession()).error);
  assert.equal((await first.api.rpc('rung_session_status')).data,'active');
  assert.equal((await deletion(first)).error.context.status,403);
  console.log('Lulus R23 — hak tamu, dua pelajar dan pengelola, konfirmasi, identitas serta batas 15 menit setelah refresh.');

  const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
  try{
    const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
    const p=await ctx.newPage();
    const errors=[];
    p.setDefaultTimeout(9000);
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
    const button=name=>p.getByRole('button',{name,exact:true});
    const login=async (page,{email,password})=>{
      await page.fill('[type=email]',email);
      await page.fill('[name=password]',password);
      await page.getByRole('button',{name:'Masuk',exact:true}).click();
      await page.waitForURL(url+'/#beranda');
      await page.locator('.hero a.cta').waitFor();
      if(page===p)await page.click('.home-note [href="#akun"]');
      else await page.goto(url+'/#akun');
      await page.getByText('Tersinkron di akun',{exact:true}).last().waitFor();
      await page.getByRole('heading',{name:email}).waitFor();
    };
    const noCache=async page=>{
      await page.locator('input[type=email]').waitFor();
      assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(k=>/^rung\.(auth|progress)\./.test(k))),[]);
    };
    const download=async account=>{
      const wait=p.waitForEvent('download');
      await button('Ekspor progres').click();
      const path=await (await wait).path();
      const raw=await readFile(path,'utf8');
      assert.doesNotMatch(raw,/refresh_token|access_token|@example.test|password|"transfer"|"base"|tamu-terpisah/);
      const file=JSON.parse(raw);
      assert.deepEqual(file.progress,account.payload);
      assert.equal(file.pending,false);
    };
    await p.goto(url+'/#akun');
    await p.evaluate(()=>localStorage.setItem('rung.study.v1',JSON.stringify({notes:{parts:'tamu-terpisah'}})));
    await login(p,second);
    await button('Tetap pisahkan').click();
    await download(second);
    const tab=await p.context().newPage();
    await tab.goto(url+'/#akun');
    await tab.getByRole('heading',{name:second.email}).waitFor();
    await button('Keluar dari akun').click();
    await noCache(p);
    await noCache(tab);
    await tab.close();
    await login(p,first);
    await button('Tetap pisahkan').click();
    await download(first);
    const other=await browser.newPage();
    await other.goto(url+'/#akun');
    await login(other,first);
    const records=db.records();
    const ownerPhoto=await first.api.storage.from('rung-avatars').upload(first.id+'/avatar.jpg',
      new Blob(['fixture'],{type:'image/jpeg'}));
    assert.equal(ownerPhoto.error,null);
    assert.equal(db.avatarCount(),1);
    db.backup();
    console.log('Lulus R23 — ekspor JSON per pemilik, dua tab, keluar, ganti akun dan pemisahan tamu.');
    await button('Hapus akun').click();
    const remove=button('Hapus akun permanen');
    assert.ok(await remove.isDisabled());
    await p.fill('#delete-phrase','HAPUS AKUN');
    assert.ok(await remove.isDisabled());
    await button('Batal').click();
    await button('Hapus akun').click();
    assert.equal(await p.inputValue('#delete-phrase'),'');
    await p.check('.account-ack input');
    assert.ok(await remove.isDisabled());
    await p.fill('#delete-phrase','HAPUS AKUN');
    const response=p.waitForResponse(r=>r.url().endsWith('/functions/v1/rung-delete-account'));
    await remove.click();
    assert.equal((await response).status(),200);
    assert.equal(db.avatarCount(),0);
    await noCache(p);
    assert.match(await p.evaluate(()=>localStorage.getItem('rung.study.v1')),/tamu-terpisah/);
    await other.getByRole('button',{name:'Sinkronkan sekarang'}).click();
    await noCache(other);
    assert.equal((await first.api.rpc('rung_session_status')).data,'inactive');
    assert.deepEqual((await first.api.from('rung_progress').select()).data,[]);
    assert.ok((await first.api.auth.getUser()).error);
    assert.deepEqual(db.records(),records.filter(r=>r.id!==first.id));
    assert.deepEqual(errors,[]);
    db.restore();
    const restored=db.records('rung_restore');
    assert.deepEqual(restored,records);
    assert.deepEqual(restored.find(r=>r.id===first.id).payload,first.payload);
    console.log('Lulus R23 — hapus akun uji, sesi perangkat kedua, dua akun lain utuh, pg_dump dan pg_restore ke DB baru. Catatan, riwayat dan jadwal Review cocok.');
  }finally{await browser.close()}
}
