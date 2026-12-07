import * as T from 'three';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';

const dynamics = /* glsl */`
uniform sampler2D seedMap;
uniform float time, dt, gather;
uniform vec3 wake[5];
uniform vec2 impulse[5];
vec3 form(vec4 s,float t) {
  float a=s.x+0.13*t+0.6*sin(0.29*t+2.6*s.y)+0.24*sin(1.5*s.x+0.25*t);
  float h=s.y+.095*sin(2.0*a+t*.37)*(1.-s.y*s.y);
  float r=sqrt(max(.001,1.-h*h));
  float phase=3.0*a+4.6*h+.37*t;
  float fold=.87+.21*sin(phase)+.16*cos(2.*a-5.2*h-.5*t)+.08*sin(6.*a+h*4.+t*.28);
  float shell=fold*(.98+.085*s.z);
  vec3 p=vec3(1.12*r*cos(a),h*1.05,r*sin(a))*shell;
  p.x*=.82;p.y*=1.15;p.xy+=vec2(.24*sin(4.2*h+.55*t),.23*sin(a*2.+t*.31)*r);
  p.z+=.19*cos(4.*a-2.7*h);
  // A small population peels off the skin and follows its folded streamline.
  float plume=pow(max(0.,(s.w-.78)/.22),2.);
  p+=plume*vec3(-1.5*r+.6*sin(a+t*.5),.45+sin(a*1.8+t*.28)*.7,1.1*cos(a));

  // Streamlines narrow toward a common throat. Each grain keeps its seed and velocity.
  float lane=floor(s.w*7.);
  float u=fract((s.y+1.)*.5+t*.065+.035*sin(s.x));
  float hStream=cos(6.283185*u);
  float level=.5+.5*hStream;
  float aStream=s.x*.32+lane*.89+3.4*level+.42*t+.24*sin(6.*u+t*.31);
  float radius=(.10+1.65*pow(level,1.13))*(.80+.25*s.z+.17*sin(aStream*3.)+.11*sin(level*8.+t*.34));
  vec3 stream=vec3(radius*cos(aStream)+.31*sin(level*5.),2.12*hStream-.22+.46*level*sin(aStream*2.+.38*t)+.27*s.z+.16*sin(s.x*2.+level*6.),
                   radius*.7*sin(aStream)+.13*sin(3.*level+t*.25));
  return mix(p*1.32,stream,gather);
}
`;
const velocityShader = dynamics + /* glsl */`
void main(){
 vec2 uv=gl_FragCoord.xy/resolution.xy;
 vec4 seed=texture2D(seedMap,uv);
 vec3 p=texture2D(positionMap,uv).xyz,v=texture2D(velocityMap,uv).xyz;
 vec3 target=form(seed,time), tangent=(form(seed,time+.035)-target)/.035;
 vec3 force=(target-p)*12.+(tangent-v)*5.;
 for(int i=0;i<5;i++){
   vec2 q=p.xy-wake[i].xy;
   float w=exp(-dot(q,q)*2.6)*wake[i].z;
   vec2 drag=impulse[i];float spin=drag.x*.6-drag.y*.35;
   force.xy+=w*(drag*3.3+vec2(-q.y,q.x)*spin*4.1);
   force.z+=w*length(drag)*(.4+.25*seed.z);
 }
 v+=force*dt;float speed=length(v);v*=min(1.,4.6/max(.001,speed));
 gl_FragColor=vec4(v,1.);
}`;
const positionShader = dynamics + /* glsl */`
uniform float resetState;
void main(){
 vec2 uv=gl_FragCoord.xy/resolution.xy;vec4 s=texture2D(seedMap,uv);
 vec3 p=texture2D(positionMap,uv).xyz;
 gl_FragColor=vec4(resetState>.5 ? form(s,time) : p+texture2D(velocityMap,uv).xyz*dt,1.);
}`;
export function createCloud(renderer:T.WebGLRenderer,scene:T.Scene){
 const N=window.innerWidth<660?112:160;
 const gpu=new GPUComputationRenderer(N,N,renderer);
 gpu.setDataType(T.HalfFloatType);
 const seeds=gpu.createTexture(),p0=gpu.createTexture(),v0=gpu.createTexture();
 const uv=new Float32Array(N*N*2);
 let rng=128573;
 const rand=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 const seedsData=seeds.image.data as Float32Array;
 for(let i=0;i<N*N;i++){
   const j=i*4;seedsData[j]=rand()*Math.PI*2;seedsData[j+1]=rand()*2-1;
   seedsData[j+2]=rand()+rand()-1;seedsData[j+3]=rand();
   uv[i*2]=((i%N)+.5)/N;uv[i*2+1]=(Math.floor(i/N)+.5)/N;
 }
 seeds.needsUpdate=true;
 const P=gpu.addVariable('positionMap',positionShader,p0),V=gpu.addVariable('velocityMap',velocityShader,v0);
 gpu.setVariableDependencies(P,[P,V]);gpu.setVariableDependencies(V,[P,V]);
 const wakes=Array.from({length:5},()=>new T.Vector3(0,0,0));
 const impulses=Array.from({length:5},()=>new T.Vector2());
 const uniforms={seedMap:{value:seeds},gather:{value:0},time:{value:0},dt:{value:0},wake:{value:wakes},impulse:{value:impulses}};
 Object.assign(P.material.uniforms,uniforms,{resetState:{value:1}});
 Object.assign(V.material.uniforms,uniforms);
 const error=gpu.init();if(error)throw Error(error);
 for(const variable of [P,V]){
  renderer.setRenderTarget(gpu.getCurrentRenderTarget(variable));
  const gl=renderer.getContext();if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete particle framebuffer');
 }
 renderer.setRenderTarget(null);gpu.compute();P.material.uniforms.resetState.value=0;
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(N*N*3),3));
 geometry.setAttribute('lookup',new T.BufferAttribute(uv,2));
 const mat=new T.ShaderMaterial({
  uniforms:{state:{value:gpu.getCurrentRenderTarget(P).texture},seeds:{value:seeds},px:{value:500},gain:{value:1},gather:uniforms.gather,velocity:{value:gpu.getCurrentRenderTarget(V).texture},time:uniforms.time},
  vertexShader:`attribute vec2 lookup;uniform sampler2D state,seeds;uniform float px,time,gather,gain;uniform sampler2D velocity;varying vec2 axis;varying float stretch;varying float light,depth,grain;
  void main(){
   vec4 s=texture2D(seeds,lookup);vec3 p=texture2D(state,lookup).xyz;
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
   grain=fract(sin(s.x*31.2+s.w*113.)*4358.545);
   vec3 norm=normalize(p+.05);float side=max(0.,dot(norm,normalize(vec3(-.44,.74,.55))));
   float band=.5+.5*sin(p.y*6.5-p.x*2.3+p.z*3.3+time*.49);
   light=.14+.33*side+.20*band+.55*pow(grain,11.)+1.65*pow(max(0.,side*band),9.);
   light*=(1.+.5*smoothstep(6.,16.,-mv.z));depth=clamp((p.z+1.5)/3.,0.,1.);
   float size=.005+.015*pow(grain,2.)+.031*pow(grain,13.);
   
   vec3 velocityEye=mat3(modelViewMatrix)*texture2D(velocity,lookup).xyz;
   axis=normalize(vec2(velocityEye.x,-velocityEye.y)+vec2(.00001));
   stretch=gather*(.50+min(1.45,length(velocityEye)*.75));
   light*=(1.+gather*(.22+.34*band));
   gl_PointSize=clamp(size*mix(1.,.77,gather)*px/max(.1,-mv.z),mix(.85,1.05,gather),18.)*(1.+stretch);
  }`,
  fragmentShader:`uniform float gain,gather;varying vec2 axis;varying float stretch,light,depth,grain;
  void main(){
   vec2 c=gl_PointCoord*2.-1.;vec2 side=vec2(-axis.y,axis.x);c+=side*dot(side,c)*stretch;float d=dot(c,c);if(d>1.)discard;
   vec3 n=vec3(c.x,-c.y,sqrt(1.-d));
   float diffuse=.63+.37*max(0.,dot(n,normalize(vec3(-.3,.6,.8))));
   float l=light*diffuse*(.52+.43*depth)*(1.-min(1.,stretch)*smoothstep(.38,1.,d));
   gl_FragColor=vec4(vec3(.87,.93,.94)*l,gain*mix(1.,.47+.42*grain,gather)*(1.-gather*smoothstep(.44,1.,d)));
  }`
 });
 const haloGeometry=new T.BufferGeometry();const indices=uv.filter((_,i)=>Math.floor(i/2)%32===0);
 haloGeometry.setAttribute('lookup',new T.BufferAttribute(indices,2));
 haloGeometry.setAttribute('position',new T.BufferAttribute(new Float32Array(indices.length/2*3),3));
 const halo=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:mat.uniforms,
 vertexShader:`attribute vec2 lookup;uniform sampler2D state;uniform float px,gain,gather;varying float power;
 void main(){vec3 p=texture2D(state,lookup).xyz;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 power=gain*(1.+.65*gather)*(.023+.075*pow(max(0.,dot(normalize(p),normalize(vec3(-.44,.74,.55)))),4.));
 gl_PointSize=clamp(.23*px/max(.1,-mv.z),1.,64.);}`,
 fragmentShader:`varying float power;void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(.84,.92,.95,exp(-dot(q,q)*25.)*power);}`});
 const haze=new T.Points(haloGeometry,halo);haze.position.y=3.4;haze.frustumCulled=false;scene.add(haze);
 const points=new T.Points(geometry,mat);points.position.y=3.4;points.frustumCulled=false;scene.add(points);
 let slot=0,elapsed=0;
 return {count:N*N,inject(x:number,y:number,vx:number,vy:number){
   slot=(slot+1)%5;wakes[slot].set(x,y-3.4,1);impulses[slot].set(vx,vy).clampLength(0,4);
 },render(dt:number,px:number,gather:number,gain:number){
   
   uniforms.gather.value=gather;mat.uniforms.gain.value=gain;uniforms.dt.value=dt;elapsed+=dt;uniforms.time.value=elapsed;
   for(const w of wakes)w.z*=Math.exp(-3.4*dt);
   mat.transparent=gather>0;mat.depthWrite=gather===0;gpu.compute();mat.uniforms.velocity.value=gpu.getCurrentRenderTarget(V).texture;mat.uniforms.state.value=gpu.getCurrentRenderTarget(P).texture;mat.uniforms.px.value=px;
 },dispose(){scene.remove(points,haze);halo.dispose();haloGeometry.dispose();geometry.dispose();mat.dispose();seeds.dispose();gpu.dispose();}};
}
