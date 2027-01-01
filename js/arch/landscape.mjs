import {createKit,random} from './kit.mjs';
// Ground, paving, planting and the surrounding hills.
/** World metres: x, z (south positive), height, seed. Kept clear of every entrance axis. */
export const trees=Object.freeze([
 [-27,-17,8.4],[-20,-20,9.2],[-19,-27,8.8],[-2.6,-27,9],[16,-26,8.6],[23,-23,9.4],[28.5,-16,8.2],[28.5,-7,7.6],[28,0,6.6],
 [-27.5,0,7.6],[-7.6,6.6,5.6],[7.6,6.4,5.8],[6.6,-7.0,5.4],[-27,10,7],[-26.5,19,6.8],[-8.4,19.5,6.2],[7.4,17.6,6.2],[-4.4,-25,7.6]
]);
export const pool=Object.freeze({x:0,z:0,r:2.3});
export function terrain(x,z){
 const r=Math.hypot(x-2,z+2),t=Math.min(1,Math.max(0,(r-44)/210)),s=t*t*(3-2*t),north=.5+.5*Math.min(1,Math.max(-1,(-z-.25*Math.abs(x))/Math.max(r,1)+.15));
 const fold=.55+.28*Math.sin(x*.011+1.2)+.22*Math.sin(z*.014-x*.006)+.13*Math.sin(x*.031+z*.023);
 return s*(14+62*north)*fold+s*5*Math.sin(x*.07)*Math.sin(z*.06);
}
export function treeGeometry(T,{cards,seed,height=1,trunk=true}){
 // unit tree: height 1, crown about .74 wide. Crown cards carry outward normals and an
 // occlusion tint, which keeps them soft in sun and dark towards the centre.
 const rnd=random(seed),pos=[],nor=[],uv=[],col=[],idx=[],lobes=[];
 for(let i=0;i<9;i++){const t=i*2.4,e=.36+.5*i/9;lobes.push([Math.cos(t)*.19*(1.25-e*.7),e,Math.sin(t)*.19*(1.25-e*.7),.155+.07*rnd()])}
 lobes.push([0,.80,0,.17]);
 const n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),c=new T.Vector3();
 for(let i=0;i<cards;i++){
  const L=lobes[i%lobes.length],a=rnd()*6.283,y=rnd()*2-1,q=Math.sqrt(1-y*y),R=L[3]*(.55+.5*Math.sqrt(rnd()));
  n.set(Math.cos(a)*q,y,Math.sin(a)*q);c.set(L[0]+n.x*R,L[1]+n.y*R*.82,L[2]+n.z*R);
  const size=(.085+.05*rnd())*Math.sqrt(300/cards);
  u.set(rnd()-.5,rnd()-.5,rnd()-.5).normalize();v.copy(n).multiplyScalar(.5).add({x:rnd()-.5,y:rnd()-.5,z:rnd()-.5}).cross(u).normalize();u.crossVectors(v,n).normalize();
  const g=new T.Vector3(c.x*1.7,(c.y-.50)*1.5+.25,c.z*1.7).normalize().lerp(n,.45).normalize();
  const depth=Math.min(1,Math.hypot(c.x,(c.y-.6)*.9,c.z)/.33),k=(.34+.66*depth*depth)*(.72+.34*Math.max(0,g.y))*(.86+.28*rnd());
  const b=pos.length/3;
  for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(c.x+(u.x*s+v.x*t)*size,c.y+(u.y*s+v.y*t)*size,c.z+(u.z*s+v.z*t)*size);nor.push(g.x,g.y,g.z);uv.push((s+1)/2,(t+1)/2);col.push(k,k,k*.96)}
  idx.push(b,b+1,b+2,b,b+2,b+3);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);
 return {crown:g,lobes};
}
export function trunkInto(T,kit,x,y,z,h,lobes,stage='fit'){
 const limb=(a,b,r0,r1)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,9,1,true);
  const t=g.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)*Math.max(.4,r0*6.3),t.getY(i)*L);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
  kit.mesh('bark',g,{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,stage});
 };
 const r=.019*h,f=[x+.01*h,y+.30*h,z];
 limb([x,y-.05,z],[x,y+.05*h,z],r*1.5,r*1.02);limb([x,y+.05*h,z],f,r*1.02,r*.72);
 for(const L of lobes)limb([f[0],f[1]-.07*h*(L[1]>.5?0:1),f[2]],[x+L[0]*h*.95,y+L[1]*h,z+L[2]*h*.95],r*.40,r*.12);
}
function tuft(T,blades,seed){
 const rnd=random(seed),pos=[],nor=[],col=[],idx=[];
 for(let i=0;i<blades;i++){
  const a=rnd()*6.283,h=.55+.45*rnd(),lean=.18+.5*rnd(),w=.016+.012*rnd(),bx=(rnd()-.5)*.22,bz=(rnd()-.5)*.22,cx=Math.cos(a),cz=Math.sin(a),b=pos.length/3;
  for(let j=0;j<4;j++){const t=j/3,o=lean*t*t,y=h*(t-.22*t*t),ww=w*(1-t*.94);for(const s of [-1,1]){pos.push(bx+cx*o-cz*ww*s,y,bz+cz*o+cx*ww*s);nor.push(cx*.35,.85,cz*.35);const k=.34+.66*t;col.push(k,k,k*.9)}}
  for(let j=0;j<3;j++){const p=b+j*2;idx.push(p,p+1,p+2,p+1,p+3,p+2)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g;
}
export function createLandscape(T,scene,lib,buildings){
 const group=new T.Group();group.name='landscape';
 const tier=lib.tier,kit=createKit(T,group,lib,{seed:77,height:8}),{box,slab,mesh,instance,tube,rnd}=kit;
 // lawn: one fine disc, tinted by slow noise so the texture does not repeat to the eye
 const lawn=new T.CircleGeometry(47,64);{const ring=new T.RingGeometry(0,96,96,48);lawn.copy(ring);ring.dispose();lawn.rotateX(-Math.PI/2);lawn.translate(2,0,-2);
  const p=lawn.attributes.position,c=new Float32Array(p.count*3),uv=lawn.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=.94+.10*Math.sin(x*.31+z*.17)+.08*Math.sin(z*.43-x*.12+1)+.05*Math.sin(x*.9)*Math.sin(z*.8);c.set([k*1.02,k,k*.94],i*3);uv.setXY(i,x,z);
   // the meadow runs on to the south and dips under the woodland floor to the north
   const r=Math.hypot(x-2,z+2);if(r>45){const t=Math.min(1,Math.max(0,(z-2)/16)),s=t*t*(3-2*t);p.setY(i,terrain(x,z)-(1-s)*Math.min(1.2,(r-45)*.3)+.02*s)}}lawn.computeVertexNormals();lawn.setAttribute('color',new T.BufferAttribute(c,3))}
 const lawnMesh=new T.Mesh(lawn,lib.get('grass'));lawnMesh.receiveShadow=true;lawnMesh.name='lawn';group.add(lawnMesh);
 // hills
 const rings=44,seg=120,far=560,pos=[],uv=[],col=[],idx=[];
 for(let i=0;i<=rings;i++){const r=46+(far-46)*(i/rings)**1.7;for(let j=0;j<=seg;j++){const a=j/seg*6.28319,x=2+Math.cos(a)*r,z=-2+Math.sin(a)*r,y=terrain(x,z)-.02-(i?0:.03);pos.push(x,y,z);uv.push(x,z);const k=.85+.18*Math.sin(x*.021)*Math.cos(z*.017)+.1*Math.sin(x*.06+z*.05),m=Math.max(0,1-(r-46)/16);col.push(k*(1+.5*m),k*(1+.42*m),k*(1+.1*m))}}
 for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,a+1,b,a+1,b+1,b)}
 const hill=new T.BufferGeometry();hill.setAttribute('position',new T.Float32BufferAttribute(pos,3));hill.setAttribute('uv',new T.Float32BufferAttribute(uv,2));hill.setAttribute('color',new T.Float32BufferAttribute(col,3));hill.setIndex(idx);hill.computeVertexNormals();
 const hills=new T.Mesh(hill,lib.get('canopy'));hills.name='hills';group.add(hills);
 // paving: 60 mm precast slabs, flush steel edging, joints continue through world UVs
 const pave=(x,z,w,d,y=.03,m='paving')=>{box(m,w,.09,d,x,y-.045,z,{stage:'base',bevel:.006});for(const s of [-1,1]){if(w<d)box('bronze',.008,.1,d,x+s*(w/2+.004),y-.046,z,{stage:'base',bevel:0});else box('bronze',w,.1,.008,x,y-.046,z+s*(d/2+.004),{stage:'base',bevel:0})}};
 pave(0,15.2,3.2,19.4);pave(0,-14.4,3.2,18.2);pave(-14.6,0,18.2,3.0,.032);pave(15.2,0,19.4,3.0,.032);
 const plaza=new T.CircleGeometry(6,72);{const ring=new T.RingGeometry(pool.r,6,72,1);plaza.copy(ring);ring.dispose();plaza.rotateX(-Math.PI/2);const p=plaza.attributes.position,u=plaza.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),p.getZ(i))}mesh('paving',plaza,{y:.036,stage:'base'});
 mesh('bronze',new T.CylinderGeometry(6.01,6.01,.1,72,1,true),{y:-.012,stage:'base'});
 // approaches to each entrance
 for(const b of buildings.filter(b=>b.detailUrl)){
  const s=b.site,front=-s.z+s.depth/2,w=Math.max(2.2,s.door+.6);
  // a broad forecourt, two shallow steps, then the connecting path
  box('paving',w,.10,.42,s.x,.055,front+(s.name==='DESIGN'?1.7:.2),{stage:'base'});
  if(s.name==='BAMBOO'){pave(s.x,front+1.9,w,3.4);pave((s.x-1.6)/2-.6,front+4.6,Math.abs(s.x)-1.6+w/2+.0,2.2,.034)}
  if(s.name==='FIELDNOTE')pave(s.x,-1.5+(front+.4)/2-.55,w,1.9,.034);
  if(s.name==='DESIGN')pave(s.x,front/2+.2,w,Math.max(.4,-front-3.0),.034);
  if(s.name==='SKILLS'||s.name==='ABOUT'){pave(s.x,front+1.6,w,2.8);pave((s.x+Math.sign(s.x)*(1.6))/2-(s.x<0?w/4:-w/4),front+4.0,Math.abs(s.x)-1.6+w/2,2.0,.034)}
 }
 const c=buildings.find(b=>b.site.id==='C-01').site;pave(c.x,-c.z-c.depth/2-1.6,3.4,.1,.03);pave(c.x,-c.z+c.depth/2+1.1,3.6,2.2,.03);pave((c.x+1.6)/2,-c.z+c.depth/2+3.0,c.x-1.6+1.8,1.8,.034);
 // reflecting pool with a granite rim
 mesh('water',new T.CircleGeometry(pool.r-.02,64).rotateX(-Math.PI/2),{y:.02,stage:'base'});
 {const prof=[[pool.r-.02,-.05],[pool.r-.02,.12],[pool.r+.0,.14],[pool.r+.32,.14],[pool.r+.34,.12],[pool.r+.34,-.02]].map(p=>new T.Vector2(...p));const g=new T.LatheGeometry(prof.reverse(),72);g.computeVertexNormals();mesh('concrete',g,{stage:'base',color:'#c9c7c1'})}
 // four long benches, oriented to the water
 for(let i=0;i<4;i++){const t=Math.PI/4+i*Math.PI/2,x=Math.sin(t)*4.7,z=Math.cos(t)*4.7;for(const d of [-1,1]){const u=[x+Math.cos(t)*d*.75,z-Math.sin(t)*d*.75];box('concrete',.12,.38,.4,u[0],.23,u[1],{rot:t,stage:'base'})}for(let n=0;n<4;n++){const o=(n-1.5)*.115;box('deck',2.1,.045,.1,x+Math.sin(t)*o,.445,z+Math.cos(t)*o,{rot:t,stage:'base'})}}
 // low bollard lights mark the routes
 for(const [x,z] of [[-2,9],[2,13],[-2,17],[2,21],[-2,-9],[2,-13],[-2,-17],[-8,2],[-12,-2],[-16,2],[-20,2],[9,2],[13,-2],[20,2]]){tube('steel',[x,0,z],[x,.72,z],.035,{stage:'base',sides:12});tube('lamp',[x,.63,z],[x,.69,z],.0365,{stage:'base',sides:12})}
 // trees: three crowns, individually scaled
 const kinds=[11,23,37].map(seed=>treeGeometry(T,{cards:Math.round(1100*tier.leaves),seed}));
 const greens=['#eee8c8','#dfdcb6','#f2e6c0','#d8d6b0'];
 trees.forEach(([x,z,h],i)=>{
  const k=kinds[i%3],yaw=0;
  trunkInto(T,kit,x,0,z,h,k.lobes,'base');
  instance('crown'+i%3,()=>k.crown,'leaf',{x,y:0,z,scale:[h,h,h],color:greens[i%4],stage:'base'});
  mesh('soil',new T.CircleGeometry(.55+.03*h,24).rotateX(-Math.PI/2),{x,y:.012,z,stage:'base'});
 });
 // woodland edge. Nothing is planted between the overview camera and the campus.
 const r2=random(5),low=[51,67].map(seed=>treeGeometry(T,{cards:Math.round(105*Math.max(.6,tier.leaves)),seed}));
 for(let n=0,i=0;n<tier.forest&&i<6000;i++){
  const a=r2()*6.283,R=46+Math.pow(r2(),1.6)*150,x=2+Math.cos(a)*R,z=-2+Math.sin(a)*R;
  if(z>20||z>4&&R<60)continue;
  const h=8+6*r2(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r2()*6.283),w=h*(.95+.35*r2()),y=terrain(x,z);
  const g=.72+.34*r2(),c=new T.Color().setRGB(.80*g,.90*g,(.58+.16*r2())*g);
  instance('wood'+n%2,()=>low[n%2].crown,'leaf',{x,y:y-.14*h,z,q,scale:[w,h*1.05,w],color:'#'+c.getHexString(),stage:'base',cast:R<62});
  n++;
 }
 // ornamental grasses in drifts next to walls and water
 const beds=[];const bed=(x0,x1,z0,z1)=>beds.push([x0,x1,z0,z1,(x1-x0)*(z1-z0)]);
 for(const b of buildings.filter(b=>b.detailUrl)){const s=b.site,z=-s.z,w=s.width/2,d=s.depth/2,shared=s.name==='ABOUT';bed(s.x-w-1.1,s.x-w-.25,z-d,z+d);if(!['FIELDNOTE','SKILLS'].includes(s.name))bed(s.x+w+.25,s.x+w+1.1,z-d,z+d-(shared?2:0));const f=z+d+(s.name==='DESIGN'?1.6:.25);bed(s.x-w+.2,s.x-s.door/2-.7,f,f+.8);bed(s.x+s.door/2+.7,s.x+w-(shared?2.9:.2),f,f+.8)}
 const area=beds.reduce((t,b)=>t+b[4],0);
 for(const [x0,x1,z0,z1,A] of beds){
  mesh('soil',new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2).translate((x0+x1)/2,.014,(z0+z1)/2),{stage:'base'});
  const n=Math.round(tier.tufts*A/area);
  for(let i=0;i<n;i++){const x=x0+(x1-x0)*rnd(),z=z0+(z1-z0)*rnd(),h=.38+.42*rnd()*(.6+.4*Math.sin(x*1.3+z)),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rnd()*6.28),tone=rnd();
   instance('tuft'+i%2,()=>tuft(T,tier.name==='low'?8:15,i%2+4),'blade',{x,y:0,z,q,scale:[h*1.25,h,h*1.25],color:tone<.55?'#7c8a4a':tone<.82?'#98995c':'#b5a873',stage:'base',cast:tier.name!=='low'})}
 }
 const build=kit.finish();build(1);scene.add(group);
 for(const o of group.children)if(o.name.startsWith('instances:wood'))o.receiveShadow=false;
 return {group,parts:kit.parts,setProgress(q){group.visible=q>0},dispose(){scene.remove(group);group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose()}})}};
}
