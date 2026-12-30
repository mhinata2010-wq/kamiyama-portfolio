// Low-cost depth-buffered navigation for software WebGL devices. Project the
// actual Three.js geometry; only the settled frame needs the PBR render pass.
export function motionPass(T,source,canvas){
 const layer=canvas.ownerDocument.createElement('canvas');
 layer.setAttribute('aria-hidden','true');
 layer.style.contain='strict';layer.style.pointerEvents='none';layer.style.visibility='hidden';
 canvas.after(layer);
 const ctx=layer.getContext('2d',{alpha:false,willReadFrequently:true});
 let width=0,height=0,image,pixels,depth;
 const matrix=new T.Matrix4(),view=new T.Matrix4(),frustum=new T.Frustum();
 const box=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(.5),round=new T.CylinderGeometry(.5,.5,1,12);
 const geometries=new Map(),parts=[],rooms=new Map(),color=new T.Color(),size=new T.Vector3();
 let projected=new Float32Array(4096);
 const point=new T.Vector3(),normal=new T.Vector3(),normals=new T.Matrix3();
 function geometry(g){
  if(geometries.has(g))return geometries.get(g);
  const {position,normal,uv}=g.attributes;
  const indices=g.index?.array||Uint32Array.from({length:position.count},(_,i)=>i);
  // A BoxGeometry has 24 vertices for face normals, but only eight positions.
  // Keep the original normals for baking; project each unique corner once.
  const vertices=[],seen=new Map(),lookup=[];
  for(let i=0;i<position.count;i++){
   const key=g===box?[position.getX(i),position.getY(i),position.getZ(i)].join(','):i;
   if(!seen.has(key)){seen.set(key,vertices.length);vertices.push(i)}
   lookup.push(seen.get(key));
  }
  const data={position,normal,uv,indices,vertices,faces:indices.map(i=>lookup[i])};
  geometries.set(g,data);
  return data;
 }
 function texture(map){
  if(!map?.image?.width)return null;
  const c=canvas.ownerDocument.createElement('canvas');
  c.width=Math.min(512,map.image.width);c.height=Math.max(1,Math.round(c.width*map.image.height/map.image.width));
  const brush=c.getContext('2d',{willReadFrequently:true});
  brush.drawImage(map.image,0,0,c.width,c.height);
  return {w:c.width,h:c.height,rgba:new Uint32Array(brush.getImageData(0,0,c.width,c.height).data.buffer)};
 }
 function bake(m,g,world,c){
  const {position,normal:attr,indices,uv,vertices,faces}=geometry(g);
  if(position.count*3>projected.length)projected=new Float32Array(position.count*3);
  const xyz=new Float32Array(vertices.length*3),colors=new Uint32Array(indices.length/3);
  const map=m.material.isMeshBasicMaterial?m.material.map:null;
  const tex=map?.isCanvasTexture?texture(map):null;
  const sphere=new T.Sphere();
  if(!g.boundingSphere)g.computeBoundingSphere();
  sphere.copy(g.boundingSphere).applyMatrix4(world);
  normals.getNormalMatrix(world);
  for(let i=0;i<vertices.length;i++)point.fromBufferAttribute(position,vertices[i]).applyMatrix4(world).toArray(xyz,i*3);
  c.convertLinearToSRGB();
  for(let i=0;i<indices.length;i+=3){
   normal.fromBufferAttribute(attr,indices[i]).applyNormalMatrix(normals);
   const light=.71+.12*normal.y+.32*Math.max(0,-.48*normal.x+.78*normal.y+.4*normal.z);
   const channel=v=>Math.min(255,Math.round(v*light*255));
   colors[i/3]=0xff000000|channel(c.b)<<16|channel(c.g)<<8|channel(c.r);
  }
  size.setFromMatrixScale(world);
  const max=Math.max(size.x,size.y,size.z),min=Math.min(size.x,size.y,size.z);
  return {mesh:m,xyz,indices:faces,colors,sphere,tex,uv:uv?.array,double:m.material.side===T.DoubleSide,
   span:Math.max(size.x+size.y+size.z-max-min,.1*max),stage:m.name};
 }
 function collect(root){
  const cells=new Map();
  root.updateWorldMatrix(true,true);
  root.traverse(m=>{
   if(!m.isMesh||m.material.transparent||m.name==='glass')return;
   if(root===source)for(let parent=m.parent;parent;parent=parent.parent)if(parent.userData.gallery)return;
   const cell=m.parent;
   if(!cells.has(cell))cells.set(cell,{parts:[],bounds:new T.Box3()});
   const {parts,bounds}=cells.get(cell);
   const append=part=>{
    parts.push(part);
    const xyz=part.xyz;
    for(let i=0;i<xyz.length;i+=3)bounds.expandByPoint(point.fromArray(xyz,i));
   };
   if(m.isInstancedMesh){
    const g=m.geometry.type==='DodecahedronGeometry'?leaf:m.geometry.type==='CylinderGeometry'?round:box;
    for(let i=0;i<m.count;i++){
     m.getMatrixAt(i,matrix);m.getColorAt(i,color);
     append(bake(m,g,matrix.premultiply(m.matrixWorld),color));
    }
   }else append(bake(m,m.geometry,m.matrixWorld,color.copy(m.material.color)));
  });
  return [...cells.values()];
 }
 const campus=collect(source);
 function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,tint,both,tex,uv,ia,ib,ic){
  const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
  if((!both&&det>=0)||Math.abs(det)<.08)return;
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(height,Math.ceil(Math.max(ay,by,cy)));
  const dx=((bz-az)*(cy-ay)-(cz-az)*(by-ay))/det,dy=((cz-az)*(bx-ax)-(bz-az)*(cx-ax))/det;
  // Interpolate u/w and v/w once per scanline. The wall labels are nearly
  // front-facing during entry and can cover most of the viewport.
  let u0=0,v0=0,ux=0,uy=0,vx=0,vy=0;
  if(tex){
   u0=uv[ia*2]*az*tex.w;v0=(1-uv[ia*2+1])*az*tex.h;
   const ub=uv[ib*2]*bz*tex.w-u0,uc=uv[ic*2]*cz*tex.w-u0;
   const vb=(1-uv[ib*2+1])*bz*tex.h-v0,vc=(1-uv[ic*2+1])*cz*tex.h-v0;
   ux=(ub*(cy-ay)-uc*(by-ay))/det;uy=(uc*(bx-ax)-ub*(cx-ax))/det;
   vx=(vb*(cy-ay)-vc*(by-ay))/det;vy=(vc*(bx-ax)-vb*(cx-ax))/det;
  }
  for(let y=y0;y<y1;y++){
   const a=(ay>y)!==(by>y),b=(by>y)!==(cy>y);
   const ab=ax+(y-ay)*(bx-ax)/(by-ay),bc=bx+(y-by)*(cx-bx)/(cy-by),ca=cx+(y-cy)*(ax-cx)/(ay-cy);
   const l=a?ab:ca,r=b?bc:ca;
   const start=Math.max(0,Math.ceil(Math.min(l,r))),end=Math.min(width,Math.ceil(Math.max(l,r)));
   let z=az+dx*(start-ax)+dy*(y-ay);
   const stop=y*width+end;
   if(!tex){
    for(let j=y*width+start;j<stop;j++,z+=dx){
     if(z>depth[j]){depth[j]=z;pixels[j]=tint}
    }
    continue;
   }
   let u=u0+ux*(start-ax)+uy*(y-ay),v=v0+vx*(start-ax)+vy*(y-ay);
   for(let j=y*width+start;j<stop;j++,z+=dx,u+=ux,v+=vx){
    if(z<=depth[j])continue;
    depth[j]=z;
    const w=1/z;
    const col=Math.max(0,Math.min(tex.w-1,(u*w)|0)),row=Math.max(0,Math.min(tex.h-1,(v*w)|0));
    pixels[j]=tex.rgba[row*tex.w+col];
   }
  }
 }
 // Clip in homogeneous coordinates before dividing by w at the doorway.
 const clip=new Float64Array(12);
 function clipped(i,j,k,tint){
  const near=.004;
  let n=0;
  for(let e=0;e<3;e++){
   const a=e===0?i:e===1?j:k,b=e===0?j:e===1?k:i;
   const wa=projected[a+2],wb=projected[b+2];
   if(wa>=near){
    clip[n++]=projected[a]/wa;clip[n++]=projected[a+1]/wa;clip[n++]=1/wa;
   }
   if((wa<near)===(wb<near))continue;
   const t=(near-wa)/(wb-wa);
   clip[n++]=(projected[a]+(projected[b]-projected[a])*t)/near;
   clip[n++]=(projected[a+1]+(projected[b+1]-projected[a+1])*t)/near;
   clip[n++]=1/near;
  }
  for(let q=6;q<n;q+=3)triangle(clip[0],clip[1],clip[2],clip[q-3],clip[q-2],clip[q-1],clip[q],clip[q+1],clip[q+2],tint,true,null);
 }
 function paint(list,eye,building=false){
  const m=view.elements;
  for(const p of list){
   const mesh=p.mesh;
   const ground=building&&mesh.parent.userData.parts&&!mesh.parent.userData.id;
   if(building&&(!mesh.visible||!mesh.parent.visible))continue;
   const limit=building?mesh.material.clippingPlanes?.[0]?.constant??Infinity:Infinity;
   if(!ground&&(p.sphere.center.y-p.sphere.radius>limit||!frustum.intersectsSphere(p.sphere)))continue;
   const scale=ground?mesh.parent.scale.x:1;
   const distanceSq=eye.distanceToSquared(p.sphere.center);
   if(p.span*p.span<distanceSq*.012*.012||p.stage==='fit'&&distanceSq>49)continue;

   const {xyz,indices,colors,double,tex,uv}=p;
   let behind=false,outside=31;
   for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i]*scale,y=Math.min(limit,xyz[i+1])*scale,z=xyz[i+2]*scale,w=m[3]*x+m[7]*y+m[11]*z+m[15];
    if(w<.004)behind=true;
    projected[i]=(w+m[0]*x+m[4]*y+m[8]*z+m[12])*width*.5;
    projected[i+1]=(w-m[1]*x-m[5]*y-m[9]*z-m[13])*height*.5;
    projected[i+2]=w;
    const u=projected[i],v=projected[i+1];
    outside&=(u<0?1:0)|(u>width*w?2:0)|(v<0?4:0)|(v>height*w?8:0)|(w<.004?16:0);
   }
   if(outside)continue;
   if(!behind)for(let i=0;i<xyz.length;i+=3){
    const f=1/projected[i+2];projected[i]*=f;projected[i+1]*=f;projected[i+2]=f;
   }
   for(let q=0;q<indices.length;q+=3){
    const a=indices[q]*3,b=indices[q+1]*3,c=indices[q+2]*3;
    if(behind){clipped(a,b,c,colors[q/3]);continue}
    triangle(projected[a],projected[a+1],projected[a+2],projected[b],projected[b+1],projected[b+2],
     projected[c],projected[c+1],projected[c+2],colors[q/3],double,tex,uv,a/3,b/3,c/3);
   }
  }
 }
 // Decode photographs outside the frame loop. Only retain the small preview.
 function preview(part){
  const map=part.mesh.material.map;
  if(part.tex||part.pending||!map?.image?.width||!globalThis.createImageBitmap)return;
  part.pending=true;
  createImageBitmap(map.image,{resizeWidth:256,resizeHeight:Math.max(1,Math.round(256*map.image.height/map.image.width))})
   .then(image=>{part.tex=texture({image});image.close()}).catch(()=>{part.pending=false});
 }
 function prepare(group){
  if(group?.children.length&&!rooms.has(group))rooms.set(group,collect(group));
 }
 function draw(camera,group,w,h,building){
  const ratio=Math.min(1,Math.sqrt(96000/(w*h)));
  if(width!==Math.round(w*ratio)||height!==Math.round(h*ratio)){
   width=layer.width=Math.round(w*ratio);height=layer.height=Math.round(h*ratio);
   image=ctx.createImageData(width,height);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(width*height);
  }
  pixels.fill(0xffeae7e1);depth.fill(0);
  view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(view);
  for(const cell of campus){
   if(building||frustum.intersectsBox(cell.bounds))paint(cell.parts,camera.position,building);
  }
  if(group?.children.length){
   prepare(group);
   for(const cell of rooms.get(group))if(frustum.intersectsBox(cell.bounds))paint(cell.parts,camera.position);
  }
  if(layer.style.visibility!=='visible'){layer.style.visibility='visible';layer.style.willChange='transform'}
  ctx.putImageData(image,0,0);
 }
 return {draw,prepare,previews(){
  for(const cell of campus)for(const part of cell.parts)if(part.mesh.material.isMeshBasicMaterial)preview(part);
  for(const room of rooms.values())for(const cell of room)for(const part of cell.parts)preview(part);
 },hide(){layer.style.visibility='hidden';layer.style.willChange='auto'},dispose(){layer.remove();box.dispose();leaf.dispose();round.dispose()}};
}
