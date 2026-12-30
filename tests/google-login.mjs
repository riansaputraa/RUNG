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
delete process.env.GOOGLE_OAUTH_ENABLED;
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
          renderButton(el,options){
            this.theme=options.theme;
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
  await p.waitForURL(url+'/#akun');
  assert.equal(await p.locator('.hero,nav').count(),0);
  const google=p.getByRole('button',{name:'Google test'});
  await google.waitFor();
  const [prompted,id,hash]=await p.evaluate(()=>{
    const id=window.google.accounts.id;
    return [id.prompted,id.config.client_id,id.config.nonce];
  });
  assert.ok(prompted);
  assert.equal(id,clientId);
  assert.equal(await p.evaluate(()=>google.accounts.id.theme),'filled_black');
  await p.getByRole('button',{name:'Mode terang'}).tap();
  await p.waitForFunction(()=>google.accounts.id.theme==='outline');
  await google.tap();
  await p.getByRole('alert').filter({hasText:'Belum bisa masuk dengan Google'}).waitFor();
  assert.equal(exchange.grant,'id_token');
  assert.equal(exchange.provider,'google');
  assert.equal(exchange.id_token,'test-only');
  assert.equal(createHash('sha256').update(exchange.nonce).digest('hex'),hash);
  await google.waitFor();
  assert.notEqual(await p.evaluate(()=>google.accounts.id.config.nonce),hash);
  await p.getByRole('button',{name:'Pulihkan akses',exact:true}).tap();
  await p.waitForFunction(()=>google.accounts.id.cancelled);
  assert.equal(googleLoads,1);
  assert.deepEqual(errors,[]);
  console.log('Lulus — simulasi Google One Tap, nonce, penolakan token, pembatalan dan pilihan email.');
  await p.close();

  delete process.env.GOOGLE_WEB_CLIENT_ID;
  process.env.GOOGLE_OAUTH_ENABLED='true';
  await buildReact(url,key,site);
  const phone=await browser.newPage({viewport:{width:360,height:820},hasTouch:true,isMobile:true});
  phone.setDefaultTimeout(10000);
  phone.on('pageerror',e=>errors.push(e.message));
  const calls=[],redirects=[];
  let answer='denied',token;
  await phone.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin!==url){errors.push(u.origin);return route.abort()}
    if(u.pathname==='/auth/v1/user')return route.fulfill({json:{id:'fixture',email:'pelajar@example.test',app_metadata:{provider:'google'},user_metadata:{}}});
    if(u.pathname.startsWith('/auth/'))calls.push(u.pathname);
    if(u.pathname==='/auth/v1/authorize'){
      redirects.push(u.searchParams);
      const result=answer==='denied'?'error=access_denied&error_description=private-error':'code='+answer;
      return route.fulfill({status:302,headers:{location:url+'/?'+result}});
    }
    if(u.pathname==='/auth/v1/token'){
      token={grant:u.searchParams.get('grant_type'),...req.postDataJSON()};
      if(answer==='expired')return route.fulfill({status:400,json:{error_code:'bad_code_verifier',msg:'Test failure'}});
      return route.fulfill({json:{access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',
        user:{id:'fixture',email:'pelajar@example.test',app_metadata:{provider:'google'},user_metadata:{}}}});
    }
    if(u.pathname.startsWith('/rest/v1/'))return route.fulfill({json:u.pathname.endsWith('rung_can_edit')?false:[]});
    const path=resolve(site,u.pathname==='/'?'index.html':u.pathname.slice(1));
    assert.ok(path.startsWith(site+sep));
    return route.fulfill({path});
  });
  await phone.goto(url+'/?preview=1#akun');
  const oauth=phone.getByRole('button',{name:'Continue with Google',exact:true});
  await oauth.waitFor();
  const palette=()=>phone.locator('.account-box, .google-continue, .account-box input, .account-box .primary')
    .evaluateAll(async elements=>{
      await Promise.all(elements.flatMap(el=>el.getAnimations().map(animation=>animation.finished)));
      return elements.map(el=>{
        const style=getComputedStyle(el);
        return [style.backgroundColor,style.color];
      });
    });
  async function checkThemes(){
    const email=phone.locator('[name=email]');
    await email.fill('pelajar@example.test');
    const dark=await palette();
    await phone.getByRole('button',{name:'Mode terang'}).tap();
    const light=await palette();
    assert.ok(dark.length>=5);
    for(const [i,[background,color]] of dark.entries()){
      assert.notEqual(background,light[i][0]);
      assert.notEqual(color,light[i][1]);
    }
    await phone.getByRole('button',{name:'Mode gelap'}).tap();
    assert.deepEqual(await palette(),dark);
    assert.equal(await email.inputValue(),'pelajar@example.test');
    await email.clear();
  }
  await checkThemes();
  assert.equal(await phone.getByText('Tautan email',{exact:true}).count(),0);
  assert.equal(await phone.locator('.account-box [type=password]').count(),1);
  assert.equal(await phone.locator('.account-box button').first().textContent(),'Continue with Google');
  await phone.context().setOffline(true);
  await oauth.tap();
  await phone.getByRole('alert').filter({hasText:'Periksa koneksi'}).waitFor();
  await phone.context().setOffline(false);
  await phone.waitForFunction(()=>navigator.onLine);
  await oauth.tap();
  const retry=phone.getByRole('alert').filter({hasText:'Masuk dengan Google belum selesai'});
  await retry.waitFor();
  assert.equal(phone.url(),url+'/#akun');
  assert.equal(await phone.getByText('private-error').count(),0);
  assert.ok(await phone.locator('[type=email]').isEditable());
  answer='expired';
  await Promise.all([phone.waitForEvent('domcontentloaded'),oauth.press('Enter')]);
  await retry.waitFor();
  assert.equal(phone.url(),url+'/#akun');
  answer='signup';
  await phone.getByRole('button',{name:'Daftar akun',exact:true}).tap();
  await phone.getByRole('heading',{name:'Daftar ke RUNG'}).waitFor();
  assert.equal(await phone.getByText('Tautan email',{exact:true}).count(),0);
  assert.equal(await phone.locator('.account-box [type=password]').count(),2);
  await checkThemes();
  await oauth.tap();
  await phone.locator('.hero a.cta').waitFor();
  assert.equal(phone.url(),url+'/#beranda');
  await phone.tap('[data-action=profile]');
  await phone.tap('#settings a[href="#akun"]');
  await phone.locator('.account-box').getByText('Tersinkron di akun',{exact:true}).waitFor();
  assert.equal(phone.url(),url+'/#akun');
  assert.equal(await oauth.count(),0);
  assert.deepEqual(calls,['/auth/v1/authorize','/auth/v1/authorize','/auth/v1/token','/auth/v1/authorize','/auth/v1/token']);
  for(const params of redirects){
    assert.equal(params.get('provider'),'google');
    assert.equal(params.get('redirect_to'),url+'/');
    assert.equal(params.get('code_challenge_method').toLowerCase(),'s256');
  }
  assert.equal(token.grant,'pkce');
  assert.equal(token.auth_code,'signup');
  assert.equal(createHash('sha256').update(token.code_verifier).digest('base64url'),redirects.at(-1).get('code_challenge'));
  assert.deepEqual(errors,[]);
  console.log('Lulus — tombol Google di masuk dan daftar, luring, batal, kode gagal, PKCE, sinkronisasi tanpa email.');
}finally{await browser.close()}
