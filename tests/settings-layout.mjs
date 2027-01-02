import assert from 'node:assert/strict';
import {runScenarios} from './theme-layout.mjs';

await runScenarios([390],async({p,go})=>{
  const capture=process.env.RUNG_CAPSULE_CAPTURE;
  const capsule=()=>p.locator('.settings-tabs').evaluate(el=>{
    const css=getComputedStyle(el),r=el.getBoundingClientRect();
    return {border:css.borderTop,background:css.backgroundColor,radius:css.borderRadius,padding:css.padding,
      gap:css.gap,width:Math.round(r.width),height:Math.round(r.height),left:Math.round(r.left)};
  });
  const measure=()=>p.evaluate(()=>{
    const shell=document.querySelector('.settings-page');
    const box=element=>{const r=element.getBoundingClientRect();return [r.left,r.right,r.top,r.bottom]};
    return {shell:box(shell),tabs:box(shell.querySelector('.settings-tabs')),
      cards:[...shell.querySelectorAll('.account-grid>.account-box,.account-grid>.account-info')].map(box),
      overflow:document.documentElement.scrollWidth>innerWidth};
  });
  for(const width of [320,390,660,1280]){
    await p.setViewportSize({width,height:844});
    for(const theme of ['dark','light']){
      await go('pengaturan');await p.locator('#setting-theme').selectOption(theme);
      const display=await measure();
      const expected=await capsule();
      assert.match(expected.border,/^1px solid/);
      for(const [i,tab] of ['Audio','Akun & keamanan','Privasi & data','Tampilan'].entries()){
        await p.getByRole('link',{name:tab,exact:true}).click();
        await p.locator('.settings-tabs [aria-current]').filter({hasText:tab}).waitFor();
        if(capture&&width!==320)await p.locator('.settings-page').screenshot({path:`tmp/capsule-${capture}-${width}-${theme}-${i}.png`});
        if(capture!=='before')assert.deepEqual(await capsule(),expected,{tab,width,theme});
      }
      for(const [name,count] of [['Akun & keamanan',1],['Privasi & data',2]]){
        const link=p.getByRole('link',{name,exact:true});
        await link.press('Enter');
        await p.locator(count===1?'.settings-security .account-box':'.settings-privacy .account-info').waitFor();
        const account=await measure();
        assert.equal(account.overflow,false);
        assert.equal(account.cards.length,count);
        assert.ok([0,1].every(i=>Math.abs(account.shell[i]-display.shell[i])<=1),JSON.stringify({width,theme,display,account}));
        assert.ok(Math.abs(account.cards[0][0]-display.shell[0])<=1);
        assert.ok(Math.abs(account.cards.at(-1)[1]-display.shell[1])<=1);
        if(count===2&&width>740){
          assert.equal(account.cards[0][2],account.cards[1][2]);
        }
      }
      await p.locator('#open-delete').press('Enter');
      assert.equal(await p.getByRole('button',{name:'Hapus akun permanen'}).isDisabled(),true);
      await p.getByRole('button',{name:'Batal',exact:true}).press('Enter');
      await p.waitForFunction(()=>document.activeElement.id==='open-delete');
    }
  }
  await go('pengaturan/akun');
  await p.setViewportSize({width:320,height:844});
  const header=p.locator('.account-box h2');
  await header.evaluate(el=>el.textContent='panjang'.repeat(22)+'@example.test');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  console.log('R29A: 32 kapsul tab, 16 tata letak dan konfirmasi keyboard lulus.');
});
