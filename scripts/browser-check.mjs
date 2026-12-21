import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const base = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:8000';
const browser=await chromium.launch({headless:true,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
const errors=[];
const report=[];
await mkdir('test-artifacts',{recursive:true});
try {
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('[data-state="Constructing"],[data-state="Idle"]',{timeout:15000});
 await page.screenshot({path:'test-artifacts/construction-desktop.png',animations:'allow'});
 await page.waitForSelector('[data-state="Idle"]',{timeout:10000});
 assert.equal(await page.locator('#architecture-canvas').isVisible(),true);
 assert.equal(await page.locator('.architecture-index [data-building-link]').count(),7);
 assert.equal(await page.locator('.architecture-stage').evaluate(e=>e.classList.contains('webgl-ready')),true);
 await page.screenshot({path:'test-artifacts/architecture-desktop.png',animations:'disabled'});
 const stageRect=await page.locator('.architecture-stage').boundingBox();
 await page.mouse.click(stageRect.x+stageRect.width*.5,stageRect.y+stageRect.height*.78);
 await page.waitForSelector('[data-state="Room"]',{timeout:12000});
 await page.getByRole('button',{name:'展示室を閉じて建築群に戻る'}).click();
 await page.waitForSelector('[data-state="Idle"]',{timeout:10000});
 await page.locator('[data-building-link="b-fieldnote"]').focus();
 await page.keyboard.press('Enter');
 await page.waitForSelector('[data-state="Room"]',{timeout:10000});
 assert.equal(await page.locator('[data-room="b-fieldnote"]').isVisible(),true);
 await page.screenshot({path:'test-artifacts/room-fieldnote.png',animations:'disabled'});
 await page.keyboard.press('Escape');
 await page.waitForSelector('[data-state="Idle"]',{timeout:6000});
 report.push('Architecture: WebGL construction, 7 links, keyboard entry, camera/room, Escape exit');
 page.on('pageerror',e=>errors.push(e.message));
 async function visit(path){
   const response=await page.goto(base+path,{waitUntil:'load'});
   assert.equal(response.status(),200,path);
   assert.equal(await page.locator('h1').count(),1);
   assert.equal(await page.locator('main').count(),1);
 }
 for(const width of [320,375,390,768,1024,1440,1920]){
   await page.setViewportSize({width,height:900});
   for(const path of ['/','/works/','/works/fieldnote/','/works/zone/','/skills/','/contact/']){
     await visit(path);
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
     assert.ok(overflow<=1,'horizontal overflow '+width+' '+path+': '+overflow);
   }
   report.push('Responsive '+width+'px: six main routes without horizontal overflow');
 }
 await page.setViewportSize({width:1440,height:900});
 await visit('/');
 await page.waitForSelector('[data-state="Idle"]',{timeout:12000});
 await page.screenshot({path:'test-artifacts/home-desktop.png',fullPage:true,animations:'disabled'});
 await page.getByRole('link',{name:'制作実績を見る →'}).first().click();
 await page.waitForURL('**/works/');
 assert.equal(await page.locator('.project-card:visible').count(),5);
 await page.getByRole('button',{name:'Motion',exact:true}).click();
 assert.equal(await page.locator('.project-card:visible').count(),1);
 await page.getByRole('button',{name:'すべて',exact:true}).click();
 await page.getByRole('button',{name:'Index',exact:true}).click();
 assert.ok(await page.locator('.project-grid.index').count());
 await page.getByRole('button',{name:'Grid',exact:true}).click();
 await page.locator('[data-project="fieldnote"] a').click();
 await page.waitForURL('**/works/fieldnote/');
 assert.equal(await page.getByRole('heading',{name:'FIELDNOTE',exact:true}).count(),1);
 await page.getByRole('link',{name:'Web & Software',exact:true}).first().click();
 await page.waitForURL('**/skills/web/');
 assert.ok(await page.locator('a[href="/works/fieldnote/"]').count());
 await page.goBack();await page.waitForURL('**/works/fieldnote/');
 assert.equal(await page.getByRole('heading',{name:'制作意図・設計判断'}).count(),1);
 await page.screenshot({path:'test-artifacts/case-desktop.png',fullPage:true,animations:'disabled'});
 await visit('/works/zone/');
 assert.equal(await page.locator('video[controls][playsinline]').count(),1);
 assert.equal((await page.request.get(base+'/media/zone-motion.mp4')).status(),200);
 for(const image of await page.locator('img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')))){
   assert.equal((await page.request.get(base+image)).status(),200,image);
 }
 await visit('/contact/');
 assert.equal(await page.locator('form').evaluate(f=>f.checkValidity()),false);
 assert.ok(await page.locator('input[type="email"][required]').count());
 // Intentionally never submit a real form.
 await page.emulateMedia({reducedMotion:'reduce'});
 await visit('/');
 await page.waitForSelector('[data-state="Idle"]',{timeout:12000});
 assert.equal(await page.locator('#architecture-skip').isVisible(),false);
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'test-artifacts/home-mobile.png',fullPage:true,animations:'disabled'});
 await visit('/works/');
 await page.screenshot({path:'test-artifacts/works-mobile.png',fullPage:true,animations:'disabled'});
 const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 const fallback=await noJS.newPage();
 await fallback.goto(base+'/');
 assert.equal(await fallback.locator('.architecture-fallback').isVisible(),true);
 assert.equal(await fallback.locator('[data-building-link]:visible').count(),7);
 await fallback.goto(base+'/works/');
 assert.equal(await fallback.locator('.project-card:visible').count(),5);
 await fallback.locator('[data-project="zone"] a').click();
 await fallback.waitForURL('**/works/zone/');
 assert.ok(await fallback.getByRole('heading',{name:'制作意図・設計判断'}).isVisible());
 await noJS.close();
 const fallbackContext=await browser.newContext({viewport:{width:390,height:844}});
 const blocked=await fallbackContext.newPage();
 await blocked.route('**/vendor/three.module.min.js',route=>route.abort());
 await blocked.goto(base+'/');
 await blocked.waitForSelector('[data-state="ErrorFallback"]',{timeout:12000});
 assert.equal(await blocked.locator('.architecture-fallback').isVisible(),true);
 assert.equal(await blocked.locator('[data-building-link]:visible').count(),7);
 await blocked.locator('[data-building-link="b-zone"]').click();
 await blocked.waitForURL('**/works/zone/');
 await fallbackContext.close();
 assert.equal(errors.length,0,errors.join('\n'));
 report.push('PASS: architecture, filter & index, case detail + skills link, back navigation, native media, form validation without send, reduced motion, and no-JS browsing; zero page errors.');
 console.log(report.join('\n'));
}finally{await browser.close()}
