// HDR render target with MSAA, screen-space ambient occlusion from depth, then tone
// mapping once at the end. The low tier renders straight to the canvas.
const vertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const aoShader=`
#include <packing>
varying vec2 vUv;uniform sampler2D depth;uniform mat4 proj,inv;uniform vec2 texel;uniform float near,far;
// reconstruct at texel centres: depth is point sampled, so any offset reads as false relief
vec3 at(ivec2 i){i=clamp(i,ivec2(0),textureSize(depth,0)-1);vec4 p=inv*vec4(vec3((vec2(i)+.5)*texel,texelFetch(depth,i,0).r)*2.-1.,1.);return p.xyz/p.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 ivec2 c=ivec2(gl_FragCoord.xy)*2;float z=texelFetch(depth,c,0).r;if(z>=.99999){gl_FragColor=vec4(1.);return;}
 vec3 p=at(c),r=at(c+ivec2(1,0)),l=at(c-ivec2(1,0)),u=at(c+ivec2(0,1)),d=at(c-ivec2(0,1));
 vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(u.z-p.z)<abs(p.z-d.z)?u-p:p-d,n=cross(dx,dy);n/=max(length(n),1e-12);
 float radius=.55+.012*-p.z,scale=radius*proj[1][1]/-p.z*.5,phase=ign(gl_FragCoord.xy)*6.2832,occ=0.;
 scale=min(scale,.22);
 for(int i=0;i<SAMPLES;i++){
  float f=(float(i)+.5)/float(SAMPLES),a=phase+float(i)*2.39996;
  vec2 o=vec2(cos(a),sin(a))*f*scale;o.x*=texel.x/texel.y;
  vec3 v=at(c+ivec2(o/texel))-p;float q=dot(v,v);
  occ+=max(0.,dot(n,v)/sqrt(q+1e-4)-.09)*smoothstep(radius*radius*1.6,radius*radius*.1,q);
 }
 occ=1.-min(1.,occ*2.1/float(SAMPLES));
 gl_FragColor=vec4(occ,clamp(-p.z/far,0.,1.),0.,1.);
}`;
const finalShader=`
varying vec2 vUv;uniform sampler2D color,ao;uniform vec2 texel;uniform float useAo;
float clean(){
 vec2 c=texture2D(ao,vUv).rg;float s=0.,w=0.;
 for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 t=texture2D(ao,vUv+vec2(x,y)*texel).rg;float k=exp(-abs(t.g-c.g)*900.);s+=t.r*k;w+=k;}
 return s/w;
}
void main(){
 vec3 c=texture2D(color,vUv).rgb;
 // occlusion darkens fill more than direct sun: bright texels keep their energy
 if(useAo>.5){float o=clean(),lum=dot(c,vec3(.2126,.7152,.0722));c*=mix(o,1.,smoothstep(.55,2.2,lum)*.6);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function createPipeline(T,renderer,tier){
 if(!tier.ao)return {setSize(){},render(scene,camera){renderer.setRenderTarget(null);renderer.render(scene,camera)},dispose(){}};
 const size=new T.Vector2(1,1);
 const main=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:tier.samples,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
 const ao=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),scene2=new T.Scene(),cam=new T.Camera();quad.frustumCulled=false;scene2.add(quad);
 const aoMat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:aoShader,defines:{SAMPLES:tier.ao},depthTest:false,depthWrite:false,toneMapped:false,
  uniforms:{depth:{value:main.depthTexture},proj:{value:new T.Matrix4()},inv:{value:new T.Matrix4()},texel:{value:new T.Vector2()},near:{value:.1},far:{value:900}}});
 const out=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:finalShader,depthTest:false,depthWrite:false,uniforms:{color:{value:main.texture},ao:{value:ao.texture},texel:{value:new T.Vector2()},useAo:{value:1}}});
 return {
  setSize(){renderer.getDrawingBufferSize(size);main.setSize(size.x,size.y);ao.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2));aoMat.uniforms.texel.value.set(1/size.x,1/size.y);out.uniforms.texel.value.set(2/size.x,2/size.y)},
  render(scene,camera){
   renderer.setRenderTarget(main);renderer.render(scene,camera);
   aoMat.uniforms.proj.value.copy(camera.projectionMatrix);aoMat.uniforms.inv.value.copy(camera.projectionMatrixInverse);aoMat.uniforms.far.value=camera.far;
   quad.material=aoMat;renderer.setRenderTarget(ao);renderer.render(scene2,cam);
   quad.material=out;renderer.setRenderTarget(null);renderer.render(scene2,cam);
  },
  dispose(){main.depthTexture.dispose();main.dispose();ao.dispose();aoMat.dispose();out.dispose();quad.geometry.dispose()}
 };
}
