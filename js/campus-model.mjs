// Entry point used by the browser, the unit tests and the drawing scripts.
import {createKit} from './arch/kit.mjs';
import {createMaterials} from './arch/materials.mjs';
import {tiers} from './arch/quality.mjs';
import {treeGeometry,trunkInto} from './arch/landscape.mjs';
import {bamboo} from './arch/buildings/bamboo.mjs';
import {design} from './arch/buildings/design.mjs';
import {fieldnote} from './arch/buildings/fieldnote.mjs';
import {skills} from './arch/buildings/skills.mjs';
import {about} from './arch/buildings/about.mjs';
import {constructionSite} from './arch/buildings/site.mjs';
export {createLandscape} from './arch/landscape.mjs';
const forms={'B-01':bamboo,'B-02':design,'B-03':fieldnote,'B-04':skills,'B-05':about,'C-01':constructionSite};
export function assemble(T,b,group,lib=createMaterials(T,tiers.low,{textures:false})){
 const kit=createKit(T,group,lib,{height:b.site.height,seed:b.site.x*31+b.site.z*7});
 const tree=(k,x,y,z,h)=>{
  const {crown,lobes}=treeGeometry(T,{cards:Math.round(520*lib.tier.leaves),seed:19});
  trunkInto(T,k,x,y,z,h,lobes);k.instance('crown',()=>crown,'leaf',{x,y,z,scale:[h*.72,h,h*.72],color:'#dbe4c0',stage:'fit'});
 };
 forms[b.site.id](T,b,kit,{tree});
 return kit.finish();
}
/** Daylit interiors for the material library: glazing share on S, E, N, W and open courts. */
const rooms={'B-01':[[1,.9,0,.9],1.5,1.5],'B-02':[[1,.1,.25,.5],0,2.35],'B-03':[[1,.8,.1,.8],0,1.75],'B-04':[[1,.55,.3,.75],0,1.8],'B-05':[[1,.5,.4,.2],1.6,1.8]};
export function roomVolumes(buildings){
 return buildings.filter(b=>rooms[b.site.id]).map(b=>{
  const s=b.site,[glazing,court,lamp]=rooms[s.id],inset=s.id==='B-02'?.1:.45,h=s.id==='B-02'?5.7:s.eave;
  return {x:s.x,z:-s.z,hx:s.width/2-inset,hz:s.depth/2-inset,y:h/2+.05,hy:h/2+.1,glazing,lamp,court:[s.x,-s.z,court,court?1:0]};
 });
}
