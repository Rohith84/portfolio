import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import * as T from 'three';
import { createCloud } from './openingCloud';

function createOpening(gl:T.WebGLRenderer, progress:RefObject<number>) {
  const scene=new T.Scene();
  scene.background=new T.Color(0x111015);
  const camera=new T.PerspectiveCamera(43,1,.12,120);
  const cloud=createCloud(gl,scene);
  // The study has a small set of freely drifting fragments in front of the cloud.
  const rock=new T.IcosahedronGeometry(1,0);
  const material=new T.MeshStandardMaterial({color:0x939b9f,metalness:.28,roughness:.63});
  const fragments=new T.InstancedMesh(rock,material,155);
  fragments.frustumCulled=false;
  let seed=9162;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // Advance the original shared generator to its first airborne fragment.
  for(let i=0;i<1750*5;i++)random();
  const orbits=Array.from({length:fragments.count},()=>[random()*6.28,(random()-.5)*8,1.5+random()*4.1,.006+Math.pow(random(),5)*.047,random()]);
  const item=new T.Object3D(),key=new T.DirectionalLight(0xffffff,2.4);
  key.position.set(-3,7,4);
  scene.add(fragments,key,new T.HemisphereLight(0xe6f4ff,0x262932,1.4));

  const canvas=gl.domElement,pointer=new T.Vector2(),smooth=new T.Vector2();
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),0);
  const hit=new T.Vector3(),previous=new T.Vector3();
  let lastInput=0,time=0;
  function leave(){pointer.set(0,0);lastInput=0;}
  function move(e:PointerEvent){
    if(progress.current>=.78||document.querySelector('dialog[open]')){leave();return;}
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||e.clientY<rect.top||e.clientY>rect.bottom){leave();return;}
    pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
    ray.setFromCamera(pointer,camera);
    if(!ray.ray.intersectPlane(plane,hit))return;
    const dt=(e.timeStamp-lastInput)/1000;
    if(dt>0&&dt<.2)cloud.inject(hit.x,hit.y,(hit.x-previous.x)/Math.max(.012,dt),(hit.y-previous.y)/Math.max(.012,dt));
    previous.copy(hit);lastInput=e.timeStamp;
  }
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('pointercancel',leave);
  document.addEventListener('pointerleave',leave);
  const targetPosition=new T.Vector3(),openingRotation=new T.Quaternion();
  const skyVeil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
    uniforms:{opacity:{value:1}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform float opacity;void main(){gl_FragColor=vec4(.06667,.06275,.08235,opacity);}'}));
  skyVeil.frustumCulled=false;skyVeil.renderOrder=-2;
  // Render the veil before opaque particles.
  skyVeil.material.transparent=false;skyVeil.material.blending=T.CustomBlending;
  skyVeil.material.blendSrc=T.SrcAlphaFactor;skyVeil.material.blendDst=T.OneMinusSrcAlphaFactor;
  scene.add(skyVeil);
  const backdrop=new T.Color(0x111015);
  return {
    draw(world:T.Scene,worldCamera:T.Camera,width:number,height:number,delta:number){
      const p=progress.current;
      const reveal=T.MathUtils.smoothstep(p,.06,.34);
      const gather=T.MathUtils.smoothstep(p,.08,.39);
      const release=T.MathUtils.smoothstep(p,.55,.78);

      // Keep the drawing buffer stable while scrolling.
      const pixelRatio=Math.min(devicePixelRatio,width<700?1.2:1.6);
      
      if(release===1){if(gl.getPixelRatio()!==Math.min(devicePixelRatio,1.35))gl.setPixelRatio(Math.min(devicePixelRatio,1.35));leave();gl.render(world,worldCamera);return;}
      if(gl.getPixelRatio()!==pixelRatio)gl.setPixelRatio(pixelRatio);
      const dt=Math.min(.05,delta);time+=dt;
      camera.aspect=width/height;
      const portrait=camera.aspect<.8;
      camera.fov=T.MathUtils.lerp(portrait?48:43,(worldCamera as T.PerspectiveCamera).fov,reveal);camera.updateProjectionMatrix();
      smooth.lerp(pointer,1-Math.exp(-6*dt));
      camera.position.set(smooth.x*.055,3.65+smooth.y*.055*.38,4.6*(portrait?1.24:1));
      camera.lookAt(smooth.x*.055*.48,3.09+smooth.y*.055*.16,0);openingRotation.copy(camera.quaternion);
      targetPosition.copy(worldCamera.position);targetPosition.y-=3.95;
      camera.position.lerp(targetPosition,reveal);
      camera.quaternion.slerpQuaternions(openingRotation,worldCamera.quaternion,reveal);camera.updateMatrixWorld();
      cloud.render(dt,height*gl.getPixelRatio()/(2*Math.tan(T.MathUtils.degToRad(camera.fov*.5))),gather,1-release);
      for(let i=0;i<orbits.length;i++){
        const [a,y,r,size,s]=orbits[i],angle=a+time*(.035+s*.045);
        item.position.set(Math.cos(angle)*r,3.7+y+Math.sin(angle*2+s)*.16,Math.sin(angle)*r*.55);
        item.rotation.set(a+time*.19,s+time*.27,s*4);item.scale.set(size,size*.65,size*.86);
        item.updateMatrix();fragments.setMatrixAt(i,item.matrix);
      }
      fragments.instanceMatrix.needsUpdate=true;
      if(reveal>0){
        gl.render(world,worldCamera);
        // Fade the opaque opening sky while retaining the same live cloud above it.
        scene.background=null;
        gl.autoClear=false;gl.clearDepth();
        skyVeil.material.uniforms.opacity.value=1-reveal;
        skyVeil.visible=reveal<1;
      }else{scene.background=backdrop;skyVeil.visible=false;}
      const tone=gl.toneMapping;gl.toneMapping=T.NoToneMapping;
      fragments.visible=reveal<1;material.transparent=reveal>0;material.opacity=1-reveal;
      gl.render(scene,camera);gl.toneMapping=tone;gl.autoClear=true;
    },
    dispose(){
      window.removeEventListener('pointermove',move);window.removeEventListener('pointercancel',leave);
      document.removeEventListener('pointerleave',leave);cloud.dispose();fragments.dispose();rock.dispose();material.dispose();
      skyVeil.geometry.dispose();skyVeil.material.dispose();
    }
  };
}

export function OpeningArtwork({progress}:{progress:RefObject<number>}){
  const gl=useThree(state=>state.gl);
  const opening=useRef<ReturnType<typeof createOpening>|null>(null);
  useLayoutEffect(()=>{
    opening.current=createOpening(gl,progress);
    return ()=>{opening.current?.dispose();opening.current=null;};
  },[gl,progress]);
  // Positive priority takes ownership of the existing Fiber render pass.
  useFrame(({scene,camera,size},dt)=>opening.current?.draw(scene,camera,size.width,size.height,dt),1);
  return null;
}
