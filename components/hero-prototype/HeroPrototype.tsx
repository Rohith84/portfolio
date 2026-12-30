'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import './hero-prototype.css';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function makeTerrain() {
  const geo = new THREE.PlaneGeometry(16, 11, 180, 124);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const channel = Math.exp(-Math.pow((x - 0.6 * Math.sin(z * 0.35)) / 1.0, 2));
    const ridgeA = Math.sin(x * 1.35 + z * 0.28) * 0.13;
    const ridgeB = Math.sin(x * 2.5 - z * 0.64) * 0.055;
    const envelope = 0.35 + 0.65 * Math.min(1, Math.abs(z) / 4.5);
    const height = (ridgeA + ridgeB + 0.14 * Math.sin(z * 0.72 + x * 0.48)) * envelope - channel * 0.48;
    pos.setY(i, height);
    const light = Math.max(0, 1 - Math.abs(x - 0.6 * Math.sin(z * 0.35)) / 6);
    color.setRGB(0.022 + light * 0.035, 0.035 + light * 0.09, 0.043 + light * 0.12);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function terrainCurves() {
  const result: THREE.CatmullRomCurve3[] = [];
  for (let lane = 0; lane < 11; lane++) {
    const start = (lane - 5) * 0.53;
    const points = [
      new THREE.Vector3(start * 1.65, 0.05, 4.1),
      new THREE.Vector3(start * 1.2, 0.24, 1.8),
      new THREE.Vector3(start * 0.78 + 0.38, 0.38, -0.3),
      new THREE.Vector3(start * 0.42 + 0.15, 0.2, -2.1),
      new THREE.Vector3(0.4 + (lane - 5) * 0.11, 0.02, -4.2),
    ];
    result.push(new THREE.CatmullRomCurve3(points, false, 'centripetal'));
  }
  return result;
}

