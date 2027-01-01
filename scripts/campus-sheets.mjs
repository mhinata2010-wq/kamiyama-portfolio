// Run against the built site with the same Playwright as browser-check.mjs.
import {chromium} from 'playwright';
import {writeFile,mkdir} from 'node:fs/promises';
import {campus} from '../js/campus.mjs';
const out='docs/campus/';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const measures=[];
try{
 for(const [width,height] of [[1440,900],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<500});
  await page.route('**/js/architecture.mjs',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:(await response.text()).replace('function complete(){','function complete(){window.studio={T,models,scene,renderer,camera,draw,apply,pipeline,lib};')});
  });
  await page.goto((process.env.PORTFOLIO_TEST_URL||'http://127.0.0.1:8000/')+'?quality='+(process.env.QUALITY||'medium'));
  await page.waitForSelector('[data-state="Idle"]',{timeout:60000});
  await page.waitForFunction(()=>studio.lib.pending===0,{},{timeout:60000});
  await page.waitForTimeout(450);
  await page.screenshot({path:out+(width===390?'mobile':'city')+'.png'});
  if(width===1440){
   // the static illustration shown while loading and when WebGL is unavailable
   const raw=await page.evaluate(async()=>{const {renderer,pipeline,draw,camera,apply}=studio,{overviewPose}=await import('/js/arch/camera.mjs');camera.aspect=1.6;apply(overviewPose(1.6));camera.updateProjectionMatrix();renderer.setPixelRatio(1);renderer.setSize(1440,900,false);pipeline.setSize();draw();return renderer.domElement.toDataURL('image/webp',.84).split(',')[1]});
   await writeFile('images/campus-overview.webp',Buffer.from(raw,'base64'));
   if(process.env.FALLBACK_ONLY)break;
  }
  const metrics=await page.evaluate(async()=>{
   const {renderer,draw}=studio;
   const start=performance.now();
   for(let i=0;i<20;i++){await new Promise(requestAnimationFrame);draw()}
   return {fps:+(20000/(performance.now()-start)).toFixed(1),...renderer.info.render,domReadyMs:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)};
  });
  measures.push({width,height,...metrics});console.log(width,metrics);
  if(width===390){await page.close();continue}
  await page.evaluate(async()=>{
   const {models,renderer}=studio;
   for(const m of models.values())m.exhibit?.activate();
   renderer.shadowMap.enabled=false;
   renderer.setPixelRatio(1);
   renderer.setSize(640,512,false);
  });
  await page.waitForTimeout(800);
  for(const site of [null,...campus]){
   const result=await page.evaluate(async s=>{
    const {T,models,renderer,scene}=studio;
    const {unit}=await import('/js/campus.mjs');
    const m=[...models.values()].find(m=>m.b.site.id===s?.id);
    for(const o of scene.children)o.visible=!m||o===m.group||!!o.isLight;
    scene.background=new T.Color('#faf9f4');
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    canvas.width=1980;canvas.height=m?1900:1670;
    function text(str,x,y,size=20){
     ctx.font='bold '+size+'px monospace';ctx.fillStyle='#1d2926';ctx.fillText(str,x,y);
    }
    ctx.fillStyle='#faf9f4';ctx.fillRect(0,0,1980,1900);
    text(m?s.id+'   /   '+s.name:'A-001   /   PORTFOLIO CITY',36,62,40);
    text(m?'X '+s.x+'   Z '+s.z+'   |   '+s.width+' x '+s.depth+' m   |   EAVE '+s.eave+'   TOP '+s.height+' m':'NORTH  +Z     /     GL 0.000     /     METRES',36,104);
    function view(i,label,v,span,center,cut=false){
     const x=24+i%3*650,y=140+Math.floor(i/3)*574;
     const r=span*unit/2,c=new T.OrthographicCamera(-r,r,r*.8,-r*.8,cut?36:.05,90);
     const target=new T.Vector3(...center).multiplyScalar(unit);
     if(m)target.add(m.group.position);
     c.position.copy(target).addScaledVector(new T.Vector3(...v).normalize(),36);
     if(v[1]===1)c.up.set(0,0,-1);
     c.lookAt(target);renderer.render(scene,c);
     const scale=m?1:3;
     ctx.drawImage(renderer.domElement,x,y,640*scale,512*scale);
     text(label+'    /    '+(+span.toFixed(2))+' m',x+12,y+514*scale);
     ctx.fillRect(x+12,y+468*scale,640*scale*(m?1:5)/span,4);
     text(m?'1m':'5m',x+12,y+460*scale,15);
     return c;
    }
    if(!m){
     const c=view(0,'SITE PLAN',[0,1,0],72,[2,0,-4]);
     for(const model of models.values()){
      const pt=model.group.position.clone().project(c);
      const x=24+960*(1+pt.x),y=140+768*(1-pt.y);
      ctx.fillStyle='white';ctx.fillRect(x-50,y-22,100,44);
      text(model.b.site.id,x-37,y+8,28);
     }
    }else{
     const span=Math.max(s.width+3,s.height*1.32+2,s.depth+3),mid=[0,s.height/2,0];
     view(0,'01   SOUTH',[0,0,1],span,mid);
     view(1,'02   WEST',[-1,0,0],span,mid);
     view(2,'03   EAST',[1,0,0],span,mid);
     view(3,'04   NORTH',[0,0,-1],span,mid);
     view(4,'05   SECTION Z=0',[0,0,1],span,mid,true);
     view(5,'06   ENTRY DETAIL',[.32,.27,1],5.8,[0,1.75,s.depth/2]);
     for(let i=0;i<3;i++){
      if(i<Math.max(1,s.floors))view(6+i,'0'+(7+i)+'   PLAN L'+(i+1),[0,1,0],span,[0,1.55+i*(s.eave-.15)/Math.max(1,s.floors),0],true);
      else if(i===1)view(7,'08   ROOF PLAN',[0,1,0],span,mid);
      else view(8,'09   AXONOMETRIC',[.65,.82,1],span*1.39,mid);
     }
    }
    return {image:canvas.toDataURL('image/png').split(',')[1],windows:m?.group.userData.windows,parts:m?.group.userData.parts};
   },site);
   const id=site?.id||'A-001';
   await writeFile(out+id+'.png',Buffer.from(result.image,'base64'));
   if(site)await writeFile(out+id+'.json',JSON.stringify({site,windows:result.windows,parts:result.parts},(_,v)=>typeof v==='number'?+v.toFixed(5):v));
   console.log(id);
  }
  await page.close();
 }
 await writeFile(out+'metrics.json',JSON.stringify(measures,null,2));
}finally{await browser.close()}
