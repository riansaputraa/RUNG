// Disposable Supabase Auth + PostgREST + PostgreSQL. Loopback only, no real mail.
import {spawn,execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync,unlinkSync,rmSync} from 'node:fs';
import {join,resolve,extname,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {randomBytes,createHmac} from 'node:crypto';
import {avatarStorage} from './avatar-storage.mjs';
import {createClient} from '@supabase/supabase-js';
import {deletionHandler} from '../supabase/functions/rung-delete-account/handler.mjs';
import {createServer,request} from 'node:http';
import {setTimeout as wait} from 'node:timers/promises';
import {SMTPServer} from 'smtp-server';
import {buildAccount} from '../scripts/build-account.mjs';
import {buildReact} from '../scripts/build-react.mjs';

const demo=process.argv.includes('--demo');
const privacy=process.argv.includes('--r23')&&!demo;
const course=process.argv.includes('--r25')&&!demo;
const reading=process.argv.includes('--r27')&&!demo;
const audio=process.argv.includes('--r28')&&!demo;
const personalization=process.argv.includes('--r29')&&!demo;
const offline=process.argv.includes('--r30')&&!demo;
const search=process.argv.includes('--r31')&&!demo;
const personal=process.argv.includes('--r32')&&!demo;
const reports=process.argv.includes('--r33')&&!demo;
const admin=process.argv.includes('--r34')&&!demo;
const pronunciation=process.argv.includes('--r35')&&!demo;
const speaking=process.argv.includes('--r37')&&!demo;
const fullMockExam=process.argv.includes('--r38-full')&&!demo;
const mockExam=(process.argv.includes('--r38')||fullMockExam)&&!demo;
const writing=process.argv.includes('--r36')&&!demo;
const activity=process.argv.includes('--activity')&&!demo;
const links=process.argv.includes('--links')&&!demo;
const release=process.argv.includes('--r39')&&!demo;
// The disposable project has no Google credentials. Never load Google during email tests.
delete process.env.GOOGLE_WEB_CLIENT_ID;
delete process.env.GOOGLE_OAUTH_ENABLED;
const port=demo?(process.argv.includes('--content')?57461:57451):57441,host='127.0.0.1',url='http://'+host+':'+port;
const scratch=mkdtempSync(join(tmpdir(),'rung-test-'));
const site=join(scratch,'site');
const fallbackSite=join(scratch,'rollback-site');
let publicSite=site;
const bin=process.env.RUNG_TEST_BIN||'tmp/r11-server';
const pg=process.env.RUNG_PG_BIN||'C:/Program Files/PostgreSQL/18/bin';
const auth=resolve(bin,'auth.exe'),rest=resolve(bin,'postgrest.exe');
const password=randomBytes(32).toString('hex'),secret=randomBytes(48).toString('hex');
const db=join(scratch,'pg'),pw=join(scratch,'password');
const opts={windowsHide:true,encoding:'utf8'};
const run=(exe,args,options={})=>execFileSync(join(pg,exe+'.exe'),args,{...opts,...options});
const env={...process.env,PGHOST:host,PGPORT:String(port+1),PGUSER:'postgres',PGPASSWORD:password,PGDATABASE:'postgres'};
const sql=input=>run('psql',['-X','-q','-v','ON_ERROR_STOP=1'],{env,input});
const scalar=input=>run('psql',['-X','-qtA','-v','ON_ERROR_STOP=1'],{env,input}).trim();
const restoredScalar=input=>run('psql',['-X','-qtA','-v','ON_ERROR_STOP=1','-d','rung_restore'],{env,input}).trim();
const uri=user=>`postgres://${user}:${password}@${host}:${port+1}/postgres?sslmode=disable`;
const inbox=new Map(),children=[];
const matrix=process.argv.includes('--r24');
const fixtures=['satu@example.test','dua@example.test'];
if(matrix)fixtures.push(...['android','iphone','ipad','tablet','laptop','edge'].map(id=>id+'@example.test'));
if(privacy||reports)fixtures.push('tiga@example.test');
// Short-lived service credential for the disposable loopback Auth server only.
function localService(){
  const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
  const payload=encode({alg:'HS256',typ:'JWT'})+'.'+encode({role:'service_role',exp:Math.floor(Date.now()/1000)+600});
  return payload+'.'+createHmac('sha256',secret).update(payload).digest('base64url');
}
const handler=(privacy||demo)&&deletionHandler(createClient,url,'sb_publishable_local_test',localService());
let storageFixture;
function identify(token){
  try{
    const [head,payload,signature]=token.slice(7).split('.');
    if(signature!==createHmac('sha256',secret).update(head+'.'+payload).digest('base64url'))return;
    const claims=JSON.parse(Buffer.from(payload,'base64url'));
    if(claims.exp<Date.now()/1000)return;
    if(claims.role==='service_role')return claims;
    if(claims.role==='authenticated'&&/^[a-f0-9-]{36}$/.test(claims.sub))return claims;
  }catch{}
}
async function serveFunction(req,res){
  const chunks=[];
  for await(const part of req)chunks.push(part);
  const result=await handler(new Request(url+req.url,{method:req.method,headers:req.headers,
    body:chunks.length?Buffer.concat(chunks):undefined}));
  res.writeHead(result.status,Object.fromEntries(result.headers));
  res.end(await result.text());
}
const dump=join(scratch,'r23.dump');
const dbTest={
  backup(){run('pg_dump',['-Fc','-f',dump,'-d','postgres'],{env})},
  restore(){
    run('createdb',['rung_restore'],{env});
    run('pg_restore',['--exit-on-error','--no-owner','-d','rung_restore',dump],{env});
  },
  records(database='postgres'){
    const query=`select json_agg(json_build_object('id',u.id,'payload',p.payload) order by u.id)
      from auth.users u left join public.rung_progress p on p.user_id=u.id`;
    return JSON.parse(run('psql',['-X','-tA','-d',database,'-c',query],{env}));
  },
  ageSession(){sql("update auth.sessions set created_at=now()-interval '16 minutes' where user_id=(select id from auth.users where email='dua@example.test')")}
};
const releaseFixture={
  usePrevious(enabled){publicSite=enabled?fallbackSite:site},
  backupWithoutObjects(){
    run('pg_dump',['-Fc','-f',dump,'-d','postgres','--exclude-table-data=storage.objects'],{env});
  },
  records:dbTest.records,
  restore:dbTest.restore,
  useRestoredStorage(){
    storageFixture=avatarStorage(restoredScalar,identify,{createSchema:false});
  }
};
const smtp=new SMTPServer({disabledCommands:['AUTH','STARTTLS'],authOptional:true,disableReverseLookup:true,
  onRcptTo(address,session,done){
    done(fixtures.includes(address.address)?null:Error('Gunakan alamat uji'));
  },
  onData(stream,session,done){
    let text='';
    stream.on('data',chunk=>text+=chunk);
    stream.on('end',()=>{
      const body=text.replace(/=\r?\n/g,'').replaceAll('=3D','=').replaceAll('&amp;','&');
      const value=links?body.match(/href="([^"]+)"/)?.[1]:body.match(/RungTest\s+(\d{6,10})/)?.[1];
      if(value&&(!links||value.startsWith(url+'/auth/v1/verify?')))inbox.set(session.envelope.rcptTo[0].address,value);
      else if(links)console.warn('Tautan uji di luar gateway lokal atau tidak terbaca.',!!value);
      done();
    });
  }
});
const gateway=createServer((req,res)=>{
  if(req.headers.host!==host+':'+port){res.writeHead(403);return res.end()}
  if(req.url==='/template')return res.end('<p>RungTest {{ .Token }}</p>');
  if(handler&&req.url==='/functions/v1/rung-delete-account')return serveFunction(req,res);
  if(storageFixture&&req.url.startsWith('/storage/v1/'))return storageFixture(req,res);
  const match=req.url.match(/^\/(auth|rest)\/v1(\/.*)$/);
  if((matrix||demo||links||privacy||activity||course||reading||audio||personalization||offline||search||personal||reports||admin||pronunciation||writing||speaking||mockExam||release||process.argv.includes('--pra25'))&&!match&&['GET','HEAD'].includes(req.method))return demoSite(req,res);
  if(!match){res.writeHead(404);return res.end()}
  const proxy=request({hostname:host,port:port+(match[1]==='auth'?2:3),path:match[2],
    method:req.method,headers:req.headers},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});
  proxy.on('error',()=>{res.writeHead(502);res.end()});
  req.pipe(proxy);
});
// Only fictitious addresses in this disposable instance have a mailbox.
function demoSite(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Frame-Options','DENY');
  if(demo&&req.url==='/kotak-uji'){
    res.setHeader('Content-Type','text/html; charset=utf-8');
    return res.end(`<!doctype html><html lang="id"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Kotak masuk demo RUNG</title><link rel="stylesheet" href="/style.css">
      <main class="wrap"><h1>Kotak masuk demo</h1><p>Hanya untuk dua akun contoh di komputer ini.</p>
      ${fixtures.map(email=>`<div class="panel" style="padding:20px;margin:18px 0">${email}<h2>${inbox.get(email)||'Belum ada email'}</h2></div>`).join('')}
      <a class="btn primary" href="/kotak-uji">Muat ulang</a></main></html>`);
  }
  const path=new URL(req.url,url).pathname;
  const file=resolve(publicSite,path==='/'?'index.html':path.slice(1));
  const type={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml',
    '.mp3':'audio/mpeg','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.json':'application/json',
    '.webmanifest':'application/manifest+json','.pdf':'application/pdf','.txt':'text/plain; charset=utf-8'}[extname(file)];
  if(type&&file.startsWith(publicSite+sep)){
    try{
      const content=readFileSync(file);
      res.setHeader('Content-Type',type);
      if(req.method==='HEAD'){res.setHeader('Content-Length',content.length);return res.end()}
      if(type==='audio/mpeg'){
        res.setHeader('Accept-Ranges','bytes');
        const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
        if(match){
          const start=Number(match[1]),end=Math.min(content.length-1,Number(match[2]||content.length-1));
          if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+content.length});return res.end()}
          res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+content.length,'Content-Length':end-start+1});
          return res.end(content.subarray(start,end+1));
        }
      }
      return res.end(content);
    }catch{}
  }
  res.writeHead(404);res.end();
}
async function start(exe,config,path){
  const child=spawn(exe,[],{windowsHide:true,cwd:scratch,env:{...process.env,Path:pg+';'+process.env.Path,...config}});
  children.push(child);
  let log='';
  for(const stream of [child.stdout,child.stderr])stream.on('data',c=>log=(log+c).slice(-1200));
  for(let i=0;i<120;i++){
    if(child.exitCode!==null)break;
    if(await fetch(url+path).then(r=>r.ok).catch(()=>false))return;
    await wait(150);
  }
  throw Error('Server uji gagal dimulai. '+log.replaceAll(password,'[private]').replaceAll(secret,'[private]'));
}
let up=false;
try{
  writeFileSync(pw,password);
  run('initdb',['-D',db,'-A','scram-sha-256','-U','postgres','--pwfile='+pw,'--no-locale','-E','UTF8']);
  unlinkSync(pw);
  run('pg_ctl',['-D',db,'-l',join(scratch,'pg.log'),'-o',`-p ${port+1} -h 127.0.0.1`,'-w','start'],{stdio:'ignore'});
  up=true;
  sql(`create role anon; create role authenticated;
    create role authenticator login noinherit password '${password}';
    grant anon,authenticated to authenticator;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$
      select (nullif(current_setting('request.jwt.claims',true),'')::jsonb ->> 'sub')::uuid
    $$;
    grant usage on schema auth to authenticated;`);
  await new Promise(r=>gateway.listen(port,host,r));
  await new Promise(r=>smtp.listen(port+4,host,r));
  await start(auth,{
    GOTRUE_JWT_SECRET:secret,GOTRUE_JWT_AUD:'authenticated',GOTRUE_JWT_DEFAULT_GROUP_NAME:'authenticated',
    GOTRUE_API_HOST:host,PORT:String(port+2),GOTRUE_API_PORT:String(port+2),API_EXTERNAL_URL:url+'/auth/v1',
    GOTRUE_SITE_URL:url,GOTRUE_DB_DRIVER:'postgres',DB_NAMESPACE:'auth',DATABASE_URL:uri('postgres')+'&search_path=auth',
    GOTRUE_SMTP_HOST:host,GOTRUE_SMTP_PORT:String(port+4),GOTRUE_SMTP_ADMIN_EMAIL:'rung@example.test',
    GOTRUE_MAILER_AUTOCONFIRM:'false',GOTRUE_EXTERNAL_EMAIL_ENABLED:'true',GOTRUE_SMTP_MAX_FREQUENCY:'1s',
    GOTRUE_RATE_LIMIT_EMAIL_SENT:'100',
    ...(links?{GOTRUE_MAILER_URLPATHS_CONFIRMATION:'/auth/v1/verify',GOTRUE_MAILER_URLPATHS_RECOVERY:'/auth/v1/verify'}:
      {GOTRUE_MAILER_TEMPLATES_CONFIRMATION:url+'/template',GOTRUE_MAILER_TEMPLATES_RECOVERY:url+'/template'})
  },'/auth/v1/health');
  sql(readFileSync('supabase/migrations/202612260001_r11_progress.sql','utf8'));
  sql(readFileSync('supabase/migrations/202612260002_r14_content.sql','utf8'));
  sql(readFileSync('supabase/migrations/202612290001_r23_access.sql','utf8'));
  if(reports||admin||pronunciation||writing||speaking||release)sql(readFileSync('supabase/migrations/202701020001_r33_reports.sql','utf8'));
  if(admin||pronunciation||writing||speaking||release)sql(readFileSync('supabase/migrations/20270101184654_r34_admin.sql','utf8'));
  if(privacy||demo||personalization||release){
    storageFixture=avatarStorage(scalar,identify);
    sql(readFileSync('supabase/migrations/202701010001_r29_avatars.sql','utf8'));
    dbTest.avatarCount=()=>Number(scalar('select count(*) from storage.objects'));
  }
  if(activity||release){
    sql(readFileSync('tests/activity-realtime.sql','utf8'));
    sql(readFileSync('supabase/migrations/202612300001_r24a_activity.sql','utf8'));
  }
  // Fixtures only. No email-based grants in the deployed migration.
  sql(`create function rung_private.test_editor() returns trigger language plpgsql as $$
       begin insert into rung_private.editors(user_id) values(new.id); return new; end $$;
       create trigger test_editor after insert on auth.users for each row
       when (new.email='satu@example.test') execute function rung_private.test_editor();`);
  await start(rest,{PGRST_DB_URI:uri('authenticator'),PGRST_DB_SCHEMAS:'public',PGRST_DB_ANON_ROLE:'anon',
    PGRST_JWT_SECRET:secret,PGRST_SERVER_HOST:host,PGRST_SERVER_PORT:String(port+3)},'/rest/v1/');
  console.log('PostgreSQL, Supabase Auth dan PostgREST siap untuk uji lokal.');
  if(demo){
    await buildAccount(url,'sb_publishable_local_demo',site,{preview:true});
    const index=join(site,'index.html');
    writeFileSync(index,readFileSync(index,'utf8').replace('<body>',`<body>
      <div style="padding:12px 5%;text-align:center;color:#463185;background:#eeeaff;font-size:.88rem">
        <strong>Demo lokal</strong> · Data sementara. Pengelola <b>satu@example.test</b> · Pelajar <b>dua@example.test</b>.
        <a style="font-weight:800;text-decoration:underline" target="_blank" rel="noopener" href="/kotak-uji">Buka kotak masuk uji</a>
      </div>`));
    console.log('Demo siap di '+url+'/#akun. Tekan Ctrl+C untuk mengakhiri demo dan menghapus basis data sementara.');
    await new Promise(r=>{process.once('SIGINT',r);process.once('SIGTERM',r)});
  }else if(!process.argv.includes('--check')){
    // Serve the generated build and API together to avoid relying on a hosted project.
    if(process.argv.includes('--react'))await buildReact(url,'sb_publishable_local_test',site);
    else await buildAccount(url,'sb_publishable_local_test',site,{preview:true});
    if(release){
      const previous=process.env.RUNG_R39_PREVIOUS;
      if(!previous)throw Error('Isi RUNG_R39_PREVIOUS dengan salinan Git R36 bersih yang sudah menjalankan npm ci.');
      const input=`import {buildReact} from './scripts/build-react.mjs'; await buildReact(${JSON.stringify(url)},'sb_publishable_local_test',${JSON.stringify(fallbackSite)});`;
      execFileSync(process.execPath,['--input-type=module','--eval',input],{cwd:resolve(previous),stdio:'inherit'});
    }
    const {verify,verifyFull}=await import(release?'./launch-account.mjs':mockExam?'./mock-exam-account.mjs':speaking?'./speaking-account.mjs':writing?'./writing-account.mjs':pronunciation?'./pronunciation-account.mjs':admin?'./admin-account.mjs':reports?'./reports-account.mjs':personal?'./personal-dictionary.mjs':search?'./search-account.mjs':offline?'./offline-account.mjs':personalization?'./settings-account.mjs':audio?'./listening-account.mjs':reading?'./reading-account.mjs':course?'./r25.mjs':activity?'./activity.mjs':matrix?'./r24.mjs':process.argv.includes('--pra25')?'./pra25.mjs':privacy?'./r23.mjs':'./account-browser.mjs');
    await (fullMockExam?verifyFull:verify)(join(scratch,'site'),url,async email=>{
      for(let i=0;i<100&&!inbox.has(email);i++)await wait(100);
      const code=inbox.get(email);
      inbox.delete(email);
      if(!code)throw Error('Email uji tidak diterima');
      return code;
    },release?releaseFixture:activity?input=>run('psql',['-X','-qtA','-v','ON_ERROR_STOP=1'],{env,input}).trim():privacy?dbTest:links);
  }
}finally{
  for(const child of children)child.kill();
  smtp.close();
  gateway.close();
  if(up)run('pg_ctl',['-D',db,'-m','fast','-w','stop']);
  rmSync(scratch,{recursive:true,force:true,maxRetries:4});
}
