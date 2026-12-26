'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './contact.css';

gsap.registerPlugin(ScrollTrigger);

const titleLines = [["Let's", 'work'], ['together!']];

type Uniforms = {
  state: WebGLUniformLocation | null;
  aspect: WebGLUniformLocation | null;
  spacing: WebGLUniformLocation | null;
  dt: WebGLUniformLocation | null;
  stroke: WebGLUniformLocation | null;
  strokeActive: WebGLUniformLocation | null;
  height: WebGLUniformLocation | null;
};

function compileProgram(gl: WebGL2RenderingContext, vertexSource: string, fragmentSource: string) {
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to create Contact shader program.');
  const prefix = '#version 300 es\nprecision highp float; precision highp int;\n';
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Unable to create Contact shader.');
    gl.shaderSource(shader, prefix + source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'Contact shader failed.');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Contact shader link failed.');
  return program;
}

function createStateTexture(gl: WebGL2RenderingContext, side: number, data: Float32Array) {
  const texture = gl.createTexture();
  if (!texture) throw new Error('Unable to create Contact state texture.');
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, side, side, 0, gl.RGBA, gl.FLOAT, data);
  return texture;
}

function rollGlyph(char: HTMLElement) {
  const glyphs = [...char.querySelectorAll<HTMLElement>('.contact-glyph')];
  glyphs.forEach(glyph => glyph.getAnimations().forEach(animation => animation.cancel()));
  char.classList.add('is-rolling');
  const easing = 'cubic-bezier(.22,1,.36,1)';
  glyphs.forEach(glyph => glyph.animate([
    { transform: 'translate3d(0, 0, 0)' },
    { transform: 'translate3d(0, -100%, 0)' },
  ], { duration: 1000, easing, fill: 'forwards' }));
  window.setTimeout(() => {
    char.classList.remove('is-rolling');
    glyphs.forEach(glyph => {
      glyph.getAnimations().forEach(animation => animation.cancel());
      glyph.style.transform = 'translate3d(0, 0, 0)';
    });
  }, 1050);
}

