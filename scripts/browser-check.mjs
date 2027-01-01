import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { coloredBuildings, constructionOrder } from '../js/architecture-data.mjs';
import { exhibitKinds } from '../js/architecture-exhibits.mjs';
const tourIds=constructionOrder(coloredBuildings.filter(b=>b.detailUrl)).map(b=>b.id);
async function scrollRoom(page,i){
 await page.evaluate(({i,n})=>{const j=document.querySelector('[data-architecture-journey]'),h=j.querySelector('.architecture-hero');window.scrollTo({top:scrollY+j.getBoundingClientRect().top+(j.offsetHeight-h.offsetHeight)*(i+.87)/(n+1),behavior:'instant'})},{i,n:tourIds.length});
 // The scroll listener is requestAnimationFrame-scheduled. Wait for the
 // expected physical crossing and mounted interactive board together; merely
 // seeing the same room during the approach does not mean it has been entered.
 await page.waitForFunction(id=>{
  const stage=document.querySelector('[data-architecture-stage]');
  return stage.dataset.state==='Tour'&&stage.dataset.windowPhase==='inside'&&stage.dataset.projection==='perspective'&&!!document.querySelector('.architecture-room.panel-interactive [data-room="'+id+'"]:not([hidden])');
 },tourIds[i],{timeout:45000});
 assert.equal(await page.locator('.architecture-room.tour-open').getAttribute('role'),'region');
 assert.equal(await page.locator('.architecture-room.tour-open').getAttribute('aria-modal'),null);
 assert.equal(await page.locator('[data-architecture-stage]').getAttribute('data-window-phase'),'inside');
 assert.equal(await page.locator('[data-architecture-stage]').getAttribute('data-projection'),'perspective');
 assert.equal(await page.locator('.architecture-room').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
 const model=coloredBuildings.find(b=>b.id===tourIds[i]);
 assert.equal(await page.locator('[data-architecture-stage]').getAttribute('data-exhibit-kind'),exhibitKinds[model.projectId]);
 assert.ok(Number(await page.locator('[data-architecture-stage]').getAttribute('data-exhibit-meshes'))>=5);
 assert.equal(await page.locator('[data-room="'+tourIds[i]+'"]').evaluate(e=>getComputedStyle(e).transform),'none');
 assert.equal(await page.locator('.journey-nav,.journey-progress,[data-journey-label]').count(),0);
 const link=page.locator('[data-room-detail="'+tourIds[i]+'"]');
 const r=await link.boundingBox(),v=page.viewportSize();
 assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=v.width+1&&r.y+r.height<=v.height+1);
 await page.waitForFunction(()=>{const s=document.querySelector('[data-architecture-stage]');return s.dataset.exhibitImages===s.dataset.exhibitExpectedImages},{},{timeout:45000});
}
/** Point on the canvas just below a building's pin, i.e. on the building itself. */
async function onBuilding(page,id){
 const pin=await page.locator('[data-go="'+id+'"]').boundingBox(),view=page.viewportSize();
 return [pin.x+pin.width/2,pin.y+pin.height+Math.min(view.width*.05,46)];
}
const base = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:8000';
const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
// SECTION=tour|rooms|responsive|pages|mobile runs one part, so they can run side by side.
const section=name=>!process.env.SECTION||process.env.SECTION===name;
const errors=[];
const report=[];
await mkdir('test-artifacts',{recursive:true});
try {
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 if(section('tour')){
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('[data-intro-phase="name"]',{timeout:45000});
 assert.equal(await page.locator('.intro-name,.architecture-kicker').count(),0);
 assert.equal(await page.locator('.architecture-copy h1').isVisible(),true);
 await page.screenshot({path:'test-artifacts/intro-name.png',animations:'allow'});
 await page.waitForSelector('[data-intro-phase="build"]',{timeout:45000});
 await page.screenshot({path:'test-artifacts/construction-desktop.png',animations:'allow'});
 await page.waitForSelector('[data-state="Idle"]',{timeout:45000});
 assert.equal(await page.locator('#architecture-canvas').isVisible(),true);
 assert.equal(await page.locator('.architecture-index [data-building-link]').count(),7);
 assert.equal(await page.locator('.architecture-stage').evaluate(e=>e.classList.contains('webgl-ready')),true);
 await page.screenshot({path:'test-artifacts/architecture-desktop.png',animations:'disabled'});
 assert.equal((await page.locator('h1').textContent()).replace(/\s+/g,''),'BUILDINGMYWORLD.');
 assert.equal(await page.locator('#works,#about,#capabilities,#news,#contact,#approach').count(),0);
 assert.equal(await page.locator('header nav a[href="/works/"]').isVisible(),true);
 assert.equal(await page.locator('header nav a[href="/about/"]').isVisible(),true);
 await page.evaluate(()=>{const j=document.querySelector('[data-architecture-journey]'),h=j.querySelector('.architecture-hero');window.scrollTo({top:(j.offsetHeight-h.offsetHeight)*.55/6,behavior:'instant'})});
 await page.waitForSelector('[data-window-phase="outside"]');
 assert.equal(await page.locator('.architecture-room').isVisible(),false);
 assert.equal(await page.locator('.journey-nav,.journey-progress,[data-journey-label]').count(),0);
 await page.screenshot({path:'test-artifacts/window-approach.png',animations:'disabled'});
 for(let i=0;i<tourIds.length;i++){await scrollRoom(page,i);await page.screenshot({path:'test-artifacts/gallery-'+tourIds[i]+'.png',animations:'disabled'})}
 assert.ok(await page.locator('header nav a[href="/about/"]').isVisible());
 await scrollRoom(page,0);
 await page.screenshot({path:'test-artifacts/scroll-first-room.png',animations:'disabled'});
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.waitForSelector('[data-state="Idle"]');
 assert.equal(await page.locator('.architecture-room').isVisible(),false);
 }
 if(section('rooms')){
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('[data-state="Idle"]',{timeout:60000});
 assert.equal(await page.locator('.stage-pin:visible').count(),tourIds.length);
 await page.mouse.click(...await onBuilding(page,'b-fieldnote'));
 await page.waitForSelector('[data-state="Focusing"],[data-state="Entering"]',{timeout:45000});
 await page.screenshot({path:'test-artifacts/moving-to-building.png',animations:'allow'});
 await page.waitForSelector('[data-state="Room"]',{timeout:45000});
 assert.equal(await page.locator('.stage-location').innerText().then(t=>t.includes('FIELDNOTE')),true);
 // step up to the work, then back to the room
 await page.getByRole('button',{name:'作品に近づく'}).click();
 await page.getByRole('button',{name:'空間を見る'}).waitFor();
 await page.waitForFunction(()=>document.querySelector('.stage-location span').textContent==='展示作品',{},{timeout:45000});
 await page.getByRole('button',{name:'展示室を閉じて建築群に戻る'}).click();
 await page.waitForSelector('[data-state="Idle"]',{timeout:45000});
 await page.waitForSelector('[data-state="Idle"]',{timeout:45000});
 await page.locator('[data-building-link="b-fieldnote"]').focus();
 await page.keyboard.press('Enter');
 await page.waitForSelector('[data-state="Room"]',{timeout:45000});
 assert.equal(await page.locator('[data-room="b-fieldnote"]').isVisible(),true);
 await page.screenshot({path:'test-artifacts/room-fieldnote.png',animations:'disabled'});
 await page.keyboard.press('Escape');
 await page.waitForSelector('[data-state="Idle"]',{timeout:45000});
 await page.locator('[data-building-link="b-lasting-experiences"]').focus();
 await page.keyboard.press('Enter');
 await page.waitForSelector('[data-state="Room"]',{timeout:45000});
 await page.locator('[data-room-detail="b-lasting-experiences"]').click();
 await page.waitForURL('**/works/lasting-experiences/');
 await page.goBack();
 await page.waitForSelector('[data-state="Idle"]',{timeout:45000});
 report.push('Architecture: staged name/construction/portfolio, five unique procedural 3D galleries and image assets, no facade DOM overlay/step counter, reversible scroll, WebGL, keyboard/click entry, Escape exit');
 }
 async function visit(path){
   const response=await page.goto(base+path,{waitUntil:'load'});
   assert.equal(response.status(),200,path);
   assert.equal(await page.locator('h1').count(),1);
   assert.equal(await page.locator('main').count(),1);
 }
 if(section('responsive'))for(const width of [320,375,390,768,1024,1440,1920]){
   await page.setViewportSize({width,height:900});
   for(const path of ['/','/works/','/works/fieldnote/','/works/zone/','/skills/','/contact/']){
     await visit(path);
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
     assert.ok(overflow<=1,'horizontal overflow '+width+' '+path+': '+overflow);
   }
   report.push('Responsive '+width+'px: six main routes without horizontal overflow');
 }
 if(section('pages')){
 await page.setViewportSize({width:1440,height:900});
 await visit('/');
 await page.waitForSelector('[data-state="Idle"]',{timeout:45000});
 await page.screenshot({path:'test-artifacts/home-desktop.png',fullPage:false,animations:'disabled'});
 // manual quality switch: a saved choice is honoured, and one press steps to the next tier
 const stage=page.locator('[data-architecture-stage]');
 await page.evaluate(()=>localStorage.setItem('architecture-quality','medium'));await page.reload();
 await page.waitForSelector('[data-state="Idle"]',{timeout:60000});
 assert.equal(await stage.getAttribute('data-quality'),'medium');
 await page.getByRole('button',{name:'描画品質を切り替える'}).click({timeout:60000});
 await page.waitForFunction(()=>document.querySelector('[data-architecture-stage]').dataset.quality==='low',{},{timeout:60000});
 assert.equal(await page.evaluate(()=>localStorage.getItem('architecture-quality')),'low');
 await page.evaluate(()=>localStorage.removeItem('architecture-quality'));
 await page.locator('header nav a[href="/works/"]').click();
 await page.waitForURL('**/works/');
 assert.equal(await page.locator('.project-card:visible').count(),5);
 await page.getByRole('button',{name:'Motion',exact:true}).click();
 assert.equal(await page.locator('.project-card:visible').count(),1);
 await page.getByRole('button',{name:'すべて',exact:true}).click();
 await page.getByRole('button',{name:'Index',exact:true}).click();
 assert.ok(await page.locator('.project-grid.index').count());
 assert.equal(await page.locator('.index-facts:visible').count(),5);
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
 }
 if(section('mobile')){
 await page.emulateMedia({reducedMotion:'reduce'});
 await visit('/');
 await page.waitForSelector('[data-state="Idle"]',{timeout:45000});
 assert.equal(await page.locator('#architecture-skip').isVisible(),false);
 for(const id of tourIds){ // every building opens directly from its pin
  await page.locator('[data-go="'+id+'"]').click();
  await page.waitForSelector('[data-state="Room"]',{timeout:45000});
  assert.equal(await page.locator('[data-room="'+id+'"]').isVisible(),true);
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-state="Idle"]',{timeout:45000});
 }
 assert.equal(await page.locator('.journey-enabled').count(),0);
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.locator('.journey-enabled').count(),0);
 assert.equal(await page.locator('.architecture-hint').isVisible(),false);
 await page.locator('.menu-toggle').click();
 assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');
 assert.equal(await page.locator('#primary-nav').isVisible(),true);
 await page.keyboard.press('Escape');
 await page.screenshot({path:'test-artifacts/home-mobile.png',fullPage:true,animations:'disabled'});
 await visit('/works/');
 await page.screenshot({path:'test-artifacts/works-mobile.png',fullPage:true,animations:'disabled'});
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const mobileTour=await mobile.newPage();
 await mobileTour.goto(base+'/');
 await mobileTour.waitForSelector('[data-state="Idle"]',{timeout:45000});
 assert.equal(await mobileTour.locator('.journey-enabled').count(),0);
 await mobileTour.locator('#architecture-canvas').evaluate(e=>e.scrollIntoView({block:'end',behavior:'instant'}));
 await mobileTour.touchscreen.tap(...await onBuilding(mobileTour,'b-fieldnote'));
 await mobileTour.waitForSelector('[data-state="Room"]',{timeout:45000});
 assert.equal(await mobileTour.locator('[data-room="b-fieldnote"]').isVisible(),true);
 await mobileTour.locator('.room-close').tap();
 await mobileTour.waitForSelector('[data-state="Idle"]',{timeout:45000});
 await mobileTour.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
 await mobileTour.waitForTimeout(300);
 assert.equal(await mobileTour.locator('[data-architecture-stage]').getAttribute('data-state'),'Idle');
 await mobileTour.screenshot({path:'test-artifacts/mobile-no-scroll-tour.png',animations:'disabled'});
 await mobileTour.locator('[data-building-link="b-fieldnote"]').click();
 await mobileTour.waitForURL('**/works/fieldnote/');
 await mobile.close();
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
 await blocked.waitForSelector('[data-state="ErrorFallback"]',{timeout:45000});
 assert.equal(await blocked.locator('.architecture-fallback').isVisible(),true);
 assert.equal(await blocked.locator('[data-building-link]:visible').count(),7);
 await blocked.locator('[data-building-link="b-zone"]').click();
 await blocked.waitForURL('**/works/zone/');
 await fallbackContext.close();
 }
 assert.equal(errors.length,0,errors.join('\n'));
 report.push(process.env.SECTION?'PASS: '+process.env.SECTION:'PASS: architecture, filter & index, case detail + skills link, back navigation, native media, form validation without send, reduced motion, and no-JS browsing; zero page errors.');
 console.log(report.join('\n'));
}finally{await browser.close()}
