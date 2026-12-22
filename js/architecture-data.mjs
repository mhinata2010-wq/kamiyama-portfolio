// @ts-check
export const palette = Object.freeze({Sand:'#F0D5B9', Orange:'#F2881F', Terracotta:'#B82812', Coral:'#EC6963', Rose:'#DC5671', Burgundy:'#8D1942', Teal:'#368DA2', DeepBlue:'#01344E', DeepPlum:'#311833'});
export const primaryColors = ['Sand','Orange','Terracotta','Coral','Rose','Burgundy'];
/** @typedef {{id:string,projectId:string,position:number[],width:number,height:number,depth:number,windowWidth:number,windowHeight:number,entrancePosition:number[],entranceSize:number[],detailUrl:string,manualColor?:string}} Building */
/** @type {Building[]} */
export const buildings = [
 {id:'b-fieldnote',projectId:'fieldnote',position:[-2.2,0,4.4],width:3.5,height:3.4,depth:2.25,windowWidth:.37,windowHeight:1.08,entrancePosition:[-.62,-2.02],entranceSize:[.95,1.55],detailUrl:'/works/fieldnote/'},
 {id:'b-zone',projectId:'zone',position:[2.05,0,3.5],width:3.2,height:4.65,depth:2.5,windowWidth:.42,windowHeight:1.34,entrancePosition:[.63,-1.65],entranceSize:[1.05,1.72],detailUrl:'/works/zone/'},
 {id:'b-bamboo-bookmark',projectId:'bamboo-bookmark',position:[-5.75,0,2.5],width:3.0,height:2.2,depth:2.6,windowWidth:.32,windowHeight:1.13,entrancePosition:[-.4,-2.2],entranceSize:[.8,1.42],detailUrl:'/works/bamboo-bookmark/'},
 {id:'b-lasting-experiences',projectId:'lasting-experiences',position:[5.2,0,1.5],width:3.15,height:3.55,depth:3.1,windowWidth:.42,windowHeight:1.22,entrancePosition:[.42,-1.76],entranceSize:[.93,1.6],detailUrl:'/works/lasting-experiences/'},
 {id:'b-bamboo-lampshade',projectId:'bamboo-lampshade',position:[-4.0,0,-1.9],width:3.65,height:6.05,depth:2.9,windowWidth:.5,windowHeight:1.65,entrancePosition:[-.53,-1.85],entranceSize:[.92,1.6],detailUrl:'/works/bamboo-lampshade/'},
 {id:'b-skills',projectId:'skills',position:[.05,0,-2.3],width:3.5,height:7.15,depth:3.0,windowWidth:.45,windowHeight:1.55,entrancePosition:[.55,-1.72],entranceSize:[.94,1.55],detailUrl:'/skills/'},
 {id:'b-about',projectId:'about',position:[4.2,0,-3.0],width:3.9,height:6.0,depth:3.2,windowWidth:.5,windowHeight:1.55,entrancePosition:[-.6,-1.85],entranceSize:[.95,1.65],detailUrl:'/about/'}
];
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normalize=a=>{const n=Math.hypot(...a);return a.map(x=>x/n)};
export const view=normalize([.49,.28,.83]);
export const right=normalize(cross([0,1,0],view));
export const up=cross(view,right);
export const project=xyz=>[dot(xyz,right),dot(xyz,up),dot(xyz,view)];
export const roofCorners=b=>[-1,1].flatMap(i=>[-1,1].map(j=>[b.position[0]+i*b.width/2,b.height,b.position[2]+j*b.depth/2]));
export function projectionBounds(b){
 const p=roofCorners(b).map(project);
 return {left:Math.min(...p.map(v=>v[0])),right:Math.max(...p.map(v=>v[0])),top:Math.max(...p.map(v=>v[1])),bottom:Math.min(...p.map(v=>v[1]))};
}
// The orthographic camera has enough horizontal room and is roof-aligned; wall bottoms
// are derived from the lower frustum plane, including the highest-projected bottom corner.
export function frame(aspect, data=buildings){
 const bounds=data.map(projectionBounds);
 const l=Math.min(...bounds.map(b=>b.left)),r=Math.max(...bounds.map(b=>b.right)),t=Math.max(...bounds.map(b=>b.top));
 const width=Math.max(r-l+1.8,10.8*aspect);
 const height=width/aspect, cx=(l+r)/2, cy=t+1.0-height/2;
 const target=right.map((v,i)=>v*cx+up[i]*cy);
 const bottom=(cy-height/2-3-Math.max(...data.flatMap(b=>roofCorners(b).map(([x,,z])=>project([x,0,z])[1]))))/up[1];
 return {width,height,cx,cy,target,bottom:Math.min(-22,bottom),position:target.map((v,i)=>v+view[i]*36)};
}
export function adjacency(data=buildings){
 const bounds=data.map(projectionBounds), graph=Object.fromEntries(data.map(b=>[b.id,[]]));
 for(let i=0;i<data.length;i++)for(let j=i+1;j<data.length;j++){
  const a=bounds[i],b=bounds[j],p=data[i],q=data[j];
  // Projected silhouettes run to the viewport bottom: horizontal overlap is sufficient.
  const projected=Math.min(a.right,b.right)-Math.max(a.left,b.left)>-.23;
  const physicallyNear=Math.abs(p.position[0]-q.position[0])<(p.width+q.width)/2+.25&&Math.abs(p.position[2]-q.position[2])<(p.depth+q.depth)/2+.25;
  if(projected||physicallyNear){graph[p.id].push(q.id);graph[q.id].push(p.id)}
 }
 return graph;
}
function rgb(hex){return hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255)}
const toLinear=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
export function oklab(hex){
 const [r,g,b]=rgb(hex).map(toLinear);
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 return [.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s];
}
export const distance=(a,b)=>Math.hypot(...oklab(a).map((v,i)=>v-oklab(b)[i]));
function blend(a,b,t){return '#'+rgb(a).map((v,i)=>Math.round((v*(1-t)+rgb(b)[i]*t)*255).toString(16).padStart(2,'0')).join('')}
export function faces(key){
 const c=palette[key];
 return {baseColor:c,frontColor:c,sideColor:blend(c,palette.DeepPlum,.28),topColor:blend(c,palette.Sand,.22),shadowColor:palette.DeepPlum,windowColor:palette.DeepBlue,entranceColor:palette.DeepPlum};
}
const separation=(a,b)=>{const x=faces(a),y=faces(b);return Math.min(...['frontColor','sideColor','topColor'].flatMap(i=>['frontColor','sideColor','topColor'].map(j=>distance(x[i],y[j]))))};
const pairScore=Object.fromEntries(primaryColors.flatMap(a=>primaryColors.map(b=>[a+':'+b,separation(a,b)])));
export function allocate(data=buildings){
 const graph=adjacency(data),order=[...data].sort((a,b)=>graph[b.id].length-graph[a.id].length||a.id.localeCompare(b.id));
 const used={}, counts={}, answer={};let best=-Infinity;
 function visit(index,score){
  if(index===order.length){score+=.8*Object.values(counts).filter(n=>n>0).length;if(score>best){best=score;Object.assign(answer,used)}return}
  const b=order[index],neighbors=graph[b.id].map(id=>used[id]).filter(Boolean);
  const values=b.manualColor?[b.manualColor]:primaryColors;
  for(const key of values){
   if(!primaryColors.includes(key)||neighbors.includes(key))continue;
   used[b.id]=key;const n=counts[key]||0;counts[key]=n+1;
   visit(index+1,score+neighbors.reduce((s,x)=>s+pairScore[key+':'+x],0)-n*.06);
   counts[key]=n;delete used[b.id];
  }
 }
 visit(0,0);if(!Number.isFinite(best))throw new Error('Palette cannot color projected adjacency graph; change layout or manual assignment');
 return data.map(b=>({...b,colorKey:answer[b.id],...faces(answer[b.id])}));
}
export const constructionOrder=data=>[...data].sort((a,b)=>project(b.position)[2]-project(a.position)[2]||a.id.localeCompare(b.id));
export function openings(b){
 const w=b.windowWidth,h=b.windowHeight;
 // Windows are defined relative to roof, not extended wall base. Door is separate.
 const windows=[-.29,.22].map((x,i)=>({kind:'window',x:x*b.width,y:b.height-.72-h/2-i*.23,w,h}));
 return [...windows,{kind:'entrance',x:b.entrancePosition[0],y:b.entrancePosition[1],w:b.entranceSize[0],h:b.entranceSize[1]}];
}
export const coloredBuildings=allocate();

// Gallery is physically behind the right-hand window, within the existing shell.
export function galleryLayout(b){
 const window=openings(b)[1],front=b.depth/2,back=-b.depth/2+.12;
 return {window,front,back,tunnel:front-.26,left:-b.width/2+.09,right:b.width/2-.09,floor:window.y-1.43,ceiling:Math.min(b.height-.075,window.y+1.22),centerY:window.y-.14};
}
