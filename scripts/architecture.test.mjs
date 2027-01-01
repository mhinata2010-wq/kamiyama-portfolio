import test from 'node:test';import assert from 'node:assert/strict';
import {directWorks,buildings,coloredBuildings,adjacency,allocate,frame,project,roofCorners,constructionOrder,primaryColors,distance,galleryLayout,layoutBuildings} from '../js/architecture-data.mjs';
import {projects} from './content.mjs';
test('all published projects and only approved routes are represented',()=>{assert.deepEqual([...coloredBuildings,...directWorks].filter(b=>b.detailUrl.startsWith('/works/')).map(b=>b.projectId).sort(),projects.map(p=>p.slug).sort());assert.equal(new Set(buildings.map(b=>b.id)).size,buildings.length)});
test('projected graph uses all six building colors, neighboring colors differ, deterministic and manual override',()=>{const colors=new Map(coloredBuildings.map(b=>[b.id,b.colorKey]));assert.equal(new Set(colors.values()).size,primaryColors.length);for(const [id,ids] of Object.entries(adjacency()))for(const other of ids)assert.notEqual(colors.get(id),colors.get(other));assert.deepEqual(allocate(),coloredBuildings);const copy=buildings.map((b,i)=>i===0?{...b,manualColor:'Coral'}:b);assert.equal(allocate(copy)[0].colorKey,'Coral');assert.ok(distance('#F0D5B9','#8D1942')>.3)});
test('city is grounded and responsive layout retains survey positions on mobile',()=>{for(const aspect of [.5,.65,.85,1,1.45,2,3]){const data=layoutBuildings(aspect),f=frame(aspect,data);assert.equal(f.bottom,0);assert.ok(f.width>0&&f.height>0);assert.ok(data.every(b=>b.position[1]===0))}const mobile=layoutBuildings(.5);assert.deepEqual(mobile.map(b=>b.position),buildings.map(b=>b.position))});
test('construction ordered nearest to farthest',()=>{const p=constructionOrder(buildings).map(b=>project(b.position)[2]);assert.ok(p.every((v,i)=>i===0||p[i-1]>=v))});

test('gallery connects through actual entrance and stays inside the building shell',()=>{for(const b of buildings.filter(b=>b.detailUrl)){const g=galleryLayout(b);assert.equal(g.window.kind,'entrance');assert.ok(g.back<g.tunnel&&g.tunnel<g.front);assert.ok(g.window.x-g.window.w/2>g.left&&g.window.x+g.window.w/2<g.right);assert.ok(g.floor<=g.window.y-g.window.h/2+.05&&g.ceiling>g.window.y+g.window.h/2);assert.ok(g.ceiling<b.height);}});

import {exhibitKinds,exhibitLayout} from '../js/architecture-exhibits.mjs';
test('each room has unique exhibit and layout stays within actual gallery',()=>{const rooms=buildings.filter(b=>b.detailUrl);assert.equal(new Set(rooms.map(b=>exhibitKinds[b.projectId])).size,rooms.length);for(const b of rooms){assert.ok(exhibitKinds[b.projectId]);const g=galleryLayout(b);for(const aspect of [.35,.5,.85,1,1.5,2.4]){const l=exhibitLayout(b,g,aspect);assert.ok(l.labelX-l.labelW/2>g.left&&l.labelX+l.labelW/2<g.right,b.id+' label width');assert.ok(l.labelY-l.labelH/2>g.floor&&l.labelY+l.labelH/2<g.ceiling,b.id+' label height');assert.ok(l.labelZ>=g.back&&l.labelZ<g.tunnel,b.id+' label depth');assert.ok(l.labelW>=1.2&&l.labelY>1.4&&l.labelY<1.8,b.id+' readable at eye level')}}});

