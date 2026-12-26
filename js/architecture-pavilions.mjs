import {pavilionSpecs} from './pavilion-specs.mjs';
import {workshop} from './architecture-structure.mjs';

// The schedule is in metres. The city uses a compact display scale, so every
// component is transformed once when made. The room camera remains in city space.
export function assemblePavilion(T,b,group){
 const kind=b.buildingType==='bamboo-pavilion'?'BAMBOO':'DESIGN',spec=pavilionSpecs[kind];
 const sx=b.width/spec.width,sy=b.height/spec.ridge,sz=b.depth/spec.depth;
 const X=x=>(x-spec.width/2)*sx,Y=y=>y*sy,Z=z=>(spec.depth/2-z)*sz;
 const {box,beam,part,finish}=workshop(T,group),x=b.width/2,z=b.depth/2;
 const wood='#A9774D',bamboo='#B8A063',steel='#311833',concrete='#C8B5A3',roofColor=kind==='BAMBOO'?'#795B52':'#8D1942';
 const schedule={foot:[0,.16],frame:[.12,.58],skin:[.4,.82],glass:[.65,.92],roof:[.58,1],exhibit:[.72,1]};
 const metricBox=(stage,color,w,h,d,cx,cy,cz)=>box(stage,color,w*sx,h*sy,d*sz,X(cx),Y(cy),Z(cz));
 const paneMaterial=new T.MeshPhysicalMaterial({color:'#E7F0F2',metalness:0,roughness:.08,transmission:.92,thickness:.12,ior:1.5,transparent:true,opacity:.9,side:T.DoubleSide});
 // A small sky, horizon and ground panorama for glass only.
 const pixels=new Uint8Array(64*32*4);
 for(let row=0;row<32;row++)for(let col=0;col<64;col++){
  const color=row<14?[116,92,74]:row<17&&col%9<6?[74,55,68]:row<20?[255,247,226]:[171,204,228];
  pixels.set([...color,255],(row*64+col)*4);
 }
 const sky=new T.DataTexture(pixels,64,32);
 sky.mapping=T.EquirectangularReflectionMapping;
 sky.colorSpace=T.SRGBColorSpace;
 sky.needsUpdate=true;
 paneMaterial.envMap=sky;
 paneMaterial.addEventListener('dispose',()=>sky.dispose());
 const frameColor=kind==='BAMBOO'?wood:steel, glass=[];
 function pane(id,face,cx,cy,w,h,cz=0){
  const g=face==='courtyard'?new T.BoxGeometry(w*sx,.025,h*sz):new T.BoxGeometry(face==='south'||face==='north'?w*sx:.018,h*sy,face==='east'||face==='west'?w*sz:.018);
  const m=new T.Mesh(g,paneMaterial);
  m.position.set(face==='east'?x-.035:face==='west'?-x+.035:X(cx),Y(cy),face==='south'?z-.025:face==='north'?-z+.07:Z(cz));
  g.computeBoundingBox();m.name=id;
  m.userData={width:w,height:h,face,thickness:.018,frameWidth:.016,position:m.position.toArray()};
  if(['D-W03','D-W04'].includes(id)){
   m.position.z+=.072;
   group.userData.leaves??=[];
   group.userData.leaves.push({m,home:m.position.x,shift:(id==='D-W03'?-1:1)*1.2*sx});
  }group.add(m);glass.push(m);
  const t=.016;
  if(id==='D-W03'||id==='D-W04'){
   for(const side of [-1,1]){
    const bar=new T.Mesh(new T.BoxGeometry(t,h*sy,.022),new T.MeshBasicMaterial({color:steel}));
    bar.position.x=side*(w*sx-t)/2;m.add(bar);
   }
   m.position.x=group.userData.leaves.at(-1).home+group.userData.leaves.at(-1).shift;return;
  }
  if(face==='courtyard'){
   for(const side of [-1,1]){box('frame',frameColor,.045,.045,h*sz,m.position.x+side*w*sx/2,m.position.y,m.position.z);box('frame',frameColor,w*sx,.045,.045,m.position.x,m.position.y,m.position.z+side*h*sz/2)}
  }else if(face==='south'||face==='north'){
   for(const side of [-1,1])box('frame',frameColor,t,h*sy,.055,m.position.x+side*w*sx/2,m.position.y,m.position.z);
   for(const side of [-1,1])box('frame',frameColor,w*sx+t,t,.055,m.position.x,m.position.y+side*h*sy/2,m.position.z);
  }else{
   for(const side of [-1,1])box('frame',frameColor,.055,h*sy,t,m.position.x,m.position.y,m.position.z+side*w*sz/2);
   for(const side of [-1,1])box('frame',frameColor,.055,t,w*sz+t,m.position.x,m.position.y+side*h*sy/2,m.position.z);
  }
 }
 function facade(face){
  const horizontal=face==='south'||face==='north',length=horizontal?spec.width:spec.depth;
  const holes=spec.windows.filter(o=>o.face===face).map(o=>({start:o.x-o.width/2,end:o.x+o.width/2,bottom:o.sill,top:o.sill+o.height,id:o.id}));
  if(face==='south'&&kind==='DESIGN')holes.splice(0,holes.length,{start:2.5,end:11.5,bottom:0,top:2.7});
  else if(face==='south')holes.push({start:spec.entrance.x-spec.entrance.width/2,end:spec.entrance.x+spec.entrance.width/2,bottom:0,top:spec.entrance.height,id:kind+'-DOOR'});
  const shape=new T.Shape();shape.moveTo(0,0);shape.lineTo(length,0);shape.lineTo(length,spec.eave);shape.lineTo(0,spec.eave);shape.closePath();
  // Merge touching apertures so the entrance shares the curtain wall cleanly.
  for(const hole of holes){
   if(face==='south'&&kind==='DESIGN'&&(hole.id==='D-W03'||hole.id==='D-W04'))continue;
   const p=new T.Path();p.moveTo(hole.start,hole.bottom);p.lineTo(hole.start,hole.top);p.lineTo(hole.end,hole.top);p.lineTo(hole.end,hole.bottom);p.closePath();shape.holes.push(p);
  }
  const g=new T.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false,curveSegments:4});
  const transform=new T.Matrix4();
  if(face==='south')transform.makeScale(sx,sy,sz).setPosition(-x,0,z-.16*sz);
  else if(face==='north')transform.makeScale(sx,sy,sz).setPosition(-x,0,-z);
  else{
   const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2);
   transform.compose(new T.Vector3(face==='east'?x-.16*sx:-x,0,z),q,new T.Vector3(sz,sy,sx));
  }
  part('skin',g,kind==='BAMBOO'?concrete:'#eee5dc',transform);g.dispose();
  for(const o of spec.windows.filter(o=>o.face===face)){

   pane(o.id,face,horizontal?o.x:0,o.sill+o.height/2,o.width,o.height,horizontal?0:o.x);
  }
 }
 metricBox('foot',concrete,spec.width+.35,.18,spec.depth+.35,spec.width/2,-.09,spec.depth/2);
 // The floor ring is four slabs around the unroofed 3×3 m courtyard.
 if(kind==='BAMBOO'){
  const c=spec.courtyard;
  for(const [a,b0,v,d0] of [[0,0,spec.width,c.z],[0,c.z+c.depth,spec.width,spec.depth-c.z-c.depth],[0,c.z,c.x,c.depth],[c.x+c.width,c.z,spec.width-c.x-c.width,c.depth]])
   metricBox('foot',wood,v,.08,d0,a+v/2,.04,b0+d0/2);
 }else metricBox('foot',concrete,spec.width,.08,spec.depth,spec.width/2,.04,spec.depth/2);
 for(const face of ['south','east','west','north'])facade(face);
 const grid=kind==='BAMBOO'?[0,3,6,9,12]:[0,3.5,7,10.5,14];
 for(const gx of grid)for(const gz of [0,spec.depth]){
  if(gz===0&&Math.abs(gx-spec.entrance.x)<spec.entrance.width/2+.16)continue;
  metricBox('frame',frameColor,kind==='BAMBOO'?.12:.15,spec.eave,kind==='BAMBOO'?.12:.15,gx,spec.eave/2,gz);
 }
 for(const gz of [0,spec.depth])metricBox('frame',frameColor,spec.width,.14,.13,spec.width/2,spec.eave,gz);
 for(const gx of [0,spec.width])metricBox('frame',frameColor,.13,.14,spec.depth,gx,spec.eave,spec.depth/2);
 // Sliding leaves are shown parked at the jambs, exposing the real camera portal.
 const door=spec.entrance;
 group.userData.sign=[0,Y(door.height+.67),z+.155];
 for(const side of [-1,1])metricBox('frame',frameColor,.09,door.height,.09,door.x+side*door.width/2,door.height/2,0);
 metricBox('frame',frameColor,door.width,.09,.09,door.x,door.height,0);
 if(kind==='DESIGN'){
  for(const side of [-1,1]){
   metricBox('frame',steel,.30,2.4,.11,7+side*1.35,1.2,-.03);
   metricBox('skin',roofColor,1.14,.39,.035,7+side*.6,2.64,-.41);
  }
 }
 // A recessed door header, ceiling and shallow exhibition walls connect to
 // the existing camera tunnel without putting a facade across its path.
 metricBox('frame',wood,door.width+.7,.12,.8,door.x,door.height+.12,-.1);
 if(kind==='BAMBOO'){
  const c=spec.courtyard,inner={l:X(c.x),r:X(c.x+c.width),front:Z(c.z),back:Z(c.z+c.depth)};
  const e=spec.eave,h=spec.ridge;
  const facets=[[[-.6,-.6],[12.6,-.6],[c.x+c.width,c.z],[c.x,c.z]],[[12.6,-.6],[12.6,10.6],[c.x+c.width,c.z+c.depth],[c.x+c.width,c.z]],[[12.6,10.6],[-.6,10.6],[c.x,c.z+c.depth],[c.x+c.width,c.z+c.depth]],[[-.6,10.6],[-.6,-.6],[c.x,c.z],[c.x,c.z+c.depth]]];
  for(const corners of facets){
   const [a,b,c1,d1]=corners;
   for(let j=0;j<=8;j++){
    const at=(p,q,y)=>[X(p[0]+(q[0]-p[0])*j/8),Y(y)-.03,Z(p[1]+(q[1]-p[1])*j/8)];
    beam('frame',wood,at(a,b,e),at(d1,c1,h),.025);
   }
   beam('frame',wood,[X(c1[0]),Y(h)-.035,Z(c1[1])],[X(d1[0]),Y(h)-.035,Z(d1[1])],.06);
   const verts=[];for(const i of [0,1,2,0,2,3]){const [a,d]=corners[i];verts.push(X(a),Y(i===0||i===1?e:h),Z(d))}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();part('roof',g,roofColor,new T.Matrix4());g.dispose();
  }
  for(const o of spec.windows.filter(o=>o.face==='courtyard'))pane(o.id,o.face,o.x,h-.08,o.width,o.height,o.z);
  for(const a of [4.5,7.5])for(const v of [3.5,6.5])metricBox('frame',wood,.12,h,.12,a,h/2,v);
  for(const a of [4.73,7.18]){
   const stone=new T.IcosahedronGeometry(.14,0);
   part('exhibit',stone,'#908470',new T.Matrix4().makeScale(1,.46,1).setPosition(X(a),.05,Z(5)));stone.dispose();
   for(let j=0;j<3;j++){
    const tx=X(a)+.047*j;
    beam('exhibit','#647443',[tx,0,Z(5)],[tx-.04,Y(3.2+j*.57),Z(5)],.016);
    for(const side of [-1,1])beam('exhibit','#80964a',[tx,Y(2+j*.6),Z(5)],[tx+side*.14,Y(2.45+j*.6),Z(5)+.09],.035,.01);
   }
  }
  // A repeated physical screen. Door and view corridor remain clear.
  const slatGeo=new T.LatheGeometry(Array.from({length:6},(_,i)=>[new T.Vector2(.015*sx,Y(i*.5)),new T.Vector2(.015*sx,Y(i*.5+.46)),new T.Vector2(.021*sx,Y(i*.5+.48)),new T.Vector2(.015*sx,Y(i*.5+.5))]).flat(),6),inst=new T.InstancedMesh(slatGeo,new T.MeshStandardMaterial({color:bamboo,roughness:.8}),Math.ceil((spec.width+2*spec.depth)/.15)+8);
  const mat=new T.Matrix4();let count=0;
  for(const face of ['south','east','west'])for(let q=.25;q<(face==='south'?spec.width:spec.depth)-.1;q+=.15){
   if(face==='south'&&Math.abs(q-door.x)<door.width/2+.22)continue;
   const px=face==='south'?X(q):face==='east'?x+.04:-x-.04,pz=face==='south'?z+.06:Z(q);
   mat.makeScale(1+.06*Math.sin(count),1+.012*Math.cos(count),1.66).setPosition(px,Y(.08),pz);
   inst.setColorAt(count,new T.Color().setScalar(.82+.16*Math.sin(count*7)));
   inst.setMatrixAt(count++,mat);
  }
  inst.count=count;inst.name='bamboo-slats';group.add(inst);glass.push(inst);
  group.userData.courtyard=inner;
  // Small scale exhibits: bookmark leaves and a woven lamp frame.
  for(const a of [2.4,9.6]){
   metricBox('exhibit',wood,2,.8,.85,a,.48,5);
   for(let j=0;j<5;j++)metricBox('exhibit',j%2?bamboo:'#fff8da',.052,.008,.19,a-.36+j*.18,.887,5);
  }
  for(let j=0;j<3;j++){
   metricBox('exhibit',wood,11,.055,.4,6,.5+j*.53,9.55);
   for(let i=0;i<9;i++)metricBox('exhibit',i%2?bamboo:wood,.22,.32,.2,1+i*1.2,.69+j*.53,9.55);
  }
  for(const a of [8.6,9.6,10.6]){
   const center=X(a),v=Z(5);
   beam('frame',steel,[center,Y(2.5),v],[center,Y(4.02),v],.008);
   const bulb=new T.SphereGeometry(.044,8,6);
   part('exhibit',bulb,'#ffdf91',new T.Matrix4().makeTranslation(center,Y(2.27),v));bulb.dispose();
   for(let i=0;i<16;i++)for(const dir of [-1,1]){
    const t=i*Math.PI/8,u=t+.74*dir;
    beam('exhibit',bamboo,[center+.102*Math.cos(t),Y(2),v+.102*Math.sin(t)],[center+.055*Math.cos(u),Y(2.5),v+.055*Math.sin(u)],.006);
   }
  }
 }else{
  // A shallow catenary-like roof section raised along the centerline.
  const crown=new T.Shape();
  crown.moveTo(0,4.2);
  for(let i=0;i<=28;i++)crown.lineTo(i/2,4.2+1.8*(1-((i/2-7)/7.8)**2)-.12);
  crown.lineTo(14,4.2);crown.closePath();
  const tympanum=new T.ExtrudeGeometry(crown,{depth:.12,bevelEnabled:false});
  for(const end of [-z,z-.12*sz])part('skin',tympanum,'#eee5dc',new T.Matrix4().makeScale(sx,sy,sz).setPosition(-x,0,end));
  tympanum.dispose();
  const strips=18;for(let i=0;i<strips;i++){
   const a=-.8+i*15.6/strips,c=-.8+(i+1)*15.6/strips;
   const height=u=>spec.eave+(spec.ridge-spec.eave)*(1-Math.pow((u-7)/7.8,2));
   for(const surface of [0,-.12]){
    const pts=[[a,-.8],[c,-.8],[c,spec.depth+.8],[a,spec.depth+.8]],v=[];
    for(const k of surface?[0,2,1,0,3,2]:[0,1,2,0,2,3]){const [px,pz]=pts[k];v.push(X(px),Y(height(px)+surface),Z(pz))}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();part('roof',g,surface?wood:roofColor,new T.Matrix4());g.dispose();
   }
   for(const pz of [0,4,9,spec.depth])beam('frame',steel,[X(a),Y(height(a)-.14),Z(pz)],[X(c),Y(height(c)-.14),Z(pz)],.045);
  }
  for(const a of [-.8,14.8])metricBox('roof',steel,.13,.14,13.6,a,4.15,6);
  for(let i=0;i<5;i++)metricBox('exhibit',wood,2,.9,.6,1.5+2.75*i,.53,11.45);
  // Gallery walls and plinths follow the five room zones.
  for(const [name,px,pz,rw,rd] of spec.rooms.slice(1,4)){
   metricBox('exhibit','#fff',rw-.3,2.45,.12,px+rw/2,1.305,pz+rd-.12);
   metricBox('exhibit',wood,rw*.45,.45,.55,px+rw/2,.305,pz+rd/2);
  }
  for(let i=0;i<12;i++)metricBox('frame',wood,.14,2.4,.055,14.14,2.0,2+i*.72);
 }
 // Shared lighting track, spotlight heads and entry furniture.
 const mid=spec.width/2;
 for(const v of [2,spec.depth-2]){
  metricBox('frame',steel,spec.width-.4,.06,.07,mid,spec.eave-.2,v);
  for(const a of [2,mid,spec.width-2]){
   metricBox('exhibit',steel,.15,.22,.15,a,spec.eave-.34,v);
   metricBox('exhibit','#fff4bf',.14,.03,.14,a,spec.eave-.46,v);
  }
 }
 metricBox('exhibit',wood,1.8,1,.62,1.6,.58,1.5);
 for(const v of [1.18,1.82])metricBox('exhibit',steel,.4,.44,.38,3,.30,v);
 metricBox('foot',concrete,door.width+.55,.07,1.42,mid,.015,-.71);
 for(const a of [1.2,2.6])metricBox('exhibit',steel,.12,.42,.46,a,.21,-.72);
 metricBox('exhibit',wood,1.85,.09,.48,1.9,.46,-.72);
 for(let i=0;i<8;i++){
  const rock=new T.IcosahedronGeometry(.065,0);
  part('foot',rock,i%2?'#839460':'#758244',new T.Matrix4().makeTranslation(X(spec.width-2.4+i*.21),.06,Z(-.61)));
  rock.dispose();
 }
 const build=finish(schedule);
 for(const m of group.children)if(m.name==='roof')m.material.side=T.DoubleSide;
 return p=>{build(p);for(const m of glass)m.visible=p>.62};
}
