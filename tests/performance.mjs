import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {chromium} from 'playwright-core';
import {buildReact} from '../scripts/build-react.mjs';

// Real HTTP, no Playwright routes (interception disables the browser cache).
const out='tmp/r22-bench';
await buildReact(undefined,undefined,out);
const server=spawn('python',['-u','-c',`
import runpy, functools, sys
s=runpy.run_path('scripts/serve-preview.py')
files=functools.partial(s['PreviewFiles'],directory=sys.argv[1])
with s['PreviewServer'](('127.0.0.1',0),files) as server:
    print(server.server_port)
    server.serve_forever()
`,out],{stdio:['ignore','pipe','ignore']});
const lines=createInterface({input:server.stdout});
const portReady=new Promise((resolve,reject)=>{
  server.once('error',reject);
  lines.once('line',resolve);
  lines.once('close',()=>reject(Error('Server pratinjau R22 gagal dimulai.')));
});
let browser;
const network={offline:false,latency:65,downloadThroughput:1250000,uploadThroughput:250000};

async function measure(context,url){
  const p=await context.newPage();
  const cdp=await context.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',network);
  p.setDefaultTimeout(60000);
  await p.goto(url+'#beranda',{waitUntil:'commit'});
  const home=await p.waitForFunction(()=>{
    const goal=document.querySelector('.goal');
    return goal?.offsetWidth&&!goal.disabled&&performance.now();
  });
  await p.waitForLoadState('networkidle');
  const bytes=()=>p.evaluate(()=>['navigation','resource'].flatMap(t=>performance.getEntriesByType(t))
    .reduce((n,e)=>n+(e.name.startsWith(location.origin+'/')?e.transferSize:0),0));
  const homeBytes=await bytes();
  await p.evaluate(()=>{performance.mark('search');location.hash='kamus/cari/went'});
  const first=await p.waitForFunction(()=>document.querySelector('.wb-result [data-term="go"]')?.offsetWidth&&
    performance.measure('first','search').duration);
  const full=await p.waitForFunction(()=>document.querySelector('.wb-stats')?.textContent.includes('250.000')&&
    performance.measure('full','search').duration);
  await p.evaluate(()=>{
    document.addEventListener('playing',()=>performance.measure('audio','listen'),{capture:true,once:true});
    performance.mark('listen');
    location.hash='latihan/listening';
  });
  await p.waitForFunction(()=>{
    const button=document.querySelector('.listen-toggle:enabled');
    if(button){button.click();return true}
  });
  const audio=await p.waitForFunction(()=>performance.getEntriesByName('audio','measure')[0]?.duration);
  const row={homeMs:Math.round(await home.jsonValue()),firstMs:Math.round(await first.jsonValue()),
    fullMs:Math.round(await full.jsonValue()),audioMs:Math.round(await audio.jsonValue()),homeBytes,totalBytes:await bytes()};
  assert.ok(row.totalBytes>=row.homeBytes&&row.fullMs>=row.firstMs);
  await p.close();
  return row;
}

try{
  const port=await portReady;
  browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
  const url='http://127.0.0.1:'+port+'/';
  console.log(JSON.stringify({chrome:browser.version(),network}));
  const results={first:[],repeat:[]};
  for(let i=0;i<3;i++){
    const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
    for(const [visit,rows] of Object.entries(results)){
      const row=await measure(context,url);
      rows.push(row);
      console.log(JSON.stringify({run:i+1,visit,...row}));
    }
    await context.close();
  }
  for(const [visit,rows] of Object.entries(results)){
    const median=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,rows.map(r=>r[k]).sort((a,b)=>a-b)[1]]));
    console.log(JSON.stringify({visit,median}));
  }
}finally{
  server.kill();
  await browser?.close();
}
