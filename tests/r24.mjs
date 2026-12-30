import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mkdir,rm,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {randomBytes} from 'node:crypto';

// Keep optional browser downloads inside the ignored workspace.
if(existsSync('tmp/r24-browsers'))process.env.PLAYWRIGHT_BROWSERS_PATH=resolve('tmp/r24-browsers');
const {chromium,webkit,devices}=await import('playwright-core');
const {verifyExam}=await import('./itp.mjs');
const matrix=[
  ['android',chromium,'chrome',devices['Pixel 7']],
  ['iphone',webkit,null,devices['iPhone 15']],
  ['ipad',webkit,null,devices['iPad Pro 11']],
  ['tablet',chromium,'chrome',{viewport:{width:757,height:1024},isMobile:true,hasTouch:true}],
  ['laptop',chromium,'chrome',{viewport:{width:1366,height:768}}],
  ['edge',chromium,'msedge',{viewport:{width:1280,height:720}}]
];
const requested=new Set(process.argv.slice(process.argv.indexOf("--r24")+1));
const chosen=matrix.filter(([id])=>!requested.size||requested.has(id));
assert.ok(!requested.size||chosen.length===requested.size,'Pilih android, iphone, ipad, tablet, laptop atau edge');
let base,mail;

async function run(id,engine,channel,options){
  const browser=await engine.launch(channel?{channel}:{});
  const ctx=await browser.newContext({...options,reducedMotion:'reduce'});
  const mobile=!!options.hasTouch,dir=resolve('tmp/r24-qa',id);
  await mkdir(dir,{recursive:true});
  for(const old of ['hasil.json','gagal.png'])await rm(resolve(dir,old),{force:true});
  const errors=[],steps=[];
  let phase='Beranda';
  const p=await ctx.newPage();
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.message));
  const use=async el=>{
    if(mobile)await el.tap();
    else await el.press('Enter');
  };
  async function audit(name){
    phase=name;
    await p.evaluate(()=>document.fonts.ready);
    const layout=await p.evaluate(()=>{
      const overflow=[...document.querySelectorAll('nav a,.hero .cta,.wb-reader th,.wb-reader td,.exam-question label,.exam-timer,.listen-controls')]
        .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2)
        .map(n=>n.tagName+' '+n.textContent.trim().slice(0,40));
      for(const cell of document.querySelectorAll('.wb-reader th:first-child')){
        if(!cell.clientWidth)continue;
        const text=document.createRange();
        text.selectNodeContents(cell);
        if(text.getClientRects().length!==1||text.getBoundingClientRect().right>cell.getBoundingClientRect().right+1)
          overflow.push('Nomor tabel '+cell.innerText);
      }
      return {width:innerWidth,height:innerHeight,extra:document.documentElement.scrollWidth-innerWidth,overflow};
    });
    assert.ok(layout.extra<=1,JSON.stringify(layout));
    assert.deepEqual(layout.overflow,[]);
    assert.deepEqual(errors,[]);
    await p.screenshot({path:resolve(dir,name+'.png'),scale:'css'});
    steps.push([name,layout.width,layout.height]);
  }
  async function rotate(name){
    const {width,height}=p.viewportSize();
    await p.setViewportSize({width:height,height:width});
    await p.waitForFunction(landscape=>matchMedia('(orientation: landscape)').matches===landscape,height>width);
    await audit(name);
  }
  // Headless windows can both be visible. Explicitly exercise visibility events
  // and a time jump, without claiming to reproduce OS-level suspension.
  async function background(away){
    await p.evaluate(()=>{
      Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    try{await away()}finally{
      await p.evaluate(()=>{
        delete document.visibilityState;
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
    }
  }
  async function nav(hash,selector){
    await use(p.locator('nav [href="#'+hash+'"]'));
    await p.locator(selector).first().waitFor();
    await p.locator('nav [href="#'+hash+'"][aria-current=page]').waitFor();
  }
  try{
    await p.goto(base+'#beranda');
    const email=id+'@example.test',pw=randomBytes(16).toString('hex')+'!5Aa';
    const button=name=>p.getByRole('button',{name,exact:true});
    await use(button('Daftar akun'));
    await p.fill('[type=email]',email);
    await p.fill('[name=password]',pw);
    await p.fill('[name=confirmation]',pw);
    await use(button('Buat akun'));
    await use(p.locator('.code-option summary'));
    await p.fill('[name=token]',await mail(email));
    await use(button('Konfirmasi email'));
    await p.locator('.hero .cta').waitFor();
    const navTree=await p.getByRole('navigation',{name:'Utama'}).ariaSnapshot();
    assert.deepEqual(Array.from(navTree.matchAll(/- link "([^"]+)"/g),m=>m[1]),
      ['Beranda','Belajar','Kamus','Bank Soal','Progres']);
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
    await audit('Beranda');
    if(!mobile){
      // Initial render focuses main. Traverse the header back to the skip link.
      assert.equal(await p.evaluate(()=>document.activeElement.id),'main');
      for(let i=0;i<20&&!await p.locator('a.skip:focus').count();i++)await p.keyboard.press('Shift+Tab');
      assert.equal(await p.locator('a.skip:focus').count(),1);
      await p.keyboard.press('Enter');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'main');
    }
    await use(p.getByRole('button',{name:'Profil belajar'}));
    const dialog=p.getByRole('dialog',{name:'Profil belajar'});
    const name=dialog.getByRole('textbox',{name:'Nama panggilan'});
    await name.fill('Pelajar');
    await dialog.getByRole('spinbutton',{name:'Target soal per hari'}).fill('15');
    await rotate('Profil');
    assert.equal(await name.inputValue(),'Pelajar');
    await use(dialog.getByRole('button',{name:'Simpan',exact:true}));
    await dialog.waitFor({state:'hidden'});
    await rotate('Profil tersimpan');
    assert.match(await p.innerText('h1'),/Pelajar/);
    assert.equal(await p.evaluate(()=>db.target),15);
    await use(p.getByRole('link',{name:'Mulai belajar',exact:true}));
    await use(p.locator('.lesson-entry a[href="#belajar/parts"]'));
    const note=p.getByRole('textbox',{name:'Catatan Parts of speech'});
    await note.fill('R24 · '+id);
    await background(()=>rotate('Catatan'));
    await use(p.locator('[data-study="rate-lesson/known"]'));
    await p.reload();
    assert.equal(await note.inputValue(),'R24 · '+id);
    await rotate('Materi');
    await nav('bank','.bank-modes');
    await use(p.locator('[href="#bank/paket"]'));
    await use(p.locator('.check-lesson summary').first());
    await use(p.locator('.check-lesson a[href="#latihan/cek-parts"]'));
    const form=p.locator('#answer');
    for(let i=0;i<5;i++){
      const q=await form.getAttribute('data-question');
      const choice=await p.evaluate(q=>lessonChecks.resolve(q).answer,q);
      if(mobile)await form.locator('.answer').nth(choice).tap();
      else await form.getByRole('radio').nth(choice).press('Space');
      await use(form.locator('button'));
      await form.locator('.feedback.right').waitFor();
      await use(form.locator('button'));
      await p.waitForFunction(q=>document.querySelector('#answer')?.dataset.question!==q,q);
    }
    assert.equal(await p.innerText('.finish .ring b'),'100%');
    await audit('Latihan');
    await nav('progres','.progress');
    await nav('belajar','.lesson-entry');
    await nav('kamus','.wb-tabs');
    await use(p.getByRole('link',{name:'Per tema',exact:true}));
    const picker=p.getByRole('combobox',{name:'Pilih bab'});
    await picker.selectOption('8');
    await p.waitForURL('**/#kamus/bab/8');
    const reader=p.locator('.wb-reader');
    await audit('Kamus');
    // A fixed bottom bar must not prevent reaching the end of the last table.
    const last=reader.locator('tbody tr').last();
    await last.evaluate(row=>row.scrollIntoView({block:'center',behavior:'instant'}));
    await p.waitForFunction(()=>{
      const row=[...document.querySelectorAll('.wb-reader tbody tr')].at(-1);
      const r=row.getBoundingClientRect();
      return row.contains(document.elementFromPoint(r.left+r.width/2,r.bottom-3));
    });
    await audit('Baris terakhir');
    await rotate('Kamus diputar');
    assert.equal(await picker.inputValue(),'8');
    assert.equal(await reader.locator('tbody tr').count(),25);
    assert.equal(await reader.getByRole('table').count(),4);
    assert.deepEqual(await reader.locator('h3').allTextContents(),['Verb','Noun','Adjective','Adverb']);
    await use(p.locator('.heading [href="#kamus/cetak/8"]'));
    await p.locator('.wb-options [name=mono]').check();
    await rotate('Cetak');
    await p.emulateMedia({media:'print'});
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await p.locator('.wb-sheets.mono .wb-paper').count(),1);
    assert.equal(await p.locator('header').first().isVisible(),false);
    const paper=await p.locator('.wb-paper').evaluate(el=>{
      const foot=el.querySelector('.wb-foot').getBoundingClientRect();
      return [el.querySelectorAll('tbody tr').length,el.querySelectorAll('td i').length,
        el.scrollHeight<=el.clientHeight+1&&foot.bottom<=el.getBoundingClientRect().bottom+1,
        [...el.querySelectorAll('table')].every(t=>t.getBoundingClientRect().bottom<=foot.top+1)];
    });
    assert.deepEqual(paper,[25,55,true,true]);
    if(engine===chromium){
      const pdf=await p.pdf({path:resolve(dir,'bab-8.pdf'),preferCSSPageSize:true,printBackground:true});
      assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
    }
    await p.emulateMedia({media:'screen'});
    await nav('bank','.bank-modes');
    await use(p.locator('[href="#bank/paket"]'));
    await use(p.locator('.listen-banner a'));
    await p.waitForSelector('.listen-toggle:enabled');
    await use(p.getByRole('button',{name:'Putar percakapan'}));
    await p.waitForFunction(()=>document.querySelector('audio').currentTime>0.05);
    await rotate('Audio');
    await use(p.getByRole('button',{name:'Jeda percakapan'}));
    const audio=p.locator('.listen-player audio');
    const position=await audio.evaluate(a=>a.currentTime);
    await background(()=>rotate('Audio dijeda'));
    assert.ok(await audio.evaluate((a,t)=>a.paused&&Math.abs(a.currentTime-t)<.2,position));
    await use(p.locator('.listen-replay'));
    await p.waitForFunction(()=>!document.querySelector('.listen-player audio').paused);
    await nav('beranda','.hero');
    await p.goto('about:blank');
    phase='Ujian';
    await verifyExam(p,{base,mobile,rotate,background,nav});
    await audit('Hasil ujian');
    assert.equal(await p.evaluate(()=>allAttempts().filter(t=>t.pack==='cek-parts').length),1);
    console.log('Lulus',id,channel||'WebKit',browser.version(),'· belajar, Kamus, cetak, MP3 dan ITP 140 soal');
    await writeFile(resolve(dir,'hasil.json'),JSON.stringify({id,version:browser.version(),navTree,steps},null,2));
  }catch(error){
    console.error('Gagal',id,phase,p.url(),errors.slice(0,3));
    await p.screenshot({path:resolve(dir,'gagal.png'),scale:'css',timeout:3500}).catch(()=>{});
    throw error;
  }finally{await browser.close()}
}
export async function verify(site,url,inbox){
  base=url+'/';
  mail=inbox;
  for(const row of chosen)await run(...row);
}
