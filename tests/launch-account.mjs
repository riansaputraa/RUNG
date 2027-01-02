import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash,randomBytes} from 'node:crypto';
import {readdirSync,readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {createClient} from '@supabase/supabase-js';
import {withAccounts} from './reading-account.mjs';

const publicKey='sb_publishable_local_test';
const blockedRoutes=[
  'beranda','belajar/parts','belajar/reading/song','kamus/cari/borrow','kamus/mine','bank',
  'bank/tryout/itp-02-full','latihan/itp-structure','simulasi','progres','offline','tersimpan',
  'admin','admin/konten','pengaturan/akun','pengaturan/privasi'
];
const excludedPacks=['toefl-words','tourism','dinosaurs','mediterranean','boredom','artists'];
const licenses=['dictionary-LICENSE.txt','vocabulary-LICENSE.txt','jakarta-LICENSE.txt','lucide-LICENSE.txt'];
const shell=['offline.html','offline-page.js','offline.css','assets/rung.svg','assets/rung-192.png','assets/rung-512.png','rung.webmanifest'];
const button=(p,name)=>p.getByRole('button',{name,exact:true});
const hash=data=>createHash('sha256').update(data).digest('hex');

export function auditBuild(site){
  const files=readdirSync(site,{recursive:true,withFileTypes:true}).filter(entry=>!entry.isDirectory()).map(entry=>
    join(entry.parentPath,entry.name).slice(site.length+1).replaceAll('\\','/')).sort();
  assert.ok(files.every(file=>!/(?:^|\/)(?:reading\.js|drive-links\.js|\.env[^/]*|\.git|node_modules|supabase|backup[^/]*)(?:$|\/)/i.test(file)));
  assert.deepEqual(files.filter(file=>/\.(pdf|epub|docx?|zip|dump|sql|onnx)$/i.test(file)),['assets/RUNG-Susunan-Kalimat.pdf']);
  for(const name of [...shell,...licenses.map(name=>'assets/'+name),'react-ui.js','rung-worker.js','assets/dictionary.json','assets/collocations.json',
    'assets/mock-itp02-full.mp3','assets/mock-ibt02-listening.mp3','assets/mock-ielts02-listening.mp3'])assert.ok(files.includes(name),name);
  for(const name of files.filter(file=>/\.(js|html|css)$/.test(file))){
    const text=readFileSync(join(site,name),'utf8');
    assert.doesNotMatch(text,/(?:src|href)=["'][^"']*(?:\/(?:reading|drive-links)\.js|drive\.google\.com)|sb_secret_[a-zA-Z0-9_-]{12,}|postgres(?:ql)?:\/\/[^/\s]+:[^/\s]+@/,name);
  }
  const worker=readFileSync(join(site,'rung-worker.js'),'utf8');
  assert.doesNotMatch(worker,/\.\/reading\.js|\.\/drive-links\.js|\/auth\/v1|\/rest\/v1|\.\/react-ui\.js/);
  const bytes=files.reduce((sum,file)=>sum+statSync(join(site,file)).size,0);
  const manifest=hash(files.map(file=>file+' '+hash(readFileSync(join(site,file)))).join('\n'));
  const tracker={files:files.length,bytes,manifest};
  console.log('R39 candidate '+JSON.stringify(tracker));
  return tracker;
}

function auditReleaseGuard(){
  const clean={...process.env};
  delete clean.SUPABASE_URL;
  delete clean.SUPABASE_PUBLISHABLE_KEY;
  for(const [args,env] of [[['--require-account'],clean],[[],{...clean,VERCEL:'1'}],
    [['--require-account'],{...clean,SUPABASE_URL:'http://127.0.0.1:57441',SUPABASE_PUBLISHABLE_KEY:publicKey}]]){
    const failure=spawnSync(process.execPath,['scripts/build-react.mjs',...args],{env,encoding:'utf8'});
    assert.equal(failure.status,1);
    assert.match(failure.stderr,/Build rilis memerlukan/);
  }
}

const api=(url,accessToken)=>createClient(url,publicKey,{
  auth:{persistSession:false,autoRefreshToken:false},
  ...(accessToken?{global:{headers:{Authorization:'Bearer '+accessToken}}}:{})
});
async function accountApi(page,url){
  const token=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('rung.auth.'))
    .map(key=>JSON.parse(localStorage.getItem(key))).find(value=>value?.access_token)?.access_token);
  assert.ok(token);
  return api(url,token);
}
async function saved(client,owner,predicate){
  for(let i=0;i<30;i++){
    const {data,error}=await client.from('rung_progress').select('payload').eq('user_id',owner).maybeSingle();
    assert.ifError(error);
    if(data&&predicate(data.payload))return data.payload;
    await delay(220);
  }
  throw Error('Perubahan kandidat belum tersimpan di PostgREST.');
}

export async function verify(site,url,mail,fixture){
  assert.equal(new URL(url).hostname,'127.0.0.1');
  auditBuild(site);
  auditReleaseGuard();
  await withAccounts(url,mail,'bank/tryout/itp-02-full',async({device,go,login})=>{
    const ownerPage=await device(390);
    const unexpected=new Set();
    ownerPage.on('request',request=>{
      const u=new URL(request.url());
      if(/^https?:$/.test(u.protocol)&&u.origin!==url)unexpected.add(u.origin);
    });
    for(const route of blockedRoutes){
      await go(ownerPage,route);
      await ownerPage.waitForURL(url+'/#akun');
      assert.equal(await ownerPage.locator('main .hero, main .mock-exam,#editor-view,.offline-assets').count(),0,route);
    }
    for(const name of ['reading.js','drive-links.js','.env.local','supabase/migrations/202701020001_r33_reports.sql']){
      assert.equal((await ownerPage.request.get(url+'/'+name)).status(),404,name);
    }
    await ownerPage.goto(url+'/offline.html');
    await ownerPage.getByRole('heading',{name:'Masuk untuk membuka unduhan'}).waitFor();
    assert.equal(await ownerPage.locator('article').count(),0);
    const anonymous=api(url);
    assert.ok((await anonymous.from('rung_progress').select()).error);
    assert.ok((await anonymous.rpc('rung_admin_dashboard',{p_days:30,p_topic:'',p_track:''})).error);
    await go(ownerPage,'akun');
    await login(ownerPage,'satu@example.test',true);
    const owner=await ownerPage.evaluate(()=>rungAccount.identity());
    const ownerApi=await accountApi(ownerPage,url);
    assert.equal((await ownerApi.rpc('rung_can_edit')).data,true);
    await go(ownerPage,'admin');
    await ownerPage.locator('[data-metric=total]').waitFor();
    const student=await device(1280);
    await login(student,'dua@example.test',true);
    const studentId=await student.evaluate(()=>rungAccount.identity());
    const studentApi=await accountApi(student,url);
    assert.equal((await studentApi.rpc('rung_can_edit')).data,false);
    await go(student,'admin/konten');
    await student.getByText('Akses pengelola diperlukan').waitFor();
    assert.equal(await student.locator('#editor-view').count(),0);

    await go(ownerPage,'offline');
    await ownerPage.getByRole('heading',{name:'Unduhan',exact:true}).waitFor();
    const downloadedCatalog=[];
    for(const kind of ['Bab','Bacaan','Audio']){
      await button(ownerPage,kind).click();
      const titles=await ownerPage.locator('.offline-assets h2').allTextContents();
      assert.ok(titles.length>0);
      assert.ok(titles.every(title=>!/(Tourism New Zealand|Extinction of the Dinosaurs|The Mediterranean|The Science of Boredom|Artificial Artists|TOEFL Vocabulary in Context)/i.test(title)));
      downloadedCatalog.push([kind,titles.length]);
    }
    assert.deepEqual(await ownerPage.evaluate(ids=>packs.filter(pack=>ids.includes(pack.id)).map(pack=>pack.id),excludedPacks),[]);
    await ownerPage.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
    const cached=await ownerPage.evaluate(async()=>{
      const paths=[];
      for(const name of await caches.keys())for(const request of await (await caches.open(name)).keys()){
        paths.push(new URL(request.url).pathname.slice(1));
      }
      return paths.sort();
    });
    assert.deepEqual(cached,[...shell].sort());
    console.log('R39 offline allowlist '+JSON.stringify(downloadedCatalog));

    const firstNote='R39 synthetic original note';
    const rolledNote='R39 synthetic rollback note';
    await go(ownerPage,'belajar/parts');
    const note=ownerPage.locator('[data-study-note=parts]');
    await note.fill(firstNote);await note.blur();
    await saved(ownerApi,owner,state=>state.study.notes?.parts===firstNote);
    await go(ownerPage,'bank/tryout/itp-02');
    await button(ownerPage,'Mulai Mode Tes').click();
    await ownerPage.locator('.mock-item').first().getByRole('radio').first().check();
    for(let i=0;i<3;i++){
      await button(ownerPage,i===2?'Akhiri sesi':'Akhiri bagian').click();
      await button(ownerPage,'Tutup bagian').click();
    }
    await ownerPage.waitForURL('**/#progres/tryout/*');
    const resultId=new URL(ownerPage.url()).hash.split('/').at(-1);
    const containsResult=state=>state.learn.mockExam?.history.filter(row=>row.id===resultId).length===1;
    await saved(ownerApi,owner,containsResult);
    const crossRead=await studentApi.from('rung_progress').select('user_id').eq('user_id',owner);
    assert.deepEqual(crossRead.data,[]);
    const crossWrite=await studentApi.from('rung_progress').update({payload:{}}).eq('user_id',owner).select();
    assert.deepEqual(crossWrite.data,[]);

    const liveScript=await ownerPage.locator('script[src^="./react-ui.js"]').getAttribute('src');
    fixture.usePrevious(true);
    await ownerPage.goto(url+'/?r39=previous#belajar/parts');
    await note.waitFor();
    const previousScript=await ownerPage.locator('script[src^="./react-ui.js"]').getAttribute('src');
    assert.notEqual(previousScript,liveScript);
    assert.equal(await note.inputValue(),firstNote);
    await note.fill(rolledNote);await note.blur();
    await saved(ownerApi,owner,state=>state.study.notes?.parts===rolledNote&&containsResult(state));
    fixture.usePrevious(false);
    await ownerPage.goto(url+'/?r39=returned#progres');
    const record=ownerPage.locator('a[href="#progres/tryout/'+resultId+'"]');
    await record.waitFor();
    assert.equal(await record.count(),1);
    assert.equal(await ownerPage.locator('script[src^="./react-ui.js"]').getAttribute('src'),liveScript);

    const portrait=await ownerPage.evaluate(()=>{
      const canvas=document.createElement('canvas');canvas.width=20;canvas.height=20;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#623ed0';ctx.fillRect(0,0,20,20);
      return canvas.toDataURL('image/png').split(',')[1];
    });
    await ownerPage.locator('[data-action=profile]').click();
    await ownerPage.locator('dialog input[type=file]').setInputFiles({name:'portrait.png',mimeType:'image/png',buffer:Buffer.from(portrait,'base64')});
    await button(ownerPage,'Simpan').click();
    const path=owner+'/avatar.jpg',ownerAvatar=ownerApi.storage.from('rung-avatars'),otherAvatar=studentApi.storage.from('rung-avatars');
    await ownerPage.locator('[data-action=profile] img[src^="blob:"]').waitFor();
    const before=await ownerAvatar.download(path);
    assert.ifError(before.error);
    assert.ok((await otherAvatar.download(path)).error);
    const copy=await before.data.arrayBuffer();
    const records=fixture.records();
    fixture.backupWithoutObjects();
    fixture.restore();
    assert.deepEqual(fixture.records('rung_restore'),records);
    fixture.useRestoredStorage();
    assert.ok((await ownerAvatar.download(path)).error,'DB dump does not restore object bytes');
    assert.ifError((await ownerAvatar.upload(path,new Blob([copy],{type:'image/jpeg'}))).error);
    const after=await ownerAvatar.download(path);
    assert.ifError(after.error);
    assert.equal(hash(Buffer.from(await after.data.arrayBuffer())),hash(Buffer.from(copy)));
    assert.ok((await otherAvatar.download(path)).error);
    assert.equal((await studentApi.from('rung_progress').select().eq('user_id',studentId)).error,null);

    const layout=[['beranda','.hero'],['belajar/parts','[data-study-note=parts]'],
      ['bank/tryout/itp-02-full','.mock-exam'],['progres','.summaries'],['admin','[data-metric=total]']];
    for(const width of [320,390,1280]){
      await ownerPage.setViewportSize({width,height:844});
      for(const [route,selector] of layout){
        await go(ownerPage,route);
        await ownerPage.locator(selector).first().waitFor();
        for(const theme of ['light','dark']){
          await ownerPage.evaluate(value=>document.documentElement.dataset.theme=value,theme);
          assert.ok(await ownerPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+route+' '+theme);
        }
      }
    }
    await go(student,'pengaturan/akun');
    await button(student,'Keluar dari akun').click();
    await button(student,'Daftar akun').waitFor();
    assert.deepEqual(await student.evaluate(()=>Object.keys(localStorage).filter(key=>/^rung\.(auth|progress)\./.test(key))),[]);
    await go(student,'akun');
    await button(student,'Pulihkan akses').click();
    await student.fill('[type=email]','dua@example.test');
    await button(student,'Kirim email pemulihan').click();
    await student.locator('.code-option summary').click();
    await student.fill('[name=token]',await mail('dua@example.test'));
    await button(student,'Verifikasi kode').click();
    await student.locator('.password-settings').waitFor();
    const replacement=randomBytes(20).toString('hex')+'!9aA';
    await student.locator('.password-settings [name=password]').fill(replacement);
    await student.locator('.password-settings [name=confirmation]').fill(replacement);
    await button(student,'Simpan kata sandi').click();
    await student.getByText(/Kata sandi tersimpan/).waitFor();
    assert.ifError((await api(url).auth.signInWithPassword({email:'dua@example.test',password:replacement})).error);
    assert.deepEqual([...unexpected],[]);
    assert.deepEqual(await ownerPage.evaluate(()=>Object.keys(localStorage).filter(key=>key.includes('service_role'))),[]);
    console.log('R39 gates, recovery SMTP lokal, RLS, rollback, DB baru dan restore avatar terpisah lulus.');
  });
}
