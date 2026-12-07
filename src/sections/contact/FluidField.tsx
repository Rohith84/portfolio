'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const vert = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const advect = `varying vec2 vUv; uniform sampler2D field; uniform vec2 texel; uniform float dt; uniform float decay; void main(){vec2 v=texture2D(field,vUv).xy; vec2 p=vUv-v*dt*texel*38.; vec2 n=texture2D(field,p).xy; gl_FragColor=vec4(n*decay,0.,1.);}`;
const force = `varying vec2 vUv; uniform sampler2D field; uniform vec2 point; uniform vec2 impulse; uniform float radius; uniform float idle; uniform float time; void main(){vec2 v=texture2D(field,vUv).xy; vec2 d=(vUv-point)*vec2(1.7,1.); float w=exp(-dot(d,d)/(radius*radius)); v+=impulse*w; v+=vec2(sin(vUv.y*15.+time),cos(vUv.x*12.-time))*idle*0.0007; gl_FragColor=vec4(v,0.,1.);}`;
const pressure = `varying vec2 vUv; uniform sampler2D vel; uniform sampler2D pressureTex; uniform vec2 texel; uniform int mode; void main(){vec2 l=texture2D(vel,vUv-vec2(texel.x,0.)).xy,r=texture2D(vel,vUv+vec2(texel.x,0.)).xy,b=texture2D(vel,vUv-vec2(0.,texel.y)).xy,t=texture2D(vel,vUv+vec2(0.,texel.y)).xy; float div=.5*((r.x-l.x)+(t.y-b.y)); float p=(texture2D(pressureTex,vUv-vec2(texel.x,0.)).r+texture2D(pressureTex,vUv+vec2(texel.x,0.)).r+texture2D(pressureTex,vUv-vec2(0.,texel.y)).r+texture2D(pressureTex,vUv+vec2(0.,texel.y)).r-div)*.25; gl_FragColor= mode==0?vec4(p,0.,0.,1.):vec4(texture2D(vel,vUv).xy-vec2((texture2D(pressureTex,vUv+vec2(texel.x,0.)).r-texture2D(pressureTex,vUv-vec2(texel.x,0.)).r),(texture2D(pressureTex,vUv+vec2(0.,texel.y)).r-texture2D(pressureTex,vUv-vec2(0.,texel.y)).r))*.5,0.,1.);}`;

const displacement = `varying vec2 vUv;
uniform sampler2D history, velocity;
uniform float dt;
void main(){
  vec2 v=texture2D(velocity,vUv).xy;
  vec2 d=texture2D(history,vUv-v*dt*.18).xy;
  gl_FragColor=vec4(clamp(d*exp(-2.8*dt)+v*dt,vec2(-.18),vec2(.18)),0.,1.);
}`;
const surfaceVertex = `attribute vec2 center;
attribute vec2 symbol;
uniform vec2 screen;
uniform float time, moving, displaced;
uniform sampler2D offsets;
varying vec2 local;
varying float shape;
void main(){
  vec2 delta=texture2D(offsets,center).xy*displaced;
  vec2 pos=center+delta;
  pos.y+=moving*.008*sin(8.*center.x+time+3.*center.y);
  local=position.xy; shape=symbol.x;
  gl_Position=vec4(pos*2.-1.+local*symbol.y/screen,0.,1.);
}`;
const symbols = `varying vec2 local; varying float shape;
void main(){
  vec2 q=abs(local);
  if(shape<.5 && length(local)>1.)discard;
  if(shape>1.5 && shape<2.5 && q.x>(1.-local.y)*.5)discard;
  if(shape>2.5 && min(q.x,q.y)>.26)discard;
  gl_FragColor=vec4(1.);
}`;

