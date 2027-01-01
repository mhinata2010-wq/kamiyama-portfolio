import {table,chair,linearLight} from './parts.mjs';
// B-03. Exposed H-section frame on a 4.57 x 4.85 m grid, composite slabs and a glass line
// set back from the steel. Roof 250 mm with a 900 mm projection.
export function fieldnote(T,b,kit){
 const {box,slab,curtain,wall,tube,hbeam,stair,railing,quad}=kit,s=b.site,a=s.width/2,k=s.depth/2,E=s.eave,H=s.height,F=.15,F2=3.75,gz=k-.55,gx=a-.55;
 slab('polished',-a,a,-k,k,F,.2,[],{stage:'base'});
 const cols=[-a+.15,-2.28,2.28,a-.15],rows=[-k+.15,0,k-.15],roof=E-.25;
 for(const x of cols)for(const z of rows){
  if(Math.abs(x)<3&&z===0)continue;
  hbeam('steel','y',roof-F,.3,.3,x,F+(roof-F)/2,z,{tw:.014,tf:.022});
  box('steel',.42,.03,.42,x,F+.015,z,{stage:'base'});
  for(const i of [-1,1])for(const j of [-1,1])tube('galvanised',[x+i*.16,F+.03,z+j*.16],[x+i*.16,F+.075,z+j*.16],.014,{stage:'base',sides:6});
  // end plates and bolt groups at the beam connections
  for(const y of [F2-.38,roof-.19])for(const j of [-1,1])if(Math.abs(z+j*.17)<k){box('steel',.22,.36,.016,x,y,z+j*.162,{stage:'slab'});for(const u of [-.07,.07])for(const v of [-.11,0,.11])tube('galvanised',[x+u,y+v,z+j*.165],[x+u,y+v,z+j*.187],.012,{stage:'slab',sides:6})}
 }
 for(const top of [F2-.2,roof]){
  for(const z of rows)hbeam('steel','x',2*a-.6,.36,.18,0,top-.18,z);
  for(const x of cols)for(const d of [-1,1])hbeam('steel','z',k-.5,.36,.18,x,top-.18,d*k/2);
  for(let x=-5.3;x<5.9;x+=1.52)if(!cols.some(c=>Math.abs(c-x)<.4))for(const d of [-1,1])if(!(top<5&&x>3.6&&x<6.2))hbeam('steel','z',k-.4,.2,.1,x,top-.1,d*k/2,{tw:.008,tf:.011});
 }
 const stairX=5.15,hole=[stairX-.65,stairX+.65,-3.1,2.3];
 slab('concrete',-a+.3,a-.3,-k+.3,k-.3,F2,.2,[hole],{stage:'slab'});
 stair({x:stairX,z0:2.2,z1:-3.05,y0:F,y1:F2,width:1.15});
 railing([[hole[0]-.05,-3.1],[hole[0]-.05,2.35],[hole[1],2.35]],F2);
 // glass
 curtain({face:'S',at:gz,from:-gx,to:gx,y0:F,y1:F2-.2,bays:9,transoms:[2.62],door:{c:0,w:s.door,h:2.4}});
 curtain({face:'S',at:gz,from:-gx,to:gx,y0:F2,y1:roof-.02,bays:9,transoms:[F2+1.05],level:2});
 for(const [face,at] of [['E',gx],['W',-gx]]){
  const door=face==='E';
  curtain({face,at,from:-gz+2.5,to:gz-.03,y0:F,y1:F2-.2,bays:5,transoms:[2.62]});
  curtain({face,at,from:-gz+2.5,to:gz-.03,y0:F2,y1:roof-.02,bays:5,transoms:[F2+1.05],level:2});
  wall('board',face,at,-gz,-gz+2.5,F,roof,.22,door?[{c:-gz+1.25,w:1,y0:F2,y1:F2+2.2}]:[]);
  if(door){box('steel',.06,2.15,.96,at,F2+1.08,-gz+1.25,{stage:'fit'});tube('galvanised',[at+.06,F2+1,-gz+1.6],[at+.06,F2+1.25,-gz+1.6],.011,{stage:'fit'})}
 }
 wall('board','N',-gz,-gx-.11,gx+.11,F,roof,.24,[{c:-2.9,w:3.2,y0:F2+.95,y1:F2+2.5},{c:2.9,w:3.2,y0:F2+.95,y1:F2+2.5}]);
 for(const c of [-2.9,2.9])curtain({face:'N',at:-gz,from:c-1.6,to:c+1.6,y0:F2+.95,y1:F2+2.5,bays:2,level:2});
 kit.slidingDoor(gz+.07,s.door,2.4,F);
 // slab edge channel and planted ledge line
 for(const z of [-1,1])box('steel',2*a-.6,.24,.02,0,F2-.11,z*(k-.3),{stage:'slab'});
 for(const x of [-1,1])box('steel',.02,.24,2*k-.6,x*(a-.3),F2-.11,0,{stage:'slab'});
 // horizontal sun blades on the upper west and east glass
 for(const x of [-1,1])for(let i=0;i<7;i++)box('aluminium',.16,.022,2*gz-2.6,x*(a-.18),F2+1.25+i*.28,1.25,{stage:'wall',tilt:x*-.18});
 // roof plate
 const ox=a+.55,oz=k+.9,R=E;
 box('membrane',2*ox-.1,.04,2*oz-.1,0,R-.03,0,{stage:'roof'});
 quad('cedar',[[-ox+.05,R-.25,-oz+.05],[ox-.05,R-.25,-oz+.05],[ox-.05,R-.25,oz-.05],[-ox+.05,R-.25,oz-.05]]);
 for(const z of [-1,1])box('steel',2*ox,.27,.03,0,R-.125,z*oz,{stage:'roof'});for(const x of [-1,1])box('steel',.03,.27,2*oz,x*ox,R-.125,0,{stage:'roof'});
 // photovoltaics on ballasted frames and a louvred plant enclosure reaching 8.4 m
 for(let j=0;j<2;j++)for(let i=0;i<7;i++){const x=-5.4+i*1.16,z=1.0+j*2.2;box('panel',1.10,.035,1.75,x,R+.24,z,{stage:'roof',lean:.17});for(const d of [-1,1])box('aluminium',.03,.036,1.75,x+d*.545,R+.242,z,{stage:'roof',lean:.17});box('concrete',.9,.08,.3,x,R+.03,z+.75,{stage:'roof'});box('galvanised',.04,.28,.04,x,R+.16,z-.72,{stage:'roof'})}
 const px=3.2,pz=-2.6,pw=4.6,pd=2.6;
 for(let i=0;i<9;i++){const y=R+.1+i*.108;for(const d of [-1,1]){box('aluminium',pw,.02,.09,px,y,pz+d*pd/2,{stage:'roof',lean:d*.5});box('aluminium',.09,.02,pd,px+d*pw/2,y,pz,{stage:'roof',tilt:-d*.5})}}
 for(const i of [-1,1])for(const j of [-1,1])box('steel',.07,H-R,.07,px+i*pw/2,(H+R)/2,pz+j*pd/2,{stage:'roof'});
 for(const i of [-1,1])box('galvanised',1.5,.72,1.5,px+i*1.05,R+.4,pz,{stage:'roof'});
 // east service stair (site condition kept from the surveyed model)
 const xs=a+.58,t2=F2;
 stair({x:xs,z0:3.9,z1:-2.2,y0:.05,y1:t2,width:1.0});box('galvanised',1.05,.05,2.2,xs,t2-.025,-3.25,{stage:'slab'});box('galvanised',.55,.05,1.1,a-.0,t2-.025,-3.2,{stage:'slab'});
 railing([[xs+.5,-2.2],[xs+.5,-4.32],[xs-.5,-4.32]],t2);for(const z of [-4.25,-2.3])hbeam('steel','y',t2-.05,.1,.1,xs+.44,(t2-.05)/2,z,{tw:.007,tf:.01});
 // project room: pin-up wall, drawing tables, pendants
 box('timber',6.6,2.75,.14,-.1,F+.03+1.375,-2.0,{stage:'wall',color:'#fffaf0'});for(const x of [-3.3,3.1])box('steel',.05,2.95,.16,x,F+1.475,-2.0,{stage:'wall'});
 table(kit,-4.7,1.2,F,{w:2.2,d:1.0});table(kit,-4.7,-1.9,F,{w:2.2,d:1.0});
 for(const z of [1.2,-1.9]){chair(T,kit,-5.1,z+.85,F,Math.PI,'oak');chair(T,kit,-4.2,z+.85,F,Math.PI,'oak');box('paper',.84,.004,.59,-4.9,F+.744,z,{stage:'fit',rot:.08,bevel:0});linearLight(kit,-4.7,2.45,z,1.8);for(const d of [-1,1])tube('steel',[-4.7+d*.8,2.47,z],[-4.7+d*.8,F2-.25,z],.003,{stage:'fit',sides:4})}
 for(let i=0;i<5;i++)tube('paper',[-5.4,F+.79,1.0+i*.08],[-4.7,F+.79,1.02+i*.08],.022,{stage:'fit'});
 linearLight(kit,.2,2.9,-.9,5.4);for(const d of [-2.4,2.8])tube('steel',[d,2.92,-.9],[d,F2-.25,-.9],.003,{stage:'fit',sides:4});
 for(const x of [-4.2,-.6])for(const z of [-2,1.4]){table(kit,x,z,F2,{w:2.4,d:.9});chair(T,kit,x,z+.8,F2,Math.PI,'oak');box('steel',.62,.38,.03,x,F2+1.0,z-.1,{stage:'fit'});box('steel',.05,.14,.05,x,F2+.8,z-.12,{stage:'fit'});linearLight(kit,x,F2+2.35,z,2);}
 for(let j=0;j<4;j++)box('steel',3.2,.03,.34,-3.9,F+.4+j*.6,-gz+.36,{stage:'fit'});
 for(let j=0;j<4;j++)for(let i=0;i<24;i++)if(kit.rnd()>.25)box('paint',.03+.05*kit.rnd(),.24+.07*kit.rnd(),.23,-5.35+i*.125,F+.55+j*.6,-gz+.36,{stage:'fit',color:['#e6e2d8','#9b9a95','#6d6a64','#c7bfb0'][i%4]});
 kit.group.userData.sign=[0,2.91,gz+.10];
}
