// Recorre las ediciones web y Windows sin escribir en una partida real.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const {chromium}=require(require.resolve('playwright-core',{paths:[root,path.join(root,'.work')]}));
async function launch(){
  if(process.env.MIGA_CHROME)return chromium.launch({executablePath:process.env.MIGA_CHROME});
  for(const channel of ['chrome','msedge']){
    try{return await chromium.launch({channel})}catch{}
  }
  return chromium.launch();
}
async function check(browser,entry,full){
  const page=await browser.newPage({viewport:{width:1300,height:800}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('requestfailed',r=>errors.push(r.url().slice(0,150)));
  page.setDefaultTimeout(5000);
  const click=selector=>page.locator(selector).first().click();
  const current=()=>page.evaluate(()=>Miga.parseSave(localStorage.getItem(Miga.key)));
  const enter=async()=>{
    await click('nav [data-panel=room]');
    await click('[data-action=decorate]');
    await page.waitForSelector('#design:not([hidden])');
    assert.equal(await page.locator('[data-item]').count(),await page.evaluate(()=>MigaContent.items.length));
  };
  try{
    await page.goto(pathToFileURL(path.join(root,entry)).href);
    await page.waitForSelector('#lvl .ico');
    await page.evaluate(()=>document.fonts.ready);
    assert.equal((await current()).stock.table,2);
    await click('#demand');await click('.showcase [data-action=feature]');
    assert.equal((await current()).featured,1);
    await click('.tile[data-id="0"]');await click('[data-action=practice][data-i="0"]');
    await page.waitForSelector('.mg-board');
    await page.keyboard.press('Escape');
    await enter();
    await click('[data-item=cactus]');await click('[data-do=buy]');
    assert.equal((await current()).stock.cactus,1);
    await click('[data-do=cancel]');
    assert.equal((await current()).layout.some(p=>p.k==='cactus'),false);
    await enter();
    await click('[data-do=inventory]');await page.fill('#shopSearch','cact');
    assert.equal(await page.locator('[data-item]').count(),1);
    await click('[data-item=cactus]');
    // Centro de una casilla libre en la parte derecha de la grilla.
    const tile=await page.evaluate(()=>{
      const tray=document.querySelector('#workbench').getBoundingClientRect();
      const k=Math.min(tray.left/1340,(innerHeight-96)/854);
      return [tray.left*.5+63*4*k,innerHeight*.5+(30*11-212)*k];
    });
    await page.mouse.click(...tile);
    await click('[data-do=apply]');
    const stored=await current();
    assert.equal(stored.layout.filter(p=>p.k==='cactus').length,1);
    assert.ok(await page.evaluate(s=>MigaInventory.fame(s)>MigaInventory.fame(Miga.fresh()),stored));
    if(full){
      const upgrade=await page.evaluate(()=>{
        const s=Miga.fresh();
        Object.assign(s,{cash:5e7,xp:4000,served:6001});
        s.recipes.fill(1);return s;
      });
      await click('[data-panel=settings]');
      const picking=page.waitForEvent('filechooser');
      await click('[data-action=import]');
      await (await picking).setFiles({name:'copia.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(upgrade))});
      await click('[data-action=restore]');
      for(let i=0;i<3;i++){
        await click('nav [data-panel=room]');await click('[data-action=lots]');await click('.lot');await click('#lotbar [data-action=buy]');
        assert.equal((await current()).plots,i+1);
      }
      await enter();await click('[data-group=Ambiente]');
      await click('[data-item=floor2]');await click('[data-do=buy]');await click('[data-do=apply]');
      assert.equal((await current()).floor,2);
      await click('nav [data-panel=room]');await click('[data-panel=friends]');await click('[data-action=example]');
      assert.equal(await page.locator('.comparison canvas').count(),2);
      await click('.exit');
      for(let i=0;i<8;i++){
        await click('nav [data-panel=menu]');await click('.tile[data-id="'+i+'"]');await click('[data-action=practice][data-i="'+i+'"]');
        await page.waitForSelector('.mg-board');await page.keyboard.press('Escape');
      }
      await page.setViewportSize({width:390,height:844});
      await enter();await click('[data-do=inventory]');
      assert.ok(await page.locator('[data-do=apply]').isVisible());
      await click('[data-do=cancel]');
      await page.reload();
      await page.waitForSelector('#lvl .ico',{state:'attached'});
      assert.equal((await current()).floor,2);
      assert.equal((await current()).plots,3);
    }
    assert.deepEqual(errors,[]);
    console.log(entry+' OK');
  }catch(err){
    if(errors.length)console.error(errors);
    throw err;
  }finally{await page.close()}
}
(async()=>{
  const browser=await launch();
  try{
    await check(browser,'index.html',true);
    for(const entry of ['Miga-Bistro.html','dist/Miga-Bistro/juego/index.html']){
      if(fs.existsSync(path.join(root,entry)))await check(browser,entry,false);
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
