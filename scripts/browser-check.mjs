import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const base = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:8000';
const browser=await chromium.launch({headless:true});
const errors=[];
const report=[];
await mkdir('test-artifacts',{recursive:true});
try {
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 assert.equal(await page.locator('.opening').count(),1);
 assert.equal(await page.locator('.opening').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('portfolio-opening-v3')),'1');
 await page.screenshot({path:'test-artifacts/opening-desktop.png',animations:'allow'});
 await page.waitForFunction(()=>!document.documentElement.classList.contains('intro-active'),{},{timeout:3500});
 assert.equal(await page.locator('.hero-mosaic .hero-tile:visible').count(),3);
 await page.reload({waitUntil:'domcontentloaded'});
 assert.equal(await page.locator('html.intro-active').count(),0);
 report.push('Opening: decorative split curtain, auto-cleanup, first visit only, three project entry links');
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
 await page.waitForFunction(()=>!document.querySelector('#motion-toggle').hidden);
 await page.waitForFunction(()=>{const c=document.querySelector('canvas');if(!c)return false;return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)});
 await page.getByRole('button',{name:'モーションを停止'}).click();
 assert.equal(await page.getByRole('button',{name:'モーションを再開'}).count(),1);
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
 assert.equal(await page.locator('#motion-toggle').isVisible(),false);
 assert.equal(await page.locator('.opening').isVisible(),false);
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'test-artifacts/home-mobile.png',fullPage:true,animations:'disabled'});
 await visit('/works/');
 await page.screenshot({path:'test-artifacts/works-mobile.png',fullPage:true,animations:'disabled'});
 const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 const fallback=await noJS.newPage();
 await fallback.goto(base+'/');
 assert.equal(await fallback.locator('.opening').isVisible(),false);
 assert.equal(await fallback.locator('.hero-tile:visible').count(),3);
 await fallback.goto(base+'/works/');
 assert.equal(await fallback.locator('.project-card:visible').count(),5);
 await fallback.locator('[data-project="zone"] a').click();
 await fallback.waitForURL('**/works/zone/');
 assert.ok(await fallback.getByRole('heading',{name:'制作意図・設計判断'}).isVisible());
 await noJS.close();
 assert.equal(errors.length,0,errors.join('\n'));
 report.push('PASS: hero draw/pause, filter & index, case detail + skills link, back navigation, native media, form validation without send, reduced motion, and no-JS browsing; zero page errors.');
 console.log(report.join('\n'));
}finally{await browser.close()}
