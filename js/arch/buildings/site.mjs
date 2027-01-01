import {stack} from './parts.mjs';
import {plots} from '../../campus.mjs';
// C-01. The four plots show four construction stages as spatial types. They do not claim a
// completion percentage for any project; the boards carry only the status on record.
export function constructionSite(T,b,kit){
 const {box,tube,hbeam,slab,mesh,rnd}=kit,s=b.site,a=s.width/2,k=s.depth/2;
 const at=name=>plots.find(p=>p.name===name);
 box('gravel',2*a,.06,2*k,0,-.005,0,{stage:'base'});
 // steel hoarding: profiled sheets on posts, gate to the south
 const panel=(x0,z0,x1,z1,h=1.34)=>{
  const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.5),X=Math.abs(x1-x0)>.01;
  for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;box('paint',X?L/n-.012:.018,h,X?.018:L/n-.012,x,h/2+.05,z,{stage:'frame',color:'#e4e3de'});box('paint',X?.09:.03,h,X?.03:.09,x,h/2+.05,z,{stage:'frame',color:'#dcdbd5'})}
  for(let i=0;i<=n/4;i++){const t=i/(n/4);tube('galvanised',[x0+(x1-x0)*t,0,z0+(z1-z0)*t],[x0+(x1-x0)*t,h+.12,z0+(z1-z0)*t],.024,{sides:8})}
 };
 panel(-a+.06,-k+.06,a-.06,-k+.06);panel(-a+.06,-k+.1,-a+.06,k-.1);panel(a-.06,-k+.1,a-.06,k-.1);panel(-a+.1,k-.06,-2.2,k-.06);panel(2.2,k-.06,a-.1,k-.06);
 for(const d of [-1,1])hbeam('steel','y',3,.15,.15,d*2.1,1.5,k-.1,{tw:.008,tf:.012});box('timber',4.5,.5,.06,0,2.72,k-.1,{stage:'frame'});
 // stage 1, batter boards and string lines (P-04)
 {const {x,z}=at('P-04');
  box('soil',6.4,.05,5,x,.035,z,{stage:'base'});
  for(const i of [-1,1])for(const j of [-1,1]){const X=x+i*2.7,Z=z+j*2.0;for(const [p,q] of [[0,0],[-i*.8,0],[0,-j*.8]])box('timber',.045,.75,.045,X+p,.37,Z+q,{grain:1});box('timber',.85,.09,.02,X-i*.4,.62,Z+j*.03);box('timber',.02,.09,.85,X+i*.03,.62,Z-j*.4)}
  for(const d of [-1,1]){tube('paint',[x-2.9,.68,z+d*1.7],[x+2.9,.68,z+d*1.7],.004,{color:'#d9c05a',sides:4});tube('paint',[x+d*2.4,.69,z-2.2],[x+d*2.4,.69,z+2.2],.004,{color:'#d9c05a',sides:4})}
  // excavated spoil
  const g=new T.ConeGeometry(.95,.62,26,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=1+.16*Math.sin(p.getX(i)*6+p.getZ(i)*4);p.setXYZ(i,p.getX(i)*q,p.getY(i)*(1-.18*Math.cos(p.getX(i)*3)),p.getZ(i)*q)}g.computeVertexNormals();mesh('soil',g,{x:x-.6,y:.3,z:z+.1,stage:'base'});}
 // stage 2, footing formwork with reinforcement (P-03)
 {const {x,z}=at('P-03');
  box('concrete',6,.1,4.7,x,.06,z,{stage:'base'});
  const ring=(w,d,h,t,y,m)=>{for(const j of [-1,1]){box(m,w,h,t,x,y+h/2,z+j*(d-t)/2,{stage:'base'});box(m,t,h,d-2*t,x+j*(w-t)/2,y+h/2,z,{stage:'base'})}};
  ring(5.4,4.1,.5,.2,.11,'concrete');box('timber',5.5,.42,.018,x,.32,z+2.07,{stage:'frame'});box('timber',5.5,.42,.018,x,.32,z-2.07,{stage:'frame'});
  for(let i=0;i<22;i++){const X=x-2.55+i*.243;for(const d of [-1,1])tube('bronze',[X,.3,z+d*1.95],[X,1.15,z+d*1.95],.008,{color:'#b0714c',sides:5})}
  for(let i=0;i<15;i++){const Z=z-1.7+i*.243;for(const d of [-1,1])tube('bronze',[x+d*2.6,.3,Z],[x+d*2.6,1.15,Z],.008,{color:'#b0714c',sides:5})}
  for(const y of [.72,1.0])for(const d of [-1,1]){tube('bronze',[x-2.6,y,z+d*1.95],[x+2.6,y,z+d*1.95],.007,{color:'#a5694a',sides:5});tube('bronze',[x+d*2.6,y,z-1.95],[x+d*2.6,y,z+1.95],.007,{color:'#a5694a',sides:5})}
  for(let i=0;i<20;i++)tube('bronze',[x-2.4+i*.25,.17,z-1.8],[x-2.4+i*.25,.17,z+1.8],.007,{color:'#a5694a',sides:5});for(let i=0;i<14;i++)tube('bronze',[x-2.45,.185,z-1.7+i*.26],[x+2.45,.185,z-1.7+i*.26],.007,{color:'#a5694a',sides:5});}
 // stage 3, steel frame and first deck with access scaffold (CUTTING)
 {const {x,z}=at('CUTTING'),w=5.2,d=4.0,h1=3.0,h2=5.8;
  box('concrete',w+.5,.14,d+.5,x,.09,z,{stage:'base'});
  for(const i of [-1,0,1])for(const j of [-1,1]){const X=x+i*w/2,Z=z+j*d/2,top=i===1&&j===1?h1:h2;hbeam('steel','y',top-.17,.2,.2,X,.17+(top-.17)/2,Z,{tw:.008,tf:.012});box('galvanised',.32,.02,.32,X,.17,Z,{stage:'base'})}
  for(const y of [h1,h2]){for(const j of [-1,1])hbeam('steel','x',y===h2&&j===1?w/2:w,.25,.125,y===h2&&j===1?x-w/4:x,y-.125,z+j*d/2,{tw:.006,tf:.009});for(const i of y===h2?[-1,0]:[-1,0,1])hbeam('steel','z',d-.2,.25,.125,x+i*w/2,y-.125,z,{tw:.006,tf:.009})}
  for(let i=0;i<9;i++)if(i!==7)box('galvanised',w/9-.01,.05,d,x-w/2+w/9*(i+.5),h1+.025,z,{stage:'slab'});
  for(const e of [-1])tube('galvanised',[x-w/2,.3,z+d/2],[x,h1-.2,z+d/2],.014),tube('galvanised',[x,.3,z+d/2],[x-w/2,h1-.2,z+d/2],.014);
  scaffold(x-w/2-.95,x+w/2+.6,z-d/2-.95,3,1.8);
 }
 function scaffold(x0,x1,z0,levels,lift){
  const n=4,dx=(x1-x0)/n,o={sides:7,stage:'wall'};
  for(let i=0;i<=n;i++)for(const d of [0,.7])tube('galvanised',[x0+i*dx,.05,z0+d],[x0+i*dx,levels*lift+1.0,z0+d],.0243,o);
  for(let l=1;l<=levels;l++){
   const y=l*lift;
   for(const d of [0,.7])tube('galvanised',[x0,y-.05,z0+d],[x1,y-.05,z0+d],.0243,o);
   for(let i=0;i<=n;i++)tube('galvanised',[x0+i*dx,y-.05,z0],[x0+i*dx,y-.05,z0+.7],.021,o);
   for(const q of [.5,.95])tube('galvanised',[x0,y+q,z0],[x1,y+q,z0],.021,o);
   for(let i=0;i<n;i++)for(const e of [.2,.5])box('deck',dx-.03,.035,.27,x0+(i+.5)*dx,y,z0+e,{stage:'wall'});
   tube('galvanised',[x0+(l%2?0:dx),y-lift+.05,z0],[x0+(l%2?dx:0),y-.05,z0],.018,o);tube('galvanised',[x1-(l%2?0:dx),y-lift+.05,z0],[x1-(l%2?dx:0),y-.05,z0],.018,o);
  }
 }
 // stage 4, timber frame being closed with boards and glass (KidsSafe)
 {const {x,z}=at('KidsSafe'),w=5.0,d=4.0,h=2.8;
  box('concrete',w+.3,.16,d+.3,x,.10,z,{stage:'base'});
  for(let i=0;i<12;i++)for(const j of [-1,1]){const X=x-w/2+w*i/11;if(j>0&&i>4&&i<8)continue;box('timber',.045,h,.12,X,.18+h/2,z+j*d/2,{grain:1})}
  for(let i=1;i<9;i++)for(const j of [-1,1])box('timber',.12,h,.045,x+j*w/2,.18+h/2,z-d/2+d*i/9,{grain:1});
  for(const j of [-1,1])for(const y of [.205,h+.16]){box('timber',w+.1,.045,.12,x,y,z+j*d/2);box('timber',.12,.045,d,x+j*w/2,y,z)}
  for(let i=0;i<7;i++){const X=x-w/2+.1+(w-.2)*i/6;for(const j of [-1,1])box('timber',.05,.18,Math.hypot(d/2+.35,1.05),X,h+.18+.52,z+j*(d/4+.17),{lean:j*Math.atan(1.05/(d/2+.35)),stage:'roof'})}
  box('timber',w+.1,.24,.06,x,h+1.3,z,{stage:'roof'});
  for(let i=0;i<9;i++)box('cedar',w+.1,.14,.022,x,.27+i*.146,z-d/2-.075,{stage:'wall'});
  for(let i=0;i<5;i++)box('cedar',.022,.14,d+.1,x+w/2+.075,.27+i*.146,z,{stage:'wall'});
  box('glass',1.5,1.9,.02,x-1.55,1.35,z+d/2-.02,{stage:'glass',bevel:0});}
 // project boards
 kit.group.userData.boards=plots.map(p=>({x:p.x,y:1.12,z:p.z+2.72,text:p.name,note:p.state==='Planning'?'PLANNING':p.state==='Idea'?'IDEA':'IN DEVELOPMENT'}));
 for(const p of plots)for(const d of [-1,1])box('timber',.05,1.32,.05,p.x+d*.55,.66,p.z+2.67,{grain:1});
 // site office and materials
 const hx=-a+1.55,hz=-k+1.5;
 // mobile tower crane with a lattice mast and jib, 10 m to the top chord
 const cx=.15,cz=-.1,cr='#d8cfb4',o={sides:6,color:cr};box('concrete',1.7,.35,1.7,cx,.2,cz,{stage:'base'});
 const mast=8.7,w=.42;for(const i of [-1,1])for(const j of [-1,1])tube('paint',[cx+i*w/2,.35,cz+j*w/2],[cx+i*w/2,mast,cz+j*w/2],.024,o);
 for(let i=0;i<14;i++){const y=.45+i*.585,e=i%2?1:-1;for(const d of [-1,1]){tube('paint',[cx-e*w/2,y,cz+d*w/2],[cx+e*w/2,y+.585,cz+d*w/2],.012,{...o,sides:5});tube('paint',[cx+d*w/2,y,cz-e*w/2],[cx+d*w/2,y+.585,cz+e*w/2],.012,{...o,sides:5})}}
 box('paint',.75,.3,.75,cx,mast+.1,cz,{color:cr});box('paint',.62,.8,.7,cx+.1,mast-.35,cz+.62,{color:'#e7e5dd'});box('glass',.5,.42,.02,cx+.1,mast-.28,cz+.985,{stage:'glass',bevel:0});
 const jy=mast+.35,jib=(x0,x1)=>{for(const d of [-1,1])tube('paint',[x0,jy,cz+d*.24],[x1,jy,cz+d*.24],.02,o);tube('paint',[x0,jy+.5,cz],[x1,jy+.42,cz],.022,o);const n=Math.round(Math.abs(x1-x0)/.55);for(let i=0;i<n;i++){const p=x0+(x1-x0)*i/n,q=x0+(x1-x0)*(i+.5)/n,r=x0+(x1-x0)*(i+1)/n;for(const d of [-1,1]){tube('paint',[p,jy,cz+d*.24],[q,jy+.46,cz],.010,{...o,sides:4});tube('paint',[q,jy+.46,cz],[r,jy,cz+d*.24],.010,{...o,sides:4})}}};
 jib(cx+.3,cx+7.3);jib(cx-.3,cx-3.4);for(let i=0;i<3;i++)box('concrete',.3,.85,.5,cx-3.2+i*.33,jy-.35,cz);
 tube('steel',[cx,mast,cz],[cx,9.97,cz],.04,{});tube('steel',[cx,9.95,cz],[cx+5.4,jy+.45,cz],.008,{sides:4});tube('steel',[cx,9.95,cz],[cx-3,jy+.5,cz],.008,{sides:4});
 tube('steel',[cx+5,jy,cz],[cx+5,4.6,cz],.006,{sides:4});box('steel',.14,.3,.1,cx+5,4.5,cz);
 stack(kit,-.4,5.0,.03,{w:2.4,rows:5,cols:4,stage:'frame'});
 stack(kit,6.5,.1,.03,{w:1.6,rows:3,cols:3,mat:'timber',stage:'frame'});
 for(let i=0;i<9;i++)tube('bronze',[-7.5,.1+.03*Math.floor(i/5),-.35+.05*(i%5)],[-4,.1+.03*Math.floor(i/5),-.35+.05*(i%5)],.013,{color:'#a5694a',sides:5});
 // mesh fence of stacked blocks on a pallet
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let n=0;n<2;n++)if(j<3||i<2)box('concrete',.39,.19,.19,7.1,.16+j*.195,1.2+i*.2+n*0,{stage:'frame',color:'#c9c6bf'});
 kit.group.userData.sign=[0,2.72,k-.06];
}
