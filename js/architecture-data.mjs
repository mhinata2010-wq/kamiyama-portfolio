// @ts-check
export const palette = Object.freeze({Sand:'#F0D5B9', Orange:'#F2881F', Terracotta:'#B82812', Coral:'#EC6963', Rose:'#DC5671', Burgundy:'#8D1942', Teal:'#368DA2', DeepBlue:'#01344E', DeepPlum:'#311833'});
export const primaryColors = ['Sand','Orange','Terracotta','Coral','Rose','Burgundy'];

/**
 * Public city data. developmentStatus and publicationStatus deliberately remain
 * separate: a published work may still be under validation, while an unapproved
 * project must never gain a public title or route.
 * @typedef {{id:string,buildingId:string,projectId:string,title:string,buildingType:string,developmentStatus:'planning'|'development'|'validation'|'complete',publicationStatus:'public'|'system',detailUrl:string,manualColor?:string}} Building
 */
/** @type {Building[]} */
const registry = [
 {id:'b-fieldnote',buildingId:'b-fieldnote',projectId:'fieldnote',title:'FIELDNOTE',buildingType:'office-lab',developmentStatus:'validation',publicationStatus:'public',detailUrl:'/works/fieldnote/'},
 {id:'b-zone',buildingId:'b-zone',projectId:'zone',title:'ZONE',buildingType:'lens-cinema',developmentStatus:'validation',publicationStatus:'public',detailUrl:'/works/zone/'},
 {id:'b-bamboo-bookmark',buildingId:'b-bamboo-bookmark',projectId:'bamboo-bookmark',title:'BAMBOO',buildingType:'bamboo-pavilion',developmentStatus:'complete',publicationStatus:'public',detailUrl:'/works/bamboo-bookmark/'},
 {id:'b-lasting-experiences',buildingId:'b-lasting-experiences',projectId:'lasting-experiences',title:'DESIGN',buildingType:'design-gallery',developmentStatus:'complete',publicationStatus:'public',detailUrl:'/works/lasting-experiences/'},
 {id:'b-bamboo-lampshade',buildingId:'b-bamboo-lampshade',projectId:'bamboo-lampshade',title:'竹のランプシェード',buildingType:'bamboo-lantern',developmentStatus:'complete',publicationStatus:'public',detailUrl:'/works/bamboo-lampshade/'},
 {id:'b-skills',buildingId:'b-skills',projectId:'skills',title:'SKILLS',buildingType:'skills-tower',developmentStatus:'complete',publicationStatus:'system',detailUrl:'/skills/'},
 {id:'b-about',buildingId:'b-about',projectId:'about',title:'ABOUT',buildingType:'archive-court',developmentStatus:'complete',publicationStatus:'system',detailUrl:'/about/'},
 {id:'b-development',buildingId:'b-development',projectId:'in-development',title:'IN DEVELOPMENT',buildingType:'construction-site',developmentStatus:'development',publicationStatus:'system',detailUrl:'',manualColor:'Orange'}
];

import {campus,unit} from './campus.mjs';
export const directWorks=registry.filter(b=>!campus.some(c=>c.name===b.title));
export const buildings=campus.map(c=>{
 const b=registry.find(row=>row.title===c.name);
 const position=[c.x*unit,0,-c.z*unit],width=c.width*unit,height=c.height*unit,depth=c.depth*unit;
 return {...b,site:c,position,width,height,depth,dimensions:[width,height,depth],
 entrancePosition:[0,1.35*unit],entranceSize:[c.door*unit,2.4*unit],cameraTarget:[0,1.35*unit,0]};
});
export const isMobileAspect=aspect=>aspect<1.08;
export function layoutBuildings(aspect,data=buildings){
 return data.map(b=>({...b,position:[...b.position]}));
}

