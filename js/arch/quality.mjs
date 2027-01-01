// Three rendering tiers. The automatic choice can be overridden from the UI or ?quality=.
export const tiers=Object.freeze({
 high:{name:'high',label:'高',dpr:2,samples:4,shadow:4096,ao:14,transmission:true,roughMaps:true,bevel:true,culm:10,leaves:1,tufts:2600,forest:620,anisotropy:12,sky:1024},
 medium:{name:'medium',label:'中',dpr:1.5,samples:4,shadow:2048,ao:8,transmission:false,roughMaps:true,bevel:true,culm:8,leaves:.7,tufts:1200,forest:420,anisotropy:6,sky:512},
 low:{name:'low',label:'低',dpr:1.25,samples:0,shadow:1024,ao:0,transmission:false,roughMaps:false,bevel:false,culm:6,leaves:.45,tufts:300,forest:220,anisotropy:2,sky:256}
});
const order=['low','medium','high'];
export const lowerTier=name=>order[Math.max(0,order.indexOf(name)-1)];
const KEY='architecture-quality';
export function savedTier(){
 try{
  const asked=new URLSearchParams(location.search).get('quality')||localStorage.getItem(KEY);
  return tiers[asked]?asked:null;
 }catch{return null}
}
export function saveTier(name){try{if(name==='auto')localStorage.removeItem(KEY);else localStorage.setItem(KEY,name)}catch{}}
export function detectTier(gl){
 const info=gl.getExtension('WEBGL_debug_renderer_info');
 const gpu=String(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));
 if(/swiftshader|llvmpipe|software|basic render/i.test(gpu))return 'low';
 const touch=matchMedia('(pointer: coarse)').matches,memory=navigator.deviceMemory||8,cores=navigator.hardwareConcurrency||4;
 if(touch||innerWidth<=720)return 'low';
 if(memory<=4||cores<=4)return 'medium';
 if(/nvidia|geforce|rtx|radeon (rx|pro)|apple m\d/i.test(gpu))return 'high';
 return 'medium';
}
/** Lowers resolution first and suggests a cheaper tier only if that is not enough. */
export function createGovernor({apply,demote,min=.6}){
 let scale=1,sum=0,n=0,slow=0;
 return {
  get scale(){return scale},
  reset(){sum=n=0},
  // Only consecutive animation frames are meaningful; the scene is otherwise idle.
  sample(ms){
   if(ms<=0||ms>1000)return;
   sum+=ms;n++;
   if(n<18)return;
   const mean=sum/n;sum=n=0;
   if(mean>24){
    if(scale>min+.01){scale=Math.max(min,scale*.82);apply(scale)}
    else if(++slow>=2){slow=0;demote()}
   }else{slow=0;if(mean<13&&scale<1){scale=Math.min(1,scale*1.1);apply(scale)}}
  }
 };
}
