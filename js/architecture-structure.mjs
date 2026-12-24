import {palette as P,galleryLayout} from './architecture-data.mjs';

// Bake the local axes and diffuse light once. Each trade owns one indexed
// geometry and one cut plane, independent of the number of members.
function workshop(T,group){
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
 const {box,beam,part,finish}=workshop(T,group);
 const {width:w,height:h,depth:d,frontColor:paint,topColor:cap,sideColor:shade,projectId:id}=b;
 const x=w/2,z=d/2,steel=P.DeepPlum,glass=P.DeepBlue;
 const schedule={foot:[0,.14],frame:[.1,.62],deck:[.46,.66],skin:[.55,.94],roof:[.64,1]};
 const g=galleryLayout(b),door=g.window,s=g.ceiling,head=door.h;
 const left=door.x-door.w/2,right=door.x+door.w/2;
 // Continuous footing below the exhibition floor; return walls stop at
 // the inner face of the portal. No triangles span the camera corridor.
 box('foot',shade,w+.14,.16,d+.14,0,-.043,0);
 box('foot',P.Sand,door.w+.28,.074,.54,door.x,0,z+.27);
 for(const [a,c] of [[-x,left],[right,x]])
  box('skin',paint,c-a,s,.34,(a+c)/2,s/2,z-.17);
 box('skin',paint,door.w,s-head,.34,door.x,(s+head)/2,z-.17);
 box('frame',shade,w,s,.12,0,s/2,-z+.06);
 for(const side of [-1,1])box('skin',shade,.09,s,d-.46,side*(x-.045),s/2,-.11);
 box('deck',cap,w+.08,.12,d+.08,0,s+.061,0);
 box('deck',steel,door.w+.32,.075,.47,door.x,head+.055,z+.22);
 const column=(a,c,y0,y1,color=steel,size=.105)=>box('frame',color,size,y1-y0,size,a,(y0+y1)/2,c);
 const rail=(y,c,color=steel)=>box('frame',color,w+.14,.105,.115,0,y,c);
 const front=z+.065;
 const base=s+.12;
 const glazing=(y,top)=>{
  box('skin',glass,w-.12,top-y,d-.12,0,(top+y)/2,0);
  for(let i=0;i<=6;i++)box('skin',cap,.048,top-y,.09,(w-.12)*(i/6-.5),(top+y)/2,z-.04);
 };
 function foundry(){
  // A three-bay northlight shed. End trusses carry the high glazing.
  for(const side of [-1,1]){
   for(const c of [-z,0,z])column(side*(x+.05),c,0,h);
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
   for(const end of [-z,z])beam('roof',steel,[a,h,end],[c,h+.55,end],.07);
  }
 }
 foundry();
 return finish(schedule);
}
