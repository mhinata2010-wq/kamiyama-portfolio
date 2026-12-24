import {chromium} from 'playwright';
const output=process.argv[2]||'after';
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
for(const width of [1280,390]){
 const page=await browser.newPage({viewport:{width,height:800},hasTouch:width===390});
 await page.route('**/js/architecture.mjs',async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('renderer.render(scene,camera);','renderer.render(scene,camera);window.sample=()=>{renderer.render(scene,camera);return {...renderer.info.render}};');
  await route.fulfill({response,body});
 });
 await page.goto((process.env.PORTFOLIO_TEST_URL||'http://127.0.0.1:8031')+'/');
 await page.waitForSelector('[data-state="Idle"]',{state:'attached',timeout:60000});
 const result=await page.evaluate(async()=>{
  const ready=performance.now(), load=performance.getEntriesByType('navigation')[0].loadEventEnd;
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  await frame();const t=performance.now();
  for(let i=0;i<20;i++){window.sample();await frame()}
  return {ready,load,fps:20000/(performance.now()-t),...window.sample()};
 });
 console.log(output,width,result);
 await page.screenshot({path:'docs/architecture-research/'+output+'-'+width+'.png'});
 if(width===390)await page.locator('#architecture-canvas').screenshot({path:'docs/architecture-research/'+output+'-city.png'});
 await page.close();
}
await browser.close();
