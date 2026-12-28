// Exercise our SDK boundary without connecting to a real Google or Supabase project.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';
import {accountDefines} from '../scripts/build-account.mjs';

const clientId='123456-test.apps.googleusercontent.com';
const url='http://127.0.0.1:57509',key='sb_publishable_local_test',site=resolve('tmp/google-auth-qa');
assert.throws(()=>accountDefines(url,key,'invalid'),/Client ID/);
process.env.GOOGLE_WEB_CLIENT_ID=clientId;
await buildReact(url,key,site);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
try{
  const p=await browser.newPage({viewport:{width:360,height:820},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(8000);
  let googleLoads=0,exchange;
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.href==='https://accounts.google.com/gsi/client'){
      googleLoads++;
      return r.fulfill({contentType:'text/javascript',body:`
        window.google={accounts:{id:{
          initialize(config){this.config=config},
          prompt(){this.prompted=true},
          cancel(){this.cancelled=true},
          renderButton(el){
            const b=document.createElement('button');
            b.type='button';b.innerText='Google test';
            b.onclick=()=>this.config.callback({credential:'test-only'});
            el.append(b);
          }
        }}};
      `});
    }
    if(u.origin!==url)return r.abort();
    if(u.pathname==='/auth/v1/token'){
      exchange={grant:u.searchParams.get('grant_type'),...r.request().postDataJSON()};
      return r.fulfill({status:400,json:{error_code:'bad_jwt',msg:'Test rejection'}});
    }
    const path=resolve(site,u.pathname==='/'?'index.html':u.pathname.slice(1));
    assert.ok(path.startsWith(site+sep));
    return r.fulfill({path});
  });
  await p.goto(url+'/#beranda');
  await p.waitForSelector('.hero');
  assert.equal(googleLoads,0);
  await p.goto(url+'/#akun');
  const google=p.getByRole('button',{name:'Google test'});
  await google.waitFor();
  const [prompted,id,hash]=await p.evaluate(()=>{
    const id=window.google.accounts.id;
    return [id.prompted,id.config.client_id,id.config.nonce];
  });
  assert.ok(prompted);
  assert.equal(id,clientId);
  await google.tap();
  await p.getByRole('alert').filter({hasText:'Belum bisa masuk dengan Google'}).waitFor();
  assert.equal(exchange.grant,'id_token');
  assert.equal(exchange.provider,'google');
  assert.equal(exchange.id_token,'test-only');
  assert.equal(createHash('sha256').update(exchange.nonce).digest('hex'),hash);
  await google.waitFor();
  assert.notEqual(await p.evaluate(()=>google.accounts.id.config.nonce),hash);
  await p.getByRole('button',{name:'Tautan email',exact:true}).tap();
  await p.waitForFunction(()=>google.accounts.id.cancelled);
  assert.equal(googleLoads,1);
  assert.deepEqual(errors,[]);
  console.log('Lulus — simulasi Google One Tap, nonce, penolakan token, pembatalan dan pilihan email.');
}finally{await browser.close()}