test('city registry exposes unique forms and independent growth/publication states',()=>{assert.equal(new Set(buildings.map(b=>b.buildingType)).size,buildings.length);for(const b of buildings){assert.equal(b.buildingId,b.id);assert.equal(b.dimensions.length,3);assert.equal(b.cameraTarget.length,3);assert.ok(['planning','development','validation','complete'].includes(b.developmentStatus));assert.ok(['public','system'].includes(b.publicationStatus))}const site=buildings.find(b=>b.buildingType==='construction-site');assert.ok(site&&!site.detailUrl&&site.title==='IN DEVELOPMENT')});

import * as T from 'three';
import {assemble,createLandscape} from '../js/campus-model.mjs';
import {campus,unit} from '../js/campus.mjs';
import {createMaterials} from '../js/arch/materials.mjs';
import {tiers,lowerTier,createGovernor} from '../js/arch/quality.mjs';
import {overviewPose,buildingPoses,createPath,enterPath,transferPath,transitions} from '../js/arch/camera.mjs';
import {trees} from '../js/arch/landscape.mjs';

const planting=['leaf','bark'];
const lib=createMaterials(T,tiers.low,{textures:false});
const models=coloredBuildings.map(b=>{const group=new T.Group(),build=assemble(T,b,group,lib);return {b,group,build}});
const shown=m=>!m.visible?0:m.isInstancedMesh?m.count:m.geometry.drawRange.count;
const full=m=>m.isInstancedMesh?m.instanceMatrix.count:m.geometry.index.count;

for(const {b,group,build} of models)test(b.id+' has a bounded staged structure and clear public portal',()=>{
 const meshes=group.children.filter(m=>m.isMesh);
 assert.ok(meshes.length<=36,'draw calls '+meshes.length);
 assert.ok(group.userData.sign.every(Number.isFinite));
 const before=new Map();
 for(const p of [0,.1,.35,.7,1]){
  build(p);
  for(const m of meshes){
   const n=shown(m);
   assert.ok(n>=(before.get(m)??0),m.name+' never disappears while building');
   before.set(m,n);
   if(p===0)assert.equal(m.visible,false);
   if(p===1){assert.ok(m.visible&&n===full(m),m.name);assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))}
  }
 }
 if(!b.detailUrl)return;
 const g=galleryLayout(b);
 // Probe the clear width from the plaza to the inside of the jamb. The sliding leaves
 // are moved aside by the controller and are therefore excluded.
 const fixed=group.children.filter(o=>!o.userData.art);
 group.updateMatrixWorld(true);
 for(const u of [-.4,0,.4])for(const v of [.1,.5,.9]){
  const eye=new T.Vector3(g.window.x+u*g.window.w,v*g.window.h+.15,g.front+2.6);
  const ray=new T.Raycaster(eye,new T.Vector3(0,0,-1),0,g.front+2.6-g.tunnel+.3);
  assert.deepEqual(ray.intersectObjects(fixed).map(h=>h.object.name),[],b.title);
 }
});

test('six surveyed parcels, metric unit, no interpenetration between buildings',()=>{
 assert.equal(campus.length,6);assert.equal(unit,1);
 const occupied=[];
 for(const {b,group} of models){
  assert.deepEqual(b.position,[b.site.x,0,-b.site.z]);
  const parts=group.userData.parts.map(o=>({...o,x:o.x+b.position[0],z:o.z+b.position[2]}));
  for(const p of occupied)for(const q of parts)
   assert.ok(Math.abs(p.x-q.x)>=(p.w+q.w)/2-1e-3||Math.abs(p.y-q.y)>=(p.h+q.h)/2-1e-3||Math.abs(p.z-q.z)>=(p.d+q.d)/2-1e-3,b.title+' '+p.mat+'/'+q.mat);
  occupied.push(...parts);
 }
});

