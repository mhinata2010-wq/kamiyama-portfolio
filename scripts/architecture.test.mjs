import test from 'node:test';import assert from 'node:assert/strict';
import {buildings,coloredBuildings,adjacency,allocate,frame,openings,project,roofCorners,constructionOrder,primaryColors,distance,galleryLayout,layoutBuildings} from '../js/architecture-data.mjs';
import {projects} from './content.mjs';
test('all published projects and only approved routes are represented',()=>{assert.deepEqual(coloredBuildings.filter(b=>b.detailUrl.startsWith('/works/')).map(b=>b.projectId).sort(),projects.map(p=>p.slug).sort());assert.equal(new Set(buildings.map(b=>b.id)).size,buildings.length)});
test('projected graph uses all six building colors, neighboring colors differ, deterministic and manual override',()=>{const colors=new Map(coloredBuildings.map(b=>[b.id,b.colorKey]));assert.equal(new Set(colors.values()).size,primaryColors.length);for(const [id,ids] of Object.entries(adjacency()))for(const other of ids)assert.notEqual(colors.get(id),colors.get(other));assert.deepEqual(allocate(),coloredBuildings);const copy=buildings.map((b,i)=>i===0?{...b,manualColor:'Coral'}:b);assert.equal(allocate(copy)[0].colorKey,'Coral');assert.ok(distance('#F0D5B9','#8D1942')>.3)});
test('city is grounded and responsive layout becomes a vertical mobile model',()=>{for(const aspect of [.5,.65,.85,1,1.45,2,3]){const data=layoutBuildings(aspect),f=frame(aspect,data);assert.equal(f.bottom,0);assert.ok(f.width>0&&f.height>0);assert.ok(data.every(b=>b.position[1]===0))}const mobile=layoutBuildings(.5);assert.ok(Math.max(...mobile.map(b=>Math.abs(b.position[0])))<1.5);const z=mobile.map(b=>b.position[2]);assert.ok(Math.max(...z)-Math.min(...z)>20)});
test('windows and entrances independent of base with roof and side clearances',()=>{for(const b of buildings){for(const o of openings(b)){assert.ok(o.x-o.w/2>-b.width/2);assert.ok(o.x+o.w/2<b.width/2);assert.ok(o.y+o.h/2<b.height);assert.ok(o.y-o.h/2>=(o.kind==='entrance'?0:1))}const ws=openings(b).filter(x=>x.kind==='window');assert.equal(ws.length,2);assert.ok(ws.every(w=>w.h===b.windowHeight));}});
test('construction ordered nearest to farthest',()=>{const p=constructionOrder(buildings).map(b=>project(b.position)[2]);assert.ok(p.every((v,i)=>i===0||p[i-1]>=v))});

test('gallery connects through actual entrance and stays inside the building shell',()=>{for(const b of buildings.filter(b=>b.detailUrl)){const g=galleryLayout(b);assert.equal(g.window.kind,'entrance');assert.ok(g.back<g.tunnel&&g.tunnel<g.front);assert.ok(g.window.x-g.window.w/2>g.left&&g.window.x+g.window.w/2<g.right);assert.ok(g.floor<=g.window.y-g.window.h/2+.05&&g.ceiling>g.window.y+g.window.h/2);assert.ok(g.ceiling<b.height);}});

import {exhibitKinds,exhibitLayout} from '../js/architecture-exhibits.mjs';
test('each room has unique exhibit and layout stays within actual gallery',()=>{const rooms=buildings.filter(b=>b.detailUrl);assert.equal(new Set(Object.values(exhibitKinds)).size,rooms.length);for(const b of rooms){assert.ok(exhibitKinds[b.projectId]);const g=galleryLayout(b);for(const aspect of [.35,.5,.85,1,1.5,2.4]){const l=exhibitLayout(b,g,aspect);assert.ok(l.labelX-l.labelW/2>g.left&&l.labelX+l.labelW/2<g.right,b.id+' label width');assert.ok(l.labelY-l.labelH/2>g.floor&&l.labelY+l.labelH/2<g.ceiling,b.id+' label height');assert.ok(l.objectX-l.maxW/2>g.left&&l.objectX+l.maxW/2<g.right);assert.ok(l.objectZ-l.maxD/2>g.back&&l.objectZ+l.maxD/2<g.tunnel);assert.ok(l.maxH<g.ceiling-g.floor)}}});

