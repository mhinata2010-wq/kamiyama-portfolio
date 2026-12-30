import {finishMaterial,glazing,bakeFloor} from './daylight.mjs';
import {unit,plots} from './campus.mjs';
const metal='#687479',wood='#967454',paper='#F6F2E6',green='#739263',ink='#313C41',amber='#ed992d',bamboo='#B99A68';
const tau=Math.PI*2;
// Chamfer the four longitudinal edges without subdividing the entire face.
function postSection(T){
 const section=new T.Shape(),r=.475;
 section.moveTo(-r,-.5);
 for(const [x,y] of [[r,-.5],[.5,-r],[.5,r],[r,.5],[-r,.5],[-.5,r],[-.5,-r]])section.lineTo(x,y);
 section.closePath();
 return new T.ExtrudeGeometry(section,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateX(-Math.PI/2);
}
// Local coordinates use +Z towards the entrance. Batch by construction trade.
function kit(T,group,site){
 const batches=new Map(),parts=[],windows=[];
 group.userData.parts=parts;group.userData.windows=windows;
 function put(stage,color,w,h,d,x,y,z,rot=0,shape='box',tilt=0){
  const joinery=site?.id==='B-01'&&(stage==='roof'||stage==='fit'&&shape==='box');
  const kind=stage==='glass'?'glass':color===metal||stage==='frame'&&color===ink?'steel':
   color===wood||color===bamboo||joinery?'wood':
   stage==='wall'?'plaster':stage==='base'&&site?.floors&&w>1&&d>1?'floor':'plain';
  const key=stage+shape+kind;
  if(!batches.has(key))batches.set(key,[]);
  const item={kind,stage,color,w,h,d,x,y,z,rot,shape,tilt};
  batches.get(key).push(item);parts.push(item);
 }
 function finish(){
  const meshes=[],shapes=new Map();
  for(const items of batches.values()){
   const {stage,shape}=items[0];
   const profile=stage==='frame'&&shape==='box'?'post':shape;
   if(!shapes.has(profile))shapes.set(profile,profile==='round'?new T.CylinderGeometry(.5,.5,1,32):
    profile==='leaf'?new T.DodecahedronGeometry(.5):profile==='post'?postSection(T):new T.BoxGeometry());
   const geo=shapes.get(profile);
   const mat=finishMaterial(T,items[0].kind);
   const mesh=new T.InstancedMesh(geo,mat,items.length);
   mesh.name=stage;mesh.receiveShadow=true;mesh.castShadow=stage!=='glass';
   const pivot=new T.Object3D();
   items.forEach(({x,y,z,w,h,d,color,rot,tilt},i)=>{
    pivot.position.set(x,y,z).multiplyScalar(unit);
    pivot.rotation.set(0,rot,tilt,'YZX');pivot.scale.set(w,h,d).multiplyScalar(unit);
    pivot.updateMatrix();mesh.setMatrixAt(i,pivot.matrix);mesh.setColorAt(i,new T.Color(color));
   });
   mesh.computeBoundingBox();group.add(mesh);meshes.push(mesh);
  }
  bakeFloor(T,group,parts,site);
  const phases={base:0,frame:.14,slab:.26,wall:.37,glass:.58,roof:.65,fit:.74};
  for(const m of meshes){
   const plane=new T.Plane(new T.Vector3(0,-1,0),0);
   m.material.clippingPlanes=[plane];
   const full=m.material,geometry=m.geometry;
   const coarse=m.name==='frame'&&geometry.type==='ExtrudeGeometry'?shapes.get('box'):null;
   const low=full.isMeshStandardMaterial?new T.MeshLambertMaterial({clippingPlanes:[plane],
    transparent:full.transparent,opacity:full.opacity,depthWrite:full.depthWrite}):full;
   m.userData.detail=enabled=>{
    m.material=enabled?full:low;
    m.geometry=enabled||!coarse?geometry:coarse;
   };
   m.userData.release=()=>{
    full.dispose();
    if(low!==full)low.dispose();
    if(geometry!==m.geometry)geometry.dispose();
   };
  }
  return p=>{
   for(const m of meshes){
    const q=Math.min(1,Math.max(0,(p-(phases[m.name]||0))/.26));
    m.visible=q>0;m.material.clippingPlanes[0].constant=q*(m.boundingBox.max.y+.01);
   }
   for(const m of group.children)if(m.userData.art)m.visible=p>.82;
  };
 }
 return {put,finish,windows};
}
export function assemble(T,b,group,redraw=()=>{}){
 const s=b.site,{width:w,depth:d,height:H,eave:E,floors:n,materials:M}=s;
 const a=w/2,k=d/2,B=s.id==='B-01',D=s.id==='B-02',F=s.id==='B-03',S=s.id==='B-04',A=s.id==='B-05';
 const {put:p,finish,windows}=kit(T,group,s);
 const fit=(...v)=>p('fit',...v);
 group.userData.sign=[0,(n?2.95:2.7)*unit,(k+.24)*unit];
 if(!n){
  yard(p);
  if(typeof document!=='undefined')for(const plot of plots){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=100;
   const ctx=canvas.getContext('2d');ctx.fillStyle=ink;ctx.fillRect(0,0,512,100);
   ctx.fillStyle='white';ctx.font='bold 68px monospace';ctx.textAlign='center';ctx.fillText(plot.name,256,73);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
   const board=new T.Mesh(new T.PlaneGeometry(unit*3,unit*.6),new T.MeshBasicMaterial({map}));
   board.position.set(plot.x*unit,1.18*unit,(plot.z+1.7)*unit);board.userData.art=true;group.add(board);
   p('frame',ink,.075,1.16,.075,plot.x,.58,plot.z+1.67);
  }
  return finish()
 }
 const pitch=(E-.15)/n,post=B?.12:D?.15:.28;
 // A-001 overlaps by 2 x 1 m. Return the NW wall behind the ABOUT parcel.
 function plate(stage,color,y,t,hole){
  const rect=(l,r,u,v)=>p(stage,color,r-l,t,v-u,(l+r)/2,y,(u+v)/2);
  if(D){rect(-a,a,-4.5,k);rect(-4.5,a,-k,-4.5);return}
  if(!hole){rect(-a,a,-k,k);return}
  const [l,r,u,v]=hole;
  rect(-a,l,-k,k);rect(r,a,-k,k);rect(l,r,-k,u);rect(l,r,v,k);
 }
 const stairX=F?3.85:0;
 if(B){
  const outline=new T.Shape();outline.moveTo(-a,-k);outline.lineTo(a,-k);outline.lineTo(a,k);outline.lineTo(-a,k);outline.closePath();
  const circle=new T.Path();circle.absarc(0,0,1.5,0,tau,true);outline.holes.push(circle);
  const geo=new T.ExtrudeGeometry(outline,{depth:.2,bevelEnabled:false,curveSegments:24});
  geo.rotateX(-Math.PI/2);geo.translate(0,-.05,0);geo.scale(unit,unit,unit);
  const floor=new T.Mesh(geo,Object.assign(finishMaterial(T,'floor'),{color:new T.Color(M.floor)}));floor.receiveShadow=true;floor.name='court-floor';group.add(floor);
 }else plate('base',M.floor,.05,.2,A?[-1.5,1.5,-1.5,1.5]:null);
 for(let floor=1;floor<n;floor++)plate('slab',M.floor,.05+floor*pitch,.2,[stairX-1.25,stairX+1.25,-2.4,2.4]);
 // Wall segments are interrupted at every door and light.
 function facade(face,length,offset,at,count,level,opaque=false){
  const side=face==='E'||face==='W',south=face==='S',north=face==='N',y=.15+pitch*level;
  const line=(stage,c,x,h,width,height,t=.17)=>p(stage,c,side?t:width,height,side?width:t,side?at:x+offset,h,side?x+offset:at);
  const half=length/2;
  const sill=south&&level===0?0:north||D&&face==='W'?pitch-1.12:side?.83:.7;
  const top=north?pitch-.43:pitch-.39;
  const entry=south&&!level,cut=entry?s.door/2:0;

  if(entry)line('wall',M.wall, 0,(y+2.4+y+pitch)/2,s.door,pitch-2.4);
  if(!level){
   for(const dir of [-1,1])line('base',M.frame,dir*(half+cut)/2,.15,half-cut,.3,.24);
   line('frame',M.frame,0,E-.13,length,.26,.25);
  }
  if(opaque){line('wall',M.wall,0,y+pitch/2,length,pitch);return}
  for(const dir of [-1,1]){
   const bay=(half-cut)/count;
   for(let i=0;i<count;i++){
    if(face==='E'&&level&&dir===(level%2?1:-1)&&i===count-1){
     const center=dir*(cut+bay*(i+.5)),door=1.05;
     for(const j of [-1,1])line('wall',M.wall,center+j*(bay+door)/4,y+pitch/2,(bay-door)/2,pitch);
     line('wall',M.wall,center,y+(pitch+2.25)/2,door,pitch-2.25);
     windows.push({face:'E door',level:level+1,center,at,width:door,height:2.25,sill:y});
     continue;
    }
    const x=dir*(cut+bay*(i+.5)),margin=side&&F&&face==='E'?.32:north?.22:.055;
    const width=bay*(1-2*margin),height=top-sill;
    for(const j of [-1,1])line('wall',M.wall,x+j*(bay+width)/4,y+pitch/2,(bay-width)/2,pitch);
    if(sill)line('wall',M.wall,x,y+sill/2,width,sill);
    line('wall',M.wall,x,y+(top+pitch)/2,width,pitch-top);
    line('glass','#fcfffd',x,y+(top+sill)/2,width,height,.025);
    for(const j of [-1,1]){
     line('frame',B?wood:metal,x+j*width/2,y+(top+sill)/2,.055,height,.11);
     line('frame',B?wood:metal,x,y+(top+sill+j*height)/2,width,.06,.11);
    }
    line('frame',ink,x,y+sill+.035,width,.025,.15);
    if(sill)line('frame',B?wood:metal,x,y+sill-.04,width+.08,.048,.29);
    if(width>2.3)line('frame',metal,x,y+(top+sill)/2,.036,height,.085);
    windows.push({face,level:level+1,center:x+offset,at,width,height,sill:y+sill});
   }
  }
 }
 for(let i=0;i<n;i++){
  facade('S',w,0,k-.09,D?3:2,i);
  facade('N',D?w-2.5:w,D?1.25:0,-k+.09,2,i,D);
  facade('E',d,0,a-.09,S?i+1:2,i);
  facade('W',D?d-1.5:d,D?.75:0,-a+.09,S?3-i:2,i,B);
  if(D){facade('N',2.5,-5.75,-4.59,1,i,true);facade('W',1.5,-5.25,-4.59,1,i,true)}
  for(const x of [-a+.18,a-.18]){
   for(const z of [-k+.18,0,k-.18]){
    if(D&&x<0&&z<0)continue;
    for(const end of [.04,pitch-.26])p('frame',metal,post+.05,.08,post+.05,x,.15+i*pitch+end,z);
    p('frame',M.frame,post,pitch,post,x,.15+(i+.5)*pitch,z);
   }
   p('frame',M.frame,post,.23,D&&x<0?10.5:d,x,.15+(i+1)*pitch-.12,D&&x<0?.75:0);
  }
  if(i)p('frame',M.frame,w,.24,.26,0,.15+i*pitch-.12,k-.18);
 }
 for(const x of [-s.door/2,s.door/2])p('frame',metal,.065,2.4,.18,x,1.35,k);
 p('base',B||D?wood:M.floor,s.door+.5,.12,.65,0,.06,k+.325);
 windows.push({face:'S door',level:1,center:0,at:k,width:s.door,height:2.4,sill:.15});
 p('frame',ink,s.door+.18,.085,.24,0,2.57,k);
 for(const side of [-1,1]){
  p('fit',wood,w/2-.32,.09,.05,side*w/4,.2,-k+.21+(D&&side<0?1.5:0));
  p('fit',wood,.05,.09,d-.5-(D&&side<0?1.5:0),side*(a-.21),.2,D&&side<0?.75:0);
 }
 if(B||D){
  group.userData.leaves=[];
  for(const side of [-1,1]){
   const m=new T.Mesh(new T.BoxGeometry(s.door/2*unit,2.4*unit,.04*unit),glazing(T));
   m.position.set(side*s.door/4*unit,1.35*unit,(k+.06)*unit);
   m.userData.art=true;group.add(m);
   group.userData.leaves.push({m,home:m.position.x,shift:side*s.door/2*unit});
   m.position.x+=side*s.door/2*unit;
  }
 }
 function art(file,x,y,z,width,height,rot=0){
  if(typeof document==='undefined')return;
  const map=new T.TextureLoader().load('/images/'+file,redraw);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(width*unit,height*unit),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  m.position.set(x,y,z).multiplyScalar(unit);m.rotation.y=rot;m.userData.art=true;group.add(m);
 }
 if(B||A){
  // Ruled hip from a rectangular eave to a circular or square light well.
  const ring=(i,inner,y)=>{
   const t=i*tau/48,u=Math.cos(t),v=Math.sin(t),r=inner?(B?1.5:1.5/Math.max(Math.abs(u),Math.abs(v))):1/Math.max(Math.abs(u)/(a+.38),Math.abs(v)/(k+.38));
   return [r*u,y,r*v];
  };
  const verts=[];
  for(let i=0;i<48;i++){
   const pts=[ring(i,false,E),ring(i+1,false,E),ring(i+1,true,H),ring(i,true,H)];
   if(i%2===0){
    const [x,y,z]=pts[0],[X,Y,Z]=pts[3],run=Math.hypot(x-X,z-Z);
    p('roof',B?'#646969':'#b4a991',Math.hypot(run,Y-y),.05,.046,(x+X)/2,(y+Y)/2-.023,(z+Z)/2,Math.atan2(z-Z,X-x),'box',Math.atan2(Y-y,run));
    p('frame',wood,Math.hypot(run,Y-y),.13,.095,(x+X)/2,(y+Y)/2-.18,(z+Z)/2,Math.atan2(z-Z,X-x),'box',Math.atan2(Y-y,run));
   }
   for(const j of [0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,2,6,7,2,7,3]){
    const [x,y,z]=pts[j%4];verts.push(x,y-(j>3?.14:0),z);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.scale(unit,unit,unit);g.computeVertexNormals();
  const roof=new T.Mesh(g,new T.MeshStandardMaterial({color:B?M.roof:'#a09987',side:T.DoubleSide}));roof.name='hip';roof.castShadow=true;roof.receiveShadow=true;group.add(roof);
  for(const x of [-1.6,1.6])for(const z of [-1.6,1.6])p('frame',wood,post,H-.32,post,x,H/2-.01,z);
  for(const dir of [-1,1]){
   p('roof',wood,3.35,.2,.18,0,H-.22,dir*1.58);
   p('roof',wood,.18,.2,3.35,dir*1.58,H-.22,0);
   for(let i=0;i<18;i++)p('roof',wood,.075,.12,d,dir*(1.75+(a-1.85)*i/17),B?3.26:3.36,0);
   p('roof',wood,w,.2,.42,0,E-.19,dir*k);
  }
  fit('#998d74',3,.16,3,0,0,0,0,B?'round':'box');
  if(A){
   for(let i=0;i<3;i++)fit('#827764',.72,1.1-i*.2,.66,i*.55-.65,.3,.23,0,'leaf');
   fit(wood,.19,2.36,.19,.32,1.23,-.2);
   fit('#839064',2.14,1.93,2.2,.32,2.66,-.2,0,'leaf');
  }
  if(B)for(let i=0;i<5;i++){
   const x=Math.sin(i*2)*.83,z=Math.cos(i*2)*.81;
   fit(wood,.075,3+i*.21,.075,x,1.5+i*.105,z);
   fit(green,.87,1.55,.84,x,3+i*.21,z,0,'leaf');
  }
  if(B){
   for(let i=0;i<80;i++){
    const x=(i-39.5)*.15;
    if(Math.abs(x)>1.04)p('wall',bamboo,.03,3.35,.05,x,1.95,k+.09);
    if(i<66)p('wall',bamboo,.05,3.35,.03,a+.09,1.95,(i-32.5)*.15);
   }
   for(const x of [-3,0,3])for(const z of [-4.8,4.8])if(x||z<0)p('frame',wood,.12,3.65,.12,x,1.975,z);
   for(const x of [2.6,3.7,4.8]){
    fit(ink,.025,1,.025,x,3.12,0);
    for(let i=0;i<20;i++)for(const j of [-1,1]){
     const t=i*tau/20;fit(bamboo,.023,.74,.022,x+.34*Math.cos(t),2.36,.34*Math.sin(t),-t,'box',j*.43);
    }
    fit('#ffdb8e',.4,.46,.4,x,2.36,0,0,'leaf');
   }
   for(let i=0;i<4;i++){
    fit(wood,9,.06,.6,0,.45+i*.57,-4.48);
    for(let j=0;j<10;j++)fit(i%2?paper:bamboo,.56,.32,.31,j-4.5,.64+i*.57,-4.5);
   }
   art('work01.jpg',-5.86,1.82,0,2.6,2,Math.PI/2);
  }else{
   for(const x of [-3.3,3.3])fit(paper,2.9,2.65,.15,x,1.475,-2.4);
   art('profile.jpg',-3.3,1.64,-2.3,1.55,1.85);
   for(let i=0;i<5;i++)fit(wood,1.1,.37,.54,-3.6+i*1.8,.335,-3.9);
  }
 }
 if(D){
  const rise=x=>4.2+1.8*Math.sin((x+7)*Math.PI/28);
  for(let i=0;i<56;i++){
   const l=i*.25-7,x=l+.125,dy=rise(l+.25)-rise(l),top=(rise(l)+rise(l+.25))/2;
   const north=l< -4.5?-4.5:-6.14;
   p('roof',M.roof,Math.hypot(.25,dy)+.005,.14,6.85-north,x,top-.07,(north+6.85)/2,0,'box',Math.atan2(dy,.25));
   if(i%4===0)p('roof','#71777a',.043,.05,6.85-north,x,top-.022,(north+6.85)/2);
   for(const z of [5.91,north+.1])p('wall',M.wall,.251,top-E+.01,.15,x,(top+E)/2-.04,z);
  }
  p('wall',M.wall,.18,1.8,12,6.91,5.1,0);
  for(const x of [-5.4,5.4]){
   p('slab',paper,3.1,.11,8.6,x,3.65,.45);
   fit(ink,.065,.1,8,x,3.53,.45);
   for(let i=0;i<6;i++)fit(metal,.16,.23,.16,x,3.4,i*1.32-3);
   fit('#ffffff',3.7,3,.16,x*.9,1.65,-2.94);
  }
  for(const x of [-3,3])p('frame',wood,.15,3.95,.15,x,2.125,5.8);
  for(const x of [-.92,-.31,.31,.92])fit('#882f37',.59,.30,.04,x,2.53,6.18);
  fit(wood,3,.075,.09,0,2.67,6.18);
  art('shihotei-logo.png',0,3.72,6.05,1.03,.91);
  fit(paper,.18,1.95,2,7.05,2,0);
  art('shihotei-logo.png',7.16,2,0,1.8,1.8,Math.PI/2);
  art('shihotei-brand-board.png',-4.85,2.12,-2.84,2.38,1.68);
  art('shihotei-truck-board.png',-4.85,.83,-2.84,1.27,.89);
  art('tokyo.webp',4.85,1.73,-2.84,1.65,2.3);
  for(let i=0;i<5;i++)fit(wood,1.75,.88,.6,-3+i*2.1,.59,-5.44);
 }
 if(F||S){
  // Outboard steel runs and landings by the east service bays.
  for(let level=0;level<n-1;level++){
   const y=.15+level*pitch,dir=level%2?-1:1;
   for(let i=0;i<20;i++){
    const top=y+(i+1)*pitch/20,z=(i-9.5)*.31*dir;
    p('slab',metal,1.03,.07,.31,a+.55,top-.035,z);
    p('slab',metal,1.03,pitch/20,.05,a+.55,top-pitch/40,z-.13*dir);
    if(i%2===0)p('frame',metal,.045,.93,.045,a+1.04,top+.44,z);
    p('frame',metal,.065,.06,.34,a+1.04,top+.91,z);
   }
   p('slab',metal,1.13,.14,1.18,a+.56,y+pitch-.07,3.69*dir);
  }
  for(const z of [-3.89,3.89])p('frame',metal,.12,(n-1)*pitch,.12,a+1.04,(n-1)*pitch/2,z);
  plate('roof',M.floor,E-.1,.2);
  for(const dir of [-1,1]){
   p('roof',metal,w+.28,.16,.2,0,E-.08,dir*k);
   p('roof',M.frame,.18,.28,d,dir*a,E+.14,0);
  }
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   p('roof','#596971',1.28,.08,1.8,i*1.41-2.82,E+.07,j*2+1,0,'box',.035);
  }
  for(let i=0;i<4;i++){
   const x=-2.4+i*1.6;
   p('roof',metal,1.34,H-E,2.16,x,(E+H)/2,-2.9);
   for(let j=0;j<5;j++)p('roof',ink,1.12,.042,.05,x,E+.24+j*.13,-1.8);
  }
  for(let i=-a+1;i<a;i++)if(Math.abs(i)>1)p('frame','#AEB8BD',.092,E-.3,.43,i,E/2,k+.12);
  for(let f=0;f<n;f++){
   const y=.15+pitch*f;
   if(f<n-1){
    for(const dir of [-1,1])for(let i=0;i<10;i++){
     const step=pitch/20,z=dir*(i*.32-1.44),h=y+step*(i+1+(dir===1?10:0)),x=stairX+dir*.57;
     p('slab',metal,1.12,.054,.32,x,h-.027,z);
     p('slab',M.floor,1.12,step,.05,x,h-step/2,z-dir*.135);
    }
    p('slab',M.floor,2.5,.15,.8,stairX,y+pitch/2-.075,-2);
    p('slab',M.floor,2.5,.15,.8,stairX,y+pitch-.075,2);
   }
   for(const x of [-a+1.8,F?a-1.18:a-1.8]){
    for(const z of [-3.43,2.15]){
     fit(wood,2,.1,.8,x,y+.77,z);
     for(const j of [-1,1])fit(metal,.08,.74,.64,x+j*.85,y+.37,z);
     fit(ink,.65,.12,.62,x,y+.45,z-.72);
     for(const side of [-1,1]){
      fit(metal,.035,.42,.035,x+side*.26,y+.21,z-.48);
      fit(metal,.035,.42,.035,x+side*.26,y+.21,z-.95);
     }
     fit(ink,.49,.022,.17,x,y+.833,z+.22);
     fit(ink,.65,.46,.1,x,y+.68,z-1);
     fit(metal,.13,.41,.13,x,y+.98,z);
     fit(S?['#344451','#b16b45','#477467'][f]:ink,1.04,.62,.1,x,y+1.32,z);
     fit(paper,1.72,.12,.28,x,y+pitch-.39,z);
    }
   }
   if(S){
    const count=[5,3,1][f];
    for(let i=0;i<count;i++)fit([metal,wood,green][f],3/count,.9,.15,(i-(count-1)/2)*3.4/count,y+1.55,-4.75);
   }
   if(F)for(const x of [-2.5,2.4])p('wall',M.wall,.14,2.86,2.2,x,y+1.43,-2.6);
  }
 }
 const build=finish();
 // Custom roofs, sliding doors and the courtyard slab don't use the instance kit.
 for(const mesh of group.children){
  if(mesh.isInstancedMesh||!mesh.material?.isMeshStandardMaterial)continue;
  const full=mesh.material;
  const low=new T.MeshLambertMaterial({color:full.color,side:full.side,
   transparent:full.transparent,opacity:full.opacity,depthWrite:full.depthWrite});
  mesh.userData.detail=enabled=>{mesh.material=enabled?full:low};
  mesh.userData.release=()=>{full.dispose();low.dispose()};
 }
 return progress=>{
  build(progress);
  for(const m of group.children)if(m.name==='hip')m.visible=progress>.68;
 };
}
function yard(p){
 const box=(...args)=>p('frame',...args);
 for(const side of [-1,1]){
  box(metal,.1,1.34,14,side*7.94,.67,0);
  box(paper,5.94,1.34,.1,side*5,.67,6.95);
  box(amber,.18,2.94,.2,side*2,1.47,6.92);
 }
 box(metal,16,1.34,.1,0,.67,-6.94);
 box(ink,4.2,.74,.16,0,2.69,6.92);
 for(const {x,z,state} of plots){
  p('base','#bfa990',6.9,.05,5.94,x,.025,z);
  for(const dir of [-1,1]){
   const h=state==='Planning'?.32:.035;
   box(paper,6,h,.16,x,h/2+.05,z+dir*2.35);
   box(paper,.16,h,4.8,x+dir*3,h/2+.05,z);
  }
  if(state==='Development'||state==='Testing'){
   for(const i of [-1,1])for(const j of [-1,1])box(metal,.2,3,.2,x+i*3,1.5,z+j*2.35);
   box(paper,6.2,.18,4.9,x,3,z);
   if(state==='Testing')box(paper,6,2.9,.16,x,1.45,z-2.35);
  }
 }
 // Temporary equipment is common to the site. No inferred project percentages.
 for(let i=0;i<5;i++)box(metal,.09,3.3,.09,-7.3,1.65,i*1.4-2.8);
 for(let i=0;i<3;i++)box(wood,.6,.11,5.7,-7.3,i*1.3+.55,0);
 box(paper,4,2.45,2.36,4.85,1.25,-5.3);
 box(metal,4.26,.15,2.56,4.85,2.54,-5.3);
 box(ink,2,.9,.12,4.85,1.5,-4.09);
 for(let i=0;i<6;i++)box(wood,4,.23,.28,-4,.19+i%3*.24,-4+Math.floor(i/3)*.36);
 for(const dir of [-1,1]){
  box(amber,.13,10,.13,dir*.36,5,0);
  box(amber,12,.12,.1,1.6,9.2+dir*.33,0);
 }
 for(let i=0;i<12;i++){
  box(amber,1.05,.075,.1,0,.4+i*.78,0,0,'box',i%2?.82:-.82);
  box(amber,1.22,.09,.12,i-3.92,9.2,0,0,'box',i%2?.6:-.6);
 }
 box(ink,1.8,.88,.78,-3.4,9.25,0);
 box(ink,.045,5,.045,6.2,6.65,0);box(amber,.34,.35,.34,6.2,4.15,0);
}
export function landscape(T,scene){
 const g=new T.Group(),{put:p,finish}=kit(T,g);scene.add(g);
 const land='#98a486',path='#d5d3c9';
 p('base',land,60,.45,54,2,-.245,-4);
 p('base','#b69e83',12,.09,12,0,0,0,0,'round');
 p('base',path,11.5,.1,11.5,0,.004,0,0,'round');
 p('base','#d0bc9b',5,.14,5,0,.012,0,0,'round');
 p('base','#8eafa9',4.6,.16,4.6,0,.024,0,0,'round');
 function road(x,z,X,Z,w=2.5){
  p('base',path,Math.hypot(X-x,Z-z),.05,w,(X+x)/2,X===x?.005:0,(Z+z)/2,Math.atan2(z-Z,X-x));
 }
 road(0,-17,0,22,4);road(-25,0,28,0,4);
 for(const [x,z,Z] of [[-17,4,0],[17,7,0],[-10,18,16],[7,18,16],[-17,-18,-20],[20,-19,-20]]){
  road(x,-z,x,-Z,1.5);if(Z)road(0,-Z,x,-Z);
 }
 for(let i=0;i<12;i++){
  if(i%3===0)continue;
  const t=i*tau/12,x=Math.sin(t)*5,z=Math.cos(t)*5;
  p('base',wood,1.8,.4,.49,x,.2,z,t);
  p('base',ink,.09,2.2,.09,x*1.36,1.1,z*1.36);
  p('base',paper,.36,.33,.36,x*1.36,2.28,z*1.36);
 }
 for(const [x,z] of [[-25,13],[-24,9],[-25,-3],[-26,-11],[-18,-19],[-19,-24],[-3,-22],[-1,-25],[17,-24],[25,-18],[26,-12],[27,-6],[8,6],[8,13],[-9,12],[-8,16],[-12,-3],[7,-11],[6,-14],[-5,-8]]){
  const h=2.5+Math.abs(x+z)%6*.42;
  p('base','#91ab79',4,.44,3,x,-.03,z,0,'leaf');
  p('base',wood,.23,h*.58,.23,x,h*.29,z);
  for(let j=0;j<11;j++){
   const angle=j*2.4+x,radius=.86*(1-j/13),span=1.08+.27*Math.sin(z+j);
   p('base',['#53684b','#72815a','#859268'][j%3],span,span*1.25,span,
    x+Math.cos(angle)*radius,h*(.44+j*.045),z+Math.sin(angle)*radius,angle,'leaf');
  }
 }
 const build=finish();build(1);
 return {group:g,setProgress(q){g.visible=q>0;g.scale.setScalar(Math.max(.001,q))},dispose(){scene.remove(g);g.children.forEach(m=>{m.geometry.dispose();if(m.userData.release)m.userData.release();else m.material.dispose();m.dispose()})}};
}
