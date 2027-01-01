import {table,chair,linearLight} from './parts.mjs';
// B-04. Three workshop floors in a board-marked concrete frame, 3.3 m floor to floor.
export function skills(T,b,kit){
 const {box,slab,curtain,wall,tube,stair,railing,quad}=kit,s=b.site,a=s.width/2,k=s.depth/2,E=s.eave,H=s.height,F=.15,P=3.3,c=.45;
 slab('polished',-a,a,-k,k,F,.2,[],{stage:'base'});
 const core=[1.9,4.35,-4.3,-1.5];
 for(let i=1;i<=3;i++){
  const y=F+i*P;
  slab('concrete',-a+.1,a-.1,-k+.1,k-.1,y,.24,i<3?[core]:[],{stage:'slab'});
  // edge beams return around the frame
  for(const d of [-1,1]){box('board',2*a-2*c,.42,.3,0,y-.21,d*(k-.15),{stage:'slab'});box('board',.3,.42,2*k-2*c,d*(a-.15),y-.21,0,{stage:'slab'})}
 }
 for(const i of [-1,1])for(const j of [-1,1])box('board',c,E-F,c,i*(a-c/2),F+(E-F)/2,j*(k-c/2),{bevel:.02});
 for(const i of [-1,1]){box('board',.3,E-F,.34,i*(a-.15),F+(E-F)/2,0,{bevel:.015});}
 // two mid piers on the front leave the entrance bay clear
 for(const i of [-1,1])box('board',.3,E-F,.34,i*1.72,F+(E-F)/2,k-.17,{bevel:.015});
 for(let n=0;n<3;n++){
  const y0=F+n*P,y1=y0+P-.42,g=k-.42;
  for(const [l,r,bays] of [[-a+c,-1.87,2],[-1.57,1.57,2],[1.87,a-c,2]]){
   const mid=l<0&&r>0;
   curtain({face:'S',at:g,from:l,to:r,y0,y1,bays:mid?3:bays,transoms:mid&&!n?[]:[y0+.95],level:n+1,...(mid&&!n?{door:{c:0,w:s.door,h:2.4}}:{}),mat:'bronze'});
  }
  for(const [face,at] of [['E',a-.42],['W',-a+.42]])for(const [l,r] of [[-k+c,-.17],[.17,k-c]]){
   if(face==='E'&&l<0){wall('board','E',a-.2,l,r,y0,y1,.2,n?[{c:-3.3,w:1,y0,y1:y0+2.2}]:[]);if(n)box('bronze',.05,2.16,.96,a-.2,y0+1.08,-3.3,{stage:'fit'});continue}
   curtain({face,at,from:l,to:r,y0,y1,bays:4,transoms:[y0+.95],level:n+1,mat:'bronze'});
   // vertical cedar fins, closer on the west
   const q=face==='W'?.24:.36;for(let z=l+.12;z<r;z+=q)box('cedar',.19,y1-y0-.06,.032,at<0?-a+.13:a-.13,(y0+y1)/2,z,{stage:'wall',grain:1,color:'#e9ddcf'});
   for(const y of [y0+.1,y1-.1])box('bronze',.05,.03,r-l,at<0?-a+.13:a-.13,y,(l+r)/2,{stage:'wall'});
  }
  wall('board','N',-k+.24,-a+c,a-c,y0,y1,.2,[{c:-2.4,w:2.6,y0:y0+1.0,y1:y0+2.3}]);
  curtain({face:'N',at:-k+.24,from:-3.7,to:-1.1,y0:y0+1,y1:y0+2.3,bays:2,level:n+1,mat:'bronze'});
 }
 kit.slidingDoor(k-.34,s.door,2.4,F,'bronze');
 // dog-leg core stair
 for(let n=0;n<2;n++){const y=F+n*P,m=y+P/2;stair({x:2.5,z0:-1.55,z1:-3.35,y0:y,y1:m,width:1.05,tread:'oak',rail:[1]});box('steel',2.4,.06,.9,3.12,m-.03,-3.82,{stage:'slab'});stair({x:3.72,z0:-3.35,z1:-1.55,y0:m,y1:y+P,width:1.05,tread:'oak',rail:[-1]});railing([[core[0],-4.2],[core[0],-1.5],[3.1,-1.5]],y+P)}
 // parapet, paving and a roof workshop pavilion under a slim canopy reaching 11.4 m
 for(const d of [-1,1]){box('board',2*a,.5,.18,0,E+.16,d*(k-.09),{stage:'roof'});box('board',.18,.5,2*k-.36,d*(a-.09),E+.16,0,{stage:'roof'});box('zinc',2*a+.04,.03,.24,0,E+.425,d*(k-.09),{stage:'roof'});box('zinc',.24,.03,2*k-.3,d*(a-.09),E+.425,0,{stage:'roof'})}
 box('deck',2*a-.5,.05,2*k-.5,0,E+.03,0,{stage:'roof'});
 const top=H;box('bronze',6.4,.12,4.6,.9,top-.06,-1.9,{stage:'roof'});quad('cedar',[[-2.25,top-.125,-4.15],[4.05,top-.125,-4.15],[4.05,top-.125,.35],[-2.25,top-.125,.35]]);
 for(const x of [-2.1,.9,3.9])for(const z of [-4,.2])tube('steel',[x,E,z],[x,top-.12,z],.035,{stage:'roof',sides:12});
 box('board',2.6,top-E-.12,2.9,3.05-.35,(top+E-.12)/2,-2.75,{stage:'roof'});
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)box('panel',1.1,.035,1.7,-3.6+i*1.16,E+.26,1.6+j*1.85,{stage:'roof',lean:.17});
 for(const x of [-3.9,1.6]){box('bronze',.9,.5,.9,x,E+.3,x<0?-3.9:4,{stage:'roof'})}
 // external service stair on the east side
 const xs=a+.6;
 for(let n=0;n<2;n++){const y=F+n*P,d=n?-1:1;stair({x:xs,z0:d*2.7-.0,z1:-d*2.6,y0:n?y:.05,y1:y+P,width:1.0});box('galvanised',1.05,.05,1.5,xs,y+P-.025,-d*3.35,{stage:'slab'});railing([[xs+.5,-d*2.6],[xs+.5,-d*4.08],[xs-.5,-d*4.08]],y+P)}
 box('galvanised',.5,.05,1.1,a,F+P-.025,-3.3,{stage:'slab'});
 for(const z of [-4,-2.65,2.65,4])box('steel',.1,F+2*P-.05,.1,xs+.44,(F+2*P-.05)/2,z);
 // ground floor: demonstration wall; above: studio benches
 box('white',6.4,2.75,.18,-.9,F+.03+1.375,-1.35,{stage:'wall'});box('steel',6.3,.03,.12,-.9,F+.015,-1.35,{stage:'wall'});
 linearLight(kit,-.9,2.75,-.35,5.6);
 table(kit,-3.2,2.5,F,{w:1.9,d:.9});chair(T,kit,-3.2,1.75,F,0,'oak');
 for(let n=1;n<3;n++){const y=F+n*P;for(const x of [-2.9,1.1])for(const z of [1,3]){table(kit,x,z,y,{w:2.3,d:.9});chair(T,kit,x-.4,z-.75,y,0,'oak');linearLight(kit,x,y+2.25,z,2);box(n>1?'timber':'steel',.5,.3,.05,x+.3,y+.92,z,{stage:'fit'})}
  for(let j=0;j<4;j++)box('oak',2.6,.03,.3,-3.1,y+.45+j*.5,-1.6,{stage:'fit'});for(const x of [-4.4,-1.8])box('steel',.03,2.1,.3,x,y+1.05,-1.6,{stage:'fit'});for(let j=0;j<4;j++)for(let i=0;i<9;i++)if(kit.rnd()>.3)box(['paint','timber','bronze'][i%3],.16,.12+.2*kit.rnd(),.2,-4.2+i*.27,y+.465+j*.5+.1,-1.6,{stage:'fit'})}
 kit.group.userData.sign=[0,2.87,k-.34];
}
