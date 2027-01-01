import assert from 'node:assert/strict';
import {runScenarios} from './theme-layout.mjs';

await runScenarios([390],async({p,go})=>{
  const mode='header .theme-switch';
  await p.emulateMedia({reducedMotion:'no-preference'});
  // Delay the lookup once to observe the loading and completion states.
  let release;
  const paused=new Promise(resolve=>{release=resolve});
  await p.route('**/assets/dictionary.json*',async route=>{
    await paused;await route.fallback();
  });
  await go('kamus');
  await p.getByText('Memuat kamus…',{exact:true}).waitFor();
  release();
  await p.waitForSelector('.wb-query:not([aria-busy])');
  for(const width of [390,757,1280]){
    await p.setViewportSize({width,height:844});
    for(const theme of ['dark','light']){
      await go('pengaturan');
      await p.getByLabel('Tema',{exact:true}).selectOption(theme);
      await p.click(mode);
      await p.waitForFunction(()=>getComputedStyle(document.querySelector('header .theme-switch svg')).animationName==='theme-squash');
      await p.click(mode);
      await p.press('[data-action=profile]','Enter');
      await p.waitForSelector('dialog[open] [name=nickname]:focus');
      assert.equal(await p.locator('dialog').evaluate(n=>getComputedStyle(n).animationName),'profile-open');
      await p.keyboard.press('Escape');
      await p.waitForFunction(()=>document.activeElement.matches('[data-action=profile]'));
      await p.press('[data-action=search]','Enter');
      await p.waitForSelector('dialog[open] [type=search]:focus');
      assert.equal(await p.locator('dialog label.search').evaluate(n=>getComputedStyle(n).animationName),'search-expand');
      await p.keyboard.press('Escape');
      await go('bank');
      await p.press('.bank-modes [href="#bank/paket"]','Enter');
      await p.waitForSelector('.moving-tab',{state:'attached'});
      await go('kamus');
      await p.press('.wb-tabs [href^="#kamus/bab"]','Enter');
      await p.waitForSelector('.moving-tab',{state:'attached'});
      await go('simulasi/structure');
      await p.waitForSelector('[name=itp-mode]');
      await p.locator('[name=itp-mode]:checked').focus();
      await p.keyboard.press('ArrowRight');
      await p.waitForSelector('.moving-tab',{state:'attached'});
      await go('kamus/cetak/1');
      await p.waitForSelector('[data-study=print-words]');
      await p.evaluate(()=>window.print=()=>{window.didPrint=true});
      await p.click('[data-study=print-words]');
      await p.waitForSelector('[data-study=print-words][aria-busy=true]:disabled');
      await p.waitForFunction(()=>window.didPrint);
      await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
      await p.waitForSelector('[data-study=print-words]:enabled');
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    }
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  await go('pengaturan');
  await p.click(mode);
  assert.equal(await p.locator(mode+' svg').evaluate(n=>getComputedStyle(n).animationName),'none');
  await p.press('[data-action=profile]','Enter');
  assert.equal(await p.locator('dialog').evaluate(n=>getComputedStyle(n).animationName),'none');
  await p.keyboard.press('Escape');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.getByLabel('Efek animasi').uncheck();
  await p.press('[data-action=search]','Enter');
  assert.equal(await p.locator('dialog label.search').evaluate(n=>getComputedStyle(n).animationName),'none');
  console.log('R29 interaksi lulus di 390, 757 dan 1280 px pada kedua tema.');
});
