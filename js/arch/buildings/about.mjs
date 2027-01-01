import {hipRoof,standingSeams,table,chair} from './parts.mjs';
// B-05. Charred-cedar house around an open court with one tree.
export function about(T,b,kit,{tree}={}){
 const {box,slab,curtain,wall,mesh}=kit,s=b.site,a=s.width/2,k=s.depth/2,E=s.eave,H=s.height,F=.15,r=1.5,g=k-.55;
 slab('polished',-a,a,-k,k,F,.2,[[-r,r,-r,r]],{stage:'base'});
 box('soil',2*r,.06,2*r,0,.02,0,{stage:'base'});
 for(const d of [-1,1]){box('bronze',2*r,.16,.02,0,.09,d*(r-.01),{stage:'base'});box('bronze',.02,.16,2*r,d*(r-.01),.09,0,{stage:'base'})}
 const clad=(face,at,from,to,open=[])=>{const o=at>0?1:-1;wall('charred',face,at-o*.03,from,to,F-.04,E+.02,.05,open,{grain:1});wall('white',face,at-o*.14,from,to,F,E,.17,open)};
 clad('W',-a+.3,-k+.3,g,[{c:-2.7,w:1.6,y0:F+.8,y1:F+2.2}]);clad('E',a-.3,-k+.3,g,[{c:-1,w:3.4,y0:F,y1:F+2.6}]);clad('N',-k+.3,-a+.3,a-.3,[{c:0,w:3.2,y0:F,y1:F+2.6}]);
 curtain({face:'W',at:-a+.4,from:-3.5,to:-1.9,y0:F+.8,y1:F+2.2,bays:1,mat:'bronze'});
 curtain({face:'E',at:a-.4,from:-2.7,to:.7,y0:F,y1:F+2.6,bays:3,mat:'bronze'});
 curtain({face:'N',at:-k+.4,from:-1.6,to:1.6,y0:F,y1:F+2.6,bays:3,mat:'bronze'});
 curtain({face:'S',at:g-.06,from:-a+.56,to:a-.56,y0:F,y1:E-.28,bays:7,door:{c:0,w:s.door,h:2.4},mat:'bronze'});
 kit.slidingDoor(g+.01,s.door,2.4,F,'bronze');
 box('timber',2*a-.6,.28,.15,0,E-.13,g-.06);
 const post=(x,z,h)=>{box('timber',.12,h,.12,x,F+h/2,z,{grain:1})};
 for(const x of [-a+.36,-1.66,1.66,a-.36])post(x,k-.1,E-F);box('timber',2*a-.5,.22,.12,0,E-.07,k-.1);
 for(const i of [-1,1])for(const j of [-1,1])post(i*1.64,j*1.64,H-F-.62);
 for(const d of [-1,1]){box('timber',3.4,.24,.12,0,H-.58,d*1.64);box('timber',.12,.24,3.16,d*1.64,H-.58,0)}
 // frameless glazing between the court posts
 for(const [face,at] of [['N',-1.64],['E',1.64],['W',-1.64]])curtain({face,at,from:-1.58,to:1.58,y0:F,y1:E-.35,bays:2,mat:'bronze',mull:[.035,.08]});
 hipRoof(kit,{ox:a+.35,oz:k+.35,r:1.62,eave:E,top:H,cover:(f,o)=>standingSeams(kit,f,o)});
 tree?.(kit,0,.05,0,5.6);
 for(const [x,z,q] of [[.9,.85,.17],[-.95,.5,.22],[.5,1.05,.11]]){const m=new T.IcosahedronGeometry(q,3);m.scale(1.3,.65,1);mesh('concrete',m,{x,y:.08,z,color:'#86837b'})}
 // reading side
 for(let j=0;j<5;j++)box('oak',.34,.035,4.4,a-.72,F+.3+j*.52,2.2,{stage:'fit'});
 for(let j=0;j<5;j++)box('oak',.34,2.5,.035,a-.72,F+1.25,.02+j*1.1,{stage:'fit'});
 for(let j=0;j<4;j++)for(let i=0;i<52;i++)if(kit.rnd()>.35)box('paint',.2,.2+.1*kit.rnd(),.022+.03*kit.rnd(),a-.72,F+.45+j*.52,.1+i*.082,{stage:'fit',color:['#e9e4d8','#8c8981','#4e4b47','#c2b59d','#a99a86'][Math.floor(kit.rnd()*5)]});
 table(kit,3.1,3.0,F,{w:1.7,d:.8});chair(T,kit,3.1,3.7,F,Math.PI,'oak');chair(T,kit,3.1,2.3,F,0,'oak');
 box('white',3.0,2.6,.16,-3.05,F+.03+1.3,-1.9,{stage:'wall'});box('steel',2.9,.03,.1,-3.05,F+.015,-1.9,{stage:'wall'});
 box('timber',1.5,.42,.42,-3.4,F+.21,-3.9,{stage:'fit'});
 kit.group.userData.sign=[0,2.88,g+.10];
}
