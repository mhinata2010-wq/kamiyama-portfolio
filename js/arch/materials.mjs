// Physically based material library. `size` is the real width of one texture tile in metres,
// so grain, paving joints and formwork boards keep their true dimensions on every part.
const S=(map,size,extra={})=>({map,size,roughness:1,metalness:0,jitter:.05,...extra});
export const specs=Object.freeze({
 concrete:S('concrete',2.4,{tint:'#ffffff',normal:.7}),
 polished:S('concrete',2.4,{tint:'#dedcd6',normal:.12,rough:.42,jitter:0}),
 board:S('board',2.4,{tint:'#f6f3ec',normal:1,jitter:.03}),
 render:S(null,1.2,{relief:'plaster',tint:'#e6e3dc',normal:.35,rough:1.6,jitter:.012}),
 white:S(null,1.2,{relief:'plaster',tint:'#efeeea',normal:.12,rough:1.5,jitter:.006}),
 oak:S('oak',1.2,{tint:'#fff6ea',normal:.5,grain:true,jitter:.14}),
 walnut:S('oak',1.2,{tint:'#84695a',normal:.45,grain:true,rough:.8,jitter:.08}),
 timber:S('oak',1.2,{tint:'#e6d2ba',normal:.7,grain:true,jitter:.13}),
 cedar:S('cedar',1.2,{tint:'#f4ebe0',normal:.8,grain:true,jitter:.05}),
 charred:S('cedar',1.2,{tint:'#50494a',normal:1.3,grain:true,rough:1.25,jitter:.1}),
 deck:S('cedar',1.4,{tint:'#b9ab9c',normal:1,grain:true,rough:1.15,jitter:.06}),
 bamboo:S('bamboo',1,{tint:'#f6ede4',normal:.5,jitter:0}),
 paving:S('paving',2.4,{tint:'#f2eee6',normal:.8,jitter:0}),
 slate:S('slate',1.8,{tint:'#ffffff',normal:.6,jitter:0}),
 gravel:S('gravel',1.5,{tint:'#f3eee4',normal:1,jitter:0}),
 soil:S('gravel',2.1,{tint:'#8b7560',normal:.9,jitter:0}),
 grass:S('grass',2.6,{tint:'#e6e6cf',normal:.9,jitter:0}),
 canopy:S('canopy',26,{tint:'#dfe4d2',normal:1.4,jitter:0}),
 bark:S('bark',.9,{tint:'#ffffff',normal:1.2,jitter:.06}),
 steel:S(null,.8,{relief:'plaster',tint:'#2b2c2d',normal:.10,rough:1.15,metalness:.12,jitter:.02}),
 galvanised:S(null,.5,{relief:'brushed',tint:'#a9adb0',normal:.25,rough:.9,metalness:.92,jitter:.06}),
 aluminium:S(null,.4,{relief:'brushed',tint:'#b9bab8',normal:.1,rough:.62,metalness:1,anisotropy:.55,grain:true,jitter:.02}),
 bronze:S(null,.4,{relief:'brushed',tint:'#4a4038',normal:.25,rough:.7,metalness:.85,grain:true,jitter:.03}),
 zinc:S(null,.9,{relief:'brushed',tint:'#6f7578',normal:.14,rough:.92,metalness:.72,jitter:.045}),
 membrane:S(null,1.2,{relief:'plaster',tint:'#8c8d8b',normal:.5,rough:1.8,jitter:.02}),
 panel:S(null,1,{relief:'brushed',tint:'#101a2b',normal:0,rough:.3,metalness:.1,jitter:.03}),
 rubber:S(null,1,{tint:'#191a1b',rough:.8}),
 leather:S(null,.5,{relief:'plaster',tint:'#26221f',normal:.6,rough:1}),
 paper:S(null,1,{tint:'#f3f0e8',rough:.9}),
 paint:S(null,1,{tint:'#d7d4cc',rough:.55,jitter:.02}),
 lamp:S(null,1,{tint:'#fff3df',rough:1,emissive:'#ffe3bd',glow:3.2,jitter:0}),
 washi:S(null,.5,{relief:'plaster',tint:'#f4e3c6',normal:1.2,rough:1.7,emissive:'#ffc98a',glow:1.1,jitter:0}),
 water:S(null,2,{relief:'plaster',tint:'#10201f',normal:.05,rough:.16,jitter:0})
});
export const roomLimit=6;
/** Interior daylight model shared by every opaque material: image based light is attenuated
 *  by the distance from glazing or an open court, then a restrained lamp term is added. */
