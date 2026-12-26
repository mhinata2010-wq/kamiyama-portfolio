import {assemblePavilion} from './architecture-pavilions.mjs';
import {palette as P,galleryLayout} from './architecture-data.mjs';

// Bake the local axes and diffuse light once. Each trade owns one indexed
// geometry and one cut plane, independent of the number of members.
export function workshop(T,group){
 const batches=new Map(), cube=new T.BoxGeometry(), up=new T.Vector3(0,1,0);
 const sun=new T.Vector3(-.45,.86,.45).normalize();
 function part(stage,geometry,color,matrix){
  if(!batches.has(stage))batches.set(stage,{vertices:[],colors:[],indices:[]});
  const {vertices,colors,indices}=batches.get(stage),base=vertices.length/3;
  const {position,normal}=geometry.attributes,normals=new T.Matrix3().getNormalMatrix(matrix);
  const v=new T.Vector3(),rgb=new T.Color(color);
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(matrix);
   vertices.push(v.x,v.y,v.z);
   const light=.49+.58*Math.max(0,v.fromBufferAttribute(normal,i).applyNormalMatrix(normals).dot(sun));
   colors.push(rgb.r*light,rgb.g*light,rgb.b*light);
  }
  if(geometry.index)for(const i of geometry.index.array)indices.push(base+i);
  else for(let i=0;i<position.count;i++)indices.push(base+i);
 }
 function box(stage,color,w,h,d,x,y,z){
  part(stage,cube,color,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
 }
 function beam(stage,color,a,b,width,depth=width){
  const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start);
  const length=delta.length(),center=start.addScaledVector(delta,.5);
  const q=new T.Quaternion().setFromUnitVectors(up,delta.normalize());
  part(stage,cube,color,new T.Matrix4().compose(center,q,new T.Vector3(width,length,depth)));
 }
 function finish(schedule){
  cube.dispose();
  const phases=[];
  for(const [name,{vertices,colors,indices}] of batches){
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geometry.setIndex(indices);
   geometry.computeBoundingBox();
   const {min,max}=geometry.boundingBox,plane=new T.Plane(new T.Vector3(0,-1,0),0);
   const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,clippingPlanes:[plane]}));
   mesh.name=name;
   group.add(mesh);
   const [from,to]=schedule[name];
   phases.push(p=>{
    mesh.visible=p>from;
    plane.constant=min.y+(max.y-min.y+.01)*Math.min(1,Math.max(0,(p-from)/(to-from)));
   });
  }
  return p=>phases.forEach(update=>update(p));
 }
 return {box,beam,part,finish};
}

