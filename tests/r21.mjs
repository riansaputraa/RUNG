import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {resolve,sep} from 'node:path';
import {buildReact} from '../scripts/build-react.mjs';
import {loadBank,results} from '../scripts/audit-drill.mjs';

const site=resolve('tmp/r21-qa/site');
const {drillBank}=loadBank();
const base='http://rung.test/';
await buildReact(undefined,undefined,site);
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});

// Derive the new sequence answers directly from the passage before consulting
// the stored key. One deliberately wrong choice exercises the feedback path.
function solve(q){
  switch(q.code){
    case 'handoff':return q.context.match(/(\w+) took over next/)[1];
    case 'stops':return q.context.match(/then to the (\w+ Room)/)[1];
    case 'timeline':return q.context.includes('on Wednesday.')?'Monday':'Tuesday';
    case 'reassign':return q.context.match(/and (\w+) swapped places/)[1];
    case 'adjacent':return q.context.match(/(\w+) came before/)[1];
    default:throw Error(q.id);
  }
}
async function run(width){
  const full=width===1280,count=full?15:3;
  const page=await browser.newPage({viewport:{width,height:full?960:844},isMobile:width<720,
    hasTouch:!full,reducedMotion:'reduce'});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(base).origin)return route.abort();
    const path=resolve(site,url.pathname==='/'?'index.html':url.pathname.slice(1));
    assert.ok(path.startsWith(site+sep));
    return route.fulfill({path});
  });
  const use=el=>full?el.press('Enter'):el.tap();
  const form=page.locator('#drill-settings');
  const all=new Set();
  await page.goto(base+'#bank');
  assert.match(await page.innerText('.drill-banner'),/11\.000/);
  await use(page.locator('.drill-banner a'));
  await form.locator('[name=topic]').selectOption('order');
  await form.locator('[name=level]').selectOption(full?'up':'5');
  await form.locator('[name=count]').fill(String(count));
  for(const round of [1,2]){
    await use(form.locator('button'));
    await page.waitForSelector('#answer');
    const ids=await page.evaluate(()=>drilling.draft.order);
    assert.equal(ids.length,count);
    assert.equal(new Set(ids.map(id=>drillBank.items.get(id).code)).size,count);
    for(const id of ids){
      assert.ok(!all.has(id));
      all.add(id);
      const q=drillBank.items.get(id);
      const current=page.locator(`#answer[data-question="${id}"]`);
      const fresh=q.version==='v2';
      const key=fresh?q.options.indexOf(solve(q)):q.answer;
      assert.equal(key,q.answer,id);
      const wrong=round===1&&q.level===5&&fresh;
      const n=wrong?(key+1)%4:key;
      const choice=current.locator('.answer').nth(n);
      if(full)await choice.locator('input').press('Space');
      else await choice.tap();
      const next=current.locator('button');
      if(wrong){
        await page.reload();
        assert.ok(await choice.locator('input').isChecked());
      }
      await use(next);
      if(fresh){
        const text=await current.locator('.feedback p').innerText();
        assert.equal(text,q.why);
        assert.ok(text.includes(q.reasons[n]));
        assert.equal(await current.locator('.answer.right').count(),1);
        assert.equal(await current.locator('.answer.wrong').count(),Number(wrong));
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        if(q.level===5){
          await page.screenshot({path:resolve('tmp/r21-qa',width+'-round-'+round+'.png')});
        }
      }
      await use(next);
    }
    await page.waitForSelector('.finish');
    assert.equal(await page.innerText('.finish .ring b'),Math.round(100*(count-(round===1?1:0))/count)+'%');
    if(round===1){
      await page.reload();
      await use(page.locator('.finish a[href="#drilling"]'));
      assert.equal(await form.locator('[name=topic]').inputValue(),'order');
      if(!full)await use(page.locator('[aria-label="Mode terang"]'));
    }
  }
  const history=await page.evaluate(()=>drilling.history);
  const levels=results(drillBank,history);
  assert.equal(levels[4].attempts,2);
  assert.equal(levels[4].correct,1);
  assert.equal(levels[4].transfer>=1,true);
  if(full)for(const row of levels.slice(0,4))assert.equal(row.correct,2);
  assert.deepEqual(errors,[]);
  console.log(width,'px',all.size,'ID berbeda · penerapan benar/percobaan',levels.map(l=>[l.passed,l.transfer]));
  await page.close();
}
try{for(const width of [1280,360,390,757])await run(width)}finally{await browser.close()}
