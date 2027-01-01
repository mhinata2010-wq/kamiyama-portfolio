// Exhibits at real size. Prints use the published project images. The bookmark, paper globe
// and interface screens are illustrative models, not measured replicas.
import {createKit} from './arch/kit.mjs';
import {createCulms,living} from './arch/bamboo.mjs';
export const exhibitKinds=Object.freeze({
 'fieldnote':'schedule-workstation','zone':'motion-screen','lasting-experiences':'photo-gallery',
 'bamboo-bookmark':'bamboo-book-and-samples','bamboo-lampshade':'paper-lamp',
 'skills':'design-workbench','about':'profile-and-architecture'
});
/** Panel (metres, local to the building). `turn` is the yaw of the panel face. */
const panels={
 'bamboo-bookmark':{x:3.35,y:1.55,z:-3.05,w:1.5,h:1.3,turn:-.22,free:true},
 'lasting-experiences':{x:-2.35,y:1.66,z:-2.56,w:1.55,h:1.35,turn:0},
 'fieldnote':{x:-1.95,y:1.68,z:-1.91,w:1.75,h:1.4,turn:0},
 'skills':{x:-2.9,y:1.66,z:-1.245,w:1.75,h:1.4,turn:0},
 'about':{x:-3.75,y:1.62,z:-1.805,w:1.3,h:1.3,turn:0}
};
export function exhibitLayout(b,g,aspect){
 const p=panels[b.projectId];
 return {mobile:aspect<1.05,panel:p,labelW:p.w,labelH:p.h,labelX:p.x,labelY:p.y,labelZ:p.z,floor:g.floor,back:g.back};
}
const fitLines=(ctx,text,maxW,maxLines)=>{
 const lines=[];let line='';
 // break between Japanese characters, but keep Latin words whole
 for(const c of String(text||'').match(/[\x21-\x7e]+\s?|[\s\S]/g)||[]){
  if(ctx.measureText(line+c).width>maxW&&line){lines.push(line);line=c;if(lines.length===maxLines){lines[maxLines-1]=lines[maxLines-1].slice(0,-1)+'…';return lines}}
  else line+=c;
 }
 if(line&&lines.length<maxLines)lines.push(line);
 return lines;
};
function canvasTexture(T,w,h,paint,aniso=8){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 paint(canvas.getContext('2d'),w,h);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=aniso;
 return texture;
}
const mono='azo-mono, "iroha-23kaede-stdn", monospace',body='"iroha-23kaede-stdn", "Hiragino Sans", "Noto Sans JP", sans-serif';
function wallLabel(T,meta,p){
 const w=1024,h=Math.round(w*p.h/p.w);
 return canvasTexture(T,w,h,(ctx,W,H)=>{
  ctx.fillStyle='#fbfaf7';ctx.fillRect(0,0,W,H);
  const pad=70,maxW=W-2*pad,top=66,bottom=54;
  let items=[],height=0;
  for(let f=1;f>=.46;f-=.04){
   const item=(value,size,weight,family,color,gap)=>{
    const font=Math.round(size*f),style=weight+' '+font+'px '+family;ctx.font=style;
    return {style,color,lines:fitLines(ctx,value,maxW,30),gap:Math.round(gap*f),leading:font*1.5};
   };
   items=[item(meta.category,30,'700',mono,'#5c5a56',30),item(meta.title,78,'700',mono,'#111',34),item(meta.summary,40,'600',body,'#111',30)];
   if(meta.role&&meta.role!==meta.category)items.push(item('担当・領域　'+meta.role,29,'400',body,'#3b3a37',10));
   if(meta.tech)items.push(item('使用技術　'+meta.tech,29,'400',body,'#3b3a37',0));
   height=items.reduce((s,t)=>s+t.lines.length*t.leading+t.gap,0);
   if(height<=H-top-bottom)break;
  }
  let y=top;ctx.textBaseline='top';
  items.forEach((t,i)=>{ctx.fillStyle=t.color;ctx.font=t.style;for(const line of t.lines){if(y+t.leading>H-bottom)break;ctx.fillText(line,pad,y);y+=t.leading}y+=t.gap;if(i===1){ctx.fillStyle='#111';ctx.fillRect(pad,y-t.gap*.62,64,4)}});
 });
}
function schedulePaint(ctx,W,H){
 ctx.fillStyle='#f6f6f4';ctx.fillRect(0,0,W,H);ctx.fillStyle='#161a1d';ctx.fillRect(0,0,W,H*.085);
 ctx.fillStyle='#fff';ctx.font='700 '+H*.045+'px '+mono;ctx.fillText('FIELDNOTE',W*.02,H*.06);
 ctx.fillStyle='#6b7378';ctx.font='700 '+H*.03+'px '+mono;ctx.fillText('CANVAS',W*.03,H*.15);ctx.fillText('GANTT',W*.55,H*.15);
 ctx.strokeStyle='#dfe3e4';ctx.lineWidth=1.5;
 for(let x=W*.03;x<W*.52;x+=W*.03){ctx.beginPath();ctx.moveTo(x,H*.18);ctx.lineTo(x,H*.95);ctx.stroke()}
 for(let y=H*.18;y<H*.95;y+=W*.03){ctx.beginPath();ctx.moveTo(W*.03,y);ctx.lineTo(W*.51,y);ctx.stroke()}
 [['基礎工事',.05,.23],['躯体工事',.17,.46],['内装工事',.29,.70]].forEach(([t,x,y],i)=>{
  ctx.fillStyle='#fff';ctx.fillRect(W*x,H*y,W*.19,H*.13);ctx.strokeStyle='#353c41';ctx.lineWidth=2;ctx.strokeRect(W*x,H*y,W*.19,H*.13);
  ctx.fillStyle='#1e2428';ctx.font='600 '+H*.042+'px '+body;ctx.fillText(t,W*x+14,H*(y+.08));
  if(i<2){ctx.strokeStyle='#b4562d';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(W*(x+.15),H*(y+.13));ctx.lineTo(W*(x+.15),H*(y+.18));ctx.lineTo(W*(x+.21),H*(y+.18));ctx.lineTo(W*(x+.21),H*(y+.225));ctx.stroke()}
 });
 for(let i=0;i<9;i++){const y=H*(.2+i*.083);ctx.fillStyle=i%2?'#eef0f0':'#f8f8f7';ctx.fillRect(W*.55,y,W*.42,H*.083)}
 [[.57,.10],[.64,.13],[.74,.15]].forEach(([x,w],i)=>{ctx.fillStyle=['#50636e','#7e8d8c','#b4764c'][i];ctx.fillRect(W*x,H*(.225+i*.166),W*w,H*.036)});
}
function interfacePaint(ctx,W,H){
 ctx.fillStyle='#fafaf8';ctx.fillRect(0,0,W,H);ctx.fillStyle='#111';ctx.font='700 '+H*.055+'px '+mono;ctx.fillText('DESIGN / ENGINEERING',W*.04,H*.11);
 ctx.strokeStyle='#111';ctx.lineWidth=2;
 for(let i=0;i<4;i++){ctx.strokeRect(W*.04,H*(.18+i*.19),W*.42,H*.145);ctx.fillStyle=['#111','#8b8780','#b4764c','#50636e'][i];ctx.fillRect(W*.06,H*(.215+i*.19),W*(.10+i*.05),H*.022);ctx.fillStyle='#c9c6bf';ctx.fillRect(W*.06,H*(.26+i*.19),W*.33,H*.012)}
 ctx.fillStyle='#e9e6df';ctx.fillRect(W*.51,H*.18,W*.45,H*.715);ctx.fillStyle='#50636e';ctx.fillRect(W*.54,H*.23,W*.39,H*.16);ctx.fillStyle='#b4764c';ctx.fillRect(W*.54,H*.43,W*.16,H*.42);ctx.fillStyle='#111';ctx.fillRect(W*.73,H*.43,W*.20,H*.42);
}
export function createGalleryExhibit(T,b,g,lib,meta,aspect,onTextureReady){
 const layout=exhibitLayout(b,g,aspect),root=new T.Group(),objects=new T.Group(),textures=[],pending=[],owned=[];
 root.name='gallery:'+b.projectId;objects.name=exhibitKinds[b.projectId]||'gallery-model';root.add(objects);
 const kit=createKit(T,objects,lib,{seed:9}),{box,mesh,tube}=kit,F=g.floor;
 /** Print on a 20 mm board with a thin frame. Origin is the face centre, turned by `turn`. */
 const picture=(source,w,h,x,y,z,{turn=0,frame='steel',mat=0,lean=0,parent=objects,emissive=false}={})=>{
  const s=Math.sin(turn),c=Math.cos(turn),off=d=>[x+s*d,z+c*d];
  if(frame){const [X,Z]=off(.012);box(frame,w+2*mat+.03,h+2*mat+.03,.022,X,y,Z,{stage:'fit',rot:turn,bevel:.002})}
  if(mat){const [X,Z]=off(.024);box('paper',w+2*mat,h+2*mat,.003,X,y,Z,{stage:'fit',rot:turn,bevel:0})}
  const texture=typeof source==='string'?null:source,m=new T.Mesh(new T.PlaneGeometry(w,h),lib.print(texture,emissive?{emissive:'#ffffff',emissiveMap:texture,emissiveIntensity:.9,color:'#111',roughness:.25}:{color:texture?'#ffffff':'#e9e7e1'}));
  const [X,Z]=off(.028);m.position.set(X,y,Z);m.rotation.set(0,turn,0);m.receiveShadow=true;parent.add(m);owned.push(m);
  if(typeof source==='string')pending.push({url:'/images/exhibit/'+source+'.webp',mesh:m,w,h});else textures.push(source);
  return m;
 };
 const plinth=(x,z,w,d,h,turn=0)=>{box('white',w,h,d,x,F+.02+h/2,z,{stage:'fit',rot:turn,bevel:.004});box('steel',w-.05,.02,d-.05,x,F+.01,z,{stage:'fit',rot:turn});return F+.02+h};
 const monitor=(texture,x,y,z,w,turn=0)=>{const h=w*.6,s=Math.sin(turn),c=Math.cos(turn),p=(a,d)=>[x+a*c+d*s,z-a*s+d*c];box('aluminium',w+.02,h+.02,.018,x,y+.16+h/2,z,{stage:'fit',rot:turn});let q=p(0,-.05);box('aluminium',.10,.26,.02,q[0],y+.15,q[1],{stage:'fit',rot:turn});box('aluminium',.26,.008,.2,q[0],y+.004,q[1],{stage:'fit',rot:turn});picture(texture,w,h,...[p(0,.0)[0],y+.16+h/2,p(0,-.015)[1]],{turn,frame:null,emissive:true})};
 const P=layout.panel;
 if(P.free){ // self-standing board on two feet
  const c=Math.cos(P.turn),s=Math.sin(P.turn);
  for(const i of [-1,1])box('steel',.03,P.y+P.h/2-F,.03,P.x+i*c*(P.w/2+.03)-s*.02,F+(P.y+P.h/2-F)/2,P.z-i*s*(P.w/2+.03)-c*.02,{stage:'fit',rot:P.turn});
  box('white',P.w+.03,P.h+.04,.035,P.x-s*.02,P.y,P.z-c*.02,{stage:'fit',rot:P.turn});
 }
 const label=wallLabel(T,meta,P);
 const board=picture(label,P.w,P.h,P.x,P.y,P.z,{turn:P.turn,frame:P.free?null:'paper',parent:root});
 // the free-standing board receives direct sun: a greyer stock keeps the type readable
 if(P.free)board.material.color.set('#b9b6b0');
 const screen=(paint,w=1024,h=614)=>canvasTexture(T,w,h,paint);
 switch(b.projectId){
  case 'bamboo-bookmark':{
   // three bookmarks with cords under glass, culm samples, and the spherical paper lampshade
   const y=plinth(2.35,-.35,.95,.55,.88,-.25);
   box('slate',.72,.012,.36,2.30,y+.006,-.35,{stage:'fit',rot:-.25});
   for(let i=0;i<3;i++){
    const x=2.10+i*.19,z=-.37+i*.05;box('paper',.062,.0035,.20,x,y+.0145,z,{stage:'fit',rot:-.25+(i-1)*.12,color:['#d9d0bd','#e3dccb','#d2c7b0'][i],bevel:.001});
    const cord=new T.TorusGeometry(.030,.0022,6,24);cord.rotateX(Math.PI/2);cord.scale(.7,1,1.25);mesh('paint',cord,{x:x+.03,y:y+.016,z:z-.125,color:['#77559a','#a8334a','#c98a55'][i],stage:'fit'});
   }
   const culm=createCulms(T,kit);for(let i=0;i<4;i++){const x=2.62+i*.065,z=-.10-i*.035;culm([x,y+.005,z-.0],[x,y+.20+.05*i,z],.022+.003*i,{stage:'fit',palette:i%2?living:undefined})}
   const q=plinth(4.25,-.75,.5,.5,1.0,-.3),globe=new T.SphereGeometry(.145,48,32),v=globe.attributes.position;
   for(let i=0;i<v.count;i++){const a=v.getX(i),c=v.getY(i),d=v.getZ(i),k=1+.012*Math.sin(a*70+c*31)+.010*Math.sin(d*83-c*47)+.008*Math.sin((a+d)*130);v.setXYZ(i,a*k,c*k,d*k)}
   globe.computeVertexNormals();mesh('washi',globe,{x:4.25,y:q+.155,z:-.75,stage:'fit'});mesh('walnut',new T.CylinderGeometry(.075,.085,.02,32),{x:4.25,y:q+.01,z:-.75,stage:'fit'});
   picture('work01',.60,.45,2.05,1.70,-3.0,{turn:-.05,mat:.06});picture('work02',.48,.64,4.72,1.6,-2.3,{turn:-.5,mat:.06});
   for(const [x,z,t] of [[2.05,-3.02,-.05],[4.72,-2.32,-.5]])tube('steel',[x-.02*Math.sin(t),F,z-.01],[x-.02*Math.sin(t),1.95,z-.01],.012,{stage:'fit'});
   break;
  }
  case 'lasting-experiences':{
   // series of five prints on the long wall, Shihotei identity on the east wall
   const wall=-2.565;
   [['tokyo',.78],['nature',.727],['surveying',.727]].forEach(([f,w],i)=>picture(f,w,w*{tokyo:1.304,nature:1.402,surveying:1.402}[f],-.85+i*1.12,1.66,wall,{mat:.05}));
   picture('bicycle',.72,.72,2.55,1.66,wall,{mat:.05});picture('railway-crossing',.98,.73,3.85,1.66,wall,{mat:.05});
   picture('shihotei-brand-board',2.0,.962,6.66,1.75,-.2,{turn:-Math.PI/2,frame:'paper'});picture('shihotei-truck-board',2.0,.449,6.66,1.75,2.25,{turn:-Math.PI/2,frame:'paper'});picture('shihotei-logo',.62,.567,6.66,1.75,-1.75,{turn:-Math.PI/2,frame:'paper'});
   const y=plinth(-3.6,1.1,.62,.62,.96,.3);box('walnut',.40,.055,.30,-3.6,y+.028,1.1,{stage:'fit',rot:.3,bevel:.004});box('paper',.37,.01,.27,-3.6,y+.06,1.1,{stage:'fit',rot:.3});
   break;
  }
  case 'fieldnote':{
   const t=screen(schedulePaint,1280,768);
   picture(t,2.5,1.5,.55,1.66,-1.915,{frame:'aluminium',emissive:false});
   const x=2.05,z=-.15,y=F+.74;box('oak',1.7,.03,.78,x,y-.015,z,{stage:'fit',rot:-.18});for(const i of [-1,1])for(const j of [-1,1])box('steel',.035,.71,.035,x+i*.74*Math.cos(.18)-j*.06,F+.355,z+j*.33+i*.13,{stage:'fit',rot:-.18});
   monitor(screen(schedulePaint),x,y,z-.12,.72,-.18);
   box('aluminium',.44,.012,.13,x-.03,y+.006,z+.17,{stage:'fit',rot:-.18});for(let i=0;i<12;i++)for(let j=0;j<4;j++)box('rubber',.028,.005,.022,x-.215+i*.0335-.03*j*.18,y+.0145,z+.085+j*.027+i*.006+.005,{stage:'fit',rot:-.18,bevel:0});
   box('white',.06,.03,.10,x+.33,y+.015,z+.24,{stage:'fit',rot:-.18,bevel:.01});
   break;
  }
  case 'skills':{
   picture(screen(interfacePaint,1280,768),1.9,1.14,-.55,1.66,-1.25,{frame:'aluminium'});
   picture('zone-poster',1.28,.727,1.35,1.66,-1.25,{frame:'steel'});
   const y=F+.80;box('oak',2.1,.04,.7,-.1,y-.02,.1,{stage:'fit'});for(const i of [-1,1])box('steel',.04,.76,.6,-.1+i*.9,F+.38,.1,{stage:'fit'});
   monitor(screen(interfacePaint),-.55,y,.02,.62,.08);
   for(let i=0;i<4;i++)box(['oak','walnut','concrete','aluminium'][i],.13,.018,.13,.02+i*.15,y+.009,.24,{stage:'fit',rot:.05*i});
   mesh('white',new T.IcosahedronGeometry(.10,0),{x:.62,y:y+.085,z:.0,stage:'fit'});mesh('timber',new T.BoxGeometry(.13,.13,.13),{x:.34,y:y+.065,z:-.03,rot:.5,stage:'fit'});mesh('bronze',new T.SphereGeometry(.05,28,18),{x:.48,y:y+.05,z:.1,stage:'fit'});
   break;
  }
  case 'about':{
   picture('profile',.84,1.12,-2.25,1.62,-1.81,{mat:.06});
   const y=plinth(-3.9,.1,.9,.55,.86,.2);
   // three massing studies of the campus in timber
   for(const [x,z,w,d,h,m] of [[-4.12,.10,.15,.15,.24,'oak'],[-3.90,.16,.18,.13,.13,'walnut'],[-3.70,.04,.15,.15,.08,'oak']])box(m,w,h,d,x,y+.012+h/2,z,{stage:'fit',rot:.2});
   box('paper',.72,.012,.42,-3.9,y+.006,.1,{stage:'fit',rot:.2});
   box('walnut',.24,.03,.17,-3.58,y+.015,.25,{stage:'fit',rot:.4});
   break;
  }
 }
 kit.finish()(1);
 let active=false,disposed=false,loaded=0;
 function activate(){
  if(active||disposed)return;active=true;
  const loader=new T.TextureLoader();
  for(const item of pending){
   const texture=loader.load(item.url,t=>{
    if(disposed){t.dispose();return}
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    const a=t.image.width/t.image.height,s=Math.min(item.w/a,item.h);
    item.mesh.scale.set(s*a/item.w,s/item.h,1);item.mesh.material.map=t;item.mesh.material.color.set('#ffffff');item.mesh.material.needsUpdate=true;loaded++;onTextureReady?.();
   },undefined,()=>onTextureReady?.());
   textures.push(texture);
  }
 }
 let objectMeshes=0;objects.traverse(o=>{if(o.isMesh)objectMeshes++});
 return {group:root,objects,kind:objects.name,objectMeshes,layout,activate,get loaded(){return loaded},get expectedImages(){return pending.length},
  dispose(){disposed=true;for(const t of textures)t.dispose();for(const m of owned)m.material.dispose();root.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose()}})}};
}
