// Scene controller: loads the renderer, owns the page state and connects the architecture
// modules. Static links and the illustration remain usable whenever WebGL is unavailable.
import {assemble,createLandscape,roomVolumes} from './campus-model.mjs';
import {coloredBuildings,constructionOrder,galleryLayout} from './architecture-data.mjs';
import {createGalleryExhibit} from './architecture-exhibits.mjs';
import {createMaterials} from './arch/materials.mjs';
import {createLighting} from './arch/lighting.mjs';
import {createPipeline} from './arch/pipeline.mjs';
import {tiers,savedTier,saveTier,detectTier,lowerTier,createGovernor} from './arch/quality.mjs';
import {overviewPose,buildingPoses,createPath,enterPath,transferPath,ease,transitions} from './arch/camera.mjs';
const stage=document.querySelector('[data-architecture-stage]');
if(stage) initialize().catch(error=>{console.warn('3D view unavailable:',error?.message||error);fallback()});
function fallback(){
 document.documentElement.classList.remove('architecture-loading','architecture-experience','architecture-ready','architecture-interior');
 stage.closest('[data-architecture-journey]')?.classList.remove('journey-enabled');
 const r=stage.querySelector('.architecture-room');if(r)r.hidden=true;
 stage.dataset.state='ErrorFallback';
 stage.classList.remove('webgl-ready');
 for(const q of ['#architecture-skip','#architecture-reset','.stage-pins','.stage-tools','.stage-location'])stage.querySelector(q)?.setAttribute('hidden','');
 stage.querySelector('.architecture-loader')?.setAttribute('hidden','');
 stage.querySelector('.architecture-hint').textContent='3D表示を利用できません。作品一覧からご覧ください';
}
async function initialize(){
 const T=await import('/vendor/three.module.min.js');
 const $=q=>stage.querySelector(q);
 const canvas=$('canvas'),skip=$('#architecture-skip'),reset=$('#architecture-reset'),room=$('.architecture-room'),tooltip=$('.architecture-tooltip'),pins=$('.stage-pins'),tools=$('.stage-tools'),place=$('.stage-location'),loaderBar=$('.architecture-loader'),status=document.querySelector('#architecture-status');
 const hero=stage.closest('.architecture-hero'),journey=stage.closest('[data-architecture-journey]'),root=document.documentElement;
 const media=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 720px)');
 const probe=document.createElement('canvas').getContext('webgl2');if(!probe)throw new Error('WebGL 2 is not supported');
 const detected=detectTier(probe);probe.getExtension('WEBGL_lose_context')?.loseContext();
 let choice=savedTier()||'auto',tier=tiers[choice==='auto'?detected:choice];
 const renderer=new T.WebGLRenderer({canvas,antialias:!tier.ao,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.06;renderer.transmissionResolutionScale=1;renderer.info.autoReset=false;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.12,900),ray=new T.Raycaster(),pointer=new T.Vector2();
 const models=new Map(),ordered=constructionOrder(coloredBuildings),visitable=ordered.filter(b=>b.detailUrl);
 let lib,lighting,pipeline,landscape,raf=0,last=0,elapsed=0,visible=true,selected=null,hovered=null,transition=null,destroyed=false,previousFocus=null;
 let state='Initializing',currentRoom=null,tourId=null,scrollFrame=0,manual=false,panelId=null,panelInteractive=false,shot='interior';
 let width=1,height=1,current=null,look={yaw:0,pitch:0},basePose=null,frames=0;
 function setState(next){
  if(next!==state&&!transitions[state]?.includes(next))console.warn('Unexpected camera state',state,next);
  state=next;stage.dataset.state=next;pins.hidden=!['Idle','Hovering'].includes(next);tools.hidden=['Initializing','Constructing'].includes(next);
  locate();
 }
 const message=s=>{status.textContent=s};
 const exhibitFor=id=>room.querySelector('[data-room="'+id+'"]');
 const aspect=()=>width/height;
 function locate(){
  const id=currentRoom||selected||tourId,b=id&&models.get(id)?.b,inside=['Room','Tour'].includes(state)&&panelInteractive;
  place.querySelector('strong').textContent=b?b.title:'CAMPUS';
  place.querySelector('span').textContent=b?inside?(shot==='work'&&state==='Room'?'展示作品':'展示室'):state==='Exiting'?'退出中':'入口へ移動中':'全体俯瞰';
  place.hidden=['Initializing','Constructing'].includes(state);
 }
 // — building set-up —
 function lettering(text,{note='',w=1024,h=160,color='#f4f3ef',size=92}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
  const paint=()=>{ctx.clearRect(0,0,w,h);ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 '+size+'px azo-mono, "iroha-23kaede-stdn", monospace';ctx.letterSpacing='8px';ctx.fillText(text,w/2,note?h*.4:h*.54,w*.96);if(note){ctx.letterSpacing='3px';ctx.font='400 '+size*.4+'px azo-mono, monospace';ctx.fillText(note,w/2,h*.77,w*.94)}};
  paint();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  document.fonts?.load('700 76px azo-mono',text).then(()=>{if(destroyed)return;paint();t.needsUpdate=true;request()}).catch(()=>{});
  return t;
 }
 function plate(group,texture,w,h,x,y,z,time=.9){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),lib.print(texture,{transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));
  m.position.set(x,y,z);m.userData.art=true;m.userData.time=time;m.userData.own=true;m.renderOrder=4;group.add(m);
  const back=new T.Mesh(new T.BoxGeometry(w+.12,h+.06,.03),lib.print(null,{color:'#1b1c1d',roughness:.45}));back.position.set(x,y,z-.018);back.userData.art=true;back.userData.time=time;back.userData.own=true;back.castShadow=true;group.add(back);
  return texture;
 }
 function create(b){
  const group=new T.Group();group.position.set(...b.position);group.userData.id=b.id;
  const build=assemble(T,b,group,lib),textures=[],[x,y,z]=group.userData.sign;
  textures.push(plate(group,lettering(b.title),b.detailUrl?1.9:3.0,b.detailUrl?.297:.42,x,y,z+.05));
  for(const p of group.userData.boards||[])textures.push(plate(group,lettering(p.text,{note:p.note,w:512,h:200,size:84}),1.12,.44,p.x,p.y,p.z));
  const leaves=group.userData.leaves;
  scene.add(group);
  if(!b.detailUrl)return {b,group,build,textures,nonInteractive:true};
  const el=exhibitFor(b.id),dd=el.querySelectorAll('dd'),meta={title:el.querySelector('h2').textContent,category:el.querySelector('.eyebrow').textContent,summary:el.querySelector('[data-room-summary]').textContent,role:dd[0]?.textContent,tech:dd[1]?.textContent};
  const holder=new T.Group();holder.userData.art=true;holder.userData.time=.95;group.add(holder);
  let real=null;
  const exhibit={
   ensure(){if(!real&&!destroyed){real=createGalleryExhibit(T,b,galleryLayout(b),lib,meta,aspect(),request);holder.add(real.group);renderer.shadowMap.needsUpdate=true}return real},
   activate(){this.ensure()?.activate()},
   get kind(){return real?.kind||b.buildingType},get objectMeshes(){return real?.objectMeshes||0},get loaded(){return real?.loaded||0},get expectedImages(){return real?.expectedImages||0},get objects(){return real?.objects},dispose(){real?.dispose()}};
  return {b,group,build,exhibit,textures,leaves};
 }
 function cleanup(m){
  m.exhibit?.dispose();m.textures.forEach(t=>t.dispose());
  m.group.traverse(o=>{if(o.isMesh){if(o.userData.own)o.material.dispose();if(o.isInstancedMesh)o.dispose();o.geometry.dispose()}});scene.remove(m.group);
 }
 function teardown(){for(const m of models.values())cleanup(m);models.clear();landscape?.dispose();pipeline?.dispose();lighting?.dispose();lib?.dispose()}
 function build(){
  teardown();
  lib=createMaterials(T,tier,{onLoad:left=>{
   loaderBar.style.setProperty('--loaded',String(1-left/Math.max(1,lib.total)));
   if(!left){loaderBar.hidden=true;renderer.shadowMap.needsUpdate=true}
   request();
  }});
  lib.setRooms(roomVolumes(coloredBuildings));
  lighting=createLighting(T,renderer,scene,tier);pipeline=createPipeline(T,renderer,tier);
  landscape=createLandscape(T,scene,lib,coloredBuildings);
  const p=state==='Constructing'?0:1;
  for(const b of ordered){const m=create(b);models.set(b.id,m);m.build(p)}
  landscape.setProgress(1);
  stage.dataset.quality=tier.name;renderer.shadowMap.needsUpdate=true;
 }
 // — camera —
 const overview=()=>overviewPose(aspect());
 const poses=m=>buildingPoses(m.b,aspect());
 const near=new T.Vector3();
 function apply(p){
  basePose=p;
  camera.position.set(...p.eye);near.set(...p.target);
  if(look.yaw||look.pitch){
   const d=near.sub(camera.position),r=d.length(),yaw=Math.atan2(d.x,d.z)+look.yaw,pitch=Math.asin(d.y/r)+look.pitch;
   near.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(r).add(camera.position);
  }
  camera.up.set(0,1,0);camera.lookAt(near);
  if(camera.fov!==p.fov){camera.fov=p.fov;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld();current=p;stage.dataset.projection='perspective';
 }
 const portal=m=>new T.Vector3(m.b.position[0],1.4,m.b.position[2]+m.b.depth/2);
 function draw(){
  if(destroyed||!visible||document.hidden||!lib)return;
  for(const m of models.values())if(m.leaves){
   const open=T.MathUtils.smoothstep(9-camera.position.distanceTo(portal(m)),0,4.5);
   for(const {m:leaf,home,shift} of m.leaves)leaf.position.x=home+open*shift;
  }
  renderer.info.reset();pipeline.render(scene,camera);frames++;
  updateRoomState();if(!pins.hidden)placePins();
 }
 function request(){if(!raf&&visible&&!document.hidden&&!destroyed)raf=requestAnimationFrame(tick)}
 const phase=name=>{hero.dataset.introPhase=name};
 function complete(){
  for(const m of models.values())m.build(1);
  phase('portfolio');root.classList.add('architecture-ready');root.classList.remove('architecture-loading');
  setState('Idle');skip.hidden=true;message('建築群の準備ができました。建物を選択して作品をご覧いただけます。');
  renderer.shadowMap.needsUpdate=true;apply(overview());draw();
 }
 const governor=createGovernor({apply:()=>{fit()},demote(){if(choice==='auto'&&tier.name!=='low')changeTier(lowerTier(tier.name))}});
 let shadowStep=-1;
 function tick(now){
  raf=0;const raw=last?now-last:0,dt=Math.min(250,raw);last=now;
  if(raw)governor.sample(raw);
  if(state==='Constructing'){
   elapsed+=dt;
   phase(elapsed<240?'empty':elapsed<900?'name':'build');
   ordered.forEach((b,i)=>models.get(b.id)?.build(Math.max(0,Math.min(1,(elapsed-800-i*230)/1900))));
   const step=Math.floor(elapsed/(tier.name==='low'?500:120));if(step!==shadowStep){shadowStep=step;renderer.shadowMap.needsUpdate=true}
   const a=overview(),t=ease(Math.min(1,elapsed/4000)),s=.10*(1-t);
   apply({...a,eye:[a.eye[0]-a.eye[0]*s*2.2,a.eye[1]*(1-s*1.5),a.eye[2]*(1-s*.5)]});
   if(elapsed>=4050)complete();else request();
  }
  if(transition){
   transition.elapsed+=dt;const p=Math.min(1,transition.elapsed/transition.duration);
   apply(transition.path(ease(p)));transition.mark?.(ease(p));
   if(p>=1){const end=transition.end;transition=null;end?.()}else request();
  }
  draw();if(!raf)last=0;
 }
 /** One movement at a time; a new request replaces the old one from the current pose. */
 function travel(path,duration,end,mark){governor.reset();transition={path,duration:media.matches?1:duration,elapsed:0,end,mark};last=0;request()}
 function fit(){
  const ratio=Math.min(devicePixelRatio||1,tier.dpr)*governor.scale;
  renderer.setPixelRatio(Math.max(.5,ratio));renderer.setSize(width,height,false);pipeline.setSize();
 }
 function resize(){
  const r=stage.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);
  camera.aspect=aspect();camera.updateProjectionMatrix();fit();
  if(['Idle','Hovering','Initializing','Constructing'].includes(state))apply(overview());
  else if(state==='Tour')syncScroll();
  else if(state==='Room'&&currentRoom)apply(poses(models.get(currentRoom))[shot]);
  else if(['Focusing','Entering','Exiting'].includes(state)){transition=null;closeRoom(true)}
  if(journey.classList.contains('journey-enabled')!==(!media.matches&&innerWidth>720))configureExperience();
  draw();request();
 }
 function changeTier(name){
  if(tier.name===name)return;
  tier=tiers[name];build();fit();markQuality();
  const keep=currentRoom||panelId;if(keep)models.get(keep).exhibit.activate();
  draw();
 }
 // — UI over the scene —
 const pinList=visitable.map(b=>{const el=document.createElement('button');el.type='button';el.className='stage-pin';el.dataset.go=b.id;el.innerHTML='<span></span>';el.firstChild.textContent=b.title;el.setAttribute('aria-label',exhibitFor(b.id).querySelector('h2').textContent+' の展示室に入る');el.addEventListener('click',()=>select(b.id));pins.append(el);return {b,el}});
 const spot=new T.Vector3();
 function placePins(){
  for(const {b,el} of pinList){
   spot.set(b.position[0],b.height+1.1,b.position[2]).project(camera);
   el.style.transform=`translate(${((spot.x+1)/2*width).toFixed(1)}px,${((1-spot.y)/2*height).toFixed(1)}px) translate(-50%,-100%)`;
  }
 }
 const qualityButton=tools.querySelector('[data-quality]'),lookButton=tools.querySelector('[data-shot]');
 function markQuality(){qualityButton.textContent='画質 '+(choice==='auto'?'自動（'+tier.label+'）':tier.label)}
 qualityButton.addEventListener('click',()=>{
  const list=['auto','high','medium','low'];choice=list[(list.indexOf(choice)+1)%list.length];saveTier(choice);governor.reset();
  changeTier(choice==='auto'?detected:choice);markQuality();message('画質を'+qualityButton.textContent.slice(3)+'に変更しました');
 });
 lookButton.addEventListener('click',()=>{
  if(state!=='Room'||transition)return;
  const m=models.get(currentRoom),from=current;shot=shot==='interior'?'work':'interior';settle();
  travel(createPath([from,poses(m)[shot]]),900,()=>{locate()});lookButton.textContent=shot==='work'?'空間を見る':'作品に近づく';
 });
 const settle=()=>{look.yaw=look.pitch=0};
 function find(e){
  if(!['Idle','Hovering'].includes(state))return null;
  const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pointer,camera);
  // bounding volumes are enough to choose a building and stay cheap on detailed meshes
  let best=null,distance=Infinity;const box=new T.Box3(),hit=new T.Vector3();
  for(const m of models.values()){
   const b=m.b;box.min.set(b.position[0]-b.width/2,0,b.position[2]-b.depth/2);box.max.set(b.position[0]+b.width/2,b.site.eave+.6,b.position[2]+b.depth/2);
   if(ray.ray.intersectBox(box,hit)){const d=hit.distanceTo(camera.position);if(d<distance){distance=d;best=m}}
  }
  return best&&!best.nonInteractive?best.b.id:null;
 }
 function clearHover(){hovered=null;tooltip.hidden=true;canvas.style.cursor=state==='Room'?'grab':'default';for(const p of pinList)p.el.classList.remove('is-active');if(state==='Hovering')setState('Idle')}
 function showHover(id){
  if(!id){if(hovered)clearHover();return}
  if(id===hovered)return;hovered=id;if(state!=='Hovering')setState('Hovering');canvas.style.cursor='pointer';
  for(const p of pinList)p.el.classList.toggle('is-active',p.b.id===id);
  const el=exhibitFor(id);tooltip.querySelector('strong').textContent=models.get(id).b.title;tooltip.querySelector('small').textContent=el.querySelector('.eyebrow').textContent;tooltip.hidden=false;
 }
 // HTML carries the readable description and the detail link; artwork and labels are in the scene.
 function panel(model,interactive=false){
  model.exhibit.activate();
  if(panelId!==model.b.id){
   panelId=model.b.id;room.querySelectorAll('[data-room]').forEach(el=>el.hidden=el.dataset.room!==panelId);
   room.classList.add('mounted-room');room.setAttribute('aria-labelledby','room-title-'+panelId);
  }
  panelInteractive=interactive;room.hidden=!interactive;
  if(interactive)room.removeAttribute('aria-hidden');else room.setAttribute('aria-hidden','true');
  exhibitFor(panelId).inert=!interactive;room.classList.toggle('panel-interactive',interactive);root.classList.toggle('architecture-interior',interactive);locate();
 }
 function clearPanel(){
  if(!panelId)return;
  panelId=null;panelInteractive=false;room.hidden=true;room.classList.remove('mounted-room','panel-interactive','tour-open','room-open');
  room.querySelectorAll('[data-room]').forEach(el=>{el.hidden=true;el.inert=false});
  root.classList.remove('architecture-interior');room.removeAttribute('aria-hidden');
  for(const k of ['exhibitKind','exhibitMeshes','exhibitImages','exhibitExpectedImages'])delete stage.dataset[k];
 }
 function updateRoomState(){
  if(!panelId)return;
  const m=models.get(panelId);
  stage.dataset.windowPhase=camera.position.z<portal(m).z?'inside':'outside';
  stage.dataset.exhibitKind=m.exhibit.kind;stage.dataset.exhibitMeshes=String(m.exhibit.objectMeshes);
  stage.dataset.exhibitImages=String(m.exhibit.loaded);stage.dataset.exhibitExpectedImages=String(m.exhibit.expectedImages);
 }
 function showRoom(id){
  currentRoom=id;shot='interior';setState('Room');panel(models.get(id),true);
  room.classList.add('room-open');room.setAttribute('role','dialog');room.setAttribute('aria-modal','true');reset.hidden=true;lookButton.hidden=false;lookButton.textContent='作品に近づく';canvas.style.cursor='grab';
  previousFocus=document.activeElement;room.querySelector('.room-close').focus({preventScroll:true});
  message(exhibitFor(id).querySelector('h2').textContent+' の展示室。ドラッグまたは左右キーで見回せます。');draw();
 }
 function select(id){
  if(!models.has(id)||models.get(id).nonInteractive||!['Idle','Hovering'].includes(state))return;
  clearHover();hideTour();settle();manual=true;hero.classList.add('manual-active');selected=id;setState('Focusing');reset.hidden=false;
  const m=models.get(id);message(exhibitFor(id).querySelector('h2').textContent+' の入口に移動しています');m.exhibit.activate();
  if(media.matches){apply(poses(m).interior);showRoom(id);return}
  travel(enterPath(m.b,aspect(),current),3900,()=>showRoom(id),()=>{
   if(state==='Focusing'&&camera.position.distanceTo(portal(m))<5){setState('Entering');panel(m)}
  });
 }
 function closeRoom(immediate=false){
  const id=currentRoom||selected||panelId,m=models.get(id),inside=m&&camera.position.z<portal(m).z&&Math.abs(camera.position.x-m.b.position[0])<m.b.width/2;
  room.classList.remove('room-open');if(m&&panelId)panel(m,false);
  currentRoom=null;transition=null;settle();lookButton.hidden=true;reset.hidden=true;clearHover();if(!['Idle','Hovering','Room','Focusing','Entering','Tour'].includes(state))state='Idle';setState('Exiting');
  const finish=()=>{clearPanel();delete stage.dataset.windowPhase;selected=null;manual=false;hero.classList.remove('manual-active');setState('Idle');message('建築群に戻りました');if(previousFocus instanceof HTMLElement&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});previousFocus=null;draw()};
  if(immediate||media.matches){apply(overview());finish();return}
  const p=m&&poses(m),home=overview();
  // leave through the same doorway when inside; otherwise rise from the present position
  if(m&&inside)travel(createPath([current,p.threshold,p.portal,p.approach,p.via,home]),3000,finish);
  else if(m)travel(createPath([current,p.via,home]),1700,finish);
  else travel(createPath([current,home]),1400,finish);
 }
 function hideTour(){if(!tourId)return;tourId=null;clearPanel();room.setAttribute('role','dialog');room.setAttribute('aria-modal','true');room.removeAttribute('aria-labelledby')}
 function showTour(m,interactive){tourId=m.b.id;panel(m,interactive);room.classList.remove('room-open');room.classList.add('tour-open');room.setAttribute('role','region');room.removeAttribute('aria-modal')}
 function scrollPosition(){const extent=Math.max(1,journey.offsetHeight-hero.offsetHeight);return Math.max(0,Math.min(1,-journey.getBoundingClientRect().top/extent))}
 const routes=new Map();
 const route=(key,make)=>{const k=key+aspect().toFixed(3);if(!routes.has(k))routes.set(k,make());return routes.get(k)};
 function syncScroll(){
  if(!journey.classList.contains('journey-enabled')||destroyed||manual)return;
  const n=visitable.length,x=scrollPosition()*(n+1);
  if(state==='Constructing'){if(x<.12)return;complete()}
  if(x<=.12||x>=n+.96){
   hideTour();delete stage.dataset.windowPhase;hero.classList.remove('tour-active');if(state==='Tour')setState('Idle');
   if(['Idle','Hovering'].includes(state)){apply(overview());draw()}return;
  }
  clearHover();settle();if(state!=='Tour')setState('Tour');hero.classList.add('tour-active');
  const i=Math.min(n,Math.floor(x)),t=x-i,from=i>0?visitable[i-1]:null,to=i<n?visitable[i]:null,A=aspect();
  const local=b=>route('in'+b.id,()=>{const p=buildingPoses(b,A);return createPath([p.via,p.approach,p.portal,p.threshold,p.interior])});
  const span=(a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
  let pose,active=null,interactive=false;
  if(!from){ // first room, directly from the overview
   pose=route('first'+to.id,()=>enterPath(to,A))(span(.12,.78));active=t>.5?to:null;interactive=t>=.78;
  }else if(!to){
   if(t<.45){pose=local(from)(1-span(0,.45));active=from;interactive=t<.02}
   else pose=route('home'+from.id,()=>createPath([buildingPoses(from,A).via,overviewPose(A)]))(span(.45,.95));
  }else if(t<.30){pose=local(from)(1-span(0,.30));active=from;interactive=t<.02}
  else if(t<.46)pose=route(from.id+to.id,()=>transferPath(from,to,A))(span(.30,.46));
  else{pose=local(to)(span(.46,.78));active=t>.56?to:null;interactive=t>=.78}
  apply(pose);
  if(active)showTour(models.get(active.id),interactive);else{hideTour();delete stage.dataset.windowPhase;locate()}
  draw();
 }
 function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;syncScroll()})}
 function configureExperience(){
  // Mobile is tap-first: no scroll-driven movement and no gesture that competes with the page.
  const enhanced=!media.matches&&innerWidth>720;
  root.classList.toggle('architecture-experience',enhanced);journey.classList.toggle('journey-enabled',enhanced);
  journey.style.setProperty('--journey-length',String(1+(visitable.length+1)*1.36));
  if(!enhanced){hideTour();hero.classList.remove('tour-active');if(state==='Tour')setState('Idle')}
 }
 // — input —
 addEventListener('scroll',onScroll,{passive:true});
 let down=null;
 canvas.addEventListener('pointermove',e=>{
  if(down&&state==='Room'&&!transition){
   if(e.pointerType==='mouse'&&!e.buttons){down=null;return}
   look.yaw=Math.max(-1.15,Math.min(1.15,down.yaw+(e.clientX-down.x)*.0042));look.pitch=Math.max(-.32,Math.min(.38,down.pitch+(e.clientY-down.y)*.003));
   apply(basePose);request();return;
  }
  if(e.pointerType==='mouse')showHover(find(e));
 },{passive:true});
 canvas.addEventListener('pointerleave',()=>{if(['Idle','Hovering'].includes(state))clearHover()});
 canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,...look};if(state==='Room')try{canvas.setPointerCapture(e.pointerId)}catch{}},{passive:true});
 canvas.addEventListener('pointerup',e=>{
  if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<12){
   if(panelInteractive&&panelId&&!transition){
    const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pointer,camera);
    const objects=models.get(panelId).exhibit.objects;if(objects&&ray.intersectObject(objects,true).length)exhibitFor(panelId).querySelector('[data-room-detail]').click();
   }else{const id=find(e);if(id)select(id)}
  }
  down=null;
 },{passive:true});
 canvas.addEventListener('pointercancel',()=>down=null,{passive:true});
 skip.addEventListener('click',()=>{complete();last=0;syncScroll()});
 reset.addEventListener('click',()=>closeRoom());
 room.querySelector('.room-close').addEventListener('click',()=>closeRoom());
 // Links stay ordinary direct links without JS; in the enhanced view they enter the building.
 document.querySelectorAll('[data-building-link]').forEach(a=>a.addEventListener('click',e=>{
  if(!models.has(a.dataset.buildingLink)||mobile.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||!['Idle','Hovering','Constructing','Tour'].includes(state))return;
  e.preventDefault();if(state==='Constructing')complete();if(state==='Tour'){hideTour();hero.classList.remove('tour-active');setState('Idle')}
  if(journey.classList.contains('journey-enabled'))window.scrollTo({top:scrollY+journey.getBoundingClientRect().top,behavior:'instant'});else stage.scrollIntoView({block:'nearest',behavior:'instant'});
  select(a.dataset.buildingLink);
 }));
 room.addEventListener('keydown',e=>{
  if(room.classList.contains('tour-open'))return;
  if(e.key==='Escape'){e.preventDefault();closeRoom();return}
  if(['ArrowLeft','ArrowRight'].includes(e.key)&&!transition){e.preventDefault();look.yaw=Math.max(-1.15,Math.min(1.15,look.yaw+(e.key==='ArrowLeft'?.12:-.12)));apply(basePose);request()}
  if(e.key==='Tab'){
   const items=[...room.querySelectorAll('button,a[href]'),lookButton,qualityButton].filter(el=>el.getClientRects().length),i=items.indexOf(document.activeElement);
   if(items.length){e.preventDefault();items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus()}
  }
 });
 tools.addEventListener('keydown',e=>{
  if(state!=='Room')return;if(e.key==='Escape'){e.preventDefault();closeRoom()}
  if(e.key==='Tab'){const items=[...room.querySelectorAll('button,a[href]'),lookButton,qualityButton].filter(el=>el.getClientRects().length),i=items.indexOf(document.activeElement);e.preventDefault();items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus()}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&['Focusing','Entering'].includes(state))closeRoom()});
 room.querySelectorAll('[data-room-detail]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('architecture-return',a.dataset.roomDetail);sessionStorage.setItem('architecture-return-mode',room.classList.contains('tour-open')?'tour':'manual')}catch{}}));
 const ro=new ResizeObserver(resize),io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;request();draw()}else if(raf){cancelAnimationFrame(raf);raf=0;last=0}},{threshold:0});
 document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else{request();draw()}});
 mobile.addEventListener('change',()=>{configureExperience();resize();if(!mobile.matches&&state==='Idle')syncScroll()});
 media.addEventListener('change',()=>{if(media.matches&&state==='Constructing')complete();configureExperience();resize();if(!media.matches&&state==='Idle')syncScroll()});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();destroyed=true;if(raf)cancelAnimationFrame(raf);fallback()});
 addEventListener('pagehide',e=>{if(raf)cancelAnimationFrame(raf);if(scrollFrame)cancelAnimationFrame(scrollFrame);raf=0;scrollFrame=0;if(!e.persisted){destroyed=true;ro.disconnect();io.disconnect();teardown();renderer.dispose()}});
 const returned=()=>{let back=null,mode=null;try{back=sessionStorage.getItem('architecture-return');mode=sessionStorage.getItem('architecture-return-mode');sessionStorage.removeItem('architecture-return');sessionStorage.removeItem('architecture-return-mode')}catch{}return {back,mode}};
 addEventListener('pageshow',e=>{if(e.persisted){const {back,mode}=returned();if(mode==='tour')syncScroll();else if(back||currentRoom)closeRoom();draw();request()}});
 // — start —
 const animateFirst=root.classList.contains('architecture-loading')&&!media.matches;
 const {back,mode}=returned();
 if(animateFirst&&!back){state='Constructing'}
 build();configureExperience();
 const box=stage.getBoundingClientRect();width=Math.max(1,box.width);height=Math.max(1,box.height);camera.aspect=aspect();fit();apply(overview());markQuality();
 ro.observe(stage);io.observe(stage);
 stage.classList.add('webgl-ready');if(innerWidth>720)root.classList.remove('architecture-loading');
 if(back&&models.has(back)){state='Constructing';complete();if(mode==='tour'){syncScroll();return}manual=true;selected=back;apply(poses(models.get(back)).interior);panel(models.get(back),true);closeRoom();return}
 if(!animateFirst){state='Constructing';complete();syncScroll();return}
 phase('empty');setState('Constructing');skip.hidden=false;elapsed=0;draw();request();
}
