// Linear radiance panorama. PMREM is generated once by WebGLRenderer.
export function daylight(T,scene){
 const w=256,h=w/2,data=new Float32Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=2*Math.PI*x/w,e=Math.sin((y/h-.5)*Math.PI);
  const skyline=.035+.022*Math.sin(17*a)+.015*Math.cos(43*a);
  const glow=5*Math.exp(-18*((Math.cos(a)+.72)**2+(Math.sin(a)-.69)**2+(e-.45)**2));
  const haze=.8*Math.exp(-5*Math.abs(e));
  const rgb=e<0?[.26,.24,.21]:e<skyline?[.17,.21,.16]:[.48+haze+glow,.66+haze+glow,.89+haze+glow];
  data.set([...rgb,1],4*(y*w+x));
 }
 const sky=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
 sky.mapping=T.EquirectangularReflectionMapping;sky.needsUpdate=true;
 scene.environment=sky;scene.environmentIntensity=.64;
 const lamp=new T.PointLight(0xffdcad,0,2.3,2);
 scene.add(lamp);
 return {lamp,dispose(){sky.dispose()}};
}

export function glazing(T){
 // Single-pass Fresnel reflections over real geometry behind each pane.
 return new T.MeshPhysicalMaterial({transparent:true,opacity:.19,depthWrite:false,
  roughness:.085,ior:1.51,clearcoat:.65,clearcoatRoughness:.1,specularIntensity:1});
}

export function finishMaterial(T,kind){
 if(kind==='glass')return glazing(T);
 if(kind==='steel')return new T.MeshStandardMaterial({metalness:.78,roughness:.32});
 if(kind==='plain')return new T.MeshLambertMaterial();
 const timber=kind==='wood',floor=kind==='floor';
 const mat=new T.MeshStandardMaterial({roughness:timber?.47:floor?.56:.86});
 // Tile in metres across adjacent instances, independent of their dimensions.
 const size=128,albedo=new Uint8Array(size*size*4),normal=new Uint8Array(albedo.length);
 let seed=71;
 for(let i=0;i<size*size;i++){
  seed=16807*seed%2147483647;
  const noise=seed/2147483647-.5,x=i%size,y=Math.floor(i/size);
  const grain=Math.sin(y*1.57+2*Math.sin(x*Math.PI/64)+noise);
  const joint=floor&&(x===0||y===0);
  const c=joint?142:Math.round(222+noise*39+(timber?grain*13:0));
  albedo.set([c,c,c,255],4*i);
  normal.set([128+noise*16,joint?88:128+noise*22,255,255],4*i);
 }
 function tile(bytes){
  const t=new T.DataTexture(bytes,size,size);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
  return t;
 }
 mat.map=tile(albedo);mat.normalMap=tile(normal);
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec4 local=vec4(position,1.);
   #ifdef USE_INSTANCING
    local=instanceMatrix*local;
   #endif
   vec3 p=local.xyz/.36;
   vec3 n=abs(normal);
   vec2 st=n.y>.5?p.xz:n.x>.5?p.zy:p.xy;
   vMapUv=st*${timber?'vec2(.55,2.0)':floor?'vec2(.833333)':'vec2(1.5)'};
   vNormalMapUv=vMapUv;`);
 };
 mat.customProgramCacheKey=()=>kind;
 mat.addEventListener('dispose',()=>{mat.map.dispose();mat.normalMap.dispose()});
 return mat;
}
