const assert = require('node:assert/strict'), path = require('node:path');
const { chromium } = require(process.env.HOTVIEW_PLAYWRIGHT || 'playwright');
(async () => {
 const b = await chromium.launch({ executablePath:process.env.HOTVIEW_CHROMIUM, args:['--no-sandbox'] });
 const ctx = await b.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,locale:'en-US',reducedMotion:'reduce', colorScheme:'light'});
 const p = await ctx.newPage(), errors = [];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('requestfailed',r=>errors.push(r.url()));
 const qa = path.resolve(process.env.HOTVIEW_QA_OUTPUT || 'qa-output');
 require('fs').mkdirSync(qa,{recursive:true});
 const destinations = [['after', path.resolve(__dirname,'../docs')]];
 if(process.env.HOTVIEW_BASELINE_DOCS) destinations.unshift(['before',process.env.HOTVIEW_BASELINE_DOCS]);
 for(const [name, root] of destinations){
   await p.goto('file://'+root+'/index.html');
   await p.evaluate(() => Promise.all([...document.images].map(i => { i.loading='eager'; return i.decode().catch(()=>{}); })));
   await p.screenshot({path:qa+'/pages-'+name+'.png',fullPage:true});
 }
 const check = async(name, fn)=>{await fn(); console.log('PASS',name)};
 await check('offline relative resources', async()=>{
   assert.equal(await p.evaluate(()=>[...document.images].every(i=>i.complete && i.naturalWidth>0)),true);
   assert.equal(await p.locator('h1').innerText(),'Hotview.');
 });
 await check('all five languages, headers and accessible select',async()=>{
   for(const [lang, html] of [['en','en'],['zh','zh-CN'],['ja','ja'],['de','de'],['ru','ru']]){
     await p.selectOption('#language',lang);
     assert.equal(await p.locator('html').getAttribute('lang'),html);
     assert(!((await p.locator('[data-i18n]').allTextContents()).some(x=>!x||x==='undefined')));
   }
 });
 await check('theme cycle and persistence after reload',async()=>{
   await p.selectOption('#language','zh');
   await p.locator('#theme').click();
   await p.locator('#theme').click();
   assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
   await p.reload();
   assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
   assert.equal(await p.locator('html').getAttribute('lang'),'zh-CN');
 });
 await p.screenshot({path:qa+'/pages-dark-zh.png',fullPage:true});
 await check('keyboard skip target and navigation anchors',async()=>{
   await p.keyboard.press('Tab');
   assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#main');
   await p.keyboard.press('Enter');
   assert(p.url().endsWith('#main'));
   for(const a of await p.locator('nav a').all()){
     const id=await a.getAttribute('href');
     assert.equal(await p.locator(id).count(),1);
   }
 });
 await check('no horizontal overflow at widths 320, 390, 768, 1440 in any language',async()=>{
   for(const width of [320,390,768,1440]){
     await p.setViewportSize({width,height:780});
     for(const lang of ['en','zh','ja','de','ru']){
       await p.selectOption('#language',lang);
       assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+':'+lang);
     }
   }
 });
 await p.setViewportSize({width:390,height:844});
 await p.selectOption('#language','zh');
 await p.evaluate(()=>document.activeElement.blur());
 await p.screenshot({path:qa+'/pages-mobile-zh.png',fullPage:true});
 await check('reduced motion CSS', async()=>assert.equal(await p.locator('.hero-art img').evaluate(e=>getComputedStyle(e).animationName),'none'));
 await check('live release destination is an official repository link',async()=>assert.equal(await p.locator('#download a').getAttribute('href'),'https://github.com/Hotsteel2901/Hotview/releases/latest'));
 await check('no browser errors',async()=>assert.deepEqual(errors,[]));
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
