// Original procedural gallery objects. Photos are the existing published project
// assets; symbolic objects are intentionally not claimed as measured replicas.
export const exhibitKinds=Object.freeze({
 'fieldnote':'schedule-workstation','zone':'motion-screen','lasting-experiences':'photo-gallery',
 'bamboo-bookmark':'bamboo-book-and-samples','bamboo-lampshade':'paper-lamp',
 'skills':'design-workbench','about':'profile-and-architecture'
});
export function exhibitLayout(b,g,aspect){
 const w=g.right-g.left,h=g.ceiling-g.floor,d=g.tunnel-g.back,mobile=aspect<1.05;
 const viewH=mobile?h*1.36:Math.max(b.width*1.13/aspect,h*1.27),viewW=viewH*aspect;
 const labelW=mobile?Math.min(w*.77,viewW*.88):w*.44,labelH=mobile?h*.39:h*.52;
 return {mobile,labelW,labelH,labelX:mobile?0:w*.245,labelY:g.floor+h*(mobile?.73:.61),
  maxW:mobile?Math.min(w*.52,viewW*.65):w*.49,maxH:h*(mobile?.48:.73),maxD:d*.39,
  objectX:mobile?0:-w*.24,objectZ:g.back+d*.29,floor:g.floor,back:g.back};
}
const fitLines=(ctx,text,maxW,maxLines)=>{
 const lines=[];let line='';
 for(const c of String(text||'')){
  if(ctx.measureText(line+c).width>maxW&&line){lines.push(line);line=c;if(lines.length===maxLines){lines[maxLines-1]=lines[maxLines-1].slice(0,-1)+'…';return lines}}
  else line+=c;
 }
 if(line&&lines.length<maxLines)lines.push(line);
 return lines;
};
function canvasTexture(T,w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 paint(canvas.getContext('2d'),w,h);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 return texture;
}
function wallLabel(T,meta,accent,layout){
 const w=1024,h=Math.round(w*layout.labelH/layout.labelW);
 return canvasTexture(T,w,h,(ctx,W,H)=>{
  ctx.fillStyle='#FFF8EB';ctx.fillRect(0,0,W,H);
  ctx.fillStyle=accent;ctx.fillRect(0,0,20,H);
  const pad=64,x=pad,maxW=W-2*pad,top=48,bottom=40;
  // Size the complete, real text block against the actual sign surface. Reduce
  // type only when necessary before painting; no footer or overlapping labels.
  let textItems=[],height=0;
  for(let factor=1;factor>=.64;factor-=.04){
   const item=(value,size,weight,color,gap)=>{
    const font=Math.round(size*factor),style=weight+' '+font+'px sans-serif';
    ctx.font=style;const lines=fitLines(ctx,value,maxW,30);
    return {font,style,color,lines,gap:Math.round(gap*factor),leading:font*1.34};
   };
   textItems=[
    item(meta.category,36,'700','#7E2748',24),
    item(meta.title,layout.mobile?75:84,'800','#311833',30),
    item(meta.summary,layout.mobile?43:47,'500','#503745',24)
   ];
   if(meta.role&&meta.role!==meta.category)textItems.push(item('担当・領域：'+meta.role,36,'500','#311833',15));
   if(meta.tech)textItems.push(item('使用技術：'+meta.tech,36,'500','#311833',0));
   height=textItems.reduce((sum,t)=>sum+t.lines.length*t.leading+t.gap,0);
   if(height<=H-top-bottom)break;
  }
  let y=top;
  ctx.textBaseline='top';
  for(const t of textItems){
   ctx.fillStyle=t.color;ctx.font=t.style;
   for(const line of t.lines){if(y+t.leading>H-bottom)break;ctx.fillText(line,x,y);y+=t.leading}
   y+=t.gap;
  }
 });
}
export function createGalleryExhibit(T,b,g,plane,meta,aspect,onTextureReady){
 const layout=exhibitLayout(b,g,aspect),root=new T.Group(),objects=new T.Group(),textures=[],pending=[];
 root.name='gallery:'+b.projectId;objects.name=exhibitKinds[b.projectId]||'gallery-model';root.add(objects);
 const flat=(color,map)=>new T.MeshBasicMaterial({color:map?0xffffff:color,...(map?{map}:{}),side:T.DoubleSide,clippingPlanes:[plane],toneMapped:false});
 const lit=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.82,metalness:0,clippingPlanes:[plane],...extra});
 const add=(geo,mat,x,y,z,parent=objects)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
 const box=(w,h,d,x,y,z,col,parent=objects)=>add(new T.BoxGeometry(w,h,d),lit(col),x,y,z,parent);
 const cyl=(r1,r2,h,x,y,z,col,parent=objects,segments=24,extra={})=>add(new T.CylinderGeometry(r1,r2,h,segments),lit(col,extra),x,y,z,parent);
 const disk=(radius,x,y,z,col,parent=objects)=>{const o=add(new T.CircleGeometry(radius,32),flat(col),x,y,z,parent);o.rotation.x=-Math.PI/2;return o};
 const surface=(w,h,x,y,z,tex,parent=objects)=>add(new T.PlaneGeometry(w,h),flat(0xffffff,tex),x,y,z,parent);
 const paper='#F4E4C7',dark='#21303E',wood='#966345',light='#EDD5B5';
 const podium=(w=1.48,h=.56,d=.78)=>{box(w,h,d,0,h/2,0,'#A77C65');box(w+.035,.035,d+.035,0,h+.018,0,paper);return h+.036};
 const generatedScreen=(paint)=>{const t=canvasTexture(T,768,480,paint);textures.push(t);return t};
 function imageFrame(url,w,h,x,y,z,parent=objects){
  const group=new T.Group();group.position.set(x,y,z);parent.add(group);
  box(w+.065,h+.065,.045,0,0,0,dark,group);
  box(w,h,.007,0,0,.026,'#F9F0DE',group);
  const m=surface(w-.025,h-.025,0,0,.031,null,group);m.material.color.set('#E8D6BF');
  pending.push({url,mesh:m,w:w-.025,h:h-.025});return group;
 }
 function monitor(tex,x,y,z,width=1.10,parent=objects){
  const h=width*.61;
  box(width+.085,h+.085,.10,x,y,z,dark,parent);
  box(.10,.25,.13,x,y-h/2-.13,z-.015,dark,parent);
  box(width*.42,.045,.32,x,y-h/2-.27,z-.015,'#3B464B',parent);
  if(tex)surface(width,h,x,y,z+.052,tex,parent);
  return h;
 }
 const schedule=()=>generatedScreen((ctx,W,H)=>{
  ctx.fillStyle='#ECF0ED';ctx.fillRect(0,0,W,H);ctx.fillStyle='#172B38';ctx.fillRect(0,0,W,54);
  ctx.fillStyle='#FFF';ctx.font='800 29px sans-serif';ctx.fillText('FIELDNOTE',24,37);
  ctx.fillStyle='#536675';ctx.font='700 20px sans-serif';ctx.fillText('CANVAS',25,89);ctx.fillText('GANTT',440,89);
  ctx.strokeStyle='#C4CED1';ctx.lineWidth=2;for(let x=25;x<420;x+=28){ctx.beginPath();ctx.moveTo(x,106);ctx.lineTo(x,456);ctx.stroke()}
  const cards=[['基礎工事',42,133],['躯体工事',139,248],['内装工事',226,363]];
  cards.forEach(([t,x,y],i)=>{ctx.fillStyle='#fff';ctx.fillRect(x,y,156,63);ctx.fillStyle='#263F50';ctx.font='bold 21px sans-serif';ctx.fillText(t,x+10,y+39);if(i<2){ctx.strokeStyle='#B85B24';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+132,y+63);ctx.lineTo(x+132,y+90);ctx.lineTo(x+180,y+90);ctx.lineTo(x+180,y+112);ctx.stroke()}});
  ctx.fillStyle='#fff';ctx.fillRect(439,107,304,347);
  ['#368DA2','#F2881F','#8D1942'].forEach((c,i)=>{ctx.fillStyle='#CED4D2';ctx.fillRect(452,149+i*104,272,2);ctx.fillStyle=c;ctx.fillRect(462+i*54,163+i*104,118,27)});
 });
 const screenDesign=()=>generatedScreen((ctx,W,H)=>{
  ctx.fillStyle='#10293E';ctx.fillRect(0,0,W,H);ctx.fillStyle='#F4E4C7';ctx.font='bold 30px sans-serif';ctx.fillText('DESIGN / ENGINEERING',34,51);
  ctx.strokeStyle='#368DA2';ctx.lineWidth=3;
  for(let i=0;i<4;i++){ctx.strokeRect(32,79+i*85,320,60);ctx.fillStyle=['#F0D5B9','#EC6963','#368DA2','#F2881F'][i];ctx.fillRect(47,92+i*85,92+i*38,11)}
  ctx.fillStyle='#F0D5B9';ctx.fillRect(395,79,330,326);ctx.fillStyle='#8D1942';ctx.fillRect(420,104,280,66);ctx.fillStyle='#F2881F';ctx.fillRect(420,187,120,192);ctx.fillStyle='#368DA2';ctx.fillRect(560,187,140,192)
 });
 switch(b.projectId){
  case 'fieldnote':{
   const y=podium(1.55,.55,.86);
   const workstation=new T.Group();workstation.rotation.y=-.12;objects.add(workstation);
   monitor(schedule(),0,y+.66,-.17,1.22,workstation);
   const keyboard=box(.78,.055,.25,0,y+.048,.20,'#414C56',workstation);keyboard.rotation.x=-.08;
   for(let i=0;i<9;i++)for(let j=0;j<3;j++)box(.067,.009,.052,-.29+i*.073,y+.08,.125+j*.073,'#C1C8C6',workstation);
   box(.16,.06,.24,.55,y+.055,.21,'#3B464B',workstation);
   break;
  }
  case 'zone':{
   const y=podium(1.50,.53,.80);
   const frame=imageFrame('/images/zone-poster.jpg',1.36,.76,0,y+.77,-.14);
   frame.rotation.y=-.075;box(.12,.35,.13,0,y+.17,-.14,dark);box(.52,.04,.32,0,y+.032,-.14,dark);
   const ring=add(new T.TorusGeometry(.18,.024,12,48),lit('#F2D6B9',{emissive:'#8B5361',emissiveIntensity:.25}),-.44,y+.23,.26);ring.rotation.y=.25;
   box(.42,.035,.24,-.44,y+.018,.26,dark);
   break;
  }
  case 'lasting-experiences':{
   const y=podium(1.68,.48,.82);
   imageFrame('/images/shihotei-seal.png',.25,.25,-.48,y+.23,.15);
   const brand=imageFrame('/images/shihotei-brand-board.png',.57,.40,-.46,y+.72,-.20);brand.rotation.y=-.12;
   const truck=imageFrame('/images/shihotei-truck-board.png',.57,.40,.45,y+.72,-.20);truck.rotation.y=.12;
   imageFrame('/images/tokyo.webp',.39,.51,0,y+.72,-.30);
   for(const x of [-.46,0,.45])box(.048,.55,.07,x,y+.275,x===0?-.30:-.20,'#54483F');
   break;
  }
  case 'bamboo-bookmark':{
   const y=podium(1.48,.62,.88);
   const book=new T.Group();book.position.set(-.15,y+.12,.10);book.rotation.y=-.20;objects.add(book);
   const left=box(.48,.075,.58,-.24,0,0,'#F1E0C1',book);left.rotation.z=-.16;
   const right=box(.48,.075,.58,.24,0,0,'#EBD8AE',book);right.rotation.z=.16;
   box(.90,.032,.61,0,-.061,0,'#566C53',book);
   for(let i=0;i<3;i++){const strip=box(.09,.025,.47,.26+i*.12,y+.04,.09,['#B8A36C','#A2A96E','#C5B27C'][i]);strip.rotation.y=-.23}
   for(let i=0;i<3;i++){cyl(.047,.051,.60,-.53+i*.10,y+.32,-.22,'#8A9B58');for(let n=0;n<3;n++)cyl(.053,.053,.02,-.53+i*.10,y+.10+n*.18,-.22,'#647643')}
   imageFrame('/images/work01.jpg',.38,.42,.39,y+.40,-.25).rotation.y=-.12;
   imageFrame('/images/work02.jpg',.32,.38,.72,y+.43,-.22).rotation.y=-.18;
   break;
  }
  case 'bamboo-lampshade':{
   const y=podium(1.46,.45,.82);
   cyl(.35,.39,.075,-.18,y+.04,0,'#705244');
   cyl(.045,.06,.29,-.18,y+.23,0,'#8D6E4D');
   const lampY=y+.46,shadeH=.74;
   // A symbolic bamboo-paper shade with ribs and warm inner surface.
   cyl(.31,.43,shadeH,-.18,lampY+shadeH/2,0,'#EDC88D',objects,16,{emissive:'#EAA552',emissiveIntensity:.38});
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=Math.cos(a),z=Math.sin(a),p1=new T.Vector3(-.18+x*.43,lampY,z*.43),p2=new T.Vector3(-.18+x*.31,lampY+shadeH,z*.31),d=p2.clone().sub(p1);
    const rib=add(new T.CylinderGeometry(.012,.012,d.length(),8),lit('#B78C51'),0,0,0);rib.position.copy(p1.clone().add(p2).multiplyScalar(.5));rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
   }
   imageFrame('/images/work02.jpg',.40,.49,.48,y+.29,-.21).rotation.y=.16;
   break;
  }
  case 'skills':{
   const y=podium(1.52,.55,.83);
   monitor(screenDesign(),-.16,y+.62,-.18,.96);
   for(let i=0;i<4;i++){const sw=box(.20,.025,.23,-.48+i*.235,y+.035,.22,['#F2881F','#EC6963','#368DA2','#8D1942'][i]);sw.rotation.y=-.11}
   const cube=box(.25,.25,.25,.53,y+.13,-.03,'#368DA2');cube.rotation.y=.45;
   add(new T.SphereGeometry(.13,20,12),lit('#F2881F'),.53,y+.42,-.03);
   break;
  }
  case 'about':{
   const y=podium(1.50,.49,.82);
   imageFrame('/images/profile.jpg',.61,.78,-.29,y+.57,-.18).rotation.y=-.13;
   box(.14,.23,.14,-.29,y+.12,-.19,wood);
   for(let i=0;i<3;i++)box(.25,.25+i*.18,.27,.17+i*.23,y+(.25+i*.18)/2,.02,['#F2881F','#8D1942','#368DA2'][i]);
   const note=box(.41,.05,.30,-.28,y+.033,.26,'#876F5A');note.rotation.y=.22;
   break;
  }
 }
 // Fit each procedural collection to the actual room dimensions and viewport.
 // This clamps volume, not arbitrary scale or screen-space clipping.
 objects.updateMatrixWorld(true);const bound=new T.Box3().setFromObject(objects),size=bound.getSize(new T.Vector3()),center=bound.getCenter(new T.Vector3());
 const s=Math.min(layout.maxW/Math.max(.01,size.x),layout.maxH/Math.max(.01,size.y),layout.maxD/Math.max(.01,size.z),1.30);
 objects.scale.setScalar(s);objects.position.set(layout.objectX-center.x*s,g.floor+.016-bound.min.y*s,layout.objectZ-center.z*s);
 // Add an authentic rear-wall sign as a depth-tested mesh, never as a DOM mask.
 const label=wallLabel(T,meta,b.baseColor,layout);textures.push(label);
 const board=new T.Group();board.position.set(layout.labelX,layout.labelY,g.back+.035);root.add(board);
 // Mount the label in front of the courtyard posts, preserving its
 // projected dimensions from the interior camera.
 if(b.buildingType==='bamboo-pavilion'){
  const eye=g.tunnel-.12,front=b.depth*.15+.055;
  const ratio=(eye-front)/(eye-board.position.z);
  board.scale.setScalar(ratio);
  board.position.set(layout.labelX*ratio,g.centerY+(layout.labelY-g.centerY)*ratio,front);
 }
 box(layout.labelW+.025,layout.labelH+.025,.044,0,0,0,'#AB856C',board);
 surface(layout.labelW,layout.labelH,0,0,.024,label,board);
 // Soft graphically rendered contact shadow on the floor.
 const shadow=disk(.47,layout.objectX,g.floor+.010,layout.objectZ,'#835F56',root);shadow.scale.set(layout.maxW*.9,layout.maxD*.95,1);
 let active=false,disposed=false,loaded=0;
 function activate(){
  if(active||disposed)return;active=true;
  const loader=new T.TextureLoader();
  for(const item of pending){
   const texture=loader.load(item.url,t=>{
    if(disposed){t.dispose();return}
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    const a=t.image.width/t.image.height,scale=Math.min(item.w/a,item.h);
    item.mesh.scale.set(scale*a/item.w,scale/item.h,1);
    item.mesh.material.map=t;item.mesh.material.color.set(0xffffff);item.mesh.material.needsUpdate=true;loaded++;onTextureReady?.();
   },undefined,()=>onTextureReady?.());
   textures.push(texture);
  }
 }
 let objectMeshes=0;objects.traverse(o=>{if(o.isMesh)objectMeshes++});
 return {group:root,objects,kind:objects.name,objectMeshes,layout,activate,get loaded(){return loaded},get expectedImages(){return pending.length},dispose(){disposed=true;for(const t of textures)t.dispose()}};
}
