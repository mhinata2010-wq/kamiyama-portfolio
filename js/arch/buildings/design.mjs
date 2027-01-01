import {table,chair,trackSpots,linearLight} from './parts.mjs';
// B-02. A quiet white room behind a tall steel and glass front; the vaulted roof plate
// floats past the glass on slender columns.
export const rise=x=>4.2+1.64*Math.sin((x+7)*Math.PI/28);
export function design(T,b,kit){
 const {box,slab,curtain,wall,tube,mesh,quad}=kit,s=b.site,a=s.width/2,k=s.depth/2,F=.15,gz=k-.35;
 const notchX=-4.5,notchZ=-4.5;
 slab('polished',-a+.02,notchX,notchZ,k,F,.2,[],{stage:'base'});slab('polished',notchX,a-.02,-k,k,F,.2,[],{stage:'base'});
 box('concrete',2*a+.9,.14,1.5,0,-.0,k+.72,{stage:'base'});
 // walls: 260 mm insulated concrete render, white inside
 const wallTop=x=>rise(x)-.03; // closes against the soffit (rise - 0.04)
 const skin=(face,at,from,to,openings=[],yTop=3.9)=>{const o=at>0?1:-1;wall('render',face,at-o*.06,from,to,F-.1,yTop,.12,openings);wall('white',face,at-o*.20,from,to,F,yTop,.14,openings)};
 const east={c:-2.9,w:.9,y0:F,y1:3.5};
 skin('E',a,-k,gz-.1,[east],wallTop(a));
 curtain({face:'E',at:a-.12,from:east.c-.45,to:east.c+.45,y0:F,y1:3.5,bays:1,mat:'aluminium'});
 skin('W',-a,notchZ,gz-3.9,[],wallTop(-a));
 curtain({face:'W',at:-a+.08,from:gz-3.9,to:gz-.03,y0:F,y1:wallTop(-a),bays:3,transoms:[2.7],mat:'aluminium',mull:[.05,.13]});
 wall('render','N',notchZ+.06,-a,notchX,F-.1,4.0,.12);wall('white','N',notchZ+.20,-a+.26,notchX,F,4.0,.14);
 wall('render','W',notchX+.06,-k,notchZ,F-.1,wallTop(notchX),.12);wall('white','W',notchX+.2,-k+.26,notchZ+.13,F,wallTop(notchX+.13),.14);
 skin('N',-k,notchX,a,[],3.3);
 // clerestory strip and curved gables follow the roof
 curtain({face:'N',at:-k+.12,from:notchX+.05,to:a-.26,y0:3.3,y1:4.25,bays:7,mat:'aluminium',mull:[.045,.12]});
 const gable=(z,from,to,y0,mat,t)=>{
  const sh=new T.Shape();sh.moveTo(from,y0);sh.lineTo(to,y0);for(let i=12;i>=0;i--){const x=from+(to-from)*i/12;sh.lineTo(x,wallTop(x))}sh.closePath();
  mesh(mat,new T.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false}),{z:z-t/2,stage:mat==='glass'?'glass':'wall'});
 };
 gable(-k+.06,notchX,a,4.25,'render',.12);gable(-k+.2,notchX+.02,a-.14,4.25,'white',.14);gable(notchZ+.12,-a,notchX,4.0,'render',.24);
 // south front: 7 bays, transom above the door, sloping clerestory units
 const T1=4.02;
 curtain({face:'S',at:gz,from:-a+.05,to:a-.05,y0:F,y1:T1,bays:7,transoms:[2.72],door:{c:0,w:s.door,h:2.4},mat:'aluminium',mull:[.05,.15]});
 const edges=[-a+.05,-4.975,-3.0,-1.2,1.2,3.0,4.975,a-.05];
 for(let i=0;i<edges.length-1;i++){
  const l=edges[i],r=edges[i+1];if(wallTop(l)-T1<.0&&wallTop(r)-T1<.1)continue;
  const sh=new T.Shape(),p=x=>Math.max(T1+.02,wallTop(x)-.05);sh.moveTo(l+.025,T1);sh.lineTo(r-.025,T1);for(let j=6;j>=0;j--){const x=l+.025+(r-l-.05)*j/6;sh.lineTo(x,p(x))}sh.closePath();
  mesh('glass',new T.ExtrudeGeometry(sh,{depth:.024,bevelEnabled:false}),{z:gz-.012,stage:'glass'});
  if(i)box('aluminium',.05,wallTop(l)-T1,.15,l,(wallTop(l)+T1)/2,gz,{stage:'glass'});
 }
 kit.slidingDoor(gz+.07,s.door,2.4,F,'aluminium');
 // roof: 160 mm vaulted panel, cedar soffit, thin metal edge
 const x0=-a-.35,x1=a+.35,zS=k+1.35,zN=-k-.25,n=30;
 const X=i=>x0+(x1-x0)*i/n,top=x=>rise(Math.min(a,Math.max(-a,x)))+.16-(x<-a?(-a-x)*.18:0);
 for(let i=0;i<n;i++){
  const l=X(i),r=X(i+1),u=top(l),v=top(r),north=r<=notchX+.24?notchZ-.08:zN;
  quad('zinc',[[l,u,zS],[r,v,zS],[r,v,north],[l,u,north]]);
  quad('cedar',[[l,u-.2,north],[r,v-.2,north],[r,v-.2,zS],[l,u-.2,zS]],{grainAlong:true,color:'#f6ece0'});
  box('zinc',.012,.034,zS-north,l,u+.015,(zS+north)/2,{stage:'roof',bevel:.002});
  const L=Math.hypot(r-l,v-u),t=Math.atan2(v-u,r-l);
  for(const z of [zS,north])box('bronze',L+.004,.225,.02,(l+r)/2,(u+v)/2-.095,z,{stage:'roof',tilt:t,bevel:0});
 }
 for(const [x,zn] of [[x0,notchZ-.08],[x1,zN]])box('bronze',.02,.225,zS-zn,x,top(x)-.095,(zS+zn)/2,{stage:'roof'});
 for(const [z,x,w] of [[notchZ-.08,0,0]])box('bronze',.02,.225,notchZ-.08-zN,notchX+.15,top(notchX)-.095,(notchZ-.08+zN)/2,{stage:'roof'});
 // steel: paired columns outside the glass, curved purlins expressed inside
 for(const x of [-6.6,-3,3,6.6]){
  const t=rise(x)-.05;tube('steel',[x,.07,k+1.0],[x,t,k+1.0],.045,{sides:16});box('steel',.2,.015,.2,x,.078,k+1.0,{stage:'base'});
  for(const i of [-1,1])for(const j of [-1,1])tube('galvanised',[x+i*.07,.08,k+1+j*.07],[x+i*.07,.11,k+1+j*.07],.009,{stage:'base',sides:6});
  box('steel',.10,.16,zS-.3+(x<notchX?-notchZ:k)-.3,x,t-.08,(zS-.3+(x<notchX?notchZ:-k)+.3)/2);
 }
 // freestanding display wall with a shadow gap at the floor
 box('white',8.4,3.05,.24,.9,F+.03+1.525,-2.7,{stage:'wall'});box('steel',8.3,.03,.18,.9,F+.015,-2.7,{stage:'wall'});
 trackSpots(kit,-3.0,4.8,3.55,-1.35,9);for(const x of [-2.8,.9,4.6])tube('steel',[x,3.55,-1.35],[x,rise(x)-.06,-1.35],.005,{stage:'fit',sides:4});
 trackSpots(kit,4.9,5.02,3.55,2.0,1);
 linearLight(kit,1.2,3.1,-4.4,9);
 // archive plan chests behind the wall
 for(let i=0;i<6;i++){const x=-2.6+i*1.3;box('oak',1.24,.84,.62,x,F+.46,-5.3,{stage:'fit'});for(let j=0;j<6;j++)box('bronze',.16,.012,.02,x,F+.14+j*.13,-4.98,{stage:'fit'})}
 // conversation table and chairs
 const tx=3.9,tz=2.5,ty=F;
 const prof=[[0,.700],[.80,.700],[.845,.712],[.85,.724],[.842,.736],[.82,.74],[0,.74]].map(p=>new T.Vector2(...p));
 {const g=new T.LatheGeometry(prof,56),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),p.getZ(i)+p.getY(i));mesh('walnut',g,{x:tx,y:ty,z:tz})}
 mesh('walnut',new T.CylinderGeometry(.21,.27,.70,36),{x:tx,y:ty+.35,z:tz});
 for(let i=0;i<4;i++){const t=.5+i*Math.PI/2;chair(T,kit,tx+Math.sin(t)*1.08,tz+Math.cos(t)*1.08,F,t+Math.PI)}
 // glass display shelves against the west light
 for(let j=0;j<4;j++){box('oak',.32,.022,3.5,-6.45,F+.617+j*.55,3.65,{stage:'fit'});}
 for(const z of [2.0,3.65,5.3])tube('galvanised',[-6.45,F,z],[-6.45,F+2.45,z],.009,{stage:'fit',sides:8});
 const forms=[()=>new T.IcosahedronGeometry(.09,0),()=>new T.TorusGeometry(.075,.022,10,24),()=>new T.ConeGeometry(.07,.17,24),()=>new T.SphereGeometry(.075,20,14),()=>new T.BoxGeometry(.13,.13,.13),()=>new T.CylinderGeometry(.05,.05,.16,24)];
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){const g=forms[(i*2+j*3)%6]();g.computeBoundingBox();mesh(['paper','timber','bronze','white'][(i+j)%4],g,{x:-6.45,y:F+.628+j*.55-g.boundingBox.min.y,z:2.25+i*.56,rot:i})}
 // hanging curtain of the Shihotei shop front, kept at the entrance
 for(const x of [-.9,-.3,.3,.9])box('paint',.575,.32,.006,x,2.36+F,gz+.17,{stage:'fit',color:'#8b4a46',solid:false});
 tube('timber',[-1.3,2.54+F,gz+.17],[1.3,2.54+F,gz+.17],.014,{stage:'fit',solid:false});
 kit.group.userData.sign=[0,3.1,gz+.12];
}
