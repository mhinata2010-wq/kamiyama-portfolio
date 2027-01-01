// Fixed comparison cameras for docs/reconstruction, with render cost at each camera.
//   node scripts/reconstruction-views.mjs <base-url> <output-dir> [high|medium|low]
// UNIT=.36 renders the previous build, whose scene used 0.36 units per metre.
// VIEWS=01-campus,04-design-exterior limits the run. Needs the same Playwright as browser-check.mjs.
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const [url,out,tier='high']=process.argv.slice(2),unit=+(process.env.UNIT||1),W=1440,H=900;
// eye, target (metres: x east, y up, z south), vertical field of view
const all={
 '01-campus':[[24,34,46],[1,0,-3],38],
 '02-bamboo-exterior':[[-27,1.7,32],[-17,2.2,13],50],
 '03-bamboo-detail':[[-14.2,1.9,20.6],[-15.6,2.2,18],45],
 '04-design-exterior':[[26,1.7,6],[16,2.6,-10],55],
 '05-design-interior':[[21.5,1.6,-8.2],[13,1.9,-16],65],
 '06-fieldnote':[[-29,1.7,7],[-17,3.9,-9],58],
 '07-glass-metal':[[-13.6,1.7,-1.2],[-14.9,1.6,-4.1],45]
};
const names=process.env.VIEWS?.split(',')||Object.keys(all),errors=[],result={};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:W,height:H},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/js/architecture.mjs',async r=>{
  const response=await r.fetch();
  await r.fulfill({response,body:(await response.text()).replace('function complete(){',"function complete(){window.studio={T,models,scene,renderer,...(typeof pipeline==='undefined'?{}:{pipeline,lib})};")});
 });
 const t0=Date.now();
 await page.goto(url+'/?quality='+tier);
 await page.waitForSelector('[data-state="Idle"]',{timeout:90000});
 result.idleMs=Date.now()-t0;
 await page.evaluate(()=>{for(const m of studio.models.values())m.exhibit?.activate()});
 await page.waitForFunction(()=>!studio.lib||studio.lib.pending===0,{},{timeout:60000});
 await page.waitForTimeout(1500);
 for(const name of names){
  const shot=await page.evaluate(([[eye,target,fov],u,w,h])=>{
   const {T,renderer,scene,pipeline,models}=studio,gl=renderer.getContext(),px=new Uint8Array(4);
   renderer.setPixelRatio(1);renderer.setSize(w,h,false);pipeline?.setSize();
   const c=new T.PerspectiveCamera(fov,w/h,pipeline?.12:.01,pipeline?900:200);
   c.position.set(...eye).multiplyScalar(u);c.lookAt(new T.Vector3(...target).multiplyScalar(u));c.updateMatrixWorld();
   for(const m of models.values())if(pipeline&&m.leaves)for(const l of m.leaves)l.m.position.x=l.home;
   const draw=()=>{if(pipeline){renderer.info.reset();pipeline.render(scene,c)}else renderer.render(scene,c);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};
   draw();const times=[];for(let i=0;i<3;i++){const t=performance.now();draw();times.push(performance.now()-t)}
   draw();const image=renderer.domElement.toDataURL('image/png').split(',')[1];
   return {image,ms:Math.round(times.sort((a,b)=>a-b)[1]),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,memory:{...renderer.info.memory}};
  },[all[name],unit,W,H]);
  await writeFile(out+'/'+name+'.png',Buffer.from(shot.image,'base64'));
  delete shot.image;result[name]=shot;console.log(name,JSON.stringify(shot));
 }
}finally{await browser.close()}
result.errors=errors;
await writeFile(out+'/metrics.json',JSON.stringify({url,tier,unit,width:W,height:H,...result},null,1)+'\n');
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
