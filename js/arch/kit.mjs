// Building component kit. All dimensions are metres in the local frame of a building:
// +X east, +Y up, +Z towards the entrance (south). Parts are baked into one mesh per
// material, ordered by construction time, so assembly is a draw range and not a shader.
const phases={base:0,frame:.14,slab:.26,wall:.37,glass:.56,roof:.62,fit:.76};
export const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 24-vertex box whose faces are inset by the chamfer. Strips between faces interpolate
// the two face normals and read as a small rounded arris: 44 triangles instead of 12.
const faceList=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];
const template=(()=>{
 const v=[],id=new Map();
 for(const [axis,sign] of faceList)for(const a of [-1,1])for(const b of [-1,1]){
  const s=[0,0,0];s[axis]=sign;s[(axis+1)%3]=a;s[(axis+2)%3]=b;
  id.set(axis+':'+s.join(),v.length);v.push({axis,s});
 }
 const pos=({axis,s})=>s.map((x,i)=>i===axis?x:x*.9);
 const tri=(out,a,b,c)=>{
  const [p,q,r]=[a,b,c].map(i=>pos(v[i])),u=q.map((x,i)=>x-p[i]),w=r.map((x,i)=>x-p[i]);
  const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],o=p.map((x,i)=>x+q[i]+r[i]);
  out.push(...(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]>0?[a,b,c]:[a,c,b]));
 };
 const faces=[],edges=[];
 for(let f=0;f<6;f++){const i=f*4;tri(faces,i,i+1,i+3);tri(faces,i,i+3,i+2)}
 const get=(axis,s)=>id.get(axis+':'+s.join());
 for(let axis=0;axis<3;axis++)for(const a of [-1,1])for(const b of [-1,1]){
  const i=(axis+1)%3,j=(axis+2)%3,at=e=>{const s=[0,0,0];s[axis]=e;s[i]=a;s[j]=b;return s};
  const p=get(i,at(-1)),q=get(i,at(1)),r=get(j,at(1)),t=get(j,at(-1));
  tri(edges,p,q,r);tri(edges,p,r,t);
 }
 for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])tri(edges,get(0,[x,y,z]),get(1,[x,y,z]),get(2,[x,y,z]));
 return {v,faces,full:[...faces,...edges]};
})();
const white=[1,1,1];
function hex(T,c){const k=new T.Color(c);return [k.r,k.g,k.b]}
export function createKit(T,group,lib,{height=10,seed=1}={}){
 const rnd=random(seed),tier=lib.tier,batches=new Map(),instances=new Map(),parts=[],windows=[],colors=new Map();
 group.userData.parts=parts;group.userData.windows=windows;
 const when=(stage,y)=>phases[stage]+.22*Math.max(0,Math.min(1,y/height));
 const tint=c=>{if(!c)return white;if(!colors.has(c))colors.set(c,hex(T,c));return colors.get(c)};
 function add(mat,stage,y,piece){if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push({time:when(stage,y),...piece})}
 function record(mat,stage,lo,hi,extra){
  parts.push({mat,stage,x:(lo[0]+hi[0])/2,y:(lo[1]+hi[1])/2,z:(lo[2]+hi[2])/2,w:hi[0]-lo[0],h:hi[1]-lo[1],d:hi[2]-lo[2],...extra});
 }
 const shade=mat=>1+(rnd()-.5)*2*(lib.spec(mat).jitter||0);
 /** Box by centre. rot: yaw; tilt: roll about local Z; lean: pitch about local X. grain: 0|1|2 local axis. */
 function box(mat,w,h,d,x,y,z,{stage='frame',rot=0,tilt=0,lean=0,color,bevel,grain,solid=true}={}){
  const spec=lib.spec(mat),half=[w/2,h/2,d/2],b=Math.min(bevel??(mat==='concrete'||mat==='board'?.012:.005),Math.min(w,h,d)*.22);
  const cy=Math.cos(rot),sy=Math.sin(rot),ct=Math.cos(tilt),st=Math.sin(tilt),cl=Math.cos(lean),sl=Math.sin(lean);
  const turn=(p)=>{let [a,c,e]=p;[c,e]=[c*cl-e*sl,c*sl+e*cl];[a,c]=[a*ct-c*st,a*st+c*ct];return [a*cy+e*sy,c,-a*sy+e*cy]};
  const pos=[],nor=[],uv=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  const long=grain??(w>=h&&w>=d?0:h>=d?1:2),free=spec.grain||tilt||lean,ou=free?rnd()*7:0,ov=free?rnd()*7:0;
  for(const {axis,s} of template.v){
   const p=s.map((k,i)=>k*(i===axis?half[i]:half[i]-b)),q=turn(p),n=[0,0,0];n[axis]=s[axis];
   for(let i=0;i<3;i++){const c=q[i]+[x,y,z][i];pos.push(c);lo[i]=Math.min(lo[i],c);hi[i]=Math.max(hi[i],c)}
   nor.push(...turn(n));
   let u,v;
   if(spec.grain){const others=[0,1,2].filter(i=>i!==axis);const g=axis===long?others[0]:long;u=p[g];v=p[others.find(i=>i!==g)]}
   else if(free){u=p[axis===0?2:0];v=p[axis===1?2:1]}
   else{const c=rot?[...p]:[p[0]+x,p[1]+y,p[2]+z];u=c[axis===0?2:0];v=c[axis===1?2:1]}
   uv.push(u+ou,v+ov);
  }
  add(mat,stage,y-h/2,{pos,nor,uv,index:tier.bevel&&b>.0005?template.full:template.faces,tint:tint(color),k:shade(mat)});
  record(mat,stage,lo,hi,{solid});
 }
 /** Any BufferGeometry in metres, baked after the optional transform. */
 function mesh(mat,geometry,{stage='fit',x=0,y=0,z=0,rot=0,color,solid=true}={}){
  const m=new T.Matrix4().makeRotationY(rot).setPosition(x,y,z),g=geometry;
  g.applyMatrix4(m);g.computeBoundingBox();
  const {min,max}=g.boundingBox,n=g.attributes.position.count;
  add(mat,stage,min.y,{pos:g.attributes.position.array,nor:g.attributes.normal.array,uv:g.attributes.uv?.array||new Float32Array(n*2),index:g.index?g.index.array:Array.from({length:n},(_,i)=>i),tint:tint(color),k:shade(mat)});
  record(mat,stage,min.toArray(),max.toArray(),{solid});
  g.dispose();
 }
 /** Flat or sloped panel through 4 corners (counter-clockwise from outside), UV in metres. */
 function quad(mat,p,{stage='roof',color,grainAlong=false,solid=false}={}){
  const V=p.map(a=>new T.Vector3(...a)),u=V[1].clone().sub(V[0]).normalize(),n=u.clone().cross(V[3].clone().sub(V[0])).normalize(),v=n.clone().cross(u);
  const pos=[],nor=[],uv=[];
  for(const q of V){pos.push(...q.toArray());nor.push(...n.toArray());const r=q.clone().sub(V[0]),a=r.dot(u),b=r.dot(v);uv.push(...(grainAlong?[b,a]:[a,b]))}
  const ys=p.map(a=>a[1]);
  add(mat,stage,Math.min(...ys),{pos,nor,uv,index:[0,1,2,0,2,3],tint:tint(color),k:shade(mat)});
  const lo=[0,1,2].map(i=>Math.min(...p.map(a=>a[i]))),hi=[0,1,2].map(i=>Math.max(...p.map(a=>a[i])));
  record(mat,stage,lo,hi,{solid});
 }
 /** Round bar between two points. */
 function tube(mat,a,b,r,{stage='frame',sides=8,color,solid=true}={}){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A),L=dir.length();
  const g=new T.CylinderGeometry(r,r,L,tier.name==='low'?Math.min(sides,6):sides,1,r<.03);
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*L,uv.getX(i)*r*6.283);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
  mesh(mat,g,{stage,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,color,solid});
 }
 /** Rolled H section. axis: length direction; web stands vertical for beams. */
 function hbeam(mat,axis,length,H,W,x,y,z,{stage='frame',tw=.012,tf=.018,turn=false}={}){
  const o={stage,bevel:.003};
  if(axis==='y'){
   const f=turn?1:0;
   for(const s of [-1,1])box(mat,f?tf:W,length,f?W:tf,x+(f?s*(H-tf)/2:0),y,z+(f?0:s*(H-tf)/2),o);
   box(mat,f?H-2*tf:tw,length,f?tw:H-2*tf,x,y,z,o);
  }else{
   const X=axis==='x';
   for(const s of [-1,1])box(mat,X?length:W,tf,X?W:length,x,y+s*(H-tf)/2,z,o);
   box(mat,X?length:tw,H-2*tf,X?tw:length,x,y,z,o);
  }
 }
 /** Slab with rectangular openings [[x0,x1,z0,z1],...]. */
 function slab(mat,x0,x1,z0,z1,top,t,holes=[],opt={}){
  const xs=[...new Set([x0,x1,...holes.flatMap(h=>[h[0],h[1]])])].filter(v=>v>=x0&&v<=x1).sort((a,b)=>a-b);
  for(let i=0;i<xs.length-1;i++){
   const mid=(xs[i]+xs[i+1])/2,cuts=holes.filter(h=>mid>h[0]&&mid<h[1]).sort((a,b)=>a[2]-b[2]);
   let z=z0;
   for(const c of [...cuts,[0,0,z1,z1]]){if(c[2]>z+1e-6)box(mat,xs[i+1]-xs[i],t,c[2]-z,mid,top-t/2,(z+c[2])/2,{stage:'slab',bevel:opt.bevel??(holes.length?0:undefined),...opt});z=Math.max(z,c[3])}
  }
 }
 const sides={S:{z:1},N:{z:-1},E:{x:1},W:{x:-1}};
 const along=face=>!!sides[face].z;
 /** Wall in the plane of a façade with rectangular openings {c,w,y0,y1}. */
 function wall(mat,face,at,from,to,y0,y1,t,openings=[],opt={}){
  const A=along(face),put=(a,b,u,v)=>{if(b-a>.001&&v-u>.001)box(mat,A?b-a:t,v-u,A?t:b-a,A?(a+b)/2:at,(u+v)/2,A?at:(a+b)/2,{stage:'wall',bevel:openings.length?.001:undefined,...opt})};
  let s=from;
  for(const o of [...openings].sort((a,b)=>a.c-b.c)){put(s,o.c-o.w/2,y0,y1);put(o.c-o.w/2,o.c+o.w/2,y0,o.y0);put(o.c-o.w/2,o.c+o.w/2,o.y1,y1);s=o.c+o.w/2}
  put(s,to,y0,y1);
 }
 /** Glazing system: mullions, transoms, gaskets and double-glazed units. */
 function curtain({face,at,from,to,y0,y1,bays,transoms=[],door,level=1,mat='steel',mull=[.05,.12],cap=true}){
  const A=along(face),out=sides[face].z||sides[face].x,[mw,md]=mull;
  const bar=(s,y,len,h,depth,o=0,m=mat)=>box(m,A?len:depth,h,A?depth:len,A?s:at+o*out,y,A?at+o*out:s,{stage:'glass',bevel:.003});
  const edges=[];
  const run=(a,b,n)=>{for(let i=0;i<=n;i++)edges.push(a+(b-a)*i/n)};
  if(door){
   const l=door.c-door.w/2,r=door.c+door.w/2,n=Math.max(1,Math.round(bays*(l-from)/(to-from)));
   run(from,l,n);run(r,to,Math.max(1,Math.round(bays*(to-r)/(to-from))));
  }else run(from,to,bays);
  const rows=[y0,...transoms,y1];
  for(const e of new Set(edges)){
   const end=e===from||e===to,s=e===from?e+mw/2:e===to?e-mw/2:door&&Math.abs(e-door.c)<door.w/2+.001?e+Math.sign(e-door.c)*mw/2:e;
   bar(s,(y0+y1)/2,mw,y1-y0,md);
   if(cap&&!end)bar(s,(y0+y1)/2,mw*.5,y1-y0,.03,md/2+.015);
  }
  for(let i=0;i<edges.length-1;i++){
   const a=edges[i],b=edges[i+1],portal=door&&a<door.c&&b>door.c;
   const levels=portal?[y0+door.h,...rows.filter(y=>y>y0+door.h+.05)]:rows;
   for(let j=0;j<levels.length;j++){
    const y=levels[j],first=j===0,last=j===levels.length-1;
    bar((a+b)/2,first&&!portal?y+mw/2:last?y-mw/2:portal&&first?y+mw/2:y,b-a-mw*(portal?0:1),mw,md*.92);
    if(last)continue;
    const top=levels[j+1],lo=y+(first||portal&&first?mw:mw/2),hi=top-(j+1===levels.length-1?mw:mw/2),w=b-a-mw,h=hi-lo,c=(a+b)/2;
    if(h<=.05)continue;
    box('glass',A?w:.024,h,A?.024:w,A?c:at,(lo+hi)/2,A?at:c,{stage:'glass',bevel:0});
    windows.push({face,level,center:c,at,width:w,height:h,sill:lo});
    for(const s of [-1,1])bar(c+s*(w/2-.006),(lo+hi)/2,.012,h,.045,0,'rubber');
   }
  }
  if(door)windows.push({face:face+' door',level,center:door.c,at,width:door.w,height:door.h,sill:y0});
 }
 /** Sliding entrance: two framed glass leaves driven by camera distance. */
 function slidingDoor(at,width,height,floor,mat='steel'){
  const leaves=group.userData.leaves=[];
  for(const side of [-1,1]){
   const g=new T.Group(),w=width/2,part=(m,a,b,c,x,y)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,0);o.castShadow=m.name!=='glass';const n=o.geometry.attributes.position.count;o.geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));g.add(o)};
   part(lib.get('glass'),w-.08,height-.1,.016,0,height/2);
   for(const s of [-1,1])part(lib.get(mat),.04,height,.045,s*(w/2-.02),height/2);
   for(const y of [.05,height-.03])part(lib.get(mat),w-.08,y<1?.1:.06,.045,0,y);
   part(lib.get('galvanised'),.022,.9,.03,-side*(w/2-.09),1.05);
   const home=side*w/2,shift=side*(w-.02);
   g.position.set(home+shift,floor,at);g.userData.art=true;g.userData.time=.8;group.add(g);
   leaves.push({m:g,home,shift});
  }
 }
 /** Straight flight with steel stringers, folded treads and a rail on either side. */
 function stair({x,z0,z1,y0,y1,width,mat='steel',tread='steel',rail=[-1,1],stage='slab'}){
  const n=Math.max(2,Math.round(Math.abs(y1-y0)/.175)),dz=(z1-z0)/n,dy=(y1-y0)/n,L=Math.hypot(z1-z0,y1-y0),a=Math.atan2(y1-y0,Math.abs(z1-z0)),dir=Math.sign(z1-z0);
  for(let i=0;i<n;i++)box(tread,width-.02,.045,Math.abs(dz)+.03,x,y0+dy*(i+1)-.0225,z0+dz*(i+.5),{stage});
  for(const s of [-1,1])box(mat,.014,.24,L,x+s*width/2,(y0+y1)/2-.04,(z0+z1)/2,{stage,lean:-a*dir});
  for(const s of rail){
   const X=x+s*(width/2-.02),post=i=>{const t=i/5;return [X,y0+(y1-y0)*t,z0+(z1-z0)*t]};
   for(let i=0;i<=5;i++){const p=post(i);tube(mat,p,[p[0],p[1]+.98,p[2]],.012,{stage,sides:6})}
   for(const h of [.98,.66,.36])tube(h>.9?'galvanised':mat,[X,y0+h,z0],[X,y1+h,z1],h>.9?.021:.006,{stage,sides:h>.9?8:5});
  }
 }
 function railing(points,y,{h=1.05,mat='steel',stage='slab'}={}){
  for(let i=0;i<points.length-1;i++){
   const [a,b]=[points[i],points[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.1));
   for(let j=0;j<=n;j++){const q=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];tube(mat,[q[0],y,q[1]],[q[0],y+h,q[1]],.013,{stage,sides:6})}
   for(const t of [h,h*.68,h*.36])tube(t===h?'galvanised':mat,[a[0],y+t,a[1]],[b[0],y+t,b[1]],t===h?.021:.006,{stage,sides:6});
  }
 }
 /** Repeated object: instance(key, geometryFactory, material, {position,quaternion|euler,scale,color}). */
 function instance(key,make,mat,{x,y,z,q,scale=[1,1,1],color,stage='wall',bound,cast=true}){
  if(!instances.has(key))instances.set(key,{make,mat,cast,items:[]});
  instances.get(key).items.push({x,y,z,q,scale,color,time:when(stage,y)});
  if(bound)record(mat,stage,bound[0],bound[1],{solid:true,instance:key});
 }
 function finish(){
  const tracks=[];
  for(const [mat,items] of batches){
   items.sort((a,b)=>a.time-b.time);
   let nv=0,ni=0;for(const p of items){nv+=p.pos.length/3;ni+=p.index.length}
   const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),col=new Float32Array(nv*3),index=new Uint32Array(ni),times=[],ends=[];
   let v=0,k=0;
   for(const p of items){
    const n=p.pos.length/3;pos.set(p.pos,v*3);nor.set(p.nor,v*3);uv.set(p.uv,v*2);
    for(let i=0;i<n;i++)for(let c=0;c<3;c++)col[(v+i)*3+c]=p.tint[c]*p.k;
    for(let i=0;i<p.index.length;i++)index[k+i]=p.index[i]+v;
    v+=n;k+=p.index.length;times.push(p.time);ends.push(k);
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3));
   g.setIndex(nv<65536?new T.BufferAttribute(new Uint16Array(index),1):new T.BufferAttribute(index,1));
   if(lib.get(mat).anisotropy)g.computeTangents();
   g.computeBoundingBox();g.computeBoundingSphere();
   const m=new T.Mesh(g,lib.get(mat));m.name=mat;m.castShadow=mat!=='glass'&&mat!=='water';m.receiveShadow=mat!=='glass';if(mat==='glass')m.renderOrder=3;
   group.add(m);tracks.push({times,ends,set(n){m.visible=n>0;g.setDrawRange(0,n?ends[n-1]:0)}});
  }
  for(const [key,{make,mat,cast,items}] of instances){
   items.sort((a,b)=>a.time-b.time);
   const m=new T.InstancedMesh(make(),lib.get(mat),items.length),o=new T.Object3D(),c=new T.Color();
   items.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.quaternion.copy(p.q||new T.Quaternion());o.scale.set(...p.scale);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(p.color||'#fff'))});
   m.name='instances:'+key;m.castShadow=cast;m.receiveShadow=true;m.computeBoundingBox();m.computeBoundingSphere();group.add(m);
   tracks.push({times:items.map(p=>p.time),set(n){m.visible=n>0;m.count=n}});
  }
  batches.clear();instances.clear();
  const count=(a,p)=>{let l=0,r=a.length;while(l<r){const m=l+r>>1;if(a[m]<p)l=m+1;else r=m}return l};
  return p=>{
   for(const t of tracks)t.set(p>=1?t.times.length:p<=0?0:count(t.times,p));
   for(const o of group.children)if(o.userData.art)o.visible=p>=1||p>(o.userData.time??.9);
  };
 }
 return {box,mesh,quad,tube,hbeam,slab,wall,curtain,slidingDoor,stair,railing,instance,finish,rnd,windows,parts,lib,group};
}
