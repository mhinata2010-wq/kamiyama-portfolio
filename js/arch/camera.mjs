// Camera states and paths. Pure data and arithmetic so every route can be checked for
// clearance in the unit tests. World metres, eye height 1.60 m above the floor.
/** Local eye/target per building; `via` is a clear point above the forecourt. */
export const views=Object.freeze({
 BAMBOO:{approach:[[2.6,1.6,13.6],[.5,1.9,4.2]],via:[[3,10,24],[0,1.5,0]],threshold:3.85,interior:[[2.45,1.68,3.4],[2.75,1.42,-1.6]],work:[[2.5,1.55,1.75],[3.35,1.16,-.8]]},
 DESIGN:{approach:[[-4.6,1.6,14.5],[.2,2.5,4]],via:[[-11,10,17.5],[0,1.5,0]],interior:[[-2.5,1.68,4.9],[1.15,1.52,-2.6]],work:[[-.9,1.6,.7],[-.9,1.62,-2.6]]},
 FIELDNOTE:{approach:[[6.4,1.6,13.2],[-.3,3.3,2.5]],via:[[8,10.5,22],[0,2.5,0]],interior:[[-2.0,1.68,3.9],[.55,1.48,-1.9]],work:[[.2,1.6,1.15],[.2,1.5,-1.9]]},
 SKILLS:{approach:[[6.0,1.6,17.5],[.4,4.9,2.5]],via:[[6.5,11,17],[0,3,0]],interior:[[1.9,1.68,3.9],[-1.1,1.5,-1.3]],work:[[-.9,1.6,1.7],[-.9,1.5,-1.3]]},
 ABOUT:{approach:[[-4.8,1.6,13.6],[-.3,2.2,3]],via:[[-4.5,10,17],[0,1.5,0]],threshold:3.8,interior:[[-2.15,1.68,3.7],[-2.75,1.46,-1.8]],work:[[-2.9,1.6,1.1],[-3.05,1.5,-1.9]]}
});
const rad=Math.PI/180,mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
/** Keeps the horizontal field useful on portrait screens without going fisheye. */
export function verticalFov(base,aspect,width=base*1.25){
 const need=2*Math.atan(Math.tan(width*rad/2)/aspect)/rad;
 return Math.min(84,Math.max(base,need));
}
export function overviewPose(aspect){
 const narrow=aspect<1.08,fov=narrow?36:33,half=Math.tan(fov*rad/2);
 // distance that keeps the 57 m wide campus inside the frame
 const d=Math.max(narrow?66:70,(narrow?27:36)/(half*aspect)),dir=narrow?[.10,.42,1]:[.36,.262,1],n=Math.hypot(...dir),target=narrow?[1,2.0,-1]:[1.6,5.4,-1];
 return {eye:target.map((v,i)=>v+dir[i]/n*d),target,fov};
}
export function buildingPoses(b,aspect){
 const v=views[b.title],[X,,Z]=b.position,w=p=>[p[0]+X,p[1],p[2]+Z],k=b.depth/2,pose=(a,fov,width)=>({eye:w(a[0]),target:w(a[1]),fov:verticalFov(fov,aspect,width)});
 return {
  via:pose(v.via,42,50),approach:pose(v.approach,48,62),
  portal:pose([[0,1.66,k+2.6],[mix(0,v.interior[1][0],.3),1.62,-1]],54,62),
  threshold:pose([[0,1.68,v.threshold??k-.3],[mix(0,v.interior[1][0],.7),1.55,v.interior[1][2]]],58,64),
  interior:pose(v.interior,58,70),work:pose(v.work,46,56)};
}
/** C1 path through poses: cubic Hermite with chord-length knots and zero end velocity by easing. */
export function createPath(poses,knots){
 if(!knots){
  knots=[0];for(let i=1;i<poses.length;i++)knots.push(knots[i-1]+Math.max(1,Math.hypot(...poses[i].eye.map((v,j)=>v-poses[i-1].eye[j]))**.62));
  const end=knots.at(-1);knots=knots.map(k=>k/end);
 }
 const channel=(key,c)=>poses.map(p=>c===undefined?p[key]:p[key][c]);
 const slopes=y=>y.map((_,i)=>{
  if(i===0||i===y.length-1)return 0;
  const h0=knots[i]-knots[i-1],h1=knots[i+1]-knots[i],d0=(y[i]-y[i-1])/h0,d1=(y[i+1]-y[i])/h1;
  // monotone limiter: never overshoots into a neighbouring wall, canopy or floor
  return d0*d1<=0?0:3*(h0+h1)/((2*h1+h0)/d0+(h1+2*h0)/d1);
 });
 const curves=[...[0,1,2].map(c=>channel('eye',c)),...[0,1,2].map(c=>channel('target',c)),channel('fov')].map(y=>({y,m:slopes(y)}));
 return t=>{
  t=Math.min(1,Math.max(0,t));let i=0;while(i<knots.length-2&&t>knots[i+1])i++;
  const h=knots[i+1]-knots[i],u=(t-knots[i])/h,u2=u*u,u3=u2*u;
  const v=curves.map(({y,m})=>(2*u3-3*u2+1)*y[i]+(u3-2*u2+u)*h*m[i]+(3*u2-2*u3)*y[i+1]+(u3-u2)*h*m[i+1]);
  return {eye:v.slice(0,3),target:v.slice(3,6),fov:v[6]};
 };
}
export const ease=t=>t*t*t*(t*(t*6-15)+10);
export function enterPath(b,aspect,from=overviewPose(aspect)){const p=buildingPoses(b,aspect);return createPath([from,p.via,p.approach,p.portal,p.threshold,p.interior])}
export function transferPath(a,b,aspect){return createPath([buildingPoses(a,aspect).via,lift(buildingPoses(a,aspect).via,buildingPoses(b,aspect).via),buildingPoses(b,aspect).via])}
const lift=(a,b)=>({eye:mix3(a.eye,b.eye,.5).map((v,i)=>i===1?v+5:i===2?v+6:v),target:mix3(a.target,b.target,.5),fov:mix(a.fov,b.fov,.5)});
/** State machine for user-initiated movement. Scrolling maps to the same paths as `Tour`. */
export const transitions=Object.freeze({
 Initializing:['Constructing','Idle'],Constructing:['Idle'],Idle:['Hovering','Focusing','Tour','Exiting'],Hovering:['Idle','Focusing','Tour','Exiting'],
 Focusing:['Entering','Exiting','Room'],Entering:['Room','Exiting'],Room:['Exiting'],Exiting:['Idle'],Tour:['Idle','Focusing','Exiting','Tour']
});
