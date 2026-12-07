import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { ParticleWake } from './ParticleWake';

function generator(seed: number) {
  let value = seed;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

// A folded ribbon carries fine sediment along its surface. A second, looser
// population shares the flow but sits above and below the folds.
function cloud(count: number) {
  const random = generator(81773);
  const positions = new Float32Array(count * 3);
  const attributes = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const band = Math.floor(random() * 5);
    const onRidge = random() < .50;
    const across = onRidge
      ? (band - 2) * .43 + (random() - .5) * .10
      : (random() - .5) * 2;
    const spray = Math.pow(random(), 5);
    const thickness = (random() - .5) * (.14 + 1.16 * spray);
    positions.set([angle, across, thickness], i * 3);
    const seed = random();
    // Draw the sparse luminous inclusions after their translucent carrier.
    const pearl = i >= count - Math.ceil(count * .00065);
    const diameter = pearl ? .080 + random() * .08 : .009 + .061 * Math.pow(random(), 2.4);
    attributes.set([seed, diameter, spray], i * 3);
  }
  return {positions, attributes};
}


const vertex = `
  attribute vec3 grain;
  uniform float uClock, uPull, uScale, uGesture;
  uniform sampler2D uWake;
  varying vec4 surface;
  varying vec3 focus;
  void main() {
    float a = position.x, v = position.y, h = position.z;
    float t = uClock * .47;
    // Vary the folds independently: there is no rigid object spinning underneath.
    float twist = a + .46*sin(2.*a + .63*t) + .55*v + .34*t;
    float fold = 2.*a + 1.9*v + .51*t;
    float radius = .95 + .51*v + .27*cos(fold) + .18*sin(3.*a-t*.34);
    vec3 p = vec3(radius*cos(twist), .78*sin(2.*a+.8*v+.32*t), radius*sin(twist));
    p.x *= 1.36;
    p.y += .60*v-.26 + .51*sin(a-.61*t) + .34*sin(fold+1.1*v);
    p.z += .55*cos(a+v+.35*t);
    p += h*vec3(sin(a*4.+t),cos(a*3.-t),1.5);
    p += grain.z*.30*vec3(sin(grain.x*80.+t),cos(grain.x*57.-t),sin(grain.x*61.));
    p.xz *= .93-.34*uPull;
    p.y = p.y*(1.+.39*uPull)-2.6*uPull;
    vec4 eye = modelViewMatrix*vec4(p,1.);
    gl_Position = projectionMatrix*eye;
    if (uGesture > 0.) {
      vec2 uv=gl_Position.xy/gl_Position.w*.5+.5;
      vec4 packedWake=texture2D(uWake,clamp(uv,0.,1.));
      vec2 displacement=vec2(dot(packedWake.rg,vec2(256.,1.)),dot(packedWake.ba,vec2(256.,1.)))/257.-32768./65535.;
      float depth=clamp(5.6/(-eye.z),.55,1.55);
      vec2 drift=displacement*uGesture*depth*(.84+.31*grain.x);
      eye.xy+=2.*drift*(-eye.z)/projectionMatrix[1][1];
      eye.z+=dot(drift,vec2(cos(twist),sin(fold)))*.48;
      gl_Position=projectionMatrix*eye;
    }

    float z = -eye.z;
    float size = grain.y * uScale / max(.15,z);
    float blur = clamp(abs(z-5.35)*.39,0.,1.5);
    float bokeh = smoothstep(.58,1.38,blur);
    gl_PointSize = clamp(size*(1.+.68*bokeh)+1.5*blur,1.25,80.);
    float crest = pow(max(0.,cos(fold+.65*sin(a+t*.25))),6.);
    float facing = .5+.5*cos(twist+.67*v-.7);
    float scatter = (.25+.43*facing+.66*crest)*(.68+.54*grain.x);
    surface = vec4(grain.x, scatter, smoothstep(.055,.105,grain.y), grain.z);
    focus = vec3(blur,clamp((7.4-z)*.27,.27,1.),clamp(size,0.,1.));
  }`;

const fragment = `
  uniform float uStory,uArrival;
  varying vec4 surface;
  varying vec3 focus;
  void main() {
    vec2 uv = 2.*gl_PointCoord-1.;
    float seed=surface.x;
    float spin=seed*63.;
    uv=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*uv;
    uv.y*=1.06+.45*fract(seed*23.);
    float angle=atan(uv.y,uv.x);
    float edge=.86+.048*sin(3.*angle+spin)+.036*cos(5.*angle-spin);
    float distanceToEdge=length(uv)/edge;
    distanceToEdge=mix(distanceToEdge,length(2.*gl_PointCoord-1.),surface.z);
    float feather=.18+.46*focus.x+.16*(1.-focus.z)+.25*surface.z;
    float coverage=1.-smoothstep(1.-feather,1.14,distanceToEdge);
    if(coverage<.013) discard;
    float facet=.83+.17*cos(uv.x*2.3-uv.y*1.8+spin);
    float light=(surface.y*facet+surface.z*(.94-.66*distanceToEdge))*(.81+.19*focus.y);
    vec3 tint=mix(vec3(.62,.66,.72),vec3(.91,1.,.98),smoothstep(.18,.98,light));
    float alpha=coverage*(.86-.19*surface.w)*mix(.72,1.,focus.y);
    gl_FragColor=vec4(tint*light*(1.-.96*uStory),alpha*uArrival);
  }`;


