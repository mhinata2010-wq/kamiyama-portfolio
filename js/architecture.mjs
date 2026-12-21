// Procedural architectural scene. Static links and generated illustration remain usable if loading fails.
import {coloredBuildings,constructionOrder,frame,openings,palette} from './architecture-data.mjs';
const stage=document.querySelector('[data-architecture-stage]');
if(stage) initialize().catch(()=>fallback());
function fallback(){
 document.documentElement.classList.remove('architecture-loading');
 stage.dataset.state='ErrorFallback';
 stage.classList.remove('webgl-ready');
 stage.querySelector('#architecture-skip').hidden=true;
 stage.querySelector('#architecture-reset').hidden=true;
 stage.querySelector('.architecture-hint').textContent='作品一覧から展示をご覧ください';
}
async function initialize(){
 const T=await import('/vendor/three.module.min.js');
 const canvas=stage.querySelector('canvas'),skip=stage.querySelector('#architecture-skip'),reset=stage.querySelector('#architecture-reset'),room=stage.querySelector('.architecture-room'),status=document.querySelector('#architecture-status'),tooltip=stage.querySelector('.architecture-tooltip');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=new T.Scene();scene.background=new T.Color(palette.Teal);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.localClippingEnabled=true;renderer.outputColorSpace=T.SRGBColorSpace;
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,130);
 const target=new T.Vector3(),ray=new T.Raycaster(),pointer=new T.Vector2();
 const models=new Map(),ordered=constructionOrder(coloredBuildings);
 let viewFrame,raf=0,last=0,elapsed=0,visible=true,selected=null,hovered=null,transition=null,destroyed=false,previousFocus=null;
 let state='Initializing',currentRoom=null;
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
  const holes=openings(b);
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
   quad(o.kind==='window'?window:doors,span(l,r,bot,top,back));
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
  const roofVerts=[];quad(roofVerts,[[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]]);
  const roof=mesh(roofVerts,b.topColor,null,group);roof.position.y=bottom;
  scene.add(group);
  return {b,group,plane,roof,bottom,top:y};
 }
 function cleanupModel(m){m.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});scene.remove(m.group)}
 function construct(m,p){const top=m.bottom+(m.top-m.bottom)*p;m.plane.constant=top;m.roof.position.y=top;m.group.visible=p>.0001}
 function pose(){return {position:camera.position.clone(),target:target.clone(),zoom:camera.zoom}}
 function apply(p){camera.position.copy(p.position);target.copy(p.target);camera.zoom=p.zoom;camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
 function overview(){return {position:new T.Vector3(...viewFrame.position),target:new T.Vector3(...viewFrame.target),zoom:1}}
 function ease(t){return t*t*(3-2*t)}
 function draw(){if(!destroyed&&visible&&!document.hidden)renderer.render(scene,camera)}
 function request(){if(!raf&&visible&&!document.hidden&&!destroyed)raf=requestAnimationFrame(tick)}
 function complete(){
  ordered.forEach(b=>construct(models.get(b.id),1));setState('Idle');skip.hidden=true;message('建築群が完成しました。建物を選択できます。');draw();
 }
 function tick(now){
  raf=0;const dt=last?Math.min(250,now-last):0;last=now;
  if(state==='Constructing'){
   elapsed+=dt;
   ordered.forEach((b,i)=>{const start=i===0?300:760+(i-1)*185;const duration=i===0?610:540;const p=Math.max(0,Math.min(1,(elapsed-start)/duration));construct(models.get(b.id),1-(1-p)**3)});
   if(elapsed>=2300)complete();else request();
  }
  if(transition){
   transition.elapsed+=dt;const p=Math.min(1,transition.elapsed/transition.duration),q=ease(p),from=transition.from,to=transition.to;
   apply({position:from.position.clone().lerp(to.position,q),target:from.target.clone().lerp(to.target,q),zoom:from.zoom+(to.zoom-from.zoom)*q});
   if(p>=1){const end=transition.end;transition=null;end?.()}else request();
  }
  draw();if(!raf)last=0;
 }
 function animate(to,duration,end){transition={from:pose(),to,duration:media.matches?1:duration,elapsed:0,end};last=0;request()}
 function resize(){
  const r=stage.getBoundingClientRect(),aspect=Math.max(.3,r.width/Math.max(r.height,1)),next=frame(aspect);renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);
  camera.left=-next.width/2;camera.right=next.width/2;camera.top=next.height/2;camera.bottom=-next.height/2;
  const rebuild=!viewFrame||next.bottom<viewFrame.bottom-.2;
  viewFrame=next;
  if(rebuild){for(const m of models.values())cleanupModel(m);models.clear();for(const b of ordered){const m=create(b,next.bottom);models.set(b.id,m);construct(m,state==='Constructing'?0:1)}}
  if(['Idle','Hovering','Initializing','Constructing'].includes(state))apply(overview());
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
 function focusPose(m){
  const b=m.b,door=new T.Vector3(b.position[0]+b.entrancePosition[0],b.entrancePosition[1],b.position[2]+b.depth/2);
  const zoom=Math.max(2,Math.min(5.8,viewFrame.height/(b.entranceSize[1]*1.3)));
  return {position:door.clone().add(new T.Vector3(.08,.2,4.8)),target:door,zoom};
 }
 function showRoom(id){
  currentRoom=id;setState('Room');const exhibit=exhibitFor(id);
  room.querySelectorAll('[data-room]').forEach(el=>el.hidden=el!==exhibit);room.setAttribute('aria-labelledby','room-title-'+id);
  room.hidden=false;room.classList.add('room-open');reset.hidden=true;
  // A mask expands from the actual entrance-centred camera target, not from a separate loading scene.
  previousFocus=document.activeElement;room.querySelector('.room-close').focus();
  message(exhibit.querySelector('h2').textContent+' の展示室');
 }
 function select(id){
  if(!models.has(id)||!['Idle','Hovering'].includes(state))return;
  clearHover();selected=id;setState('Focusing');reset.hidden=false;
  message(exhibitFor(id).querySelector('h2').textContent+' に移動しています');
  const to=focusPose(models.get(id));
  if(media.matches){apply(to);showRoom(id);draw();return}
  const b=models.get(id).b;const roofTarget=new T.Vector3(b.position[0],b.height-.2,b.position[2]+b.depth/2);const aerial={position:roofTarget.clone().add(new T.Vector3(.1,4,4)),target:roofTarget,zoom:Math.min(2.0,to.zoom)};animate(aerial,350,()=>animate(to,550,()=>{setState('Entering');const closer={position:to.target.clone().add(new T.Vector3(0,.03,1.35)),target:to.target.clone(),zoom:to.zoom*1.24};animate(closer,350,()=>showRoom(id))}));
 }
 function closeRoom(immediate=false){
  room.classList.remove('room-open');room.hidden=true;currentRoom=null;transition=null;reset.hidden=true;clearHover();setState('Exiting');
  const finish=()=>{selected=null;setState('Idle');message('建築群に戻りました');if(previousFocus instanceof HTMLElement&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});previousFocus=null;draw()};
  if(immediate||media.matches){apply(overview());finish()}else animate(overview(),650,finish);
 }
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')showHover(find(e))},{passive:true});
 canvas.addEventListener('pointerleave',clearHover);
 let down=null;
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]},{passive:true});
 canvas.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<12){const id=find(e);if(id)select(id)}down=null},{passive:true});
 canvas.addEventListener('pointercancel',()=>down=null,{passive:true});
 skip.addEventListener('click',()=>{complete();last=0});
 reset.addEventListener('click',()=>closeRoom());
 room.querySelector('.room-close').addEventListener('click',()=>closeRoom());
 // Semantic links remain ordinary direct links with no JS. In the enhanced view they also support keyboard entry.
 document.querySelectorAll('[data-building-link]').forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||!['Idle','Hovering','Constructing'].includes(state))return;
  e.preventDefault();if(state==='Constructing')complete();stage.scrollIntoView({block:'nearest',behavior:'instant'});select(a.dataset.buildingLink);
 }));
 room.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();closeRoom()}
  if(e.key==='Tab'){
   const items=[...room.querySelectorAll('button,a[href]')].filter(el=>el.getClientRects().length);
   if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}
   else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&['Focusing','Entering'].includes(state))closeRoom()});
 room.querySelectorAll('[data-room-detail]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('architecture-return',a.dataset.roomDetail)}catch{}}));
 const ro=new ResizeObserver(resize);ro.observe(stage);
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;request();draw()}else if(raf){cancelAnimationFrame(raf);raf=0;last=0}},{threshold:0});io.observe(stage);
 document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else{request();draw()}});
 media.addEventListener('change',()=>{if(media.matches&&state==='Constructing')complete()});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();destroyed=true;if(raf)cancelAnimationFrame(raf);fallback()});
 addEventListener('pagehide',e=>{if(raf)cancelAnimationFrame(raf);raf=0;if(!e.persisted){destroyed=true;ro.disconnect();io.disconnect();models.forEach(cleanupModel);renderer.dispose()}});
 addEventListener('pageshow',e=>{if(e.persisted){let back=null;try{back=sessionStorage.getItem('architecture-return');sessionStorage.removeItem('architecture-return')}catch{}if(back||currentRoom)closeRoom();draw();request()}});
 const animateFirst=document.documentElement.classList.contains('architecture-loading');
 resize();stage.classList.add('webgl-ready');document.documentElement.classList.remove('architecture-loading');
 let back=null,seen=false;try{back=sessionStorage.getItem('architecture-return');sessionStorage.removeItem('architecture-return');seen=!!sessionStorage.getItem('architecture-seen');sessionStorage.setItem('architecture-seen','1')}catch{}
 if(back&&models.has(back)){complete();apply(focusPose(models.get(back)));closeRoom();return}
 if(media.matches||seen||!animateFirst){complete();return}
 for(const m of models.values())construct(m,0);setState('Constructing');skip.hidden=false;elapsed=0;draw();request();
}
