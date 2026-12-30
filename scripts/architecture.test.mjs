import test from 'node:test';import assert from 'node:assert/strict';
import {directWorks,buildings,coloredBuildings,adjacency,allocate,frame,project,roofCorners,constructionOrder,primaryColors,distance,galleryLayout,layoutBuildings} from '../js/architecture-data.mjs';
import {projects} from './content.mjs';
test('all published projects and only approved routes are represented',()=>{assert.deepEqual([...coloredBuildings,...directWorks].filter(b=>b.detailUrl.startsWith('/works/')).map(b=>b.projectId).sort(),projects.map(p=>p.slug).sort());assert.equal(new Set(buildings.map(b=>b.id)).size,buildings.length)});
test('projected graph uses all six building colors, neighboring colors differ, deterministic and manual override',()=>{const colors=new Map(coloredBuildings.map(b=>[b.id,b.colorKey]));assert.equal(new Set(colors.values()).size,primaryColors.length);for(const [id,ids] of Object.entries(adjacency()))for(const other of ids)assert.notEqual(colors.get(id),colors.get(other));assert.deepEqual(allocate(),coloredBuildings);const copy=buildings.map((b,i)=>i===0?{...b,manualColor:'Coral'}:b);assert.equal(allocate(copy)[0].colorKey,'Coral');assert.ok(distance('#F0D5B9','#8D1942')>.3)});
test('city is grounded and responsive layout retains survey positions on mobile',()=>{for(const aspect of [.5,.65,.85,1,1.45,2,3]){const data=layoutBuildings(aspect),f=frame(aspect,data);assert.equal(f.bottom,0);assert.ok(f.width>0&&f.height>0);assert.ok(data.every(b=>b.position[1]===0))}const mobile=layoutBuildings(.5);assert.deepEqual(mobile.map(b=>b.position),buildings.map(b=>b.position))});
test('construction ordered nearest to farthest',()=>{const p=constructionOrder(buildings).map(b=>project(b.position)[2]);assert.ok(p.every((v,i)=>i===0||p[i-1]>=v))});

test('gallery connects through actual entrance and stays inside the building shell',()=>{for(const b of buildings.filter(b=>b.detailUrl)){const g=galleryLayout(b);assert.equal(g.window.kind,'entrance');assert.ok(g.back<g.tunnel&&g.tunnel<g.front);assert.ok(g.window.x-g.window.w/2>g.left&&g.window.x+g.window.w/2<g.right);assert.ok(g.floor<=g.window.y-g.window.h/2+.05&&g.ceiling>g.window.y+g.window.h/2);assert.ok(g.ceiling<b.height);}});

import {exhibitKinds,exhibitLayout} from '../js/architecture-exhibits.mjs';
test('each room has unique exhibit and layout stays within actual gallery',()=>{const rooms=buildings.filter(b=>b.detailUrl);assert.equal(new Set(rooms.map(b=>exhibitKinds[b.projectId])).size,rooms.length);for(const b of rooms){assert.ok(exhibitKinds[b.projectId]);const g=galleryLayout(b);for(const aspect of [.35,.5,.85,1,1.5,2.4]){const l=exhibitLayout(b,g,aspect);assert.ok(l.labelX-l.labelW/2>g.left&&l.labelX+l.labelW/2<g.right,b.id+' label width');assert.ok(l.labelY-l.labelH/2>g.floor&&l.labelY+l.labelH/2<g.ceiling,b.id+' label height');assert.ok(l.objectX-l.maxW/2>g.left&&l.objectX+l.maxW/2<g.right);assert.ok(l.objectZ-l.maxD/2>g.back&&l.objectZ+l.maxD/2<g.tunnel);assert.ok(l.maxH<g.ceiling-g.floor)}}});

test('city registry exposes unique forms and independent growth/publication states',()=>{assert.equal(new Set(buildings.map(b=>b.buildingType)).size,buildings.length);for(const b of buildings){assert.equal(b.buildingId,b.id);assert.equal(b.dimensions.length,3);assert.equal(b.cameraTarget.length,3);assert.ok(['planning','development','validation','complete'].includes(b.developmentStatus));assert.ok(['public','system'].includes(b.publicationStatus))}const site=buildings.find(b=>b.buildingType==='construction-site');assert.ok(site&&!site.detailUrl&&site.title==='IN DEVELOPMENT')});

import * as T from 'three';
import {assemble} from '../js/campus-model.mjs';

