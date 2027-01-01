// Assemblies shared by more than one building.
/** Hip roof around a square light well. Structure, soffit and weathering are separate layers. */
export function hipRoof(kit,{ox,oz,r,eave,top,soffit='cedar',rafter='timber',cover,step=1.05,rafterSize=[.075,.20]}){
 const {quad,box}=kit,y0=eave+.10,y1=top-.16,t=.16;
 const faces=[
  {dir:[0,1],half:ox,run:oz},{dir:[1,0],half:oz,run:ox},{dir:[0,-1],half:ox,run:oz},{dir:[-1,0],half:oz,run:ox}];
 const at=(f,s,d,y)=>f.dir[1]?[s*f.dir[1],y,d*f.dir[1]]:[d*f.dir[0],y,-s*f.dir[0]];
 for(const f of faces){
  const rise=(y1-y0)/(f.run-r),y=d=>y1-(d-r)*rise,inner=s=>Math.max(r,r+(Math.abs(s)-r)*(f.run-r)/(f.half-r));
  const e=[at(f,-f.half,f.run,y0),at(f,f.half,f.run,y0),at(f,r,r,y1),at(f,-r,r,y1)];
  quad('membrane',e.map(p=>[p[0],p[1]+t*.5,p[2]]),{color:'#77787a'});
  quad(soffit,[e[1],e[0],e[3],e[2]].map(p=>[p[0],p[1]-t*.25,p[2]]));
  // eaves edge
  const L=2*f.half;
  const [ex,,ez]=at(f,0,f.run,0);
  box('bronze',f.dir[1]?L+.03:.03,.2,f.dir[1]?.03:L+.03,ex,y0+.01,ez,{stage:'roof'});
  const n=Math.floor((f.half*2-.3)/step),pitch=Math.atan(rise);
  for(let i=0;i<=n;i++){
   const s=-f.half+.15+(2*f.half-.3)*i/n,d0=inner(s)+.02,d1=f.run-.06,len=(d1-d0)/Math.cos(pitch);if(len<.5)continue;
   const mid=(d0+d1)/2,p=at(f,s,mid,y(mid)-t*.25-rafterSize[1]/2-.01);
   box(rafter,len,rafterSize[1],rafterSize[0],p[0],p[1],p[2],{stage:'roof',rot:Math.atan2(-f.dir[1],f.dir[0]),tilt:-pitch});
  }
  cover?.(f,{at:(s,d,lift=0)=>at(f,s,d,y(d)+t*.5+lift),inner,y,pitch});
 }
 // light-well kerb
 const k=r,h=top-y1+.34;
 for(const s of [-1,1]){box('bronze',2*k+.12,h,.05,0,top-h/2,s*(k+.035),{stage:'roof'});box('bronze',.05,h,2*k+.02,s*(k+.035),top-h/2,0,{stage:'roof'})}
}
export function standingSeams(kit,f,{at,inner},gap=.43){
 const n=Math.round(2*f.half/gap);
 for(let i=0;i<n;i++){
  const a=-f.half+2*f.half*i/n,b=a+2*f.half/n,A=Math.max(inner(a),.0),B=Math.max(inner(b),.0);
  if(f.run-Math.min(A,B)<.02)continue;
  kit.quad('zinc',[at(a,f.run+.02,.012),at(b,f.run+.02,.012),at(b,Math.min(B,f.run),.012),at(a,Math.min(A,f.run),.012)]);
  if(i&&f.run-A>.05){
   const p=at(a,f.run+.02,.03),q=at(a,A,.03),L=Math.hypot(...p.map((v,j)=>v-q[j])),m=p.map((v,j)=>(v+q[j])/2);
   kit.box('zinc',L,.034,.012,m[0],m[1],m[2],{stage:'roof',bevel:.002,rot:Math.atan2(-f.dir[1],f.dir[0]),tilt:-Math.asin((q[1]-p[1])/L)});
  }
 }
}
export function table(kit,x,z,y,{w=1.8,d=.8,h=.74,top='oak',leg='steel',rot=0}={}){
 const c=Math.cos(rot),s=Math.sin(rot),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c];
 kit.box(top,w,.032,d,x,y+h-.016,z,{stage:'fit',rot});
 for(const i of [-1,1])for(const j of [-1,1]){const [X,Z]=at(i*(w/2-.07),j*(d/2-.07));kit.box(leg,.035,h-.032,.035,X,y+(h-.032)/2,Z,{stage:'fit',rot})}
 for(const j of [-1,1]){const [X,Z]=at(0,j*(d/2-.07));kit.box(leg,w-.14,.04,.02,X,y+h-.055,Z,{stage:'fit',rot})}
}
export function chair(T,kit,x,z,y,rot,wood='walnut',seat='leather'){
 const c=Math.cos(rot),s=Math.sin(rot),P=(a,h,b)=>[x+a*c+b*s,y+h,z-a*s+b*c],o={stage:'fit',sides:8};
 for(const i of [-1,1]){
  kit.tube(wood,P(i*.235,0,.21),P(i*.19,.43,.17),.016,o);
  kit.tube(wood,P(i*.225,0,-.235),P(i*.245,.70,-.20),.017,o);
  kit.tube(wood,P(i*.2,.40,.17),P(i*.235,.40,-.215),.013,o);
 }
 kit.tube(wood,P(-.19,.40,.17),P(.19,.40,.17),.013,o);
 const g=new T.CylinderGeometry(.215,.205,.045,24);g.scale(1,1,.94);kit.mesh(seat,g,{x,y:y+.445,z,rot,stage:'fit'});
 // steam-bent back rail
 const pts=[];for(let i=0;i<=10;i++){const a=Math.PI*(i/10);pts.push(new T.Vector3(Math.cos(a)*.275,.70+.03*Math.sin(a),-.13-Math.sin(a)*.14))}
 const rail=new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.019,7);rail.translate(0,0,0);kit.mesh(wood,rail,{x,y,z,rot,stage:'fit'});
}
export function linearLight(kit,x,y,z,len,axis='x'){
 const X=axis==='x';
 kit.box('steel',X?len:.05,.055,X?.05:len,x,y,z,{stage:'fit'});
 kit.box('lamp',X?len-.03:.034,.008,X?.034:len-.03,x,y-.030,z,{stage:'fit',bevel:0});
}
export function trackSpots(kit,x0,x1,y,z,n,aim=-1){
 kit.box('steel',x1-x0,.035,.035,(x0+x1)/2,y,z,{stage:'fit'});
 for(let i=0;i<n;i++){
  const x=x0+(x1-x0)*(i+.5)/n,a=[x,y-.11,z],b=[x,y-.20,z+aim*.11];
  kit.tube('steel',[x,y,z],a,.008,{stage:'fit',sides:6});kit.tube('steel',a,b,.032,{stage:'fit',sides:12});
  const u=b.map((v,i)=>v+(b[i]-a[i])*.02);kit.tube('lamp',b,u,.026,{stage:'fit',sides:12});
 }
}
/** Timber board stack, used in the workshop and on site. */
export function stack(kit,x,z,y,{w=3.6,t=.05,b=.2,cols=4,rows=4,mat='oak',stage='fit'}={}){
 for(let j=0;j<rows;j++){
  for(let i=0;i<cols;i++)kit.box(mat,w*(.96+.04*kit.rnd()),t,b-.008,x+(kit.rnd()-.5)*.05,y+.09+j*(t+.022)+t/2,z+(i-(cols-1)/2)*b,{stage});
  for(const s of [-1,0,1])kit.box('timber',.05,j?.022:.09,b*cols,x+s*w*.38,y+(j?.09+j*(t+.022)-.011:.045),z,{stage});
 }
}