export default function FluidField(){
 const canvas=useRef<HTMLCanvasElement>(null);
 const [error,report]=useState('');
 useEffect(()=>{
  const el=canvas.current!;
  const debug=new URLSearchParams(location.search).get('stage');
  const stage=debug===null?8:Number(debug);
  let frame=0;
  const cleanup:Array<()=>void>=[];
  const fail=(reason:unknown)=>{
    cancelAnimationFrame(frame);
    const message=reason instanceof Error?reason.message:String(reason);
    console.error('Contact playground',message);
    report(message);
  };
  try{
    const renderer=new THREE.WebGLRenderer({canvas:el,antialias:true});
    cleanup.push(()=>renderer.dispose());
    renderer.debug.onShaderError=(gl,program,vs,fs)=>{
      throw Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].filter(Boolean).join(' ')||'GPU shader failed to link');
    };
    const gl=renderer.getContext();
    const width=128,height=96;
    function buffer(){
      const rt=new THREE.WebGLRenderTarget(width,height,{type:THREE.HalfFloatType,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
      cleanup.push(()=>rt.dispose());
      renderer.setRenderTarget(rt);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Half-float framebuffer is incomplete.');
      renderer.clear();return rt;
    }
    if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('This WebGL context cannot render half-float fields.');
    let read=buffer(),write=buffer(),p=buffer(),nextP=buffer(),d=buffer(),nextD=buffer();
    const material=(fragmentShader:string, uniforms:Record<string,THREE.IUniform>,vertexShader=vert)=>{
      const m=new THREE.ShaderMaterial({uniforms,fragmentShader,vertexShader,depthTest:false,depthWrite:false});
      cleanup.push(()=>m.dispose());return m;
    };
    const texel=new THREE.Vector2(1/width,1/height);
    const pointer=new THREE.Vector2(-10,-10),impulse=new THREE.Vector2();
    const u=(value:unknown)=>({value});
    const transport=material(advect,{field:u(null),texel:u(texel),dt:u(0),decay:u(1)});
    const inject=material(force,{field:u(null),point:u(pointer),impulse:u(impulse),radius:u(.09),idle:u(1),time:u(0)});
    const project=material(pressure,{vel:u(null),pressureTex:u(null),texel:u(texel),mode:u(0)});
    const restore=material(displacement,{history:u(null),velocity:u(null),dt:u(0)});
    const preview=material('varying vec2 vUv; uniform sampler2D field;void main(){vec2 v=texture2D(field,vUv).xy;gl_FragColor=vec4(vec3(min(1.,length(v)*28.)),1.);}',{field:u(null)});
    const camera=new THREE.Camera(),quad=new THREE.PlaneGeometry(2,2);
    const pass=new THREE.Mesh(quad,transport);
    cleanup.push(()=>quad.dispose());
    pass.frustumCulled=false;
    function blit(shader:THREE.ShaderMaterial,dest:THREE.WebGLRenderTarget|null){
      pass.material=shader;renderer.setRenderTarget(dest);renderer.render(pass,camera);
    }
    const geo=new THREE.InstancedBufferGeometry();
    geo.setAttribute('position',quad.attributes.position);geo.setIndex(quad.index);
    const count=5400, centers=[],attributes=[];
    for(let i=0;i<count;i++){
      const col=i%100,row=Math.floor(i/100),x=(col+.5+(row%2)*.45)/100;
      centers.push(x,(row+.5)/54*(.5+.045*Math.cos(x*8)));
      attributes.push((i+row)%4,3.4+(i*13%7)*.36);
    }
    geo.setAttribute('center',new THREE.InstancedBufferAttribute(new Float32Array(centers),2));
    geo.setAttribute('symbol',new THREE.InstancedBufferAttribute(new Float32Array(attributes),2));
    geo.instanceCount=stage===1?100:count;
    const screen=new THREE.Vector2();
    const surface=material(symbols,{screen:u(screen),time:u(0),moving:u(stage>=3?1:0),displaced:u(stage>=7?1:0),offsets:u(d.texture)},surfaceVertex);
    const mesh=new THREE.Mesh(geo,surface);mesh.frustumCulled=false;
    cleanup.push(()=>geo.dispose());
    const resize=()=>{screen.set(el.clientWidth,el.clientHeight);renderer.setSize(screen.x,screen.y,false)};
    resize();const observer=new ResizeObserver(resize);observer.observe(el);cleanup.push(()=>observer.disconnect());
    let previous=false;
    const move=(e:PointerEvent)=>{
      const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height;
      if(previous){impulse.x+=9*(x-pointer.x);impulse.y+=9*(y-pointer.y);impulse.clampLength(0,.9)}
      pointer.set(x,y);previous=true;
    };
    const reset=()=>{previous=false};
    const events=new AbortController();
    for(const type of ['pointerdown','pointermove'] as const)el.addEventListener(type,move,{signal:events.signal});
    for(const type of ['pointerup','pointercancel','pointerleave'])el.addEventListener(type,reset,{signal:events.signal});
    el.addEventListener('webglcontextlost',()=>fail('WebGL context lost. Reload to retry.'),{signal:events.signal});
    cleanup.push(()=>events.abort());
    const triangle=material('varying vec2 vUv;void main(){if(abs(vUv.x-.5)>.4*(1.-vUv.y))discard;gl_FragColor=vec4(1.);}',{});
    let last=performance.now();
    function render(now:number){
      try{
        const dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;
        if(stage>=6){
          transport.uniforms.field.value=read.texture;transport.uniforms.dt.value=dt;transport.uniforms.decay.value=Math.exp(-2*dt);
          blit(transport,write);[read,write]=[write,read];
        }
        if(stage>=4){
          inject.uniforms.field.value=read.texture;inject.uniforms.time.value=now*.0004;
          if(stage===4)impulse.set(0,0);
          blit(inject,write);[read,write]=[write,read];impulse.set(0,0);
        }
        if(stage>=6){
          project.uniforms.vel.value=read.texture;project.uniforms.mode.value=0;
          for(let i=0;i<8;i++){project.uniforms.pressureTex.value=p.texture;blit(project,nextP);[p,nextP]=[nextP,p]}
          project.uniforms.mode.value=1;project.uniforms.pressureTex.value=p.texture;blit(project,write);[read,write]=[write,read];
        }
        if(stage>=7){
          restore.uniforms.history.value=d.texture;restore.uniforms.velocity.value=read.texture;restore.uniforms.dt.value=dt;
          blit(restore,nextD);[d,nextD]=[nextD,d];
        }
        if(stage===0)blit(triangle,null);
        else if(stage>=4&&stage<=7){preview.uniforms.field.value=stage===7?d.texture:read.texture;blit(preview,null)}
        else{surface.uniforms.time.value=now*.0005;surface.uniforms.offsets.value=d.texture;renderer.setRenderTarget(null);renderer.render(mesh,camera)}
        if(debug&&stage>=5){
          const sample=new Uint16Array(4);
          renderer.readRenderTargetPixels(stage>=7?d:read,Math.max(0,Math.min(width-1,Math.floor(pointer.x*width))),Math.max(0,Math.min(height-1,Math.floor(pointer.y*height))),1,1,sample);
          el.dataset.probe=String(Array.from(sample.slice(0,2),THREE.DataUtils.fromHalfFloat));
        }
        frame=requestAnimationFrame(render);
      }catch(e){fail(e)}
    }
    report('');render(performance.now());
  }catch(e){fail(e)}
  return ()=>{cancelAnimationFrame(frame);cleanup.reverse().forEach(fn=>fn())};
 },[]);
 return <><canvas ref={canvas} aria-label="Interactive GPU fluid geometry" style={{position:'absolute',inset:0,width:'100%',height:'100%',touchAction:'pan-y'}}/>{error&&<><svg aria-hidden="true" width="100%" height="50%" style={{position:'absolute',bottom:0}}><defs><pattern id="symbols" width="22" height="18" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="2" fill="white"/><path d="M14 11h4v4h-4z" fill="white"/></pattern></defs><rect width="100%" height="100%" fill="url(#symbols)"/></svg><p role="status" style={{position:'absolute',top:120,left:24}}>Static preview. {error}</p></>}</>;
}