export default function ContactSection({ paused = false }: { paused?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = section.current;
    const title = element?.querySelector('.contact-title');
    if (!element || !title) return;
    let animation: gsap.core.Tween | undefined;
    const context = gsap.context(() => {
      animation = gsap.fromTo(title, { y: 70, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 1.1, ease: 'power3.out', paused: true,
      });
    }, element);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) animation?.play();
      else animation?.reverse();
    }, { rootMargin: '0px 0px -25% 0px', threshold: 0 });
    observer.observe(element);
    return () => { observer.disconnect(); context.revert(); };
  }, []);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const pin = ScrollTrigger.create({
      id: 'contact-pin',
      trigger: element,
      start: 'top top',
      // Lusion's 3.5-viewport Contact region includes one viewport of artwork.
      end: '+=250%',
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    });
    return () => pin.kill();
  }, []);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const chars = [...element.querySelectorAll<HTMLElement>('.contact-char')];
    const words = [...element.querySelectorAll<HTMLElement>('.contact-title-word')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let lastRoll = performance.now();
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) lastRoll = performance.now();
    }, { threshold: .15 });
    observer.observe(element);
    const tick = (now: number) => {
      if (visible && !paused && !reduced.matches && now - lastRoll >= 2000) {
        lastRoll += 2000;
        words.forEach(word => {
          const wordChars = [...word.querySelectorAll<HTMLElement>('.contact-char')];
          rollGlyph(wordChars[Math.floor(Math.random() * wordChars.length)]);
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      chars.forEach(char => char.getAnimations().forEach(animation => animation.cancel()));
    };
  }, [paused]);

  useEffect(() => {
    const element = section.current;
    const surface = canvas.current;
    if (!element || !surface) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const gl = surface.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return;
    // A lighter bed keeps the lower edge and both sides from crowding the title
    // at the end of the pinned Contact sequence.
    const side = 32;
    const count = side * side;
    const vertex = 'void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
    const common = 'uniform sampler2D state;uniform float aspect,spacing,dt;uniform vec4 stroke;uniform float strokeActive;';
    const step = compileProgram(gl, vertex, common + `out vec4 result;
      void main(){ivec2 uv=ivec2(gl_FragCoord.xy);vec4 s=texelFetch(state,uv,0);vec2 a=vec2(0,-1.8);
      for(int y=0;y<32;y++)for(int x=0;x<32;x++){vec4 b=texelFetch(state,ivec2(x,y),0);vec2 d=s.xy-b.xy;
      float r=length(d);if(r>0.000001&&r<spacing*1.55){float w=1.-r/(spacing*1.55);a+=d/r*w*w*150.+(b.zw-s.zw)*w*7.;}}
      vec2 d=s.xy-stroke.xy;float r=length(d);float influence=exp(-r*r/.024)*strokeActive;
      a+=influence*(d/max(.003,r)*10.+stroke.zw*7.);s.zw=(s.zw+a*dt)*exp(-dt*.7);s.xy+=s.zw*dt;
      if(s.x<0.||s.x>aspect)s.z*=-.5;if(s.y<0.||s.y>1.15)s.w*=-.35;s.xy=clamp(s.xy,vec2(0),vec2(aspect,1.15));result=s;}`);
    const paint = compileProgram(gl, common + `uniform float height;flat out int kind;out float angle;
      void main(){int id=gl_VertexID;vec4 s=texelFetch(state,ivec2(id%32,id/32),0);gl_Position=vec4(s.x/aspect*2.-1.,s.y*2.-1.,0,1);
      float rnd=fract(sin(float(id)*12.31)*4517.);gl_PointSize=clamp(height*spacing*(.48+rnd*.26),3.,27.);kind=id%4;angle=float(id)+s.x*5.+s.y*4.;}`,
      `flat in int kind;in float angle;out vec4 color;void main(){vec2 p=(gl_PointCoord-.5)*2.;p=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
      float d=length(p)-.76;if(kind==1)d=max(abs(p.x),abs(p.y))-.63;if(kind==2)d=max(abs(p.x)*.87+p.y*.5-.38,-p.y-.64);
      if(kind==3)d=max(min(abs(p.x),abs(p.y))-.19,max(abs(p.x),abs(p.y))-.83);float coverage=1.-smoothstep(-fwidth(d),fwidth(d),d);
      color=vec4(vec3(coverage),1);if(coverage<.02)discard;}`);
    const stepUniforms: Uniforms = {
      state: gl.getUniformLocation(step, 'state'), aspect: gl.getUniformLocation(step, 'aspect'), spacing: gl.getUniformLocation(step, 'spacing'),
      dt: gl.getUniformLocation(step, 'dt'), stroke: gl.getUniformLocation(step, 'stroke'), strokeActive: gl.getUniformLocation(step, 'strokeActive'), height: null,
    };
    const paintUniforms: Uniforms = {
      state: gl.getUniformLocation(paint, 'state'), aspect: gl.getUniformLocation(paint, 'aspect'), spacing: gl.getUniformLocation(paint, 'spacing'),
      dt: gl.getUniformLocation(paint, 'dt'), stroke: gl.getUniformLocation(paint, 'stroke'), strokeActive: gl.getUniformLocation(paint, 'strokeActive'), height: gl.getUniformLocation(paint, 'height'),
    };
    const aspect = () => Math.max(.5, element.clientWidth / Math.max(1, element.clientHeight));
    const spacing = () => Math.sqrt(aspect() * .54 / count);
    const data = new Float32Array(count * 4);
    const cols = Math.ceil(aspect() / spacing());
    for (let i = 0; i < count; i++) data.set([((i % cols) + .25 + Math.random() * .5) * aspect() / cols, (Math.floor(i / cols) + Math.random() * .5) * spacing(), 0, 1.5 * Math.exp(-Math.min(i % cols, cols - i % cols) * 8)], i * 4);
    const textures = [createStateTexture(gl, side, data), createStateTexture(gl, side, data)];
    const framebuffers = textures.map(texture => {
      const framebuffer = gl.createFramebuffer();
      if (!framebuffer) throw new Error('Unable to create Contact framebuffer.');
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Contact framebuffer is incomplete.');
      return framebuffer;
    });
    let index = 0;
    let frame = 0;
    let last = performance.now();
    let visible = false;
    let pointerX = -5, pointerY = -5, velocityX = 0, velocityY = 0, active = 0, stamp = 0;
    const bindProgram = (program: WebGLProgram, uniforms: Uniforms) => { gl.useProgram(program); gl.bindTexture(gl.TEXTURE_2D, textures[index]); gl.uniform1f(uniforms.aspect, aspect()); gl.uniform1f(uniforms.spacing, spacing()); gl.uniform1f(uniforms.strokeActive, active); };
    const move = (event: PointerEvent) => {
      const rect = surface.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width * aspect(); const y = 1 - (event.clientY - rect.top) / rect.height;
      const dt = Math.max(.012, (event.timeStamp - stamp) / 1000); velocityX = active ? Math.max(-5, Math.min(5, (x - pointerX) / dt)) : 0; velocityY = active ? Math.max(-5, Math.min(5, (y - pointerY) / dt)) : 0; pointerX = x; pointerY = y; active = 1; stamp = event.timeStamp;
    };
    const leave = () => { active = 0; velocityX = 0; velocityY = 0; pointerX = -5; pointerY = -5; };
    const pointerUp = (event: PointerEvent) => { if (event.pointerType === 'touch') leave(); };
    const target = element;
    target.addEventListener('pointermove', move, { passive: true }); target.addEventListener('pointerdown', move, { passive: true }); target.addEventListener('pointerleave', leave); target.addEventListener('pointerup', pointerUp);
    const resize = () => { const dpr = Math.min(window.devicePixelRatio || 1, 1.5); surface.width = Math.round(element.clientWidth * dpr); surface.height = Math.round(element.clientHeight * dpr); };
    const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(element); resize();
    // Wait until Contact occupies most of the viewport before starting the bed;
    // this avoids particles appearing while the previous section is still in view.
    const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (!visible) { cancelAnimationFrame(frame); frame = 0; } else if (!frame) frame = requestAnimationFrame(render); }, { threshold: .9 }); visibilityObserver.observe(element);
    const visibility = () => { if (document.hidden || paused || reduced.matches) { cancelAnimationFrame(frame); frame = 0; } else if (visible && !frame) frame = requestAnimationFrame(render); };
    document.addEventListener('visibilitychange', visibility); reduced.addEventListener('change', visibility);
    const render = (now: number) => {
      frame = 0; if (!visible || document.hidden || paused || reduced.matches) return;
      const width = surface.width, height = surface.height; const elapsed = Math.min(.035, Math.max(.001, (now - last) / 1000)); last = now;
      for (let pass = 0; pass < 2; pass++) { bindProgram(step, stepUniforms); gl.uniform1f(stepUniforms.dt, elapsed / 2); gl.uniform4f(stepUniforms.stroke, pointerX, pointerY, velocityX, velocityY); gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffers[1 - index]); gl.viewport(0, 0, side, side); gl.drawArrays(gl.TRIANGLES, 0, 3); index = 1 - index; }
      velocityX *= .85; velocityY *= .85; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, width, height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); bindProgram(paint, paintUniforms); gl.uniform1f(paintUniforms.height, height); gl.drawArrays(gl.POINTS, 0, count); frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(frame); resizeObserver.disconnect(); visibilityObserver.disconnect(); document.removeEventListener('visibilitychange', visibility); reduced.removeEventListener('change', visibility); target.removeEventListener('pointermove', move); target.removeEventListener('pointerdown', move); target.removeEventListener('pointerleave', leave); target.removeEventListener('pointerup', pointerUp); textures.forEach(texture => gl.deleteTexture(texture)); framebuffers.forEach(framebuffer => gl.deleteFramebuffer(framebuffer)); gl.deleteProgram(step); gl.deleteProgram(paint); };
  }, [paused]);

  return <section id="contact" ref={section} className="contact-section" data-header-theme="dark" aria-labelledby="contact-title">
    <p className="contact-eyebrow">HAVE SOMETHING IN MIND?</p>
    <h2 className="contact-title" id="contact-title" aria-label="Let's work together!">
      {titleLines.map((line, lineIndex) => <span className="contact-title-line" key={lineIndex} aria-hidden="true">
        {line.map(word => <span className="contact-title-word" key={word}>{[...word].map((glyph, index) => <span className="contact-char" key={`${word}-${index}-${glyph}`}>
          <span className="contact-glyph">{glyph}</span><span className="contact-glyph contact-glyph-clone">{glyph}</span>
        </span>)}{' '}</span>)}
      </span>)}
    </h2>
    <canvas ref={canvas} className="contact-particles" aria-label="Interactive particle surface" />
    <a className="contact-continue" href="#footer" onClick={event => { event.preventDefault(); document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}><span>↓</span> CONTINUE TO SCROLL <span>↓</span></a>
    <span id="contact-end" className="contact-end" aria-hidden="true" />
  </section>;
}
