'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './contact.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Particle = { x: number; y: number; size: number; phase: number; shape: number; rotation: number; dx: number; dy: number; vx: number; vy: number };

export default function ContactSection({ paused = false }: { paused?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const title = section.current?.querySelector('.contact-title');
    if (title) gsap.from(title, { y: 70, autoAlpha: 0, duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: section.current, start: 'top 75%', toggleActions: 'play none none reverse' } });
  }, { scope: section });

  useEffect(() => {
    const element = section.current;
    const surface = canvas.current;
    const context = surface?.getContext('2d');
    if (!element || !surface || !context) return;
    const random = (seed: number) => { const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
    let particles: Particle[] = [];
    let width = 0, height = 0, dpr = 1, frame = 0, visible = false, pointerX = -1000, pointerY = -1000;
    let previousX = -1000, previousY = -1000, previousPointerTime = 0, pointerSpeed = 0, lastFrame = performance.now();
    let interactionRadius = 118;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const resize = () => {
      const rect = element.getBoundingClientRect(); width = rect.width; height = rect.height;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      surface.width = Math.round(width * dpr); surface.height = Math.round(height * dpr);
      surface.style.width = `${width}px`; surface.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const spacing = Math.max(12, Math.min(18, width / 78));
      const cols = Math.ceil(width / spacing), rows = Math.ceil(height * .62 / spacing);
      particles = Array.from({ length: cols * rows }, (_, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const x = col * spacing + spacing * .5 + (random(i + 3) - .5) * spacing * .18;
        const y = height * .52 + row * spacing + Math.sin(col * .09 + row * .07) * spacing * .36;
        return { x, y, size: 3.3 + random(i + 1) * 2.8, phase: col * .21 + row * .13,
          shape: (col * 3 + row * 5) % 4, rotation: (random(i + 31) - .5) * .48 + ((col + row) % 2) * .2,
          dx: 0, dy: 0, vx: 0, vy: 0 };
      });
      draw(performance.now());
    };
    const draw = (now: number) => {
      frame = 0;
      if (!visible || document.hidden || paused || reduced.matches) return;
      context.clearRect(0, 0, width, height);
      const time = now * .00045;
      const dt = Math.min(.04, Math.max(.001, (now - lastFrame) / 1000));
      lastFrame = now;
      for (const p of particles) {
        const dx = p.x - pointerX, dy = p.y - pointerY, distance = Math.hypot(dx, dy);
        const influence = Math.exp(-distance * distance / (interactionRadius * interactionRadius * 2));
        const surfaceY = height * .55 + Math.sin(p.x * .004 + time * .6) * height * .075
          + Math.sin(p.x * .009 - time * .8) * height * .028
          + Math.sin(p.x * .017 + time * .37) * height * .012;
        const edge = Math.max(0, Math.min(1, (p.y - surfaceY) / 20));
        const wave = (Math.sin(p.x * .004 + p.y * .003 + time * .7) * 11
          + Math.sin(p.x * .008 - p.y * .002 - time * .45) * 6) * edge;
        const x = p.x + p.dx;
        const y = p.y + wave + p.dy;
        context.save(); context.translate(x, y); context.rotate(p.rotation + Math.sin(time + p.phase) * .12 + p.dx * .012);
        context.globalAlpha = edge > 0 ? 1 : 0;
        context.fillStyle = '#fff'; context.strokeStyle = '#fff'; context.lineWidth = .9;
        if (p.shape === 0) { context.beginPath(); context.arc(0, 0, p.size * .65, 0, Math.PI * 2); context.fill(); }
        if (p.shape === 1) context.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        if (p.shape === 2) { context.beginPath(); context.moveTo(0, -p.size); context.lineTo(p.size, p.size); context.lineTo(-p.size, p.size); context.closePath(); context.fill(); }
        if (p.shape === 3) { context.beginPath(); context.moveTo(-p.size, 0); context.lineTo(p.size, 0); context.moveTo(0, -p.size); context.lineTo(0, p.size); context.stroke(); }
        context.restore();
        const push = influence * pointerSpeed * 1.35;
        p.vx += (p.dx * -13 + push * (distance ? dx / distance : 0)) * dt;
        p.vy += (p.dy * -13 + push * (distance ? dy / distance : -1)) * dt;
        p.vx *= Math.exp(-5.8 * dt);
        p.vy *= Math.exp(-5.8 * dt);
        p.dx = Math.max(-38, Math.min(38, p.dx + p.vx * dt));
        p.dy = Math.max(-38, Math.min(38, p.dy + p.vy * dt));
      }
      frame = requestAnimationFrame(draw);
    };
    const wake = () => { if (visible && !document.hidden && !paused && !reduced.matches && !frame) frame = requestAnimationFrame(draw); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(frame); frame = 0; } });
    observer.observe(element);
    const move = (event: PointerEvent) => { const rect = surface.getBoundingClientRect(); const now = performance.now();
      pointerX = event.clientX - rect.left; pointerY = event.clientY - rect.top;
      const elapsed = Math.max(.008, (now - previousPointerTime) / 1000);
      pointerSpeed = Math.min(900, Math.hypot(pointerX - previousX, pointerY - previousY) / elapsed) / 900;
      previousX = pointerX; previousY = pointerY; previousPointerTime = now;
    };
    const leave = () => { pointerX = pointerY = -1000; pointerSpeed = 0; };
    const visibility = () => document.hidden ? cancelAnimationFrame(frame) : wake();
    surface.addEventListener('pointermove', move, { passive: true }); surface.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', visibility); window.addEventListener('resize', resize); reduced.addEventListener('change', wake);
    resize(); wake();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); surface.removeEventListener('pointermove', move); surface.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('resize', resize); reduced.removeEventListener('change', wake); };
  }, [paused]);

  return <section id="contact" ref={section} className="contact-section" data-header-theme="dark" aria-labelledby="contact-title">
    <p className="contact-eyebrow">HAVE SOMETHING IN MIND?</p>
    <h2 className="contact-title" id="contact-title">Let&apos;s work<br/>together!</h2>
    <span className="contact-marker contact-marker-one" aria-hidden="true">+</span><span className="contact-marker contact-marker-two" aria-hidden="true">+</span>
    <canvas ref={canvas} className="contact-particles" aria-hidden="true" />
    <a className="contact-continue" href="#contact-end"><span>↓</span> CONTINUE TO SCROLL <span>↓</span></a>
    <span id="contact-end" className="contact-end" aria-hidden="true" />
  </section>;
}
