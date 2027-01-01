// Bamboo culms: swollen nodes with a sheath scar, tapering internodes, cut ends and a slight sweep.
export const aged=['#c6ab78','#b59a69','#cdb78a','#a88d5e','#bda473','#9c8b60','#b5a279','#d3c198'];
export const living=['#6f8a45','#7d9650','#5f7d3e','#8aa05c'];
const lengths=[1.2,2.4,3.6,5.2];
function culmGeometry(T,length,sides,variant,lite){
 const pos=[],col=[],uv=[],idx=[],rings=[];
 let seed=variant*17+3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const ring=(y,r,c)=>rings.push([y,r,c]);
 ring(0,1,.72);
 let y=.10+.16*rnd();
 while(y<length-.05){
  const t=y/length,r=1-.13*t,grow=.25+.11*rnd();
  // internode ends, sheath ring, pale waxy bloom beneath the node
  if(lite){ring(y-.012,r,1);ring(y,r*1.07,.58);ring(y+.018,r,.95);y+=grow*1.15;continue}
  ring(y-.030,r*.992,.97);ring(y-.008,r*1.035,1.1);ring(y,r*1.085,.60);ring(y+.006,r*1.03,.52);ring(y+.022,r*1.0,.95);
  y+=grow;
 }
 ring(length,1-.13,.9);
 const sweep=q=>Math.sin(q*Math.PI)*(.10+.14*rnd());
 const bends=rings.map(([h])=>sweep(h/length));
 rings.forEach(([h,r,c],i)=>{
  for(let j=0;j<=sides;j++){
   const a=j/sides*Math.PI*2;
   pos.push(Math.cos(a)*r+bends[i],h-length/2,Math.sin(a)*r);col.push(c,c*(c<.8?.93:1),c*(c<.8?.84:1));uv.push(j/sides,h);
  }
 });
 const n=sides+1;
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){const a=i*n+j,b=a+n;idx.push(a,b,a+1,a+1,b,b+1)}
 // cut end: pale wall thickness around a dark hollow
 for(const [end,up] of [[0,-1],[rings.length-1,1]]){
  const [h,r]=rings[end],base=pos.length/3;
  for(const [k,c] of [[1,.95],[.74,.9],[.72,.16]])for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2;pos.push(Math.cos(a)*r*k+bends[end],h-length/2,Math.sin(a)*r*k);col.push(c,c*.9,c*.72);uv.push(j/sides*.3,k*.2)}
  const mid=pos.length/3;pos.push(bends[end],h-length/2,0);col.push(.10,.08,.06);uv.push(0,0);
  const t=(a,b,c)=>up>0?idx.push(a,b,c):idx.push(a,c,b);
  for(let j=0;j<sides;j++){for(const k of [0,1]){const a=base+k*n+j,b=a+n;t(a,b,a+1);t(a+1,b,b+1)}t(base+2*n+j,mid,base+2*n+j+1)}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 g.computeVertexNormals();
 return g;
}
/** Places a culm of radius r between two points, picking the closest stock length. */
export function createCulms(T,kit){
 const {rnd,lib}=kit,up=new T.Vector3(0,1,0),A=new T.Vector3(),B=new T.Vector3();
 return function culm(a,b,r,{stage='wall',palette=aged,solid=true,cast=true,lite=lib.tier.name==='low'||stage==='roof'||stage==='fit'}={}){
  A.set(...a);B.set(...b);
  const d=B.clone().sub(A),L=d.length(),stock=lengths.reduce((x,y)=>Math.abs(y-L)<Math.abs(x-L)?y:x),variant=Math.floor(rnd()*3);
  const q=new T.Quaternion().setFromUnitVectors(up,d.normalize()).multiply(new T.Quaternion().setFromAxisAngle(up,rnd()*6.283));
  const key='culm'+stock+'-'+variant+(cast?'':'-n')+(lite?'-l':'');
  const lo=[0,1,2].map(i=>Math.min(a[i],b[i])-r),hi=[0,1,2].map(i=>Math.max(a[i],b[i])+r);
  const c=new T.Color(palette[Math.floor(rnd()*palette.length)]).multiplyScalar(.9+.22*rnd());
  kit.instance(key,()=>culmGeometry(T,stock,lite?Math.min(6,lib.tier.culm):lib.tier.culm,variant+stock*3|0,lite),'bamboo',{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,q,scale:[r,L/stock,r],color:'#'+c.getHexString(),stage,bound:solid?[lo,hi]:null,cast});
 };
}
