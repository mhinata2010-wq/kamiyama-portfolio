import {assemble} from './architecture-structure.mjs';
// Procedural architectural scene. Static links and generated illustration remain usable if loading fails.
import {coloredBuildings,constructionOrder,frame,palette,galleryLayout,layoutBuildings} from './architecture-data.mjs';
import {createGalleryExhibit} from './architecture-exhibits.mjs';
const stage=document.querySelector('[data-architecture-stage]');
if(stage) initialize().catch(()=>fallback());
function fallback(){
 document.documentElement.classList.remove('architecture-loading','architecture-experience','architecture-ready','architecture-interior');
 stage.closest('[data-architecture-journey]')?.classList.remove('journey-enabled');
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
 const hero=stage.closest('.architecture-hero'),journey=stage.closest('[data-architecture-journey]');
 const root=document.documentElement;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width: 720px)');
 const scene=new T.Scene();scene.background=new T.Color(palette.Teal);
 // Basic architectural faces retain the palette; lit exhibit objects have shaded volume.
 scene.add(new T.HemisphereLight(0xfff1df,0xb9836d,2.0));
 const key=new T.DirectionalLight(0xfff7df,2.0);key.position.set(-4,8,6);scene.add(key);
 const fill=new T.DirectionalLight(0xc6e4ef,.45);fill.position.set(4,3,-2);scene.add(fill);
 const renderer=new T.WebGLRenderer({canvas,antialias:innerWidth>720,powerPreference:'low-power'});
 renderer.transmissionResolutionScale=.25;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<=720?1:1.75));renderer.localClippingEnabled=true;renderer.outputColorSpace=T.SRGBColorSpace;
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,130),perspectiveCamera=new T.PerspectiveCamera(50,1,.01,130);
 let projectionBlend=0;
 const target=new T.Vector3(),ray=new T.Raycaster(),pointer=new T.Vector2();
 const models=new Map(),ordered=constructionOrder(coloredBuildings);
 let viewFrame,raf=0,last=0,elapsed=0,visible=true,selected=null,hovered=null,transition=null,destroyed=false,previousFocus=null;
 let state='Initializing',currentRoom=null,tourId=null,scrollFrame=0,manual=false,panelId=null,panelInteractive=false;
 let stageWidth=1,stageHeight=1,infrastructure=null,currentLayout=coloredBuildings,mobileLayout=innerWidth<=720;
 function setState(s){state=s;stage.dataset.state=s}
 function message(s){status.textContent=s}
 const material=(color,plane)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...(plane?{clippingPlanes:[plane]}:{})});
 function solid(geometry,color,plane,group,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color,clippingPlanes:plane?[plane]:[]}));
  m.position.set(x,y,z);group.add(m);return m;
 }
 function citySign(b,group,plane){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=150;const ctx=canvas.getContext('2d');
  const drawSign=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,768,150);ctx.fillStyle='#000';ctx.fillRect(0,0,22,150);ctx.font='700 76px azo-mono, iroha-23kaede-stdn, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.title,400,77,690)};
  drawSign();
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  document.fonts?.load('700 76px azo-mono',b.title).then(()=>{if(!texture.source)return;drawSign();texture.needsUpdate=true;draw()}).catch(()=>{});
  const sign=solid(new T.PlaneGeometry(group.userData.leaves||group.userData.courtyard?1.04:Math.min(2.2,b.width*.68),group.userData.leaves||group.userData.courtyard?.17:.29),0xffffff,plane,group,...group.userData.sign);sign.material.map=texture;sign.material.toneMapped=false;
  return texture;
 }
 function createInfrastructure(data,mobile){
  const group=new T.Group(),animated=[];group.name='city-infrastructure';
  const add=(geo,color,x,y,z,kind,axis='y')=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}));m.position.set(x,y,z);m.userData={kind,axis};group.add(m);if(kind)animated.push(m);return m};
  const groundW=mobile?9.2:18.2,groundD=mobile?34:14.2,groundZ=mobile?-2:0;
  add(new T.BoxGeometry(groundW,.18,groundD),palette.Sand,0,-.11,groundZ,'ground');
  // Keep circulation at or below the floor datum. Routes pass between
  // footprints; the entrance landing bridges the remaining setback.
  const path=(w,d,x,z,color=palette.DeepBlue)=>add(new T.BoxGeometry(w,.035,d),color,x,.002,z,'road',w>d?'x':'z');
  if(mobile){
   path(.44,32,3.92,-2);
   for(const b of data){
    const start=b.position[0]+b.entrancePosition[0];
    path(3.92-start+.22,.32,(3.92+start)/2,b.position[2]+b.depth/2+.34,palette.Rose);
   }
  }else{
   path(.61,12.9,-2.32,.08);
   path(15,.54,0,2.22);
   path(15,.36,0,-1.95);
   path(12.4,.42,0,6.46);
   for(const b of data.filter(b=>b.detailUrl)){
    const end=b.position[2]>3?6.46:b.position[2]<-3?-1.95:2.22;
    const start=b.position[2]+b.depth/2;
    path(.62,end-start,b.position[0]+b.entrancePosition[0],(start+end)/2,palette.Rose);
   }
  }
  add(new T.CylinderGeometry(mobile?.43:.68,mobile?.43:.68,.045,32),palette.Coral,mobile?3.92:-2.32,.006,mobile?1.8:2.22,'plaza','radial');
  const treePositions=mobile?[-14,-10,-6,-2,2,6,10].flatMap((z,i)=>[[-3.5,z],[3.5,z+(i%2?.7:0)]]):[[-7,4.8],[-6,-2.2],[-2.84,5.6],[2.44,5.5],[7,2.1],[6.7,-2.3],[-6.9,-5],[-.4,-5.2],[8.3,-5.1]];
  for(const [x,z] of treePositions){const trunk=add(new T.CylinderGeometry(.08,.1,.46,8),'#785747',x,.23,z,'tree');const crown=add(new T.ConeGeometry(.31,.78,12),'#6C814D',x,.77,z,'tree');trunk.userData.axis='y';crown.userData.axis='y'}
  scene.add(group);
  return {group,setProgress(p){group.visible=p>.001;for(const m of animated){const q=Math.max(.001,p);if(m.userData.axis==='x')m.scale.x=q;else if(m.userData.axis==='z')m.scale.z=q;else if(m.userData.axis==='radial')m.scale.set(q,q,q);else m.scale.y=q}},dispose(){group.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();o.geometry.dispose();o.material.dispose()}});scene.remove(group)}};
 }
 function create(b,bottom){
  const group=new T.Group();group.position.set(b.position[0],0,b.position[2]);group.userData.id=b.id;
  const textures=[];
  const plane=new T.Plane(new T.Vector3(0,-1,0),bottom);
  const build=assemble(T,b,group);
  const pane=group.children.find(m=>m.material?.isMeshPhysicalMaterial);
  if(pane)group.userData.glazing=pane.material;
  if(!b.detailUrl){
   textures.push(citySign(b,group,plane));
   group.userData.nonInteractive=true;
   scene.add(group);
   return {b,group,build,plane,textures,nonInteractive:true};
  }
  const gallery=galleryLayout(b);
  // The gallery is part of this mesh group, not a new scene. The selected window
  // has no dark rear cap: its four jambs lead into a real recessed chamber.
  const {left:l,right:r,floor:f,ceiling:c,back:k,tunnel:d}=gallery;
  const positions=[],colors=[];
  function wall(points,color){
   const rgb=new T.Color(color);
   for(const i of [0,1,2,0,2,3]){
    positions.push(...points[i]);
    colors.push(rgb.r,rgb.g,rgb.b);
   }
  }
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
  const lining=new T.BufferGeometry();
  lining.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  lining.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const finish=material(0xffffff,plane);
  finish.vertexColors=true;
  if(['BAMBOO','DESIGN'].includes(b.title)){
   lining.dispose();finish.dispose();
  }else group.add(new T.Mesh(lining,finish));
  const el=exhibitFor(b.id),meta={title:el.querySelector('h2').textContent,category:el.querySelector('.eyebrow').textContent,summary:el.querySelector('[data-room-summary]').textContent,role:el.querySelector('dd')?.textContent,tech:el.querySelectorAll('dd')[1]?.textContent};
  const makeExhibit=()=>createGalleryExhibit(T,b,gallery,plane,meta,stageWidth/stageHeight,()=>draw());
  let exhibit;
  if(mobileLayout){
   const holder=new T.Group();let real=null,disposed=false;
   const ensure=()=>{if(!real&&!disposed){real=makeExhibit();holder.add(real.group)}return real};
   exhibit={group:holder,activate(){ensure()?.activate()},get kind(){return real?.kind||b.buildingType},get objectMeshes(){return real?.objectMeshes||0},get loaded(){return real?.loaded||0},get expectedImages(){return real?.expectedImages||0},get objects(){return ensure()?.objects},dispose(){disposed=true;real?.dispose()}};
  }else exhibit=makeExhibit();

  group.add(exhibit.group);
  textures.push(citySign(b,group,plane));
  if(b.buildingType==='design-gallery'){
   const logo=new T.TextureLoader().load('/images/shihotei-logo.png',()=>draw());
   logo.colorSpace=T.SRGBColorSpace;textures.push(logo);
   const board=solid(new T.PlaneGeometry(.38,.35),0xffffff,plane,group,-b.width*.37,b.height*.47,b.depth/2+.05);
   board.material.map=logo;board.material.toneMapped=false;
  }
  scene.add(group);
  return {b,group,plane,build,gallery,exhibit,textures};
 }
 function cleanupModel(m){m.exhibit?.dispose();m.textures?.forEach(t=>t.dispose());m.group.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();o.geometry.dispose();o.material.dispose()}});scene.remove(m.group)}
 function construct(m,p){
  m.group.visible=p>0;
  m.build(p);
  // Furniture and signage arrive only once the shell has enclosed the room.
  m.plane.constant=(m.b.height+.2)*Math.max(0,(p-.65)/.35);
 }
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
  return {position:pos,target:look,zoom:innerWidth>720?.85:1}
 }
 function ease(t){return t*t*(3-2*t)}
 function draw(){if(!destroyed&&visible&&!document.hidden){for(const model of models.values()){
   const glazing=model.group.userData.glazing;
   if(glazing){
    const near=camera.position.distanceTo(windowCenter(model))<3;
    if(near!==glazing.userData.near){
     glazing.userData.near=near;
     glazing.transmission=near?.92:0;
     glazing.opacity=near?.92:.36;
     glazing.needsUpdate=true;
    }
   }
   const leaves=model.group.userData.leaves;
   if(!leaves)continue;
   const distance=camera.position.distanceTo(windowCenter(model));
   const open=T.MathUtils.smoothstep(2-distance,0,1.6);
   for(const {m,home,shift} of leaves)m.position.x=home+open*shift;
  }
  renderer.render(scene,camera);updateRoomState()}}
 function request(){if(!raf&&visible&&!document.hidden&&!destroyed)raf=requestAnimationFrame(tick)}
 function phase(name){hero.dataset.introPhase=name}
 function complete(){
  ordered.forEach(b=>{const model=models.get(b.id);if(model)construct(model,1)});infrastructure?.setProgress(1);phase('portfolio');root.classList.add('architecture-ready');
  root.classList.remove('architecture-loading');
  setState('Idle');skip.hidden=true;message('都市が完成しました。建物を選択して作品をご覧いただけます。');draw();
 }
 function tick(now){
  raf=0;const dt=last?Math.min(250,now-last):0;last=now;
  if(state==='Constructing'){
   elapsed+=dt;
   const timeline=elapsed/(innerWidth<=720?.15:1);
   // Empty teal → name → road/plaza formation → structural construction.
   phase(timeline<240?'empty':timeline<1120?'name':timeline<1280?'empty':timeline<1840?'roads':timeline<4140?'build':'buildings');
   infrastructure?.setProgress(Math.max(0,Math.min(1,(timeline-1240)/560)));
   ordered.forEach((b,i)=>{const start=1740+i*220,duration=830;const p=Math.max(0,Math.min(1,(timeline-start)/duration)),model=models.get(b.id);if(model)construct(model,p)});
   if(timeline>=4420)complete();else request();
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
  const r=stage.getBoundingClientRect();stageWidth=Math.max(1,r.width);stageHeight=Math.max(1,r.height);const aspect=Math.max(.3,r.width/Math.max(r.height,1)),nextMobile=innerWidth<=720,layout=layoutBuildings(nextMobile?.7:1.4,coloredBuildings),next=frame(aspect,layout,nextMobile);renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);
  camera.left=-next.width/2;camera.right=next.width/2;camera.top=next.height/2;camera.bottom=-next.height/2;
  const changedLayout=!currentLayout||nextMobile!==mobileLayout,rebuild=!viewFrame||changedLayout||Math.abs(next.width/next.height-viewFrame.width/viewFrame.height)>.08;
  viewFrame=next;
  if(rebuild){for(const m of models.values())cleanupModel(m);models.clear();infrastructure?.dispose();currentLayout=layout;mobileLayout=nextMobile;infrastructure=createInfrastructure(layout,nextMobile);for(const b of constructionOrder(layout)){const m=create(b,next.bottom);models.set(b.id,m);construct(m,state==='Constructing'?0:1)}infrastructure.setProgress(state==='Constructing'?Math.max(0,Math.min(1,(elapsed-1240)/560)):1)}
  if(['Idle','Hovering','Initializing','Constructing'].includes(state))apply(overview());
  else if(state==='Tour')syncScroll();
  else if(state==='Room'&&currentRoom){const m=models.get(currentRoom);m.exhibit.activate();apply(interiorPose(m))}
  else if(state==='Focusing'||state==='Entering'||state==='Exiting'){transition=null;closeRoom(true)}
  if(journey.classList.contains('journey-enabled')!==(!media.matches&&innerWidth>720))configureExperience();
  draw();request();
 }
 function find(e){
  if(!['Idle','Hovering'].includes(state))return null;
  const r=canvas.getBoundingClientRect();pointer.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(pointer,camera);
  const hits=ray.intersectObjects([...models.values()].map(m=>m.group),true);
  if(!hits.length)return null;
  let o=hits[0].object;while(o&&!o.userData.id)o=o.parent;const id=o?.userData.id||null;return id&&!models.get(id)?.nonInteractive?id:null;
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
 // All visible artwork, props and labels are real meshes in the building.
 // HTML is retained only for a readable accessible description and detail link
 // once the camera has fully entered; nothing overlays the facade or window.
 function panel(model,interactive=false){
  model.exhibit.activate();
  if(panelId!==model.b.id){
   panelId=model.b.id;
   room.querySelectorAll('[data-room]').forEach(el=>el.hidden=el.dataset.room!==panelId);
   room.classList.add('mounted-room');
   room.setAttribute('aria-labelledby','room-title-'+panelId);
  }
  panelInteractive=interactive;
  room.hidden=!interactive;
  if(interactive)room.removeAttribute('aria-hidden');else room.setAttribute('aria-hidden','true');
  const exhibit=exhibitFor(panelId);exhibit.inert=!interactive;
  room.classList.toggle('panel-interactive',interactive);
  root.classList.toggle('architecture-interior',interactive);
 }
 function clearPanel(){
  if(!panelId)return;
  panelId=null;panelInteractive=false;room.hidden=true;room.classList.remove('mounted-room','panel-interactive','tour-open','room-open');
  room.querySelectorAll('[data-room]').forEach(el=>{el.hidden=true;el.inert=false});
  root.classList.remove('architecture-interior');room.removeAttribute('aria-hidden');
  delete stage.dataset.exhibitKind;delete stage.dataset.exhibitMeshes;delete stage.dataset.exhibitImages;delete stage.dataset.exhibitExpectedImages;
 }
 function updateRoomState(){
  if(!panelId)return;
  const m=models.get(panelId),inside=camera.position.z<windowCenter(m).z-.005;
  stage.dataset.windowPhase=inside?'inside':'outside';
  stage.dataset.exhibitKind=m.exhibit.kind;
  stage.dataset.exhibitMeshes=String(m.exhibit.objectMeshes);
  stage.dataset.exhibitImages=String(m.exhibit.loaded);
  stage.dataset.exhibitExpectedImages=String(m.exhibit.expectedImages);
 }
 function showRoom(id){
  currentRoom=id;setState('Room');panel(models.get(id),true);
  room.classList.add('room-open');room.setAttribute('role','dialog');room.setAttribute('aria-modal','true');reset.hidden=true;
  previousFocus=document.activeElement;room.querySelector('.room-close').focus({preventScroll:true});
  message(exhibitFor(id).querySelector('h2').textContent+' の展示室');draw();
 }
 function select(id){
  if(!models.has(id)||models.get(id).nonInteractive||!['Idle','Hovering'].includes(state))return;
  clearHover();hideTour();manual=true;hero.classList.add('manual-active');selected=id;setState('Focusing');reset.hidden=false;
  const m=models.get(id);message(exhibitFor(id).querySelector('h2').textContent+' の入口に移動しています');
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
  const tour=constructionOrder(currentLayout.filter(b=>b.detailUrl)),progress=scrollPosition(),x=progress*(tour.length+1);
  if(state==='Constructing'){
   if(x<.12)return;
   complete();
  }
  if(x<=.12||x>=tour.length+.96){
   hideTour();delete stage.dataset.windowPhase;hero.classList.remove('tour-active');if(state==='Tour')setState('Idle');
   apply(overview());draw();return;
  }
  clearHover();setState('Tour');hero.classList.add('tour-active');
  const i=Math.min(tour.length,Math.floor(x)),t=x-i;
  const prev=i>0?models.get(tour[i-1].id):null,next=i<tour.length?models.get(tour[i].id):null;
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
  draw();
 }
 function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;syncScroll()})}
 function configureExperience(){
  // Mobile is deliberately tap-first: no scroll-driven automatic entry, pinch,
  // progress indicator or camera controls are required.
  const enhanced=!media.matches&&innerWidth>720;
  root.classList.toggle('architecture-experience',enhanced);
  journey.classList.toggle('journey-enabled',enhanced);
  journey.style.setProperty('--journey-length',String(1+(currentLayout.filter(b=>b.detailUrl).length+1)*1.36));
  if(!enhanced){hideTour();hero.classList.remove('tour-active');if(state==='Tour')setState('Idle')}
 }
 addEventListener('scroll',onScroll,{passive:true});
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')showHover(find(e))},{passive:true});
 canvas.addEventListener('pointerleave',clearHover);
 let down=null;
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]},{passive:true});
 canvas.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<12){if(panelInteractive&&panelId){
    const r=canvas.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width*2-1,ny=1-(e.clientY-r.top)/r.height*2;
    const near=new T.Vector3(nx,ny,-1).unproject(camera),far=new T.Vector3(nx,ny,1).unproject(camera);
    ray.set(near,far.sub(near).normalize());
    if(ray.intersectObject(models.get(panelId).exhibit.objects,true).length)exhibitFor(panelId).querySelector('[data-room-detail]').click();
   }else{const id=find(e);if(id)select(id)}}down=null},{passive:true});
 canvas.addEventListener('pointercancel',()=>down=null,{passive:true});
 skip.addEventListener('click',()=>{complete();last=0;syncScroll()});
 reset.addEventListener('click',()=>closeRoom());
 room.querySelector('.room-close').addEventListener('click',()=>closeRoom());
 // Semantic links remain ordinary direct links with no JS. In the enhanced view they also support keyboard entry.
 document.querySelectorAll('[data-building-link]').forEach(a=>a.addEventListener('click',e=>{
  if(mobile.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||!['Idle','Hovering','Constructing','Tour'].includes(state))return;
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
 mobile.addEventListener('change',()=>{configureExperience();resize();if(!mobile.matches&&state==='Idle')syncScroll()});
 media.addEventListener('change',()=>{if(media.matches&&state==='Constructing')complete();configureExperience();resize();if(!media.matches&&state==='Idle'){syncScroll()}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();destroyed=true;if(raf)cancelAnimationFrame(raf);fallback()});
 addEventListener('pagehide',e=>{if(raf)cancelAnimationFrame(raf);if(scrollFrame)cancelAnimationFrame(scrollFrame);raf=0;scrollFrame=0;if(!e.persisted){destroyed=true;ro.disconnect();io.disconnect();models.forEach(cleanupModel);infrastructure?.dispose();renderer.dispose()}});
 addEventListener('pageshow',e=>{if(e.persisted){
  let back=null,mode=null;try{back=sessionStorage.getItem('architecture-return');mode=sessionStorage.getItem('architecture-return-mode');sessionStorage.removeItem('architecture-return');sessionStorage.removeItem('architecture-return-mode')}catch{}
  if(mode==='tour')syncScroll();else if(back||currentRoom)closeRoom();draw();request()
 }});
 const animateFirst=root.classList.contains('architecture-loading');
 configureExperience();resize();stage.classList.add('webgl-ready');if(innerWidth>720)root.classList.remove('architecture-loading');
 let back=null,mode=null;try{back=sessionStorage.getItem('architecture-return');mode=sessionStorage.getItem('architecture-return-mode');sessionStorage.removeItem('architecture-return');sessionStorage.removeItem('architecture-return-mode')}catch{}
 if(back&&models.has(back)){complete();if(mode==='tour'){syncScroll();return}manual=true;selected=back;apply(interiorPose(models.get(back)));panel(models.get(back),true);closeRoom();return}
 if(media.matches||!animateFirst){complete();syncScroll();return}
 for(const m of models.values())construct(m,0);
 phase('empty');setState('Constructing');skip.hidden=false;elapsed=0;draw();request();
}