for(const {b,group} of models.filter(m=>m.b.detailUrl))test(b.title+' opening schedule, roof level and ground contact',()=>{
 const {parts,windows}=group.userData,built=parts.filter(p=>!planting.includes(p.mat));
 const top=Math.max(...built.map(p=>p.y+p.h/2));
 assert.ok(Math.abs(top-b.site.height)<.06,b.title+' '+top);
 assert.ok(Math.min(...built.map(p=>p.y-p.h/2))<=0);
 const panes=parts.filter(o=>o.mat==='glass'),lights=windows.filter(o=>!o.face.endsWith('door'));
 assert.equal(windows.length-lights.length,1,'one public entrance');
 // every scheduled light has a pane of exactly that size at that sill
 for(const win of lights)assert.ok(panes.some(p=>Math.abs(p.h-win.height)<1e-6&&Math.abs(Math.max(p.d,p.w)-win.width)<1e-6&&Math.abs(p.y-p.h/2-win.sill)<1e-6),b.title+' '+JSON.stringify(win));
 if(['ABOUT','BAMBOO'].includes(b.title)){
  // the planted court is open to the sky
  const ray=new T.Raycaster(new T.Vector3(0,b.height+.5,0),new T.Vector3(0,-1,0),0,1.5);
  assert.deepEqual(ray.intersectObjects(group.children).filter(h=>!/crown|spray/.test(h.object.name)).map(h=>h.object.name),[]);
 }
});

test('no camera route passes through a building, tree or the ground',()=>{
 const world=new T.Group(),land=createLandscape(T,world,lib,coloredBuildings);
 const solids=[...land.parts,...models.flatMap(({b,group})=>group.userData.parts.map(o=>({...o,x:o.x+b.position[0],z:o.z+b.position[2]})))];
 const stops=constructionOrder(coloredBuildings).filter(b=>b.detailUrl);
 for(const aspect of [.46,.75,1.6,2.2]){
  const routes=stops.flatMap(b=>{const p=buildingPoses(b,aspect);return [
   ['enter '+b.title,enterPath(b,aspect)],
   ['leave '+b.title,createPath([p.interior,p.threshold,p.portal,p.approach,p.via,overviewPose(aspect)])],
   ['tour '+b.title,createPath([p.via,p.approach,p.portal,p.threshold,p.interior])],
   ['work '+b.title,createPath([p.interior,p.work])]]});
  for(let i=1;i<stops.length;i++)routes.push([stops[i-1].title+' to '+stops[i].title,transferPath(stops[i-1],stops[i],aspect)]);
  for(const [name,path] of routes)for(let i=0;i<=200;i++){
   const {eye:[x,y,z],fov}=path(i/200),at=name+' at '+i/2+'% aspect '+aspect;
   assert.ok(y>=1.5&&fov>20&&fov<84.01,at);
   for(const p of solids)assert.ok(Math.max(Math.abs(x-p.x)-p.w/2,Math.abs(y-p.y)-p.h/2,Math.abs(z-p.z)-p.d/2)>.18,at+' touches '+p.mat);
   for(const [X,Z,h] of trees)assert.ok(Math.hypot((x-X)/(.37*h),(y-.6*h)/(.4*h),(z-Z)/(.37*h))>1,at+' touches a tree');
  }
 }
});

test('camera states always lead back to the overview',()=>{
 for(const start of Object.keys(transitions)){
  const seen=new Set([start]),queue=[start];
  while(queue.length)for(const next of transitions[queue.pop()])if(!seen.has(next)){seen.add(next);queue.push(next)}
  assert.ok(seen.has('Idle'),start);
  assert.ok([...seen].every(s=>transitions[s]),start+' has only known states');
 }
});

test('quality tiers step down and the governor lowers resolution before quality',()=>{
 assert.equal(lowerTier('high'),'medium');assert.equal(lowerTier('medium'),'low');assert.equal(lowerTier('low'),'low');
 for(const key of ['dpr','shadow','ao','leaves','tufts','forest'])assert.ok(tiers.high[key]>=tiers.medium[key]&&tiers.medium[key]>=tiers.low[key],key);
 const log=[],governor=createGovernor({apply:()=>log.push('scale'),demote:()=>log.push('tier')});
 for(let i=0;i<18*12;i++)governor.sample(40);
 assert.equal(log[0],'scale');assert.ok(log.includes('tier')&&governor.scale>=.6);
});