export function Formation({progress,still,compact}: {progress:RefObject<number>,still:boolean,compact:boolean}) {
  const data=useMemo(()=>cloud(compact ? 15500 : 30500),[compact]);
  const wake=useMemo(()=>new ParticleWake(),[]);
  const material=useRef<THREE.ShaderMaterial>(null);
  const uniforms=useMemo(()=>({uArrival:{value:0},
    uClock:{value:0},uScale:{value:1},uPull:{value:0},uStory:{value:0},
    uGesture:{value:0},uWake:{value:wake.texture},
  }),[wake]);
  const canvas=useThree(state=>state.gl.domElement);
  useEffect(()=>{
    wake.texture.needsUpdate=true;
    return ()=>wake.texture.dispose();
  },[wake]);
  useEffect(()=>{
    const stage=canvas.closest<HTMLElement>('.stage');
    if (!stage || still) return;
    let tracking=false, lastX=0, lastY=0, lastTime=0;
    const end=()=>{tracking=false;};
    const move=(event:PointerEvent)=>{
      if (!event.isPrimary) return;
      if (progress.current>=.58 || (event.target instanceof Element && event.target.closest('a,button,dialog'))) {
        end(); return;
      }
      const rect=canvas.getBoundingClientRect();
      if (!rect.height || !rect.width) return;
      const x=(event.clientX-rect.left)/rect.width, y=1-(event.clientY-rect.top)/rect.height;
      if (tracking) wake.stroke(lastX,lastY,x,y,rect.width/rect.height,(event.timeStamp-lastTime)*.001);
      lastX=x; lastY=y; lastTime=event.timeStamp; tracking=true;
    };
    const release=(event:PointerEvent)=>{if(event.isPrimary && event.pointerType!=='mouse') end();};
    const options={passive:true,capture:true};
    stage.addEventListener('pointermove',move,options);
    stage.addEventListener('pointerdown',move,options);
    stage.addEventListener('pointerleave',end);
    stage.addEventListener('pointerup',release,options);
    stage.addEventListener('pointercancel',release,options);
    window.addEventListener('blur',end);
    return ()=>{
      stage.removeEventListener('pointermove',move,options);
      stage.removeEventListener('pointerdown',move,options);
      stage.removeEventListener('pointerleave',end);
      stage.removeEventListener('pointerup',release,options);
      stage.removeEventListener('pointercancel',release,options);
      window.removeEventListener('blur',end);
    };
  },[canvas,still,wake,progress]);
  useFrame(({size,gl},delta)=>{
    if (!material.current) return;
    const live=material.current.uniforms;
    if (!still) live.uClock.value+=Math.min(delta,.12);
    live.uPull.value=THREE.MathUtils.smoothstep(progress.current,.48,1);
    live.uArrival.value=THREE.MathUtils.smoothstep(progress.current,.55,.78);
    live.uStory.value=THREE.MathUtils.smoothstep(progress.current,1.08,1.68);
    live.uScale.value=size.height*gl.getPixelRatio()*1.37;
    wake.advance(delta);
    live.uWake.value=wake.texture;
    live.uGesture.value=wake.active ? 1-THREE.MathUtils.smoothstep(progress.current,.20,.58) : 0;
  });
  return <points position={[0,7.35,0]} frustumCulled={false}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[data.positions,3]} /><bufferAttribute attach="attributes-grain" args={[data.attributes,3]} /></bufferGeometry>
    <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false}/>
  </points>;
}


const shaftVertex = `
  varying vec2 air;
  void main(){
    air=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const shaftFragment = `
  varying vec2 air;
  uniform float pull;
  float lens(vec2 delta,vec2 radius){
    vec2 p=delta/radius;
    return exp(-dot(p,p));
  }
  void main(){
    vec2 p=air+vec2(0.,11.);
    float high=smoothstep(.30,.95,pull);
    float head=7.5+8.6*high;
    float halo=lens(p-vec2(0.,7.4),vec2(2.3,1.9))*(.083+.24*high);
    float pool=lens(p-vec2(0.,1.38),vec2(7.5,1.4))*.18*smoothstep(0.,1.2,p.y);
    float dy=(p.y-head)*.073;
    float extent=exp(-dy*dy)*smoothstep(-.8,1.,p.y);
    float width=.38+max(p.y,0.)*.09;
    float dx=p.x/width;
    float beam=exp(-dx*dx)*extent;
    float light=lens(p-vec2(0.,head),vec2(.43,.58));
    float corona=lens(p-vec2(0.,head),vec2(1.7,2.05));
    float sky=lens(p-vec2(0.,head),vec2(8.3,11.));
    float mist=lens(p-vec2(0.,2.8),vec2(16.,3.5))*.075;
    float energy=halo+smoothstep(.09,.44,pull)*(pool+mist)
      +high*(beam*.43+light*.91+corona*.39+sky*.23);
    float atmosphere=1.-smoothstep(1.,1.58,pull);
    gl_FragColor=vec4(vec3(.87,.96,1.)*energy*atmosphere,1.);
  }`;
export function Air({progress}:{progress:RefObject<number>}) {
  const uniforms=useMemo(()=>({pull:{value:0}}),[]);
  const shader=useRef<THREE.ShaderMaterial>(null);
  useFrame(()=>{if(shader.current)shader.current.uniforms.pull.value=progress.current;});
  return <mesh position={[0,11,-1.35]}>
    <planeGeometry args={[54,46]}/>
    <shaderMaterial ref={shader} vertexShader={shaftVertex} fragmentShader={shaftFragment} uniforms={uniforms}
      transparent blending={THREE.AdditiveBlending} depthWrite={false} />
  </mesh>;
}
