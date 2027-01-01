import {hipRoof} from './parts.mjs';
import {createCulms,living} from '../bamboo.mjs';
// B-01. A timber frame carries the roof; the culms are a non-structural sun screen fixed
// between steel shoes and a head rail, one step outside the glass.
export function bamboo(T,b,kit){
 const {box,slab,curtain,wall,tube,mesh,instance,rnd}=kit,s=b.site,a=s.width/2,k=s.depth/2,E=s.eave,H=s.height,F=.15;
 const culm=createCulms(T,kit),gx=a-.72,gz=k-.72,court=1.5;
 // stone plinth with a shadow gap above grade, circular court cut out
 const plate=new T.Shape();plate.moveTo(-a,-k);plate.lineTo(a,-k);plate.lineTo(a,k);plate.lineTo(-a,k);plate.closePath();
 const hole=new T.Path();hole.absarc(0,0,court,0,Math.PI*2,true);plate.holes.push(hole);
 const g=new T.ExtrudeGeometry(plate,{depth:.1,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1,curveSegments:40});g.rotateX(-Math.PI/2);
 mesh('slate',g,{stage:'base',y:F-.106});
 box('concrete',2*a-.24,.12,.5,0,-.01,k-.37,{stage:'base'});box('concrete',2*a-.24,.12,.5,0,-.01,-k+.37,{stage:'base'});
 for(const i of [-1,1])box('concrete',.5,.12,2*k-1.2,i*(a-.37),-.01,0,{stage:'base'});
 const rim=new T.CylinderGeometry(court,court,.22,48,1,true);mesh('bronze',rim.scale(-1,1,1),{stage:'base',y:.04});
 mesh('gravel',new T.CircleGeometry(court,40).rotateX(-Math.PI/2).translate(0,.03,0),{stage:'base'});
 // glulam frame: posts 150 x 150, perimeter beam 120 x 300
 const px=[-gx,-gx/3,gx/3,gx].map(x=>x),pz=[-gz,-1.72,1.72,gz];
 const post=(x,z,h=E-F-.32)=>{box('timber',.15,h,.15,x,F+.03+h/2,z,{grain:1});box('steel',.17,.03,.17,x,F+.015,z,{stage:'base'});for(const d of [-1,1])box('steel',.008,.2,.12,x+d*.079,F+.13,z,{stage:'base'})};
 for(const x of px)for(const z of [-gz,gz])post(x,z);
 for(const x of [-gx,gx])for(const z of pz.slice(1,3))post(x,z);
 for(const x of [-1.78,1.78])for(const z of [-1.78,1.78])post(x,z,H-F-.62);
 for(const z of [-gz,gz])box('timber',2*gx+.15,.30,.12,0,E-.17,z);
 for(const x of [-gx,gx])box('timber',.12,.30,2*gz-.15,x,E-.17,0);
 for(const z of [-1.78,1.78]){box('timber',3.71,.26,.12,0,H-.62,z);for(const x of [-1,1])box('timber',gx-1.86,.24,.10,x*(gx+1.86)/2-.0,E-.14,z)}
 for(const x of [-1.78,1.78]){box('timber',.12,.26,3.41,x,H-.62,0);for(const z of [-1,1])box('timber',.10,.24,gz-1.86,x,E-.14,z*(gz+1.86)/2)}
 // glazing on three sides, rendered north wall
 curtain({face:'S',at:gz,from:-gx+.08,to:gx-.08,y0:F,y1:E-.32,bays:5,door:{c:0,w:s.door,h:2.4},mat:'bronze'});
 curtain({face:'E',at:gx,from:-gz+.08,to:gz-.08,y0:F,y1:E-.32,bays:5,mat:'bronze'});
 curtain({face:'W',at:-gx,from:-gz+.08,to:gz-.08,y0:F,y1:E-.32,bays:5,mat:'bronze'});
 wall('board','N',-k+.14,-a,a,F,E-.02,.2);
 kit.slidingDoor(gz+.06,s.door,2.4,F,'bronze');
 // screens
 const zs=k-.14,y0=F+.02,y1=E-.16;
 const line=(from,to,pitch,place,gaps=[])=>{for(let t=from;t<=to;t+=pitch*(.82+.36*rnd())){if(gaps.some(([p,q])=>t>p&&t<q))continue;place(t)}};
 const stand=(x,z)=>{
  const r=.029+.017*rnd(),j=()=>(rnd()-.5)*.022;
  culm([x+j(),y0+.03,z+j()],[x+j(),y1+.015*rnd(),z+j()],r);
  instance('shoe',()=>new T.CylinderGeometry(1,1,1,12),'bronze',{x,y:y0+.045,z,scale:[r+.007,.09,r+.007],stage:'frame'});
  instance('shoe',()=>new T.CylinderGeometry(1,1,1,12),'bronze',{x,y:y1-.03,z,scale:[r+.005,.07,r+.005],stage:'frame'});
 };
 // denser at the corners, opening towards the entrance and the centre of each side
 for(const d of [-1,1]){
  line(a-2.5,a-.14,.098,x=>stand(d*x,zs));
  line(1.32,a-2.55,.175,x=>stand(d*x,zs));
  for(const e of [-1,1]){line(k-2.3,k-.3,.098,z=>stand(e*(a-.14),d*z));line(.05,k-2.35,.19,z=>stand(e*(a-.14),d*z))}
 }
 // entrance portal: heavy paired culms and a lintel
 for(const d of [-1,1])for(const e of [0,.12])culm([d*(1.16+e),y0,zs],[d*(1.16+e),y1,zs],.055);
 for(const y of [.95,2.55])for(const d of [-1,1]){
  culm([d*1.1,y+F,zs-.075],[d*(a-.1),y+F,zs-.075],.021);
  for(const e of [-1,1])culm([e*(a-.215),y+F,d*.02],[e*(a-.215),y+F,d*(k-.16)],.021);
 }
 // jute lashings where rails meet every sixth culm
 const lash=(x,y,z,q)=>instance('lash',()=>new T.TorusGeometry(.047,.007,6,14),'leather',{x,y,z,q,color:'#7b5b3c',stage:'wall'});
 const tipped=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,.25,0));
 for(const y of [.95,2.55])for(const d of [-1,1])for(let x=1.4;x<a-.2;x+=.72)for(const e of [0,.016])lash(d*x,y+F+e,zs-.03,tipped);
 for(const z of [zs]){box('bronze',2*a-.16,.05,.11,0,y1+.05,z);}
 for(const e of [-1,1])box('bronze',.11,.05,2*k-.4,e*(a-.14),y1+.05,0);
 for(const d of [-1,1]){box('bronze',a-1.2,.02,.1,d*(a+1.1)/2,F+.012,zs,{stage:'base'})}
 // brackets tie the head rail to the frame
 for(const x of px)box('steel',.05,.05,zs-gz,x,y1+.06,(zs+gz)/2);
 // roof: culms laid over the waterproof deck, the lattice ceiling below
 hipRoof(kit,{ox:a+.42,oz:k+.42,r:1.62,eave:E,top:H,cover(f,{at,inner}){
  for(let x=-f.half+.05;x<f.half;x+=.118){
   const d=inner(x);if(f.run-d<.25)continue;
   const r=.047+.010*rnd();
   culm(at(x,f.run+.07+.05*rnd(),r),at(x,d+.02,r),r,{stage:'roof',solid:false});
  }
 }});
 const c=1.62,ridge=(p,q)=>culm(p,q,.075,{stage:'roof',solid:false}),yE=E+.27,yT=H-.02;
 for(const i of [-1,1])for(const j of [-1,1])ridge([i*(a+.44),yE-.02,j*(k+.44)],[i*(c+.05),yT-.05,j*(c+.05)]);
 const yc=E-.40;
 for(let z=-gz+.15;z<gz;z+=.205){
  const spans=Math.abs(z)<1.95?[[-gx+.1,-1.95],[1.95,gx-.1]]:[[-gx+.1,0],[0,gx-.1]];
  for(const [p,q] of spans)culm([p,yc+rnd()*.01,z],[q,yc+rnd()*.01,z],.024+.006*rnd(),{stage:'roof'});
 }
 for(const x of [-4.1,-2.4,2.4,4.1])box('timber',.06,.09,2*gz-.2,x,yc+.085,0,{stage:'roof'});
 // court: living bamboo in gravel, two boulders
 for(let i=0;i<11;i++){
  const t=i*2.4,R=.28+.085*i,x=Math.cos(t)*R,z=Math.sin(t)*R,h=3.6+1.5*rnd(),lx=(rnd()-.5)*.35,lz=(rnd()-.5)*.35;
  culm([x,.02,z],[x+lx,h,z+lz],.020+.010*rnd(),{stage:'fit',palette:living});
  for(let j=0;j<9;j++){
   const u=.55+.45*j/8,w=.55+.4*rnd(),q=new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6));
   instance('spray',()=>{const p=new T.PlaneGeometry(1,1),n=p.attributes.normal;for(let i=0;i<4;i++)n.setXYZ(i,.2,.9,.3);p.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12).fill(1),3));return p},'leaf_bamboo',{x:x+lx*u+(rnd()-.5)*.5,y:h*u,z:z+lz*u+(rnd()-.5)*.5,q,scale:[w,w,w],stage:'fit'});
  }
 }
 for(const [x,z,r] of [[.95,.62,.25],[.62,.98,.16],[-1,-.5,.22]]){const r0=new T.IcosahedronGeometry(r,3),p=r0.attributes.position;for(let i=0;i<p.count;i++){const q=1+.13*Math.sin(p.getX(i)*17+p.getZ(i)*11)+.06*Math.sin(p.getY(i)*31);p.setXYZ(i,p.getX(i)*q*1.25,p.getY(i)*q*.72,p.getZ(i)*q)}r0.computeVertexNormals();mesh('concrete',r0,{x,y:.1,z,color:'#8b8880'})}
 // materials library on the north wall: shelves with cut culm samples
 for(let i=0;i<4;i++){
  const y=.62+i*.58;box('oak',8.6,.035,.34,-.2,y,-k+.42,{stage:'fit'});
  for(let j=0;j<8;j++)box('bronze',.008,.2,.3,-4.4+j*1.2,y-.11,-k+.41,{stage:'fit'});
  if(i<3)for(let n=0;n<22;n++){if(rnd()<.3)continue;const x=-4.3+n*.39,h=.14+.26*rnd(),r=.025+.022*rnd();culm([x,y+.02,-k+.42],[x,y+.02+h,-k+.42],r,{stage:'fit',cast:false})}
 }
 // bench: stone slab on timber trestles, aligned with the court
 box('slate',2.2,.07,.48,-3.3,F+.43,.6,{stage:'fit',bevel:.008});for(const d of [-1,1])box('timber',.1,.395,.4,-3.3+d*.78,F+.1975,.6,{stage:'fit',grain:1});
 // three paper lanterns with split-bamboo ribs
 for(const [x,z,y,r] of [[3.5,2.2,2.55,.30],[4.5,.9,2.35,.23],[2.9,-.9,2.72,.25]]){
  mesh('washi',new T.SphereGeometry(r,24,14).scale(1,.82,1),{x,y,z,stage:'fit',solid:false});
  for(let i=0;i<10;i++){const q=new T.TorusGeometry(r*1.012,.0035,4,28,Math.PI);q.rotateZ(-Math.PI/2);q.scale(1,.82,1);q.rotateY(i*Math.PI/5);mesh('timber',q,{x,y,z,stage:'fit',solid:false})}
  tube('steel',[x,y+r*.82,z],[x,E-.36,z],.004,{stage:'fit',sides:4,solid:false});
 }
 kit.group.userData.sign=[0,2.97,k-.02];
}
