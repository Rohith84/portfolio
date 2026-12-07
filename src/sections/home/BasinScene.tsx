'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OpeningArtwork } from './OpeningArtwork';
import { Air, Formation } from './Formation';

type Props = {
  progress: RefObject<number>;
  still: boolean;
  visible: boolean;
  onReady: () => void;
  onFailure: () => void;
  onLoad: (progress: number) => void;
};
const stops = [0,.12,.32,.57,.78,1];
const eyes = [[.08,7.65,5.5],[.16,7.45,6.6],[.32,4.85,14.1],[.56,6.5,22.8],[.77,9.2,32],[1.02,15.1,44]];
const targets = [[0,6.48,0],[0,6.25,0],[0,4.14,0],[0,3.68,0],[0,4.38,0],[0,5.65,0]];
const curve = (points:number[][]) => new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)),false,'catmullrom',.38);
const dolly = curve(eyes), sight = curve(targets);

function disposeModel(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  root.traverse(node=>{
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
      for (const m of Array.isArray(node.material) ? node.material : [node.material]) materials.add(m);
    }
  });
  materials.forEach(m=>m.dispose());
}

function dressRock(material: THREE.MeshStandardMaterial) {
  material.onBeforeCompile = shader=>{
    shader.vertexShader = 'varying vec3 rockPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rockPos = position;');
    shader.fragmentShader = `
      varying vec3 rockPos;
      float grit(vec2 p){
        vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        vec4 s=fract(sin(dot(i,vec2(12.9898,78.233))+vec4(0.,12.9898,78.233,91.2228))*43758.5453);
        return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 st=vec2(rockPos.x*.87+rockPos.z*.42,rockPos.z*.87-rockPos.x*.42);
      float split=grit(st*vec2(11.,2.)+grit(st*2.8)*2.6);
      float dust=grit(st*36.);
      diffuseColor.rgb *= (.46+.83*split+.26*dust);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 bedding = vec2(rockPos.x+rockPos.z*.48, rockPos.z*.65);
      float relief = .026*grit(bedding*vec2(6.,2.4))+.005*grit(bedding*22.);
      vec3 dx=dFdx(vViewPosition), dy=dFdy(vViewPosition);
      vec3 a=cross(dy,normal), b=cross(normal,dx);
      float det=dot(dx,a);
      normal=normalize(abs(det)*normal+sign(det)*(dFdx(relief)*a+dFdy(relief)*b));
    `);
  };
}

function Debris({still}: {still:boolean}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(()=>{
    const item = new THREE.Object3D();
    if(!ref.current) return;
    for(let i=0;i<150;i++) {
      const u=(i+.5)/150, a=i*2.39996, r=(.4+Math.pow(Math.sin(i*98.2),2)*4.8)*(.45+.65*u);
      const s=.018+.042*Math.pow(Math.cos(i*17.3),4);
      item.position.set(Math.cos(a)*r,.15+8.6*u,Math.sin(a)*r);
      item.rotation.set(a*1.3,i*.61,i*1.74);
      item.scale.set(s*1.75,s*.78,s);
      item.updateMatrix();ref.current.setMatrixAt(i,item.matrix);
    }
    ref.current.instanceMatrix.needsUpdate=true;
  },[]);
  useFrame((_,delta)=>{if(ref.current&&!still)ref.current.rotation.y+=Math.min(.06,delta)*.031;});
  return <instancedMesh ref={ref} args={[undefined,undefined,150]}>
    <icosahedronGeometry args={[1,0]}/><meshStandardMaterial color="#777d87" roughness={.65} metalness={.22} flatShading/>
  </instancedMesh>;
}