for(const b of coloredBuildings)test(b.id+' has a bounded staged structure and clear public portal',()=>{
 const group=new T.Group(),build=assemble(T,b,group);

 assert.ok(group.children.length<=14);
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
    assert.ok(m.visible&&cut>=m.boundingBox.max.y-1e-6);
    assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
   }
  }
 }
 if(!b.detailUrl)return;
 const g=galleryLayout(b);
 // Probe the entire clear width from the plaza to the inside of the jamb.
 group.updateMatrixWorld(true);
 for(const u of [-.4,0,.4])for(const v of [.1,.5,.9]){
  const eye=new T.Vector3(g.window.x+u*g.window.w,v*g.window.h+.054,g.front+1);
  const ray=new T.Raycaster(eye,new T.Vector3(0,0,-1),0,1.13);
  assert.equal(ray.intersectObject(group).length,0);
 }
});

import {campus,unit} from '../js/campus.mjs';
test('six surveyed parcels, common unit, no solid interpenetration',()=>{
 assert.equal(campus.length,6);
 const occupied=[];
 for(const b of coloredBuildings){
  const g=new T.Group();assemble(T,b,g)(1);
  assert.deepEqual(b.position,[b.site.x*unit,0,-b.site.z*unit]);
  const parts=g.userData.parts.map(o=>[o.x+b.site.x,-o.z+b.site.z,o.w/2,o.d/2]);
  for(const [x,z,w,d] of occupied)for(const [X,Z,W,D] of parts)
   assert.ok(Math.abs(x-X)>=w+W-.0001||Math.abs(z-Z)>=d+D-.0001,b.title);
  occupied.push(...parts);
 }
});
for(const b of coloredBuildings.filter(b=>b.detailUrl))test(b.title+' opening schedule, roof level and ground contact',()=>{
 const g=new T.Group();assemble(T,b,g)(1);
 const bounds=new T.Box3().setFromObject(g);
 assert.ok(Math.abs(bounds.max.y/unit-b.site.height)<.02,b.title);
 assert.ok(bounds.min.y<=0);
 const panes=g.userData.parts.filter(o=>o.stage==='glass');
 const lights=g.userData.windows.filter(o=>!o.face.endsWith('door'));
 assert.equal(panes.length,lights.length);
 assert.equal(g.userData.windows.length-lights.length,b.site.floors);
 for(const [i,pane] of panes.entries()){
  const win=lights[i];
  assert.equal(pane.h,win.height);assert.equal(Math.max(pane.d,pane.w),win.width);
  assert.ok(Math.abs(pane.y-pane.h/2-win.sill)<1e-6);
 }
 if(['ABOUT','BAMBOO'].includes(b.title)){
  const ray=new T.Raycaster(new T.Vector3(0,b.height+.2,0),new T.Vector3(0,-1,0),0,1);
  assert.equal(ray.intersectObjects(g.children.filter(m=>m.name!=='fit')).length,0);
 }
});

import {approachDistance} from '../js/architecture-data.mjs';
test('all five descent and return paths clear adjacent structures',()=>{
 for(const b of buildings.filter(b=>b.detailUrl)){
  const offset=approachDistance(b),[x,,z]=b.position;
  assert.ok(offset>.4);
  for(const other of buildings.filter(o=>o!==b)){
   const g=new T.Group();assemble(T,other,g)(1);
   g.position.fromArray(other.position);g.updateMatrixWorld(true);
   const eye=new T.Vector3(x,10,z+b.depth/2+offset);
   assert.equal(new T.Raycaster(eye,new T.Vector3(0,-1,0),0,9.55).intersectObject(g).length,0,b.title);
   eye.y=b.entrancePosition[1];
   assert.equal(new T.Raycaster(eye,new T.Vector3(0,0,-1),0,offset).intersectObject(g).length,0,b.title);
  }
 }
});

import {motionPass} from '../js/motion-pass.mjs';
test('motion pass respects depth, near-plane crossings, resize and disposal',()=>{
 let frame=null,removed=false;
 const ctx={
  createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h),width:w,height:h}),
  putImageData(image){frame=image}
 };
 const layer={style:{},getContext:()=>ctx,setAttribute(){},remove(){removed=true}};
 const canvas={ownerDocument:{createElement:()=>layer},after(){}};
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.01,100);
 for(const [z,c] of [[-2,0xff0000],[-4,0x0000ff]]){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1);
  mesh.setColorAt(0,new T.Color(c));
  mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,z));
  scene.add(mesh);
 }
 const pass=motionPass(T,scene,canvas);
 function centerPixel(z,w){
  camera.position.z=z;camera.updateMatrixWorld();
  pass.draw(camera,null,w,w,false);
  assert.equal(frame.width,w);
  const i=4*(w*w/2+w/2);
  return Array.from(frame.data.slice(i,i+3));
 }
 const front=centerPixel(0,64);
 assert.ok(front[0]>0&&front[2]===0);
 centerPixel(-1.51,64);
 const back=centerPixel(-3,96);
 assert.ok(back[0]===0&&back[2]>0);
 pass.hide();assert.equal(layer.style.visibility,'hidden');
 pass.dispose();assert.ok(removed);
});