const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normalize=a=>{const n=Math.hypot(...a);return a.map(x=>x/n)};
export const view=normalize([.29,.85,1]);
export const right=normalize(cross([0,1,0],view));
export const up=cross(view,right);
export const mobileView=normalize([.06,.87,1]);
export const mobileRight=normalize(cross([0,1,0],mobileView));
export const mobileUp=cross(mobileView,mobileRight);
export const project=xyz=>[dot(xyz,right),dot(xyz,up),dot(xyz,view)];
export const buildingCorners=b=>[0,b.height].flatMap(y=>[-1,1].flatMap(i=>[-1,1].map(j=>[b.position[0]+i*b.width/2,y,b.position[2]+j*b.depth/2])));
export const roofCorners=b=>buildingCorners(b).filter((_,i)=>i>=4);
export function projectionBounds(b){
 const p=buildingCorners(b).map(project);
 return {left:Math.min(...p.map(v=>v[0])),right:Math.max(...p.map(v=>v[0])),top:Math.max(...p.map(v=>v[1])),bottom:Math.min(...p.map(v=>v[1]))};
}
export function frame(aspect, data=layoutBuildings(aspect), mobile=isMobileAspect(aspect)){
 const basisView=mobile?mobileView:view,basisRight=mobile?mobileRight:right,basisUp=mobile?mobileUp:up;
 const localProject=xyz=>[dot(xyz,basisRight),dot(xyz,basisUp),dot(xyz,basisView)];
 const bounds=data.map(building=>{const p=buildingCorners(building).map(localProject);return {left:Math.min(...p.map(v=>v[0])),right:Math.max(...p.map(v=>v[0])),top:Math.max(...p.map(v=>v[1])),bottom:Math.min(...p.map(v=>v[1]))}});
 let l=Math.min(...bounds.map(b=>b.left)),r=Math.max(...bounds.map(b=>b.right)),t=Math.max(...bounds.map(b=>b.top)),b=Math.min(...bounds.map(b=>b.bottom));
 const pad=mobile?1.05:2.35;l-=pad;r+=pad;t+=pad*.62;b-=pad*.48;
 let width=r-l,height=t-b;
 if(width/height>aspect)height=width/aspect;else width=height*aspect;
 const cx=(l+r)/2,cy=(t+b)/2,target=basisRight.map((v,i)=>v*cx+basisUp[i]*cy);
 return {width,height,cx,cy,target,bottom:0,position:target.map((v,i)=>v+basisView[i]*Math.max(width*1.08,23))};
}
export function adjacency(data=buildings){
 const bounds=data.map(projectionBounds), graph=Object.fromEntries(data.map(b=>[b.id,[]]));
 for(let i=0;i<data.length;i++)for(let j=i+1;j<data.length;j++){
  const a=bounds[i],b=bounds[j],p=data[i],q=data[j];
  const projected=Math.min(a.right,b.right)-Math.max(a.left,b.left)>-.2&&Math.min(a.top,b.top)-Math.max(a.bottom,b.bottom)>-.25;
  const physicallyNear=Math.abs(p.position[0]-q.position[0])<(p.width+q.width)/2+.35&&Math.abs(p.position[2]-q.position[2])<(p.depth+q.depth)/2+.35;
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
 const answer={},counts={};
 function visit(index){
  if(index===order.length)return true;
  const b=order[index],neighbors=graph[b.id].map(id=>answer[id]).filter(Boolean),values=(b.manualColor?[b.manualColor]:primaryColors).filter(key=>primaryColors.includes(key)&&!neighbors.includes(key));
  values.sort((a,bKey)=>{const score=key=>(counts[key]?0:1.35)+neighbors.reduce((sum,n)=>sum+pairScore[key+':'+n],0)-(counts[key]||0)*.10;return score(bKey)-score(a)||a.localeCompare(bKey)});
  for(const key of values){answer[b.id]=key;counts[key]=(counts[key]||0)+1;if(visit(index+1))return true;counts[key]--;delete answer[b.id]}
  return false;
 }
 if(!visit(0))throw new Error('Palette cannot color projected adjacency graph; change layout or manual assignment');
 return data.map(b=>({...b,colorKey:answer[b.id],...faces(answer[b.id])}));
}
export const constructionOrder=data=>[...data].sort((a,b)=>project(b.position)[2]-project(a.position)[2]||a.id.localeCompare(b.id));
export const coloredBuildings=allocate();
export const explorableBuildings=coloredBuildings.filter(b=>b.detailUrl);

// The gallery tunnel begins at a real ground-floor entrance. The same opening is
// used by raycasting, approach, threshold crossing and the interior camera.
export function galleryLayout(b){
 const entrance={kind:'entrance',x:b.entrancePosition[0],y:b.entrancePosition[1],w:b.entranceSize[0],h:b.entranceSize[1]},front=b.depth/2,back=['BAMBOO','ABOUT'].includes(b.title)?.61:b.title==='FIELDNOTE'?.92:b.title==='SKILLS'?.36:-.18;
 return {window:entrance,front,back,tunnel:front-.34,left:-b.width/2+.1,right:b.width/2-.1,floor:.055,ceiling:1.095,centerY:.57};
}

// Keep the vertical descent on the entrance axis, clear of the next parcel.
export function approachDistance(building,layout=buildings){
 const [x,,z]=building.position;
 let reach=2.1;
 for(const other of layout){
  const gap=other.position[2]-other.depth/2-(z+building.depth/2);
  if(gap>0&&Math.abs(other.position[0]-x)<other.width/2+.3)reach=Math.min(reach,gap-.32);
 }
 return reach;
}