test('city registry exposes unique forms and independent growth/publication states',()=>{assert.equal(new Set(buildings.map(b=>b.buildingType)).size,buildings.length);for(const b of buildings){assert.equal(b.buildingId,b.id);assert.equal(b.dimensions.length,3);assert.equal(b.cameraTarget.length,3);assert.ok(['planning','development','validation','complete'].includes(b.developmentStatus));assert.ok(['public','system'].includes(b.publicationStatus))}const site=buildings.find(b=>b.buildingType==='construction-site');assert.ok(site&&!site.detailUrl&&site.title==='IN DEVELOPMENT')});

import * as T from 'three';
import {assemble} from '../js/architecture-structure.mjs';

for(const b of coloredBuildings)test(b.id+' has a bounded staged structure and clear public portal',()=>{
 const group=new T.Group(),build=assemble(T,b,group);
 const pavilion=['bamboo-pavilion','design-gallery'].includes(b.buildingType);
 assert.ok(group.children.length<=(pavilion?21:5));
 assert.ok(group.userData.sign.every(Number.isFinite));
 const heights=new Map();
 for(const p of [0,.1,.35,.7,1]){
  build(p);
  for(const m of group.children.filter(m=>m.material.clippingPlanes?.length)){
   const cut=m.material.clippingPlanes[0].constant;
   assert.ok(cut>=(heights.get(m)??-Infinity));
   heights.set(m,cut);
   if(p===0)assert.equal(m.visible,false);
   if(p===1){
    assert.ok(m.visible&&cut>=m.geometry.boundingBox.max.y);
    assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
   }
  }
 }
 if(!b.detailUrl)return;
 const g=galleryLayout(b);
 // Probe the entire clear width from the plaza to the inside of the jamb.
 group.updateMatrixWorld(true);
 for(const u of [-.46,0,.46])for(const v of [.1,.5,.95]){
  const eye=new T.Vector3(g.window.x+u*g.window.w,v*g.window.h,g.front+1);
  const ray=new T.Raycaster(eye,new T.Vector3(0,0,-1),0,1.6);
  assert.equal(ray.intersectObject(group).length,0);
 }
});

import {pavilionSpecs} from '../js/pavilion-specs.mjs';
for(const [name,s] of Object.entries(pavilionSpecs))test(name+' glazing schedule and physical plan',()=>{
 const b=coloredBuildings.find(b=>b.title===name),group=new T.Group();
 assemble(T,b,group)(1);
 const panes=group.children.filter(m=>m.material?.isMeshPhysicalMaterial);
 assert.equal(panes.length,15);
 assert.equal(s.windows.length,15);
 for(const w of s.windows){
  const pane=panes.find(m=>m.name===w.id);
  assert.ok(pane?.material.envMap,w.id);
  const size=pane.geometry.parameters;
  const side=['east','west'].includes(w.face);
  assert.ok(Math.abs((side?size.depth:size.width)-w.width*(side?b.depth/s.depth:b.width/s.width))<1e-6,w.id);
  assert.ok(Math.abs(w.face==='courtyard'?size.depth-w.height*b.depth/s.depth:size.height-w.height*b.height/s.ridge)<1e-6,w.id);
 }
 assert.equal(s.rooms[0][3]*s.rooms[0][4],name==='BAMBOO'?36:56);
 assert.equal(s.width*s.depth,name==='BAMBOO'?120:168);
 assert.equal(s.eave,name==='BAMBOO'?3.8:4.2);
 assert.equal(s.ridge,name==='BAMBOO'?5.2:6);
 if(name==='BAMBOO'){
  assert.deepEqual([s.courtyard.width,s.courtyard.depth],[3,3]);
  assert.ok(group.children.find(m=>m.name==='bamboo-slats').count>150);
  const ray=new T.Raycaster(new T.Vector3(0,b.height+.7,0),new T.Vector3(0,-1,0),0,1.1);
  group.updateMatrixWorld(true);
  assert.equal(ray.intersectObject(group).length,0,'courtyard remains open to sky');
 }
});