export function assemble(T,b,group){
 if(!b.detailUrl)return site(T,b,group);
 if(['bamboo-pavilion','design-gallery'].includes(b.buildingType))return assemblePavilion(T,b,group);
 const {box,beam,part,finish}=workshop(T,group);
 const {width:w,height:h,depth:d,frontColor:paint,topColor:cap,sideColor:shade,projectId:id}=b;
 const x=w/2,z=d/2,steel=P.DeepPlum,glass=P.DeepBlue;
 const schedule={foot:[0,.14],frame:[.1,.62],deck:[.46,.66],skin:[.55,.94],roof:[.64,1]};
 const g=galleryLayout(b),door=g.window,s=g.ceiling,head=door.h;
 const left=door.x-door.w/2,right=door.x+door.w/2;
 // Continuous footing below the exhibition floor; return walls stop at
 // the inner face of the portal. No triangles span the camera corridor.
 box('foot',shade,w+.14,.16,d+.14,0,-.043,0);
 // Shallow offset apron, below the path surface, grounds the plinth.
 box('foot','#CDAB96',w+.37,.018,d+.34,.10,-.012,-.08);
 box('foot',P.Sand,door.w+.28,.074,.54,door.x,0,z+.27);
 for(const [a,c] of [[-x,left],[right,x]])
  box('skin',paint,c-a,s,.34,(a+c)/2,s/2,z-.17);
 box('skin',paint,door.w,s-head,.34,door.x,(s+head)/2,z-.17);
 box('frame',shade,w,s,.12,0,s/2,-z+.06);
 // Service-side glazing is set into a split wall in front of the gallery
 // lining. Cinema walls remain blind to exclude daylight.
 for(const side of [-1,1]){
  const wall=(start,end,low,high)=>box('skin',shade,.09,high-low,end-start,side*(x-.045),(low+high)/2,(start+end)/2);
  const rear=-z+.12,front=z-.34;
  if(side<0||['zone','bamboo-bookmark','bamboo-lampshade'].includes(id)){
   wall(rear,front,0,s);
   continue;
  }
  const sill=id==='about'?1.2:.52,lintel=s-.32;
  wall(rear,front,0,sill);
  wall(rear,front,lintel,s);
  for(const c of [rear,front-.21])wall(c,c+.21,sill,lintel);
  const length=front-rear-.42;
  box('skin',glass,.016,lintel-sill,length,x-.084,(sill+lintel)/2,-.11);
  for(const j of [-1,0,1])wall(-.145+j*length/4,-.075+j*length/4,sill,lintel);
 }
 box('deck',cap,w+.08,.12,d+.08,0,s+.061,0);
 // Fascia runs along the leading edge of the canopy.
 const projection=id==='skills'||id==='lasting-experiences'?.59:.42;
 box('deck',steel,2.32,.085,projection,0,head+.047,z+projection/2);
 box('deck',shade,2.32,.32,.065,0,head+.18,z+projection);
 group.userData.sign=[0,head+.18,z+projection+.035];
 const column=(a,c,y0,y1,color=steel,size=.105)=>box('frame',color,size,y1-y0,size,a,(y0+y1)/2,c);
 const rail=(y,c,color=steel)=>box('frame',color,w+.14,.105,.115,0,y,c);
 const front=z+.065;
 const base=s+.12;
 function enclosure(y,top,width,depth,a,c){
  for(const side of [-1,1]){
   box('skin',glass,width,top-y,.04,a,(top+y)/2,c+side*(depth/2-.02));
   box('skin',glass,.04,top-y,depth-.08,a+side*(width/2-.02),(top+y)/2,c);
  }
 }
 const glazing=(y,top)=>{
  enclosure(y,top,w-.12,d-.12,0,0);
  for(let i=0;i<=6;i++)box('skin',cap,.048,top-y,.09,(w-.12)*(i/6-.5),(top+y)/2,z-.04);
 };
 function foundry(){
  // A three-bay northlight shed. End trusses carry the high glazing.
  for(const side of [-1,1]){
   for(const c of [-z,0,z])column(side*(x+.05),c,0,h);
   box('frame',steel,.105,.105,d+.12,side*(x+.05),h,0);
   for(const c of [-z,0]){
    const a=side*(x+.06);
    beam('frame',steel,[a,.1,c],[a,s,c+z],.07);
    beam('frame',steel,[a,s,c],[a,.1,c+z],.07);
   }
   box('frame',steel,.13,.14,d+.16,side*(x+.05),s,0);
  }
  for(const a of [left-.08,right+.08])column(a,front,0,s);
  rail(s,front);rail(h,front);rail(h,-z);
  glazing(base,h);
  for(let i=0;i<3;i++){
   const a=-x+i*w/3,c=a+w/3;
   beam('roof',paint,[a,h,0],[c,h+.55,0],.115,d+.26);
   box('roof',glass,.075,.55,d,c,h+.275,0);
   const cheek=new T.Shape();
   cheek.moveTo(0,0);cheek.lineTo(w/3,0);cheek.lineTo(w/3,.55);cheek.closePath();
   for(const end of [-z,z-.04])profile('skin',P.Teal,cheek,.04,a,h,end);
   for(const end of [-z,z])beam('roof',steel,[a,h,end],[c,h+.55,end],.07);
  }
 }
 function profile(stage,color,shape,depth,a,y,c){
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:10});
  part(stage,geo,color,new T.Matrix4().makeTranslation(a,y,c));
  geo.dispose();
 }
 function cinema(){
  // A concrete barrel vault over a recessed projection hall. The end wall
  // sits behind the springing line; the overhanging shell shades the slit.
  schedule.frame=[.09,.48];schedule.skin=[.33,.72];
  const spring=base+.35,rise=h-spring+.12;
  const vault=new T.Shape();
  vault.moveTo(-x-.12,0);
  vault.absellipse(0,0,x+.12,rise,Math.PI,0,true);
  vault.absellipse(0,0,x-.10,rise-.20,0,Math.PI,false);
  vault.closePath();
  profile('roof',paint,vault,d+.41,0,spring,-z-.09);
  const end=new T.Shape();
  end.moveTo(-x+.1,0);
  end.absellipse(0,0,x-.1,rise-.2,Math.PI,0,true);
  end.closePath();
  profile('skin',shade,end,d-.32,0,spring,-z+.05);
  box('skin',glass,w-.15,.35,.05,0,base+.175,z-.11);
  box('skin',shade,w-.15,.35,.12,0,base+.175,-z+.06);
  for(const side of [-1,1]){
   box('frame',paint,.22,spring,d+.25,side*x,spring/2,.04);
   box('frame',shade,.22,s,.25,side*x,s/2,z+.16);
  }
  rail(spring,z-.16,paint);
  // Stepped auditorium seating behind the clerestory.
  for(let i=0;i<4;i++)box('deck',P.Burgundy,w-.32,.07*(i+1),.23,0,base+.035*(i+1),z-.2-i*.23);
 }
 function workshopRoof(){
  schedule.roof=[.45,.78];schedule.skin=[.65,1];
  const ridge=h+.54,eave=base+.13;
  const end=new T.Shape();
  end.moveTo(-x,0);end.lineTo(0,ridge-eave);end.lineTo(x,0);end.closePath();
  for(const c of [-z,z-.09])profile('skin',cap,end,.09,0,eave,c);
  for(const side of [-1,1]){
   const a=side*(x+.23);
   beam('roof',paint,[0,ridge,0],[a,eave-.14,0],.13,d+.55);
   for(const c of [-z,0,z]){
    column(side*x,c,0,eave,steel,.13);
    beam('frame',steel,[0,ridge-.08,c],[side*x,eave-.08,c],.10);
   }
   for(let i=0;i<9;i++)column(side*(x+.10),-z+(i+.5)*d/9,.13,eave,cap,.062);
   for(const y of [.15,1.04,eave-.12])box('frame',steel,.09,.085,d+.18,side*(x+.09),y,0);
  }
  for(const c of [-z,0,z])rail(eave-.08,c);
  for(const a of [left-.08,right+.08])column(a,front,0,eave);
  for(const side of [-1,1]){
   const a=side*(x+.23)/2;
   box('roof',steel,.085,.09,d+.5,a,(ridge+eave-.14)/2-.08,0);
  }
  box('roof',steel,.14,.14,d+.63,0,ridge,0);
  for(let i=0;i<7;i++)column(right+.14+i*(x-right-.23)/6,front,0,head,P.Sand,.065);
  box('frame',steel,x-right,.085,.10,(x+right)/2,.13,front);
 }
 function photo(){
  // A sequence of progressively offset viewfinders around a recessed studio.
  schedule.roof=[.53,.9];
  enclosure(base,h-.18,w-.4,d-.52,-.06,-.14);
  for(let i=0;i<4;i++){
   const c=-z+i*(d+.3)/3,y=h-.18+i*.12;
   for(const side of [-1,1])column(side*(x+.08),c,0,y,paint,.16);
   box('frame',cap,w+.32,.18,.17,0,y,c);
   if(i<3){
    const pitch=(d+.3)/3;
    box('roof',paint,w,.1,pitch,0,y-.05,c+pitch/2);
    box('roof',glass,w,.12,.05,0,y+.06,c+pitch-.065);
   }
  }
  for(const side of [-1,1])box('frame',shade,.16,.16,d+.44,side*(x+.08),s,.13);
  box('deck',cap,w+.48,.12,.56,.08,s+.06,z+.3);
  for(const a of [-x*.65,-x*.22,x*.21])box('skin',P.Sand,.06,h-base,.08,a,(base+h)/2,z-.36);
 }
 function lantern(){
  // Slats fan between two compression rings, leaving the lantern open to sky.
  schedule.roof=[.48,.78];schedule.skin=[.58,1];
  const radius=z-.04,neck=.69,n=20;
  function ring(r,y,color,width){
   const geo=new T.CylinderGeometry(r,r,width,n,1,true);
   part('roof',geo,color,new T.Matrix4().makeTranslation(0,y,0));
   geo.dispose();
  }
  ring(radius,base+.08,steel,.18);ring(neck,h,steel,.16);
  const core=new T.CylinderGeometry(.58,1.02,h-base-.1,n);
  part('skin',core,P.Orange,new T.Matrix4().makeTranslation(0,(base+h-.1)/2,0));
  core.dispose();
  for(let i=0;i<n;i++){
   const t=i*Math.PI*2/n,point=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
   beam('frame',i%2?cap:P.Sand,point(t,radius,base),point(t+.32,neck,h),.093);
   beam('skin',shade,point(t,radius,base),point(t-.32,neck,h),.052);
  }
  for(const a of [-x,x])for(const c of [-z,z])column(a,c,0,base,steel);
  for(let i=0;i<7;i++)column(x+.08,(i-3)*.38,.14,s,cap,.085);
  box('frame',steel,.12,.12,d,x+.08,.14,0);
 }
 function laboratory(){
  // The transfer truss carries the asymmetric cantilever over the entrance.
  const end=z+.42;
  glazing(base,h-.18);
  for(const a of [-x,x]){
   for(const c of [-z,z])column(a,c,0,h,steel,.15);
   for(let i=0;i<3;i++){
    const c=-z+i*d/3;
    beam('frame',cap,[a,i%2?h:s,c],[a,i%2?s:h,c+d/3],.095);
   }
   for(const y of [s,h])box('frame',steel,.16,.14,d+.48,a,y,.18);
  }
  for(let i=0;i<4;i++){
   const a=-x+i*w/4;
   beam('frame',paint,[a,i%2?h:s,end],[a+w/4,i%2?s:h,end],.105);
  }
  for(const y of [s,h])rail(y,end);
  box('deck',paint,w+.24,.18,.54,0,s,z+.25);
  box('roof',paint,w+.34,.16,d+.62,0,h,.2);
  // Raised strip light with an opaque curb and spaced solar baffles.
  box('roof',glass,w*.72,.12,.92,0,h+.14,-.23);
  for(let i=-2;i<=2;i++)box('roof',cap,.07,.16,.98,i*w*.135,h+.16,-.23);
  for(let i=0;i<5;i++)box('skin',P.Teal,.06,h-base,.07,x-.036,(base+h)/2,-z+.38+i*.6);
 }
 function cloister(){
  // Three actual through-arches. The roof is a perimeter walk around an
  // uncovered terrace rather than a solid plate with a painted recess.
  schedule.skin=[.22,.77];schedule.roof=[.77,1];
  const bay=w/3,r=bay*.385,span=h-base,run=span-r-.17;
  const arch=new T.Shape();
  arch.moveTo(-bay/2,0);arch.lineTo(-r,0);arch.lineTo(-r,run);
  arch.absarc(0,run,r,Math.PI,0,true);
  arch.lineTo(r,0);arch.lineTo(bay/2,0);arch.lineTo(bay/2,span);
  arch.lineTo(-bay/2,span);arch.closePath();
  for(const side of [-1,1]){
   for(let i=-1;i<=1;i++)profile('skin',paint,arch,.25,i*bay,base,side*z-(side>0?.25:0));
   box('roof',cap,w+.16,.12,.58,0,h,side*(z-.22));
   box('roof',cap,.56,.12,d-1.02,side*(x-.2),h,0);
   for(const c of [-z+.3,0,z-.3])column(side*(x-.12),c,base,h,shade,.24);
   box('frame',shade,.24,.18,d,side*(x-.12),h-.14,0);
   box('frame',paint,.22,s,.28,side*x,s/2,z);
  }
  box('deck',shade,w-.55,.02,d-.55,0,base+.011,0);
  for(let i=0;i<4;i++)box('deck',cap,.65,.08*(i+1),.22,-.98,base+.04*(i+1),.55-i*.22);
  box('deck',cap,.65,.32,.56,-.98,base+.16,-.5);
 }
 const designs={fieldnote:foundry,zone:cinema,'bamboo-bookmark':workshopRoof,
  'lasting-experiences':photo,'bamboo-lampshade':lantern,skills:laboratory,about:cloister};
 designs[id]();
 return finish(schedule);
}