export function roomUniforms(T){
 const list=n=>Array.from({length:roomLimit},()=>new T.Vector4(...n));
 return {roomA:{value:list([0,0,0,0])},roomB:{value:list([0,-1,0,0])},roomG:{value:list([0,0,0,0])},roomC:{value:list([0,0,0,0])},roomCount:{value:0}};
}
const roomVertex='\nvec4 rp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nrp=instanceMatrix*rp;\n#endif\nvRoomPos=(modelMatrix*rp).xyz;\n';
const roomHead=`
varying vec3 vRoomPos;
uniform vec4 roomA[${roomLimit}],roomB[${roomLimit}],roomG[${roomLimit}],roomC[${roomLimit}];uniform int roomCount;
vec2 roomLight(vec3 p,vec3 n){
 vec3 q=p+n*.22;
 for(int i=0;i<${roomLimit};i++){
  if(i>=roomCount)break;
  vec3 c=vec3(roomA[i].x,roomB[i].x,roomA[i].y),h=vec3(roomA[i].z,roomB[i].y,roomA[i].w);
  vec3 d=h-abs(q-c);
  if(min(d.x,min(d.y,d.z))<0.)continue;
  vec3 r=q-c;
  // glazing share on the S, E, N and W sides, and distance to each
  vec4 dist=vec4(h.z-r.z,h.x-r.x,h.z+r.z,h.x+r.x);
  vec4 open=roomG[i]*exp(-dist/3.4);
  float sky=max(max(open.x,open.y),max(open.z,open.w));
  float court=roomC[i].w*exp(-max(0.,length(p.xz-roomC[i].xy)-roomC[i].z)/2.1);
  sky=clamp(max(sky,court)+.25*min(sky,court),0.,1.);
  float edge=smoothstep(0.,.22,min(d.x,min(d.y,d.z)));
  return vec2(mix(1.,.16+.72*sky,edge),edge*roomB[i].z);
 }
 return vec2(1.,0.);
}`;
const roomApply=`
#if defined( RE_IndirectDiffuse ) && defined( USE_ENVMAP )
 vec3 rn=inverseTransformDirection(normal,viewMatrix);
 vec2 rl=roomLight(vRoomPos,inverseTransformDirection(nonPerturbedNormal,viewMatrix));
 // light that reaches the interior has mostly bounced off pale, neutral surfaces
 float inner=clamp(1.-rl.x,0.,1.);
 iblIrradiance=mix(iblIrradiance,vec3(dot(iblIrradiance,vec3(.2126,.7152,.0722)))*vec3(1.02,1.,.97),min(1.,inner*1.5))*rl.x;
 irradiance+=rl.y*vec3(1.,.95,.88)*(.93+.12*rn.y)*(1.15-.4*rl.x);
 #ifdef RE_IndirectSpecular
  radiance=mix(radiance,vec3(dot(radiance,vec3(.2126,.7152,.0722))),min(1.,inner*1.6))*mix(.25,1.,rl.x);radiance+=rl.y*vec3(.15,.143,.135);
 #endif
#endif
`;
function roomPatch(mat,uniforms,more){
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRoomPos;').replace('#include <project_vertex>',roomVertex+'#include <project_vertex>');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>'+roomHead).replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>'+roomApply);
  more?.(shader);
 };
 mat.customProgramCacheKey=()=>'room'+(more?.key||'');
 return mat;
}
// The renderer clamps roughness to 0.0525 for highlights; reusing that value for the
// transmitted ray would blur the room behind clear float glass.
function clearGlass(mat){
 mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <transmission_fragment>',mat.userData.chunk)};
 return mat;
}
// Without a transmission pass the pane composites premultiplied: reflected light is added in
// full and only the part lost to Fresnel reflection and absorption is removed from behind.
function fresnelGlass(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  float fc=pow(1.-saturate(dot(normal,normalize(vViewPosition))),5.);
  float fr=.085+.9*fc;
  gl_FragColor=vec4(reflectedLight.directSpecular+reflectedLight.indirectSpecular+vec3(.004,.007,.006),clamp(fr+.10,0.,1.));`);
}
fresnelGlass.key='glass';
function leafShade(shader){
 // Cards carry crown normals, so neither side is flipped; a little sun passes through.
 shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
 .replace('#include <opaque_fragment>',`
  #if NUM_DIR_LIGHTS > 0
   float back=pow(saturate(dot(-directionalLights[0].direction,geometryViewDir)*.5+.5),3.);
   outgoingLight+=diffuseColor.rgb*vec3(.9,1.1,.45)*directionalLights[0].color*.055*(.35+back);
  #endif
  #include <opaque_fragment>`);
}
leafShade.key='leaf';
export function createMaterials(T,tier,{textures=true,onLoad=()=>{}}={}){
 const cache=new Map(),maps=new Map(),uniforms=roomUniforms(T);
 let pending=0,total=0;
 const loader=textures?new T.TextureLoader():null;
 function texture(name,size,color){
  if(!loader)return null;
  const id=name+size;
  if(maps.has(id))return maps.get(id);
  pending++;total++;
  const done=()=>{pending--;onLoad(pending)};
  const t=loader.load('/images/textures/'+name+'.webp',done,undefined,done);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(1/size);t.anisotropy=tier.anisotropy;
  if(color)t.colorSpace=T.SRGBColorSpace;
  maps.set(id,t);return t;
 }
 function get(name){
  if(cache.has(name))return cache.get(name);
  let m;
  if(name==='glass'){
   const base={color:'#ffffff',roughness:.018,metalness:0,ior:1.52,specularIntensity:1,envMapIntensity:1.15,depthWrite:false};
   m=tier.transmission
    ?clearGlass(new T.MeshPhysicalMaterial({...base,transmission:1,thickness:.024,attenuationColor:new T.Color('#c4ded4'),attenuationDistance:.35}))
    :roomPatch(new T.MeshPhysicalMaterial({...base,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),uniforms,fresnelGlass);
  }else if(name==='leaf'||name==='leaf_bamboo'){
   const map=texture(name,1,true);
   m=roomPatch(new T.MeshStandardMaterial({map,alphaTest:map?.38:0,side:T.DoubleSide,roughness:.72,vertexColors:true,alphaToCoverage:tier.samples>0}),uniforms,leafShade);
  }else if(name==='blade'){
   m=roomPatch(new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.8,vertexColors:true}),uniforms,leafShade);
  }else{
   const s=specs[name];if(!s)throw new Error('Unknown material '+name);
   const relief=s.map||s.relief,physical=s.anisotropy&&tier.name!=='low';
   const o={color:s.tint,roughness:s.rough??s.roughness,metalness:s.metalness,vertexColors:true};
   if(s.map)o.map=texture(s.map+'_c',s.size,true);
   if(relief&&s.normal){o.normalMap=texture(relief+'_n',s.size,false);o.normalScale=new T.Vector2(s.normal,s.normal)}
   if(relief&&tier.roughMaps)o.roughnessMap=texture(relief+'_r',s.size,false);
   else if(relief)o.roughness*=s.relief==='brushed'?.5:s.relief==='plaster'?.5:.72;
   o.roughness=Math.min(o.roughness,2);
   if(s.emissive){o.emissive=s.emissive;o.emissiveIntensity=s.glow}
   if(physical){o.anisotropy=s.anisotropy}
   m=roomPatch(new (physical?T.MeshPhysicalMaterial:T.MeshStandardMaterial)(o),uniforms);
  }
  if(name==='glass')m.userData.chunk=T.ShaderChunk.transmission_fragment.replace(/material\.roughness/,'0.');
  m.name=name;cache.set(name,m);return m;
 }
 /** Artwork stays a lit, matt print so it sits in the same light as the wall. */
 function print(map,extra={}){return roomPatch(new T.MeshStandardMaterial({map,roughness:.62,...extra}),uniforms)}
 return {get,print,uniforms,tier,texture,
  get pending(){return pending},get total(){return total},
  spec:name=>specs[name]||{jitter:0,size:1},
  setRooms(rooms){
   uniforms.roomCount.value=rooms.length;
   rooms.forEach((r,i)=>{uniforms.roomA.value[i].set(r.x,r.z,r.hx,r.hz);uniforms.roomB.value[i].set(r.y,r.hy,r.lamp,0);uniforms.roomG.value[i].set(...r.glazing);uniforms.roomC.value[i].set(...(r.court||[0,0,0,0]))});
  },
  dispose(){for(const m of cache.values())m.dispose();for(const t of maps.values())t.dispose();cache.clear();maps.clear()}};
}
