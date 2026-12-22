// Procedural architectural scene. Static links and generated illustration remain usable if loading fails.
import {coloredBuildings,constructionOrder,frame,openings,palette,galleryLayout} from './architecture-data.mjs';
const stage=document.querySelector('[data-architecture-stage]');
if(stage) initialize().catch(()=>fallback());
function fallback(){
 document.documentElement.classList.remove('architecture-loading','architecture-experience','architecture-ready','architecture-interior');
 stage.closest('[data-architecture-journey]')?.classList.remove('journey-enabled');
 const nav=document.querySelector('.journey-nav');if(nav)nav.hidden=true;
 const r=stage.querySelector('.architecture-room');if(r)r.hidden=true;
 stage.dataset.state='ErrorFallback';
 stage.classList.remove('webgl-ready');
 stage.querySelector('#architecture-skip').hidden=true;
 stage.querySelector('#architecture-reset').hidden=true;
 stage.querySelector('.architecture-hint').textContent='作品一覧から展示をご覧ください';
}
async function initialize(){
 const T=await import('/vendor/three.module.min.js');
 const canvas=stage.querySelector('canvas'),skip=stage.querySelector('#architecture-skip'),reset=stage.querySelector('#architecture-reset'),room=stage.querySelector('.architecture-room'),status=document.querySelector('#architecture-status'),tooltip=stage.querySelector('.architecture-tooltip');
 const hero=stage.closest('.architecture-hero'),journey=stage.closest('[data-architecture-journey]'),nav=hero.querySelector('.journey-nav'),journeyLabel=nav.querySelector('[data-journey-label]');
 const root=document.documentElement;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=new T.Scene();scene.background=new T.Color(palette.Teal);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.localClippingEnabled=true;renderer.outputColorSpace=T.SRGBColorSpace;
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,130),perspectiveCamera=new T.PerspectiveCamera(50,1,.01,130);
 let projectionBlend=0;
 const target=new T.Vector3(),ray=new T.Raycaster(),pointer=new T.Vector2();
 const models=new Map(),ordered=constructionOrder(coloredBuildings);
 let viewFrame,raf=0,last=0,elapsed=0,visible=true,selected=null,hovered=null,transition=null,destroyed=false,previousFocus=null;
 let state='Initializing',currentRoom=null,tourId=null,scrollFrame=0,manual=false,panelId=null,panelInteractive=false;
 let stageWidth=1,stageHeight=1;
 function setState(s){state=s;stage.dataset.state=s}
 function message(s){status.textContent=s}
 const material=(color,plane)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...(plane?{clippingPlanes:[plane]}:{})});
 // Native geometry rather than scaled images: rectangle strips leave actual wall openings.
 function quad(verts,points){for(const i of [0,1,2,0,2,3])verts.push(...points[i])}
 function mesh(verts,color,plane,group){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeBoundingSphere();const m=new T.Mesh(g,material(color,plane));group.add(m);return m}
 function create(b,bottom){
  const group=new T.Group();group.position.set(b.position[0],0,b.position[2]);group.userData.id=b.id;
  const plane=new T.Plane(new T.Vector3(0,-1,0),bottom),x=b.width/2,z=b.depth/2,y=b.height;
  const front=[],side=[],rear=[],window=[],reveal=[],doors=[];
  const holes=openings(b),gallery=galleryLayout(b);
  const span=(x0,x1,y0,y1,z0=z)=>[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]];
  const xs=[-x,x,...holes.flatMap(h=>[h.x-h.w/2,h.x+h.w/2])].sort((a,b)=>a-b);
  const ys=[bottom,y,...holes.flatMap(h=>[h.y-h.h/2,h.y+h.h/2])].sort((a,b)=>a-b);
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
   const x0=xs[i],x1=xs[i+1],y0=ys[j],y1=ys[j+1],cx=(x0+x1)/2,cy=(y0+y1)/2;
   if(holes.some(h=>Math.abs(cx-h.x)<h.w/2&&Math.abs(cy-h.y)<h.h/2))continue;
   quad(front,span(x0,x1,y0,y1));
  }
  for(const o of holes){
   const l=o.x-o.w/2,r=o.x+o.w/2,bot=o.y-o.h/2,top=o.y+o.h/2,back=z-(o.kind==='window'?.26:.55);
   if(!(o.kind==='window'&&o.x===gallery.window.x))quad(o.kind==='window'?window:doors,span(l,r,bot,top,back));
   quad(reveal,[[l,bot,z],[l,bot,back],[l,top,back],[l,top,z]]);
   quad(reveal,[[r,bot,back],[r,bot,z],[r,top,z],[r,top,back]]);
   quad(reveal,[[l,bot,back],[r,bot,back],[r,bot,z],[l,bot,z]]);
   quad(reveal,[[l,top,z],[r,top,z],[r,top,back],[l,top,back]]);
  }
  quad(side,[[x,bottom,-z],[x,bottom,z],[x,y,z],[x,y,-z]]);
  quad(rear,[[-x,bottom,z],[-x,bottom,-z],[-x,y,-z],[-x,y,z]]);
  quad(rear,span(-x,x,bottom,y,-z));
  mesh(front,b.frontColor,plane,group);mesh(side,b.sideColor,plane,group);mesh(rear,b.sideColor,plane,group);
  mesh(window,b.windowColor,plane,group);mesh(doors,b.entranceColor,plane,group);mesh(reveal,b.shadowColor,plane,group);
  // The gallery is part of this mesh group, not a new scene. The selected window
  // has no dark rear cap: its four jambs lead into a real recessed chamber.
  const {left:l,right:r,floor:f,ceiling:c,back:k,tunnel:d}=gallery;
  const wall=(points,color)=>{const v=[];quad(v,points);return mesh(v,color,plane,group)};
  wall([[l,f,k],[r,f,k],[r,c,k],[l,c,k]],'#E9C9AD');
  wall([[l,f,d],[l,f,k],[l,c,k],[l,c,d]],b.sideColor);
  wall([[r,f,k],[r,f,d],[r,c,d],[r,c,k]],b.frontColor);
  wall([[l,f,d],[r,f,d],[r,f,k],[l,f,k]],'#A97768');
  // Gallery floor joints physically recede toward the far wall.
  for(let q=1;q<4;q++){const zz=k+(d-k)*q/4;wall([[l,f+.006,zz],[r,f+.006,zz],[r,f+.006,zz+.012],[l,f+.006,zz+.012]],'#8E665A')}
  for(let q=1;q<4;q++){const xx=l+(r-l)*q/4;wall([[xx,f+.007,k],[xx+.012,f+.007,k],[xx+.012,f+.007,d],[xx,f+.007,d]],'#8E665A')}
  wall([[l,c,k],[r,c,k],[r,c,d],[l,c,d]],'#D9BDA3');
  // A shallow skirting board and ceiling light give the chamber a readable depth.
  wall([[l,f+.015,k+.012],[r,f+.015,k+.012],[r,f+.11,k+.012],[l,f+.11,k+.012]],b.sideColor);
  wall([[l+.20,c-.012,k+.28],[r-.20,c-.012,k+.28],[r-.20,c-.012,k+.43],[l+.20,c-.012,k+.43]],'#FFF1DC');
  const roofVerts=[];quad(roofVerts,[[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]]);
  const roof=mesh(roofVerts,b.topColor,null,group);roof.position.y=bottom;
  scene.add(group);
  return {b,group,plane,roof,bottom,top:y,gallery};
 }
 function cleanupModel(m){m.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});scene.remove(m.group)}
 function construct(m,p){const top=m.bottom+(m.top-m.bottom)*p;m.plane.constant=top;m.roof.position.y=top;m.group.visible=p>.0001}
 function pose(){return {position:camera.position.clone(),target:target.clone(),zoom:camera.zoom,perspective:projectionBlend}}
 function apply(p){
  camera.position.copy(p.position);target.copy(p.target);camera.zoom=p.zoom;camera.lookAt(target);camera.updateProjectionMatrix();
  projectionBlend=p.perspective||0;
  if(projectionBlend>0){
   // Match the orthographic focal-plane scale and blend its projective matrix
   // continuously into a normalized perspective matrix. At the gallery the
   // projection is truly perspective, with no camera/scene cut.
   const distance=Math.max(.05,camera.position.distanceTo(target));
   perspectiveCamera.aspect=viewFrame.width/viewFrame.height;
   perspectiveCamera.fov=T.MathUtils.radToDeg(2*Math.atan(viewFrame.height/(2*camera.zoom*distance)));
   perspectiveCamera.updateProjectionMatrix();
   const a=camera.projectionMatrix.elements,b=perspectiveCamera.projectionMatrix.elements;
   for(let i=0;i<16;i++)a[i]=a[i]*(1-projectionBlend)+b[i]/distance*projectionBlend;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  camera.updateMatrixWorld();
  stage.dataset.projection=projectionBlend>.999?'perspective':projectionBlend>0?'interpolated':'orthographic';
 }
 function overview(){
  const pos=new T.Vector3(...viewFrame.position),look=new T.Vector3(...viewFrame.target);
  if(journey.classList.contains('journey-enabled')){
   // Reserve the top of the full viewport for the closing title; keep the buildings rooted below frame.
   const shift=viewFrame.height*(innerWidth<=720?.22:.16);
   pos.y+=shift;look.y+=shift;
  }
  return {position:pos,target:look,zoom:1}
 }
 function ease(t){return t*t*(3-2*t)}
 function draw(){if(!destroyed&&visible&&!document.hidden){renderer.render(scene,camera);placePanel()}}
 function request(){if(!raf&&visible&&!document.hidden&&!destroyed)raf=requestAnimationFrame(tick)}
 function phase(name){hero.dataset.introPhase=name}
 function complete(){
  ordered.forEach(b=>construct(models.get(b.id),1));phase('portfolio');root.classList.add('architecture-ready');
  setState('Idle');skip.hidden=true;nav.hidden=!journey.classList.contains('journey-enabled');message('建築群が完成しました。スクロールまたは建物を選択して作品をご覧いただけます。');draw();
 }
 function tick(now){
  raf=0;const dt=last?Math.min(250,now-last):0;last=now;
  if(state==='Constructing'){
   elapsed+=dt;
   // 0–240 empty; name 240–1200; clear before the first wall rises.
   phase(elapsed<240?'empty':elapsed<1210?'name':elapsed<1500?'empty':elapsed<3500?'build':'buildings');
   ordered.forEach((b,i)=>{const start=1500+i*200,duration=770;const p=Math.max(0,Math.min(1,(elapsed-start)/duration));construct(models.get(b.id),1-(1-p)**3)});
   if(elapsed>=3800)complete();else request();
  }
  if(transition){
   transition.elapsed+=dt;const p=Math.min(1,transition.elapsed/transition.duration),q=ease(p),from=transition.from,to=transition.to;
   apply({position:from.position.clone().lerp(to.position,q),target:from.target.clone().lerp(to.target,q),zoom:Math.exp(Math.log(from.zoom)+(Math.log(to.zoom)-Math.log(from.zoom))*q),perspective:(from.perspective||0)+((to.perspective||0)-(from.perspective||0))*q});
   if(p>=1){const end=transition.end;transition=null;end?.()}else request();
  }
  draw();if(!raf)last=0;
 }
 function animate(to,duration,end){transition={from:pose(),to,duration:media.matches?1:duration,elapsed:0,end};last=0;request()}
 function resize(){
  const r=stage.getBoundingClientRect();stageWidth=Math.max(1,r.width);stageHeight=Math.max(1,r.height);const aspect=Math.max(.3,r.width/Math.max(r.height,1)),next=frame(aspect);renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);
  camera.left=-next.width/2;camera.right=next.width/2;camera.top=next.height/2;camera.bottom=-next.height/2;
  const rebuild=!viewFrame||next.bottom<viewFrame.bottom-.2;
  viewFrame=next;
  if(rebuild){for(const m of models.values())cleanupModel(m);models.clear();for(const b of ordered){const m=create(b,next.bottom);models.set(b.id,m);construct(m,state==='Constructing'?0:1)}}
  if(['Idle','Hovering','Initializing','Constructing'].includes(state))apply(overview());
  else if(state==='Tour')syncScroll();
  else if(state==='Room'&&currentRoom){apply(interiorPose(models.get(currentRoom)))}
  else if(state==='Focusing'||state==='Entering'||state==='Exiting'){transition=null;closeRoom(true)}
  draw();request();
 }
 function find(e){
  if(!['Idle','Hovering'].includes(state))return null;
  const r=canvas.getBoundingClientRect();pointer.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(pointer,camera);
  const hits=ray.intersectObjects([...models.values()].map(m=>m.group),true);
  if(!hits.length)return null;
  let o=hits[0].object;while(o&&!o.userData.id)o=o.parent;return o?.userData.id||null;
 }
 function exhibitFor(id){return room.querySelector('[data-room="'+id+'"]')}
 function clearHover(){hovered=null;tooltip.hidden=true;canvas.style.cursor='default';if(state==='Hovering')setState('Idle')}
 function showHover(id){
  if(!id){clearHover();return}
  if(id===hovered)return;hovered=id;setState('Hovering');canvas.style.cursor='pointer';
  const el=exhibitFor(id);tooltip.querySelector('strong').textContent=el.querySelector('h2').textContent;
  tooltip.querySelector('small').textContent=el.querySelector('.eyebrow').textContent;tooltip.hidden=false;
 }
 function windowCenter(m){const b=m.b,g=m.gallery;return new T.Vector3(b.position[0]+g.window.x,g.window.y,b.position[2]+g.front)}
 function windowDolly(m,offset,fov){
  const w=windowCenter(m),g=m.gallery,position=w.clone().add(new T.Vector3(0,0,offset));
  const focus=w.clone();focus.z=m.b.position[2]+g.back+.03;
  // Use a real dolly with a constant field of view, so the nearby jamb expands
  // naturally while the distant exhibition wall stays a legible scale.
  const h=2*position.distanceTo(focus)*Math.tan(T.MathUtils.degToRad(fov/2));
  return {position,target:focus,zoom:viewFrame.height/h,perspective:1};
 }
 function focusPose(m){return windowDolly(m,2.1,55)}
 function thresholdPose(m,inside=false){return windowDolly(m,inside?-.33:.10,55)}
 function interiorPose(m){
  const b=m.b,g=m.gallery,center=new T.Vector3(b.position[0],g.centerY,b.position[2]+g.back+.03);
  const aspect=stageWidth/stageHeight,roomH=g.ceiling-g.floor;
  // Frame the entire rear wall with a visible floor and ceiling in front of it.
  const viewH=aspect>1.1?Math.max(b.width*1.13/aspect,roomH*1.27):roomH*1.36;
  const zoom=viewFrame.height/viewH;
  return {position:new T.Vector3(center.x,center.y,b.position[2]+g.tunnel-.12),target:center,zoom,perspective:1};
 }
 function aerialPose(m){
  const b=m.b,roof=new T.Vector3(b.position[0],b.height-.1,b.position[2]+b.depth/2);
  return {position:roof.clone().add(new T.Vector3(.12,6.5,5)),target:roof,zoom:1.35};
 }
 function blendPose(a,b,t){const q=ease(Math.max(0,Math.min(1,t)));return {position:a.position.clone().lerp(b.position,q),target:a.target.clone().lerp(b.target,q),zoom:Math.exp(Math.log(a.zoom)+(Math.log(b.zoom)-Math.log(a.zoom))*q),perspective:(a.perspective||0)+((b.perspective||0)-(a.perspective||0))*q}}
 // Each exhibit is a single DOM board mounted on its actual rear wall. Project
 // its four world corners with the same camera as the room, rather than opening
 // a full-screen overlay. Before crossing, clip to the physical window aperture.
 function screen(v){const p=v.clone().project(camera);return [(p.x*.5+.5)*stageWidth,(.5-p.y*.5)*stageHeight]}
 function panel(model,interactive=false){
  if(panelId!==model.b.id){
   panelId=model.b.id;
   room.querySelectorAll('[data-room]').forEach(el=>el.hidden=el.dataset.room!==panelId);
   room.hidden=false;room.classList.add('mounted-room');
   room.setAttribute('aria-labelledby','room-title-'+panelId);
   const exhibit=exhibitFor(panelId);exhibit.querySelectorAll('img[loading="lazy"]').forEach(i=>i.loading='eager');
  }
  panelInteractive=interactive;room.toggleAttribute('aria-hidden',!interactive);
  if(!interactive)room.setAttribute('aria-hidden','true');
  const exhibit=exhibitFor(panelId);exhibit.inert=!interactive;
  room.classList.toggle('panel-interactive',interactive);
  root.classList.toggle('architecture-interior',interactive);
 }
 function clearPanel(){
  if(!panelId)return;
  panelId=null;panelInteractive=false;room.hidden=true;room.classList.remove('mounted-room','panel-interactive','tour-open','room-open');room.style.removeProperty('clip-path');
  room.querySelectorAll('[data-room]').forEach(el=>{el.hidden=true;el.inert=false});
  root.classList.remove('architecture-interior');room.removeAttribute('aria-hidden');
 }
 function placePanel(){
  if(!panelId||!viewFrame)return;
  const m=models.get(panelId),b=m.b,g=m.gallery,w=windowCenter(m),inside=camera.position.z<w.z-.005;
  const exhibit=exhibitFor(panelId),final=interiorPose(m),viewW=viewFrame.width/final.zoom,viewH=viewFrame.height/final.zoom;
  const boardW=Math.min(g.right-g.left-.22,viewW*(stageWidth<=720?.84:.78)),boardH=Math.min(g.ceiling-g.floor-.28,viewH*(stageWidth<=720?.66:.59));
  const width=stageWidth*boardW/viewW,height=stageHeight*boardH/viewH;
  const x=b.position[0],y=g.centerY,z=b.position[2]+g.back+.03;
  const tl=screen(new T.Vector3(x-boardW/2,y+boardH/2,z)),tr=screen(new T.Vector3(x+boardW/2,y+boardH/2,z)),bl=screen(new T.Vector3(x-boardW/2,y-boardH/2,z));
  if(![...tl,...tr,...bl].every(Number.isFinite)){exhibit.style.visibility='hidden';return}
  exhibit.style.width=width+'px';exhibit.style.height=height+'px';exhibit.style.visibility='visible';
  exhibit.style.transform='matrix('+[(tr[0]-tl[0])/width,(tr[1]-tl[1])/width,(bl[0]-tl[0])/height,(bl[1]-tl[1])/height,tl[0],tl[1]].join(',')+')';
  // While the camera is outside, the concrete jamb occludes the exhibit. The
  // clip is the window's real projected rectangle; it disappears only after
  // the camera position physically crosses the facade plane.
  if(!inside){
   const pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>screen(new T.Vector3(w.x+i*g.window.w/2,w.y+j*g.window.h/2,w.z)));
   room.style.clipPath='polygon('+pts.map(p=>p[0]+'px '+p[1]+'px').join(',')+')';
  }else room.style.clipPath='none';
  stage.dataset.windowPhase=inside?'inside':'outside';
 }
 function showRoom(id){
  currentRoom=id;setState('Room');panel(models.get(id),true);
  room.classList.add('room-open');room.setAttribute('role','dialog');room.setAttribute('aria-modal','true');reset.hidden=true;
  previousFocus=document.activeElement;room.querySelector('.room-close').focus({preventScroll:true});
  message(exhibitFor(id).querySelector('h2').textContent+' の展示室');draw();
 }
 function select(id){
  if(!models.has(id)||!['Idle','Hovering'].includes(state))return;
  clearHover();hideTour();manual=true;hero.classList.add('manual-active');selected=id;setState('Focusing');reset.hidden=false;
  const m=models.get(id);message(exhibitFor(id).querySelector('h2').textContent+' の窓に移動しています');
  if(media.matches){apply(interiorPose(m));showRoom(id);return}
  animate(aerialPose(m),330,()=>animate(focusPose(m),400,()=>{
   setState('Entering');panel(m);
   animate(thresholdPose(m),380,()=>animate(thresholdPose(m,true),260,()=>animate(interiorPose(m),450,()=>showRoom(id))));
  }));
 }
 function closeRoom(immediate=false){
  const id=currentRoom||selected||panelId,m=models.get(id);
  room.classList.remove('room-open');if(m&&panelId)panel(m,false);
  currentRoom=null;transition=null;reset.hidden=true;clearHover();setState('Exiting');
  const finish=()=>{clearPanel();delete stage.dataset.windowPhase;selected=null;manual=false;hero.classList.remove('manual-active');setState('Idle');message('建築群に戻りました');if(previousFocus instanceof HTMLElement&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});previousFocus=null;draw()};
  if(immediate||media.matches){apply(overview());finish()}
  else if(m&&panelId)animate(thresholdPose(m,true),330,()=>animate(thresholdPose(m),210,()=>animate(focusPose(m),300,()=>{clearPanel();animate(aerialPose(m),270,()=>animate(overview(),380,finish))})));
  else animate(overview(),550,finish);
 }
 function hideTour(){if(!tourId)return;tourId=null;clearPanel();room.setAttribute('role','dialog');room.setAttribute('aria-modal','true');room.removeAttribute('aria-labelledby')}
 function showTour(m,interactive){
  tourId=m.b.id;panel(m,interactive);room.classList.remove('room-open');room.classList.add('tour-open');room.setAttribute('role','region');room.removeAttribute('aria-modal');
 }
 function scrollPosition(){
  const extent=Math.max(1,journey.offsetHeight-hero.offsetHeight);
  return Math.max(0,Math.min(1,-journey.getBoundingClientRect().top/extent));
 }
 function syncScroll(){
  if(!journey.classList.contains('journey-enabled')||destroyed||!viewFrame||manual)return;
  const progress=scrollPosition(),x=progress*(ordered.length+1);
  nav.style.setProperty('--journey-progress',String(progress));
  if(state==='Constructing'){
   if(x<.12)return;
   complete();
  }
  if(x<=.12||x>=ordered.length+.96){
   hideTour();delete stage.dataset.windowPhase;hero.classList.remove('tour-active');if(state==='Tour')setState('Idle');
   journeyLabel.textContent=x<=.12?'SCROLL TO EXPLORE ↓':'建築群に戻りました';apply(overview());draw();return;
  }
  clearHover();setState('Tour');hero.classList.add('tour-active');
  const i=Math.min(ordered.length,Math.floor(x)),t=x-i;
  const prev=i>0?models.get(ordered[i-1].id):null,next=i<ordered.length?models.get(ordered[i].id):null;
  // Exit via the same window, cross above roofs, align with the next window,
  // physically cross its plane and widen into the already-existing room.
  // Reverse scroll simply reverses these exact poses.
  let p,activeModel=null,interactive=false;
  const prior=prev||null,following=next||null;
  const oldRoom=prior?interiorPose(prior):overview(),oldInside=prior?thresholdPose(prior,true):overview(),oldOutside=prior?thresholdPose(prior):overview(),oldFocus=prior?focusPose(prior):overview(),oldAir=prior?aerialPose(prior):overview();
  const newAir=following?aerialPose(following):overview(),newFocus=following?focusPose(following):overview(),newOutside=following?thresholdPose(following):overview(),newInside=following?thresholdPose(following,true):overview(),newRoom=following?interiorPose(following):overview();
  if(t<.07){p=blendPose(oldRoom,oldInside,t/.07);activeModel=prior;interactive=t<.025}
  else if(t<.12){p=blendPose(oldInside,oldOutside,(t-.07)/.05);activeModel=prior}
  else if(t<.17){p=blendPose(oldOutside,oldFocus,(t-.12)/.05);activeModel=prior}
  else if(t<.23)p=blendPose(oldFocus,oldAir,(t-.17)/.06);
  else if(t<.33)p=blendPose(oldAir,newAir,(t-.23)/.10);
  else if(t<.47)p=blendPose(newAir,newFocus,(t-.33)/.14);
  else if(t<.57){p=blendPose(newFocus,newOutside,(t-.47)/.10);activeModel=following}
  else if(t<.64){p=blendPose(newOutside,newInside,(t-.57)/.07);activeModel=following}
  else if(t<.75){p=blendPose(newInside,newRoom,(t-.64)/.11);activeModel=following}
  else{p=newRoom;activeModel=following;interactive=true}
  apply(p);
  if(activeModel)showTour(activeModel,interactive);else{hideTour();delete stage.dataset.windowPhase}
  const active=tourId?exhibitFor(tourId):next?exhibitFor(next.b.id):null;
  journeyLabel.textContent=active?((tourId===prev?.b.id?i:i+1)+' / '+ordered.length+' · '+active.querySelector('h2').textContent):'建築群へ戻る';
  draw();
 }
 function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;syncScroll()})}
 function configureExperience(){
  const enhanced=!media.matches;
  root.classList.toggle('architecture-experience',enhanced);
  journey.classList.toggle('journey-enabled',enhanced);
  journey.style.setProperty('--journey-length',String(1+(ordered.length+1)*1.36));
  if(!enhanced){hideTour();hero.classList.remove('tour-active');nav.hidden=true;if(state==='Tour')setState('Idle')}
 }
 addEventListener('scroll',onScroll,{passive:true});
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')showHover(find(e))},{passive:true});
 canvas.addEventListener('pointerleave',clearHover);
 let down=null;
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]},{passive:true});
 canvas.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<12){const id=find(e);if(id)select(id)}down=null},{passive:true});
 canvas.addEventListener('pointercancel',()=>down=null,{passive:true});
 skip.addEventListener('click',()=>{complete();last=0;syncScroll()});
 reset.addEventListener('click',()=>closeRoom());
 room.querySelector('.room-close').addEventListener('click',()=>closeRoom());
 // Semantic links remain ordinary direct links with no JS. In the enhanced view they also support keyboard entry.
 document.querySelectorAll('[data-building-link]').forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||!['Idle','Hovering','Constructing','Tour'].includes(state))return;
  e.preventDefault();if(state==='Constructing')complete();if(state==='Tour'){hideTour();hero.classList.remove('tour-active');setState('Idle')}if(journey.classList.contains('journey-enabled'))window.scrollTo({top:scrollY+journey.getBoundingClientRect().top,behavior:'instant'});else stage.scrollIntoView({block:'nearest',behavior:'instant'});select(a.dataset.buildingLink);
 }));
 room.addEventListener('keydown',e=>{
  if(room.classList.contains('tour-open'))return;
  if(e.key==='Escape'){e.preventDefault();closeRoom()}
  if(e.key==='Tab'){
   const items=[...room.querySelectorAll('button,a[href]')].filter(el=>el.getClientRects().length);
   if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}
   else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&['Focusing','Entering'].includes(state))closeRoom()});
 room.querySelectorAll('[data-room-detail]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('architecture-return',a.dataset.roomDetail);sessionStorage.setItem('architecture-return-mode',room.classList.contains('tour-open')?'tour':'manual')}catch{}}));
 const ro=new ResizeObserver(resize);ro.observe(stage);
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;request();draw()}else if(raf){cancelAnimationFrame(raf);raf=0;last=0}},{threshold:0});io.observe(stage);
 document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else{request();draw()}});
 media.addEventListener('change',()=>{if(media.matches&&state==='Constructing')complete();configureExperience();resize();if(!media.matches&&state==='Idle'){nav.hidden=false;syncScroll()}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();destroyed=true;if(raf)cancelAnimationFrame(raf);fallback()});
 addEventListener('pagehide',e=>{if(raf)cancelAnimationFrame(raf);if(scrollFrame)cancelAnimationFrame(scrollFrame);raf=0;scrollFrame=0;if(!e.persisted){destroyed=true;ro.disconnect();io.disconnect();models.forEach(cleanupModel);renderer.dispose()}});
 addEventListener('pageshow',e=>{if(e.persisted){
  let back=null,mode=null;try{back=sessionStorage.getItem('architecture-return');mode=sessionStorage.getItem('architecture-return-mode');sessionStorage.removeItem('architecture-return');sessionStorage.removeItem('architecture-return-mode')}catch{}
  if(mode==='tour')syncScroll();else if(back||currentRoom)closeRoom();draw();request()
 }});
 const animateFirst=root.classList.contains('architecture-loading');
 configureExperience();resize();stage.classList.add('webgl-ready');root.classList.remove('architecture-loading');
 let back=null,mode=null;try{back=sessionStorage.getItem('architecture-return');mode=sessionStorage.getItem('architecture-return-mode');sessionStorage.removeItem('architecture-return');sessionStorage.removeItem('architecture-return-mode')}catch{}
 if(back&&models.has(back)){complete();if(mode==='tour'){syncScroll();return}manual=true;selected=back;apply(interiorPose(models.get(back)));panel(models.get(back),true);closeRoom();return}
 if(media.matches||!animateFirst){complete();syncScroll();return}
 for(const m of models.values())construct(m,0);
 phase('empty');setState('Constructing');skip.hidden=false;elapsed=0;draw();request();
}
