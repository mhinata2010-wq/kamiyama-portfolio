// One clear-day light environment. The analytic sky, the image based light and the
// directional sun share the same direction, so reflections, fill and shadows agree.
export const sunDirection=Object.freeze([-.56,.66,.50]);
const sky=`
varying vec3 vDir;uniform vec3 sun;uniform float ground;
float h(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<7;i++){s+=a*n2(p);p=m*p;a*=.5;}return s;}
void main(){
 vec3 d=normalize(vDir);float y=max(d.y,0.);float mu=max(dot(d,sun),0.);
 // luminance falls with elevation, hue deepens, aureole widens around the sun
 vec3 zenith=vec3(.085,.215,.52),mid=vec3(.22,.42,.78),low=vec3(.72,.80,.86);
 vec3 c=mix(low,mix(mid,zenith,smoothstep(.12,.85,y)),1.-exp(-y*5.2));
 c+=vec3(1.,.82,.6)*(.20*pow(mu,6.)+.55*pow(mu,48.));
 // fair-weather cloud on a plane, lit from the sun side
 vec2 p=d.xz/(y+.11)*.62+vec2(3.7,1.2);
 float a=fbm(p),b=fbm(p+sun.xz*.11),cover=smoothstep(.50,.80,a)*smoothstep(.015,.16,y);
 float wisps=smoothstep(.42,.9,fbm(p*vec2(.45,1.5)+9.))*.24*smoothstep(.1,.4,y);
 vec3 cloud=mix(vec3(.60,.66,.74),vec3(1.50,1.46,1.40),clamp(.55+(a-b)*3.2,0.,1.));
 c=mix(c,vec3(1.1,1.12,1.15),wisps);c=mix(c,cloud,cover*.9);
 if(ground>.5){
  // bounce and a tree line for the reflection environment only
  float ridge=.035+.05*fbm(vec2(atan(d.z,d.x)*3.,2.));
  vec3 trees=vec3(.055,.075,.035),floorC=vec3(.25,.26,.17);
  if(d.y<ridge)c=mix(trees,c,smoothstep(ridge-.02,ridge,d.y));
  if(d.y<0.)c=mix(trees,floorC,smoothstep(0.,-.16,d.y));
 }else if(d.y<0.)c=low;
 gl_FragColor=vec4(c*1.05,1.);
}`;
export const haze='#c3cfd9';
export function createLighting(T,renderer,scene,tier){
 const dir=new T.Vector3(...sunDirection).normalize();
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sun:{value:dir},ground:{value:0}},
  vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:sky});
 const dome=new T.Mesh(new T.SphereGeometry(50,32,16),mat),domeScene=new T.Scene();domeScene.add(dome);
 const capture=size=>{
  const rt=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,generateMipmaps:false});
  const cam=new T.CubeCamera(.1,100,rt),tone=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;cam.update(renderer,domeScene);renderer.toneMapping=tone;return rt;
 };
 const background=capture(tier.sky);
 mat.uniforms.ground.value=1;const reflect=capture(256);
 const pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromCubemap(reflect.texture);
 pmrem.dispose();reflect.dispose();dome.geometry.dispose();mat.dispose();
 scene.background=background.texture;scene.environment=env.texture;scene.environmentIntensity=1.05;
 scene.fog=new T.FogExp2(haze,.0019);
 const sun=new T.DirectionalLight('#fff0dc',5.6);
 sun.position.copy(dir).multiplyScalar(90).add(new T.Vector3(2,0,-2));sun.target.position.set(2,0,-2);
 sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-43,right:43,bottom:-36,top:36,near:20,far:170});
 sun.shadow.mapSize.setScalar(Math.min(tier.shadow,renderer.capabilities.maxTextureSize));
 sun.shadow.bias=-.00018;sun.shadow.normalBias=.028;sun.shadow.radius=tier.name==='low'?1.5:2.2;
 scene.add(sun,sun.target);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 return {sun,dispose(){scene.remove(sun,sun.target);sun.shadow.map?.dispose();sun.dispose();background.dispose();env.dispose();scene.background=scene.environment=null}};
}