function World({progress,still,onReady,onFailure,onLoad}: Props) {
  const [model,setModel]=useState<THREE.Group|null>(null);
  const {gl,size,invalidate}=useThree();
  const aim=useMemo(()=>new THREE.Vector3(),[]);
  const frames=useRef(0);
  const groundLight=useRef<THREE.PointLight>(null);
  useEffect(()=>{
    let cancelled=false;
    let asset: THREE.Group | undefined;
    const controller = new AbortController();
    async function load(){
      const response=await fetch('/home/basin.glb',{signal:controller.signal});
      if(!response.ok)throw new Error('Basin could not load');
      const total=Number(response.headers.get('content-length'));
      const reader=response.body?.getReader();
      let buffer:ArrayBuffer;
      if(reader && total>0){
        const chunks:Uint8Array[]=[]; let bytes=0;
        while(true){
          const {value,done}=await reader.read(); if(done)break;
          chunks.push(value); bytes+=value.byteLength;
          if(!cancelled)onLoad(Math.min(89,Math.round(bytes/total*89)));
        }
        const data=new Uint8Array(bytes); let offset=0;
        for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.byteLength;}
        buffer=data.buffer;
      } else {reader?.releaseLock();buffer=await response.arrayBuffer();}
      if(cancelled)return;
      const {scene}=await new GLTFLoader().parseAsync(buffer,'/home/');
      if(cancelled){disposeModel(scene);return;}
      scene.traverse(o=>{
        if(!(o instanceof THREE.Mesh))return;
        o.receiveShadow=true;o.castShadow=o.material.name!=='Basalt';
        if(o.material.name==='Basalt')dressRock(o.material);
      });
      asset=scene;frames.current=0;onLoad(96);setModel(scene);
      gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;invalidate();
    }
    load().catch(()=>{if(!cancelled)onFailure();});
    return ()=>{cancelled=true;controller.abort();if(asset)disposeModel(asset);};
  },[gl,onFailure,onLoad,invalidate]);
  useEffect(()=>{
    const canvas=gl.domElement;
    const lost=(event:Event)=>{event.preventDefault();onFailure();};
    canvas.addEventListener('webglcontextlost',lost);
    return ()=>canvas.removeEventListener('webglcontextlost',lost);
  },[gl,onFailure]);
  useFrame(({camera,scene})=>{
    const p=Math.min(1,progress.current);
    const travel=THREE.MathUtils.clamp((progress.current-1)/.75,0,1);
    let i=0;
    while(i<stops.length-2 && p>stops[i+1])i++;
    const t=(i+(p-stops[i])/(stops[i+1]-stops[i]))/(stops.length-1);
    dolly.getPoint(t,camera.position);
    sight.getPoint(t,aim);
    camera.position.z += 25*travel;
    camera.position.y += 10*travel;
    aim.y += 16*travel*travel;
    if(size.width<size.height)camera.position.z *= 1.28;
    camera.lookAt(aim);
    if(groundLight.current)groundLight.current.intensity=125+265*THREE.MathUtils.smoothstep(p,.34,.9);
    (scene.fog as THREE.FogExp2).density = .019 - .006*travel + .32*(1-THREE.MathUtils.smoothstep(p,.06,.31));
    if(model && frames.current<2) {
      frames.current++;
      if(frames.current===2)onReady();
      else invalidate();
    }
  });
  return <>
    <color attach="background" args={['#08090c']}/>
    <fogExp2 attach="fog" args={['#0b0c10',.03]}/>
    <hemisphereLight args={['#a6b5c6','#313236',.17]}/>
    <directionalLight position={[-14,8,-9]} intensity={1.6} color="#bac6d2" castShadow
      shadow-mapSize={[1024,1024]} shadow-camera-left={-23} shadow-camera-right={23}
      shadow-camera-top={18} shadow-camera-bottom={-18} shadow-normalBias={.035}/>
    <pointLight ref={groundLight} position={[-.32,4,-.45]} intensity={125} distance={22} color="#effffb"/>
    <pointLight position={[1.1,1.9,1.5]} intensity={4.4} distance={7} color="#c4c9dc"/>
    {model && <primitive object={model} dispose={null}/>}
    <Air progress={progress}/><Formation progress={progress} still={still} compact={size.width<720}/><Debris still={still}/>
  </>;
}

export default function BasinScene(props:Props) {
  return <Canvas shadows dpr={[1,1.35]} camera={{fov:38,near:.08,far:145}}
    frameloop={!props.visible?'never':props.still?'demand':'always'} gl={{antialias:true,alpha:false,powerPreference:'high-performance'}}
    >
    <World {...props}/><OpeningArtwork progress={props.progress}/>
  </Canvas>;
}