function LoomWorld({ reduced, progress, pointer }: { reduced: boolean; progress: React.MutableRefObject<number>; pointer: React.MutableRefObject<THREE.Vector2> }) {
  const world = useRef<THREE.Group>(null);
  const terrain = useMemo(makeTerrain, []);
  const curves = useMemo(terrainCurves, []);
  const packets = useMemo(() => curves.map((_, i) => ({ lane: i, phase: (i * 0.173) % 1, speed: 0.018 + (i % 4) * 0.002 })), [curves]);
  const elapsed = useRef(0);
  const { camera } = useThree();
  useFrame((_, dt) => {
    if (!world.current) return;
    if (!reduced) elapsed.current += Math.min(dt, 0.04);
    const t = elapsed.current;
    const p = progress.current;
    const mouse = pointer.current;
    const intro = reduced ? 1 : THREE.MathUtils.smoothstep(t, 0.25, 3.2);
    world.current.position.y = -0.1 + p * 0.65;
    world.current.rotation.y = Math.sin(t * 0.11) * 0.055 + mouse.x * 0.024 * (1 - p * 0.5);
    world.current.rotation.x = -0.14 + mouse.y * 0.018;
    world.current.scale.setScalar(0.82 + intro * 0.18 + p * 0.08);
    const cursorX = reduced ? 0 : mouse.x;
    const cursorY = reduced ? 0 : mouse.y;
    if (reduced) camera.position.set(0, 3.05 - p * 0.55, 8.5 + p * 2.2);
    else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, cursorX * 0.24, 1.3, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 3.05 - p * 0.55 + cursorY * 0.11, 1.1, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 8.5 + p * 2.2, 1.1, dt);
    }
    camera.lookAt(0, -0.15 - p * 0.2, -0.1);
    camera.updateProjectionMatrix();
    const material = world.current.children.find((child) => child.name === 'signal-lines') as THREE.Group | undefined;
    if (material) material.children.forEach((child, index) => {
      const mesh = child as THREE.Mesh;
      const shader = (mesh.material as THREE.MeshBasicMaterial).userData.shader as { uniforms: { uTime: { value: number }; uIntro: { value: number }; uProgress: { value: number } } } | undefined;
      if (shader) { shader.uniforms.uTime.value = t; shader.uniforms.uIntro.value = intro; shader.uniforms.uProgress.value = p; }
      mesh.visible = intro > 0.02 || reduced;
      mesh.position.y = Math.sin(t * 0.3 + index) * 0.016;
    });
    const dots = world.current.children.find((child) => child.name === 'packets') as THREE.Group | undefined;
    if (dots) dots.children.forEach((child, i) => {
      const packet = packets[i];
      const u = (packet.phase + (reduced ? 0.45 : t * packet.speed)) % 1;
      const point = curves[packet.lane].getPointAt(u);
      child.position.copy(point);
      child.scale.setScalar((0.55 + 0.45 * Math.sin(t * 3 + i)) * (reduced ? 0.8 : 1));
    });
  });
  const lineMaterial = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: '#b9dedb', transparent: true, opacity: 0.36, depthWrite: false });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uIntro = { value: 0 };
      shader.uniforms.uProgress = { value: 0 };
      shader.vertexShader = `varying vec3 vRoute;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRoute = position;');
      shader.fragmentShader = `uniform float uTime; uniform float uIntro; uniform float uProgress; varying vec3 vRoute;\n${shader.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>\n float packet = pow(max(0.0, sin(vRoute.z * 7.0 - uTime * 1.5)), 18.0); diffuseColor.rgb += vec3(0.18, 0.38, 0.42) * packet * uIntro; diffuseColor.a *= uIntro * (0.82 - uProgress * 0.12);`);
      m.userData.shader = shader;
    };
    return m;
  }, []);
  return <group ref={world}>
    <mesh geometry={terrain} position={[0, -0.5, 0]} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.76} metalness={0.18} />
    </mesh>
    <mesh position={[0.25, -0.17, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.1, 8, 1, 1]} />
      <meshBasicMaterial color="#72c6c3" transparent opacity={0.08} />
    </mesh>
    <group name="signal-lines">{curves.map((curve, i) => <mesh key={i} geometry={new THREE.TubeGeometry(curve, 112, i % 3 === 0 ? 0.012 : 0.006, 5, false)} material={lineMaterial} />)}</group>
    <group name="packets">{curves.map((_, i) => <mesh key={i}><icosahedronGeometry args={[0.026 + (i % 3) * 0.006, 1]} /><meshBasicMaterial color={i % 4 === 0 ? '#d5f4ed' : '#8db9b8'} toneMapped={false} /></mesh>)}</group>
    <group position={[0, -0.46, -3.65]}>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, i * 0.018, i * -0.08]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.17 + i * 0.22, 0.176 + i * 0.22, 96]} /><meshBasicMaterial color="#9ac8c3" transparent opacity={0.22 - i * 0.045} /></mesh>)}
    </group>
  </group>;
}

export default function HeroPrototype() {
  const [reduced, setReduced] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [replay, setReplay] = useState(0);
  const [hidden, setHidden] = useState(false);
  const progress = useRef(0);
  const pointer = useRef(new THREE.Vector2());
  const contextCanvas = useRef<HTMLCanvasElement | null>(null);
  const onContextLost = useCallback((event: Event) => { event.preventDefault(); setWebgl(false); }, []);
  const onContextRestored = useCallback(() => setWebgl(true), []);
  const scrollTo = useCallback(() => window.scrollTo({ top: window.innerHeight * 0.6, behavior: reduced ? 'instant' : 'smooth' }), [reduced]);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync(); query.addEventListener('change', sync);
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    const onScroll = () => { progress.current = clamp(window.scrollY / Math.max(1, window.innerHeight * 0.6), 0, 1); };
    const onPointer = (event: PointerEvent) => pointer.current.set(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2);
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('pointermove', onPointer, { passive: true }); onScroll();
    const probe = document.createElement('canvas');
    try {
      if (new URLSearchParams(location.search).has('fallback')) { setWebgl(false); setReady(true); }
      else if (!probe.getContext('webgl2') && !probe.getContext('webgl')) { setWebgl(false); setReady(true); }
      else setWebgl(true);
    }
    catch { setWebgl(false); setReady(true); }
    return () => {
      query.removeEventListener('change', sync); document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('scroll', onScroll); window.removeEventListener('pointermove', onPointer);
      contextCanvas.current?.removeEventListener('webglcontextlost', onContextLost);
      contextCanvas.current?.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }, [onContextLost, onContextRestored]);
  const canvasCreated = useCallback(({ gl }: { gl: THREE.WebGLRenderer }) => {
    gl.setClearColor('#080d10', 1);
    const canvas = gl.domElement;
    contextCanvas.current = canvas;
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    setReady(true);
  }, [onContextLost, onContextRestored]);
  useEffect(() => { if (replay > 0) { setReady(false); const id = window.setTimeout(() => setReady(true), 40); return () => clearTimeout(id); } }, [replay]);
  return <main className="hp-scroll" key={replay}>
    <section className="hp-stage" aria-label="Cinematic AI engineering hero">
      <div className="hp-render" aria-hidden="true">
        {webgl === true ? <Canvas dpr={[1, 1.5]} camera={{ position: [0, 3.05, 8.5], fov: 41 }} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }} onCreated={canvasCreated} frameloop={hidden ? 'never' : reduced ? 'demand' : 'always'}>
          <color attach="background" args={['#080d10']} /><fog attach="fog" args={['#080d10', 8, 19]} />
          <ambientLight intensity={0.54} /><directionalLight position={[-3, 5, 4]} intensity={1.5} color="#c6dedb" /><pointLight position={[0.3, 0.1, -3]} intensity={4.4} distance={6} color="#75aaa8" />
          <LoomWorld reduced={reduced} progress={progress} pointer={pointer} />
        </Canvas> : <div className="hp-fallback" />}
      </div>
      <div className={`hp-loader ${ready ? 'is-ready' : ''}`} aria-hidden="true"><span>ASSEMBLING THE SIGNAL</span><i /></div>
      <header className="hp-brand"><span>ROHITH M</span><small>AI ENGINEER</small></header>
      <div className="hp-meta" aria-hidden="true"><span>INDEPENDENT SYSTEMS STUDIO</span><span>01 — 04</span></div>
      <section className="hp-copy"><p className="hp-overline">FROM SIGNAL TO SYSTEM</p><h1>INTELLIGENCE<br />TAKES <em>SHAPE.</em></h1><p className="hp-description">Engineering useful intelligence<br className="hp-desktop-break" /> from evidence, models, and code.</p></section>
      <div className="hp-hairlines" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <div className="hp-actions"><span>THE EVIDENCE LOOM / 01</span><button type="button" className="hp-replay" onClick={() => { progress.current = 0; window.scrollTo({ top: 0, behavior: 'smooth' }); setReady(false); setReplay((v) => v + 1); }}>REPLAY ENTRANCE <b>↗</b></button><button type="button" className="hp-scroll" onClick={scrollTo}>Scroll to explore <b>↓</b></button></div>
      <div className="hp-corner" aria-hidden="true">CRAFTED TO THINK<br />BUILT TO SHIP</div>
    </section>
  </main>;
}