function site(T,b,group){
 const {box,beam,finish}=workshop(T,group);
 const x=b.width*.43,z=b.depth*.41;
 box('foot',P.Sand,b.width,.12,b.depth,0,.04,0);
 for(const c of [-z,z]){
  for(const a of [-x,0,x])box('frame',P.DeepPlum,.1,2.63,.1,a,1.32,c);
  for(const y of [1,2]){
   box('frame',P.Terracotta,2*x+.15,.12,.14,0,y,c);
   for(const a of [-x,0,x])box('frame',P.Terracotta,.12,.11,z,a,y,c/2);
  }
 }
 for(const y of [1,2])box('deck',P.Sand,y===1?2*x+.16:x+.12,.08,2*z+.15,y===1?0:-x/2,y+.1,0);
 for(let i=0;i<2;i++)beam('frame',P.Orange,[x,i,-z],[x,i+1,z],.075);
 const a=-x-.12;
 for(const offset of [-.09,.09])box('crane',P.Orange,.066,3.46,.12,a+offset,1.73,-z);
 for(let i=0;i<8;i++)beam('crane',P.Terracotta,[a-.09,i*.43,-z],[a+.09,(i+1)*.43,-z],.042);
 for(const y of [3.22,3.46])box('crane',P.Orange,4.08,.085,.13,-.42,y,-z);
 for(let i=0;i<12;i++)beam('crane',P.Terracotta,[-2.46+i*.34,3.22,-z],[-2.12+i*.34,3.46,-z],.044);
 box('crane',P.DeepPlum,.48,.29,.34,-2.15,3.08,-z);
 box('crane',P.DeepPlum,.04,.79,.04,1.36,2.8,-z);
 box('frame',P.Orange,2.26,.48,.10,0,1.75,z+.11);
 group.userData.sign=[0,1.75,z+.17];
 return finish({foot:[0,.12],crane:[.1,.55],frame:[.2,.89],deck:[.51,1]});
}
