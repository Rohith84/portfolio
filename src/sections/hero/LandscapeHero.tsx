'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef } from 'react';
import { buildLandscape, INITIAL_LANDSCAPE_MARKUP } from './landscape';
import './hero.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const aboutFocusAreas = [
  {
    title: 'AI & Machine Learning',
    description: 'Building predictive models, computer vision pipelines and multimodal systems, with evaluation I can reproduce.',
  },
  {
    title: 'Agentic AI & LLM Applications',
    description: 'Building intelligent agents, tool-using workflows, RAG applications and multi-agent systems.',
  },
  {
    title: 'Software & Backend Engineering',
    description: 'Developing APIs, data pipelines, backend services and clean interfaces that connect AI systems.',
  },
  {
    title: 'Evaluation & Reliability',
    description: 'Designing evaluation pipelines, structured validation, quality gates and reproducible testing for dependable AI outputs.',
  },
];

const SVG_NS = 'http://www.w3.org/2000/svg';

interface BirdState {
  el: SVGGElement;
  wing: SVGPathElement;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseScale: number;
  scale: number;
  opacity: number;
  phase: number;
  state: 'idle' | 'fleeing' | 'respawning';
  respawnTimer: number;
}

type WaterBirdLifecycle = 'IDLE' | 'DRINKING' | 'ALERT' | 'TAKING_OFF' | 'FLYING' | 'RETURNING';

interface WaterBirdState {
  el: SVGGElement;
  bodyGroup: SVGGElement;
  head: SVGGElement;
  legs: SVGPathElement;
  feetRipple: SVGPathElement;
  wingFolded: SVGPathElement;
  wingFlying: SVGPathElement;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  baseScale: number;
  scale: number;
  opacity: number;
  phase: number;
  state: WaterBirdLifecycle;
  stateTimer: number;
  drinkProgress: number;
  drinkRippleSpawned: boolean;
  startX: number;
  startY: number;
  returnDuration: number;
  returnElapsed: number;
}

export default function LandscapeHero({ paused }: { paused: boolean }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const landscapeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = landscapeRef.current;
      if (!container) return;

      const existingSvg = container.querySelector<SVGSVGElement>('#siman-landscape-svg');
      const svg =
        existingSvg && existingSvg.children.length > 0
          ? existingSvg
          : buildLandscape(container);

      interface SafeBox {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
      }

      // Generous fallback typography safe zones (main heading + top-right intro/nav)
      let safeZones: SafeBox[] = [
        { x1: 110, y1: -220, x2: 860, y2: 345 },
        { x1: 1225, y1: -220, x2: 1740, y2: 225 },
      ];

      const refreshSafeZones = () => {
        const ctm = svg.getScreenCTM();
        if (!ctm) return;
        const inv = ctm.inverse();
        const zones: SafeBox[] = [];
        const addBox = (selector: string, padX: number, padY: number) => {
          const node = document.querySelector<HTMLElement>(selector);
          if (!node) return;
          const r = node.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return;
          const p1 = svg.createSVGPoint();
          p1.x = r.left;
          p1.y = r.top;
          const p2 = svg.createSVGPoint();
          p2.x = r.right;
          p2.y = r.bottom;
          const s1 = p1.matrixTransform(inv);
          const s2 = p2.matrixTransform(inv);
          zones.push({
            x1: s1.x - padX,
            y1: s1.y - padY,
            x2: s2.x + padX,
            y2: s2.y + padY,
          });
        };
        addBox('.siman-hero-headline', 86, 64);
        addBox('.siman-hero-description', 60, 48);
        addBox('.siman-nav', 52, 42);
        if (zones.length > 0) safeZones = zones;
      };

      const steerClearOfTypography = (bird: { x: number; y: number; vx: number; vy: number }, dt: number) => {
        const buf = 60;
        for (let zi = 0; zi < safeZones.length; zi++) {
          const z = safeZones[zi];
          if (bird.x > z.x1 - buf && bird.x < z.x2 + buf && bird.y > z.y1 - buf && bird.y < z.y2 + buf) {
            if (zi === 0) {
              // Steer smoothly right into open center-right sky away from the main headline
              bird.vx = Math.max(bird.vx + 280 * dt, 105);
              if (bird.y < z.y2 && bird.x < z.x2) {
                bird.x = Math.max(bird.x, z.x2 + 2);
              }
            } else {
              // Top-right intro / nav: deflect leftward or downward into open sky
              bird.vx = Math.min(bird.vx - 240 * dt, -95);
              if (bird.x > z.x1 && bird.y < z.y2) {
                bird.y = Math.max(bird.y, z.y2 + 2);
              }
            }
          }
        }
      };

      const updateViewBox = () => {
        if (window.innerWidth <= 720) {
          svg.setAttribute('viewBox', '20 -250 1080 1210');
          svg.setAttribute('preserveAspectRatio', 'xMinYMax slice');
        } else {
          svg.setAttribute('viewBox', '0 0 1800 960');
          svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
        }
        refreshSafeZones();
      };
      updateViewBox();
      window.addEventListener('resize', updateViewBox, { passive: true });

      if (paused) {
        const pausedRoleEl = scopeRef.current?.querySelector<HTMLElement>('.siman-role-text');
        if (pausedRoleEl) pausedRoleEl.textContent = 'an AI Engineer.';
        return () => {
          window.removeEventListener('resize', updateViewBox);
          svg.querySelector('.water-ripples')?.replaceChildren();
        };
      }

      // Siman.li-matched character-by-character role reveal after fonts are ready
      let roleDisposed = false;
      let roleTl: gsap.core.Timeline | undefined;
      const roleEl = scopeRef.current?.querySelector<HTMLElement>('.siman-role-text');
      if (roleEl) {
        const rolePrefix = 'an ';
        const roleTarget = 'AI Engineer.';
        const startRoleTyping = () => {
          if (roleDisposed) return;
          roleEl.textContent = rolePrefix;
          roleTl = gsap.timeline();
          let acc = 0.08;
          for (let i = 1; i <= roleTarget.length; i++) {
            const ch = roleTarget[i - 1];
            acc += ch === ' ' ? 0.12 : ch === '.' ? 0.11 : 0.085;
            const slice = rolePrefix + roleTarget.slice(0, i);
            roleTl.call(() => {
              if (!roleDisposed) roleEl.textContent = slice;
            }, undefined, acc);
          }
        };
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(startRoleTyping);
        } else {
          startRoleTyping();
        }
      }

      const crownConfigs = [
        { angle: 0.72, duration: 5.8, delay: -1.4 },
        { angle: 0.56, duration: 7.1, delay: -3.2 },
        { angle: 0.84, duration: 6.4, delay: -2.1 },
      ];
      svg.querySelectorAll<SVGGElement>('.tree-crown-sway').forEach((crown, idx) => {
        const cfg = crownConfigs[idx % crownConfigs.length];
        const pivot = crown.getAttribute('data-pivot') || '223 403';
        const [px, py] = pivot.split(' ');
        gsap.fromTo(
          crown,
          { rotation: -cfg.angle * 0.45, transformOrigin: `${px}px ${py}px` },
          {
            rotation: cfg.angle,
            transformOrigin: `${px}px ${py}px`,
            duration: cfg.duration,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            delay: cfg.delay,
          }
        );
      });

      // 2. Interactive Water Ripples (elliptical hand-drawn ink rings + subtle wave distortion)
      const rippleContainer = svg.querySelector<SVGGElement>('.water-ripples');
      let lastRippleTime = 0;
      let lastRippleX = -999;
      let lastRippleY = -999;

      const spawnOarRipple = (x: number, y: number) => {
        if (!rippleContainer || document.hidden) return;
        for (let r = 0; r < 2; r++) {
          const ellipse = document.createElementNS(SVG_NS, 'ellipse');
          ellipse.setAttribute('cx', x.toFixed(1));
          ellipse.setAttribute('cy', y.toFixed(1));
          ellipse.setAttribute('rx', (3.2 + r * 1.8).toFixed(1));
          ellipse.setAttribute('ry', (1.1 + r * 0.6).toFixed(1));
          ellipse.setAttribute('fill', 'none');
          ellipse.setAttribute('stroke', '#4A463F');
          ellipse.setAttribute('stroke-width', (0.72 - r * 0.14).toFixed(2));
          ellipse.setAttribute('stroke-dasharray', '5 3');
          ellipse.setAttribute('opacity', (0.34 - r * 0.08).toFixed(2));
          rippleContainer.appendChild(ellipse);

          gsap.to(ellipse, {
            attr: { rx: 15 + r * 7, ry: 4.5 + r * 2.2 },
            opacity: 0,
            duration: 1.25 + r * 0.25,
            delay: r * 0.14,
            ease: 'power2.out',
            onComplete: () => ellipse.remove(),
          });
        }
      };

      // 2b. Boatman Rowing & Proximity Waving Choreography
      gsap.to('.water-boat', {
        y: '+=1.4',
        x: '+=1.1',
        rotation: 0.6,
        transformOrigin: 'center center',
        duration: 3.1,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      const rowTl = gsap.timeline({ repeat: -1 });
      rowTl
        .to('.boatman-torso', { rotation: 5.5, svgOrigin: '7 1', duration: 1.05, ease: 'sine.inOut' }, 0)
        .to('.boatman-arm-front, .boatman-arm-back', { rotation: -10, x: 1.2, svgOrigin: '7.5 -8.5', duration: 1.05, ease: 'sine.inOut' }, 0)
        .to('.boatman-oar', { rotation: -14, y: 1.0, svgOrigin: '15 1', duration: 1.05, ease: 'sine.inOut' }, 0)
        .call(() => spawnOarRipple(979, 756), undefined, 1.02)
        .to('.boatman-torso', { rotation: -5, svgOrigin: '7 1', duration: 1.15, ease: 'sine.inOut' }, 1.05)
        .to('.boatman-arm-front, .boatman-arm-back', { rotation: 8, x: -1.0, svgOrigin: '7.5 -8.5', duration: 1.15, ease: 'sine.inOut' }, 1.05)
        .to('.boatman-oar', { rotation: 16, y: -0.5, svgOrigin: '15 1', duration: 1.15, ease: 'sine.inOut' }, 1.05)
        .to('.boatman-torso', { rotation: 0, svgOrigin: '7 1', duration: 0.55, ease: 'sine.inOut' }, 2.2)
        .to('.boatman-arm-front, .boatman-arm-back', { rotation: 0, x: 0, svgOrigin: '7.5 -8.5', duration: 0.55, ease: 'sine.inOut' }, 2.2)
        .to('.boatman-oar', { rotation: 0, y: 0, svgOrigin: '15 1', duration: 0.55, ease: 'sine.inOut' }, 2.2);

      let isWaving = false;
      let wasNearBoatman = false;
      let lastWaveEndedAt = 0;

      const triggerBoatmanWave = () => {
        if (isWaving || performance.now() - lastWaveEndedAt < 2000) return;
        isWaving = true;
        rowTl.pause();

        const waveTl = gsap.timeline({
          onComplete: () => {
            isWaving = false;
            lastWaveEndedAt = performance.now();
            rowTl.play(0);
          },
        });
        waveTl
          .to('.boatman-torso', { rotation: -1, svgOrigin: '7 1', duration: 0.22, ease: 'power2.out' }, 0)
          .to('.boatman-arm-back', { rotation: 0, x: 0, svgOrigin: '7.5 -8.5', duration: 0.22, ease: 'power2.out' }, 0)
          .to('.boatman-oar', { rotation: 4, y: 0, svgOrigin: '15 1', duration: 0.26, ease: 'power2.out' }, 0)
          .to('.boatman-arm-front', { rotation: -104, x: 0, svgOrigin: '7.5 -8.5', duration: 0.28, ease: 'power2.out' }, 0.06)
          .to('.boatman-arm-front', {
            rotation: -72,
            svgOrigin: '7.5 -8.5',
            duration: 0.22,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: 4,
          })
          .to('.boatman-arm-front', { rotation: 0, x: 0, svgOrigin: '7.5 -8.5', duration: 0.34, ease: 'power2.inOut' });
      };

      const spawnWaterRipple = (x: number, y: number, speedFactor = 1) => {
        if (!rippleContainer) return;
        const maxRings = 3;
        for (let r = 0; r < maxRings; r++) {
          const ellipse = document.createElementNS(SVG_NS, 'ellipse');
          const startRx = 5 + r * 3;
          const startRy = 1.8 + r * 1.1;
          const endRx = (42 + r * 18) * Math.min(1.35, 0.9 + speedFactor * 0.25);
          const endRy = (11 + r * 5) * Math.min(1.35, 0.9 + speedFactor * 0.25);
          ellipse.setAttribute('cx', x.toFixed(1));
          ellipse.setAttribute('cy', y.toFixed(1));
          ellipse.setAttribute('rx', startRx.toFixed(1));
          ellipse.setAttribute('ry', startRy.toFixed(1));
          ellipse.setAttribute('fill', 'none');
          ellipse.setAttribute('stroke', '#4A463F');
          ellipse.setAttribute('stroke-width', (0.95 - r * 0.18).toFixed(2));
          ellipse.setAttribute('stroke-dasharray', r === 0 ? '14 4 22 3' : '8 5 16 6');
          ellipse.setAttribute('opacity', (0.48 - r * 0.08).toFixed(2));
          rippleContainer.appendChild(ellipse);

          gsap.to(ellipse, {
            attr: { rx: endRx, ry: endRy },
            opacity: 0,
            duration: 1.55 + r * 0.35,
            delay: r * 0.11,
            ease: 'power2.out',
            onComplete: () => ellipse.remove(),
          });
        }

        // Delicate horizontal wave-distortion arcs flanking the ripple center
        for (const side of [-1, 1]) {
          const wave = document.createElementNS(SVG_NS, 'path');
          const wLen = 14 + speedFactor * 8;
          const wy = y + side * 4;
          wave.setAttribute(
            'd',
            `M ${(x - wLen).toFixed(1)} ${wy.toFixed(1)} Q ${x.toFixed(1)} ${(wy - side * 2.5).toFixed(1)} ${(x + wLen).toFixed(1)} ${wy.toFixed(1)}`
          );
          wave.setAttribute('fill', 'none');
          wave.setAttribute('stroke', '#5E5950');
          wave.setAttribute('stroke-width', '0.72');
          wave.setAttribute('stroke-dasharray', '4 4');
          wave.setAttribute('opacity', '0.42');
          rippleContainer.appendChild(wave);

          gsap.to(wave, {
            x: side * 8,
            scaleX: 1.75,
            transformOrigin: `${x}px ${wy}px`,
            opacity: 0,
            duration: 1.35,
            ease: 'power2.out',
            onComplete: () => wave.remove(),
          });
        }
      };

      // 3. Interactive Sky Birds (pointer proximity scatter + distant fade + natural respawn)
      const birdStates: BirdState[] = Array.from(svg.querySelectorAll<SVGGElement>('.sky-bird')).map(
        (el, idx) => {
          const homeX = parseFloat(el.dataset.bx || '800');
          const homeY = parseFloat(el.dataset.by || '320');
          const baseScale = parseFloat(el.dataset.sc || '0.8');
          const wing = el.querySelector<SVGPathElement>('.bird-wing')!;
          return {
            el,
            wing,
            homeX,
            homeY,
            x: homeX,
            y: homeY,
            vx: 0,
            vy: 0,
            baseScale,
            scale: baseScale,
            opacity: 0.9,
            phase: idx * 1.15,
            state: 'idle',
            respawnTimer: 0,
          };
        }
      );

      const onTick = (_time: number, deltaMs: number) => {
        const dt = Math.min(0.05, deltaMs / 1000);
        for (const b of birdStates) {
          b.phase += dt * (b.state === 'fleeing' ? 11.5 : 3.2);
          const flap = Math.sin(b.phase) * (b.state === 'fleeing' ? 5.0 : 1.75);
          b.wing.setAttribute(
            'd',
            `M -11 ${(2.4 - flap * 0.55).toFixed(2)} Q -5.5 ${(-5.4 + flap).toFixed(2)} 0 0 Q 5.5 ${(-5.4 + flap).toFixed(2)} 11 ${(2.4 - flap * 0.55).toFixed(2)}`
          );

          if (b.state === 'idle') {
            b.x = b.homeX + Math.sin(b.phase * 0.18) * 18;
            b.y = b.homeY + Math.cos(b.phase * 0.24) * 5;
            b.scale += (b.baseScale - b.scale) * Math.min(1, dt * 3);
            b.opacity += (0.9 - b.opacity) * Math.min(1, dt * 3);
          } else if (b.state === 'fleeing') {
            steerClearOfTypography(b, dt);
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            steerClearOfTypography(b, dt);
            b.vy -= 14 * dt; // gradual climb toward distant sky
            b.scale = Math.max(0.42, b.scale - dt * 0.14);
            b.opacity = Math.max(0, b.opacity - dt * 0.24);
            if (b.opacity <= 0.02 || b.x < -80 || b.x > 1880 || b.y < -40) {
              b.state = 'respawning';
              b.respawnTimer = 2.0 + Math.random() * 1.8;
              b.opacity = 0;
            }
          } else if (b.state === 'respawning') {
            b.respawnTimer -= dt;
            if (b.respawnTimer <= 0) {
              // Glide smoothly back in strictly from open right or upper-center-right sky (never across the heading)
              const fromUpperCenter = b.homeX < 1150;
              b.x = fromUpperCenter ? Math.max(940, b.homeX + 60) : 1840;
              b.y = fromUpperCenter ? -30 : b.homeY - 35;
              b.scale = b.baseScale * 0.65;
              b.vx = (b.homeX - b.x) * 0.55;
              b.vy = (b.homeY - b.y) * 0.55;
              b.state = 'idle';
              // Smoothly settle back to home via damped position
              gsap.fromTo(
                b,
                { x: b.x, y: b.y, opacity: 0.08, scale: b.baseScale * 0.65 },
                {
                  x: b.homeX,
                  y: b.homeY,
                  opacity: 0.9,
                  scale: b.baseScale,
                  duration: 2.8,
                  ease: 'power2.out',
                }
              );
            }
          }

          const bank = b.state === 'fleeing' ? Math.max(-18, Math.min(18, b.vx * 0.08)) : 0;
          b.el.setAttribute(
            'transform',
            `translate(${b.x.toFixed(1)}, ${b.y.toFixed(1)}) rotate(${bank.toFixed(1)}) scale(${b.scale.toFixed(2)})`
          );
          b.wing.setAttribute('opacity', b.opacity.toFixed(2));
        }

        // 4. Interactive Water Birds near the river edge
        if (reduceMotion) return;

        for (const wb of waterBirdStates) {
          if (wb.state === 'IDLE') {
            wb.stateTimer -= dt;
            wb.bodyGroup.setAttribute('transform', 'rotate(0 0 0)');
            wb.head.setAttribute('transform', 'rotate(0 3.2 -2)');
            if (wb.stateTimer <= 0) {
              if (Math.random() < 0.72) {
                wb.state = 'DRINKING';
                wb.drinkProgress = 0;
                wb.drinkRippleSpawned = false;
                wb.stateTimer = 1.9 + Math.random() * 1.0;
              } else {
                // Subtle positional adjustment along the water's edge
                wb.x = wb.homeX + (Math.random() - 0.5) * 4.5;
                wb.y = wb.homeY + (Math.random() - 0.5) * 1.8;
                wb.stateTimer = 2.0 + Math.random() * 2.8;
              }
            }
          } else if (wb.state === 'DRINKING') {
            wb.drinkProgress += dt / wb.stateTimer;
            const p = Math.min(1, wb.drinkProgress);
            // Smooth dip down, brief pause at water, raise head back up
            const dip =
              p < 0.3
                ? Math.sin((p / 0.3) * (Math.PI / 2))
                : p < 0.65
                  ? 1
                  : Math.cos(((p - 0.65) / 0.35) * (Math.PI / 2));
            wb.bodyGroup.setAttribute('transform', `rotate(${(dip * 14).toFixed(1)} 0 0)`);
            wb.head.setAttribute('transform', `rotate(${(dip * 24).toFixed(1)} 3.2 -2)`);

            if (!wb.drinkRippleSpawned && p >= 0.34) {
              wb.drinkRippleSpawned = true;
              if (rippleContainer) {
                const ring = document.createElementNS(SVG_NS, 'ellipse');
                const rxPos = wb.x + wb.facing * 9 * wb.scale;
                const ryPos = wb.y + 3.8 * wb.scale;
                ring.setAttribute('cx', rxPos.toFixed(1));
                ring.setAttribute('cy', ryPos.toFixed(1));
                ring.setAttribute('rx', '2');
                ring.setAttribute('ry', '0.8');
                ring.setAttribute('fill', 'none');
                ring.setAttribute('stroke', '#5C574E');
                ring.setAttribute('stroke-width', '0.62');
                ring.setAttribute('opacity', '0.32');
                rippleContainer.appendChild(ring);
                gsap.to(ring, {
                  attr: { rx: 13, ry: 3.8 },
                  opacity: 0,
                  duration: 1.35,
                  ease: 'power2.out',
                  onComplete: () => ring.remove(),
                });
              }
            }

            if (p >= 1) {
              wb.state = 'IDLE';
              wb.stateTimer = 2.4 + Math.random() * 3.8;
              wb.bodyGroup.setAttribute('transform', 'rotate(0 0 0)');
              wb.head.setAttribute('transform', 'rotate(0 3.2 -2)');
            }
          } else if (wb.state === 'ALERT') {
            wb.stateTimer -= dt;
            wb.bodyGroup.setAttribute('transform', 'rotate(-6 0 0)');
            wb.head.setAttribute('transform', 'rotate(-14 3.2 -2)');
            if (wb.stateTimer <= 0) {
              wb.state = 'TAKING_OFF';
              wb.stateTimer = 0.34;
              wb.legs.setAttribute('opacity', '0');
              wb.feetRipple.setAttribute('opacity', '0');
              wb.wingFolded.setAttribute('opacity', '0');
              wb.wingFlying.setAttribute('opacity', '0.96');
              wb.bodyGroup.setAttribute('transform', 'rotate(-14 0 0)');
              wb.head.setAttribute('transform', 'rotate(0 3.2 -2)');
            }
          } else if (wb.state === 'TAKING_OFF' || wb.state === 'FLYING') {
            wb.phase += dt * 15.5;
            const flap = Math.sin(wb.phase) * 5.2;
            wb.wingFlying.setAttribute(
              'd',
              `M -10.5 ${(-2.4 - flap * 0.5).toFixed(2)} Q -5.0 ${(-8.6 + flap).toFixed(2)} 0 -2.6 Q 5.0 ${(-8.6 + flap).toFixed(2)} 10.5 ${(-2.4 - flap * 0.5).toFixed(2)}`
            );

            steerClearOfTypography(wb, dt);
            wb.x += wb.vx * dt;
            wb.y += wb.vy * dt;
            steerClearOfTypography(wb, dt);
            wb.vy -= 22 * dt; // gradual upward climb
            wb.scale = Math.max(0.54, wb.scale - dt * 0.08);

            if (wb.state === 'TAKING_OFF') {
              wb.stateTimer -= dt;
              if (wb.stateTimer <= 0) {
                wb.state = 'FLYING';
              }
            } else {
              if (wb.y < 140 || wb.x < 40 || wb.x > 1760) {
                wb.opacity = Math.max(0, wb.opacity - dt * 0.85);
              }
              if (wb.opacity <= 0.02 || wb.y < -40 || wb.x < -80 || wb.x > 1880) {
                wb.state = 'RETURNING';
                wb.stateTimer = 5.5 + Math.random() * 3.0;
                wb.returnElapsed = 0;
                wb.opacity = 0;
              }
            }
          } else if (wb.state === 'RETURNING') {
            // Wait undisturbed before gliding back in
            if (wb.stateTimer > 0) {
              const now = performance.now();
              if (now - lastWaterBirdPointerAt < 3200) {
                wb.stateTimer = Math.max(wb.stateTimer, 2.5);
              } else {
                wb.stateTimer -= dt;
                if (wb.stateTimer <= 0) {
                  // Enter strictly from open right sky below the intro block so returning birds never cross typography
                  wb.startX = 1840;
                  wb.startY = 390 + Math.random() * 190;
                  wb.x = wb.startX;
                  wb.y = wb.startY;
                  wb.scale = wb.baseScale * 0.55;
                  wb.opacity = 0.05;
                  wb.returnDuration = 2.6 + Math.random() * 0.7;
                  wb.returnElapsed = 0;
                }
              }
            } else {
              wb.returnElapsed += dt;
              const u = Math.min(1, wb.returnElapsed / wb.returnDuration);
              const ease = 1 - Math.pow(1 - u, 3);
              wb.x = wb.startX + (wb.homeX - wb.startX) * ease;
              wb.y = wb.startY + (wb.homeY - wb.startY) * ease - Math.sin(u * Math.PI) * 32;
              wb.scale = wb.baseScale * (0.55 + 0.45 * ease);
              wb.opacity = Math.min(1, u * 3.2);

              wb.phase += dt * (12.5 - 4.5 * ease);
              const flap = Math.sin(wb.phase) * (4.4 * (1 - ease * 0.45));
              wb.wingFlying.setAttribute(
                'd',
                `M -10.5 ${(-2.4 - flap * 0.5).toFixed(2)} Q -5.0 ${(-8.6 + flap).toFixed(2)} 0 -2.6 Q 5.0 ${(-8.6 + flap).toFixed(2)} 10.5 ${(-2.4 - flap * 0.5).toFixed(2)}`
              );

              if (u >= 1) {
                wb.state = 'IDLE';
                wb.x = wb.homeX;
                wb.y = wb.homeY;
                wb.scale = wb.baseScale;
                wb.opacity = 1;
                wb.stateTimer = 2.2 + Math.random() * 3.4;
                wb.legs.setAttribute('opacity', '1');
                wb.feetRipple.setAttribute('opacity', '0.52');
                wb.wingFolded.setAttribute('opacity', '1');
                wb.wingFlying.setAttribute('opacity', '0');
                wb.bodyGroup.setAttribute('transform', 'rotate(0 0 0)');
                wb.head.setAttribute('transform', 'rotate(0 3.2 -2)');
              }
            }
          }

          const flyDir =
            wb.state === 'TAKING_OFF' || wb.state === 'FLYING'
              ? wb.vx >= 0
                ? 1
                : -1
              : wb.state === 'RETURNING' && wb.stateTimer <= 0
                ? wb.homeX >= wb.startX
                  ? 1
                  : -1
                : wb.facing;
          const bank =
            wb.state === 'TAKING_OFF' || wb.state === 'FLYING'
              ? Math.max(-18, Math.min(18, wb.vx * 0.08))
              : 0;
          wb.el.setAttribute(
            'transform',
            `translate(${wb.x.toFixed(1)}, ${wb.y.toFixed(1)}) rotate(${bank.toFixed(1)}) scale(${(wb.scale * flyDir).toFixed(2)}, ${wb.scale.toFixed(2)})`
          );
          wb.el.setAttribute('opacity', wb.opacity.toFixed(2));
        }
      };

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let lastWaterBirdPointerAt = 0;

      const waterBirdStates: WaterBirdState[] = Array.from(
        svg.querySelectorAll<SVGGElement>('.water-bird')
      ).map((el, idx) => {
        const homeX = parseFloat(el.dataset.wx || '1050');
        const homeY = parseFloat(el.dataset.wy || '928');
        const baseScale = parseFloat(el.dataset.sc || '0.9');
        const facing = (parseInt(el.dataset.facing || '1', 10) >= 0 ? 1 : -1) as 1 | -1;
        return {
          el,
          bodyGroup: el.querySelector<SVGGElement>('.wbird-body-group')!,
          head: el.querySelector<SVGGElement>('.wbird-head')!,
          legs: el.querySelector<SVGPathElement>('.wbird-legs')!,
          feetRipple: el.querySelector<SVGPathElement>('.wbird-feet-ripple')!,
          wingFolded: el.querySelector<SVGPathElement>('.wbird-wing-folded')!,
          wingFlying: el.querySelector<SVGPathElement>('.wbird-wing-flying')!,
          homeX,
          homeY,
          x: homeX,
          y: homeY,
          vx: 0,
          vy: 0,
          facing,
          baseScale,
          scale: baseScale,
          opacity: 1,
          phase: idx * 1.4,
          state: 'IDLE',
          stateTimer: 0.9 + idx * 0.85,
          drinkProgress: 0,
          drinkRippleSpawned: false,
          startX: homeX,
          startY: homeY,
          returnDuration: 2.6,
          returnElapsed: 0,
        };
      });

      gsap.ticker.add(onTick);

      // 5. Subtle River Fish Jumping & Delicate Surface Splashes
      const fishTimers: gsap.core.Tween[] = [];
      const spawnFishSplash = (wx: number, wy: number, dir: number, sc: number) => {
        if (!rippleContainer) return;

        // Expanding delicate elliptical water rings
        for (let r = 0; r < 2; r++) {
          const ring = document.createElementNS(SVG_NS, 'ellipse');
          ring.setAttribute('cx', wx.toFixed(1));
          ring.setAttribute('cy', wy.toFixed(1));
          ring.setAttribute('rx', (2.4 + r * 1.8).toFixed(1));
          ring.setAttribute('ry', (0.8 + r * 0.6).toFixed(1));
          ring.setAttribute('fill', 'none');
          ring.setAttribute('stroke', '#4A463F');
          ring.setAttribute('stroke-width', (0.78 - r * 0.16).toFixed(2));
          ring.setAttribute('stroke-dasharray', r === 0 ? '8 3 10 3' : '5 4 9 4');
          ring.setAttribute('opacity', (0.48 - r * 0.12).toFixed(2));
          rippleContainer.appendChild(ring);

          gsap.to(ring, {
            attr: { rx: (19 + r * 9) * sc, ry: (5.2 + r * 2.5) * sc },
            opacity: 0,
            duration: 1.25 + r * 0.35,
            delay: r * 0.09,
            ease: 'power2.out',
            onComplete: () => ring.remove(),
          });
        }

        // Brief fine horizontal surface disturbance
        const rippleLine = document.createElementNS(SVG_NS, 'path');
        const hw = 7 * sc;
        rippleLine.setAttribute(
          'd',
          `M ${(wx - hw).toFixed(1)} ${wy.toFixed(1)} Q ${wx.toFixed(1)} ${(wy - 1.6).toFixed(1)} ${(wx + hw).toFixed(1)} ${wy.toFixed(1)}`
        );
        rippleLine.setAttribute('fill', 'none');
        rippleLine.setAttribute('stroke', '#5C574E');
        rippleLine.setAttribute('stroke-width', '0.68');
        rippleLine.setAttribute('opacity', '0.46');
        rippleContainer.appendChild(rippleLine);
        gsap.to(rippleLine, {
          scaleX: 1.65,
          transformOrigin: `${wx}px ${wy}px`,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          onComplete: () => rippleLine.remove(),
        });

        // 3 tiny fine ink water droplets arcing cleanly at entry/exit
        for (let d = 0; d < 3; d++) {
          const drop = document.createElementNS(SVG_NS, 'circle');
          const dx = (d - 1) * 4.8 * sc + dir * 1.8;
          const peak = -(5.5 + (d === 1 ? 4.2 : 1.6)) * sc;
          drop.setAttribute('cx', wx.toFixed(1));
          drop.setAttribute('cy', (wy - 0.5).toFixed(1));
          drop.setAttribute('r', (0.8 + (d % 2) * 0.22).toFixed(2));
          drop.setAttribute('fill', '#3A3630');
          drop.setAttribute('opacity', '0.68');
          rippleContainer.appendChild(drop);

          const pState = { t: 0 };
          gsap.to(pState, {
            t: 1,
            duration: 0.56 + d * 0.07,
            ease: 'none',
            onUpdate: () => {
              const u = pState.t;
              drop.setAttribute('cx', (wx + dx * u).toFixed(1));
              drop.setAttribute('cy', (wy - 0.5 + 4 * u * (1 - u) * peak).toFixed(1));
              drop.setAttribute('opacity', ((1 - u) * 0.68).toFixed(2));
            },
            onComplete: () => drop.remove(),
          });
        }
      };

      const fishNodes = Array.from(svg.querySelectorAll<SVGGElement>('.water-fish'));
      if (!reduceMotion && fishNodes.length > 0) {
        const initialDelays = [1.4, 2.2, 3.8, 7.4];
        fishNodes.forEach((fishEl, idx) => {
          const bodyWrap = fishEl.querySelector<SVGGElement>('.fish-body-wrap');
          if (!bodyWrap) return;
          const fx = parseFloat(fishEl.dataset.fx || '755');
          const fy = parseFloat(fishEl.dataset.fy || '748');
          const sc = parseFloat(fishEl.dataset.sc || '0.82');
          const dir = (parseInt(fishEl.dataset.dir || '1', 10) >= 0 ? 1 : -1) as 1 | -1;
          const arcW = parseFloat(fishEl.dataset.arcw || '36');
          const arcH = parseFloat(fishEl.dataset.arch || '24');

          const runJump = () => {
            const state = { u: 0 };
            let exitSplashed = false;
            let entrySplashed = false;
            const jumpH = arcH + (Math.random() - 0.5) * 4;
            const jumpW = arcW + (Math.random() - 0.5) * 5;
            const dur = 0.98 + Math.random() * 0.24;

            bodyWrap.setAttribute('opacity', '0.94');
            gsap.to(state, {
              u: 1,
              duration: dur,
              ease: 'none',
              onUpdate: () => {
                const u = state.u;
                const px = dir * (u - 0.5) * jumpW;
                const py = 7 - 4 * u * (1 - u) * (jumpH + 7);
                const dy = -4 * (1 - 2 * u) * (jumpH + 7);
                const pitch = Math.atan2(dy, jumpW) * (180 / Math.PI);

                bodyWrap.setAttribute(
                  'transform',
                  `translate(${px.toFixed(2)}, ${py.toFixed(2)}) scale(${(dir * sc).toFixed(2)}, ${sc.toFixed(2)}) rotate(${pitch.toFixed(1)})`
                );

                if (!exitSplashed && py <= 0) {
                  exitSplashed = true;
                  spawnFishSplash(fx + px, fy, dir, sc);
                }
                if (exitSplashed && !entrySplashed && u > 0.55 && py >= 0) {
                  entrySplashed = true;
                  spawnFishSplash(fx + px, fy, dir, sc);
                }
              },
              onComplete: () => {
                bodyWrap.setAttribute('opacity', '0');
                const nextWait = 6.2 + Math.random() * 6.4;
                fishTimers.push(gsap.delayedCall(nextWait, runJump));
              },
            });
          };

          const firstDelay = initialDelays[idx] ?? 2.5 + idx * 2.4;
          fishTimers.push(gsap.delayedCall(firstDelay, runJump));
        });
      }

      // Subtle mouse-depth parallax across landscape layers
      const layers = Array.from(svg.querySelectorAll<SVGGElement>('[data-depth]')).map(el => ({
        depth: parseFloat(el.dataset.depth || '0'),
        quickX: gsap.quickTo(el, 'x', { duration: 1.15, ease: 'power2.out' }),
        quickY: gsap.quickTo(el, 'y', { duration: 1.15, ease: 'power2.out' }),
      }));

      const toSvgPoint = (clientX: number, clientY: number) => {
        const ctm = svg.getScreenCTM();
        if (!ctm) return null;
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        return pt.matrixTransform(ctm.inverse());
      };

      const handlePointer = (clientX: number, clientY: number) => {
        const nx = (clientX / window.innerWidth - 0.5) * 2;
        const ny = (clientY / window.innerHeight - 0.5) * 2;
        for (const l of layers) {
          l.quickX(-nx * 12 * l.depth);
          l.quickY(-ny * 5 * l.depth);
        }

        // Only trigger landscape interactions while hero viewport is visible
        if (window.scrollY > window.innerHeight * 0.75) return;

        const svgPt = toSvgPoint(clientX, clientY);
        if (!svgPt) return;

        // Water region ripple interaction
        if (svgPt.y >= 625 && svgPt.y <= 875 && svgPt.x >= 90 && svgPt.x <= 1730) {
          const now = performance.now();
          const dist = Math.hypot(svgPt.x - lastRippleX, svgPt.y - lastRippleY);
          if (dist >= 26 || now - lastRippleTime >= 110) {
            const speed = Math.min(2.0, dist / Math.max(16, now - lastRippleTime) * 4);
            spawnWaterRipple(svgPt.x, svgPt.y, speed);
            lastRippleTime = now;
            lastRippleX = svgPt.x;
            lastRippleY = svgPt.y;
          }
        }

        // Boatman proximity wave interaction (edge-triggered on approach, with cooldown)
        const nearBoatman = Math.hypot(svgPt.x - 963, svgPt.y - 734) < 115;
        if (nearBoatman && !wasNearBoatman) {
          triggerBoatmanWave();
        }
        wasNearBoatman = nearBoatman;

        // Sky region bird scatter interaction (redirected away from typography safe zones)
        if (svgPt.y < 540) {
          for (const b of birdStates) {
            if (b.state !== 'idle') continue;
            const dx = b.x - svgPt.x;
            const dy = b.y - svgPt.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 195) {
              const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.55;
              const boost = 145 + Math.random() * 85;
              let vx = Math.cos(angle) * boost;
              const vy = Math.sin(angle) * boost - 45;
              // Never launch toward the left hero heading safe zone
              if (b.x < 1180 && vx < 45) {
                vx = 65 + Math.random() * 75;
              }
              b.vx = vx;
              b.vy = vy;
              b.state = 'fleeing';
            }
          }
        }

        // Water birds proximity startle (react, lift off, and fly toward open sky clear of heading)
        if (!reduceMotion && svgPt.y > 740) {
          let startledAny = false;
          for (let i = 0; i < waterBirdStates.length; i++) {
            const wb = waterBirdStates[i];
            if (wb.state !== 'IDLE' && wb.state !== 'DRINKING') continue;
            const dx = wb.x - svgPt.x;
            const dy = wb.y - svgPt.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 155) {
              startledAny = true;
              // Fan upward and rightward through the open center-right valley/sky away from the left headline
              const spread = i * 0.16 + (Math.random() - 0.5) * 0.2;
              const baseAngle = -Math.PI / 2 + 0.18 + spread;
              const speed = 140 + Math.random() * 75;
              wb.vx = Math.max(32, Math.cos(baseAngle) * speed);
              wb.vy = Math.min(-95, Math.sin(baseAngle) * speed - 30);
              wb.state = 'ALERT';
              wb.stateTimer = 0.08 + i * 0.045 + Math.random() * 0.08;
            }
          }
          if (startledAny || Math.hypot(svgPt.x - 1015, svgPt.y - 926) < 220) {
            lastWaterBirdPointerAt = performance.now();
          }
        }
      };

      const onPointerMove = (e: PointerEvent) => handlePointer(e.clientX, e.clientY);
      const onPointerDown = (e: PointerEvent) => {
        const svgPt = toSvgPoint(e.clientX, e.clientY);
        if (svgPt && svgPt.y >= 625 && svgPt.y <= 875) {
          spawnWaterRipple(svgPt.x, svgPt.y, 1.4);
        }
        handlePointer(e.clientX, e.clientY);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });

      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.siman-hero-stage',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
        },
      });
      heroTl
        .to('.layer-far', { y: -16, ease: 'none' }, 0)
        .to('.layer-mid, .layer-water, .layer-fore-left', { y: -36, ease: 'none' }, 0)
        .to('.siman-hero-content', { y: -32, opacity: 0.1, ease: 'none' }, 0)
        .to('.siman-transition-veil', { opacity: 1, ease: 'power1.inOut' }, 0.15);

      const reduceAboutMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduceAboutMotion) {
        gsap.fromTo('.siman-about-word', { opacity: 0.35 }, {
          opacity: 1,
          ease: 'none',
          stagger: 0.045,
          scrollTrigger: {
            trigger: '.siman-about-lead',
            start: 'top 82%',
            end: 'bottom 28%',
            scrub: 0.55,
          },
        });

        gsap.from('.siman-about-pillar', {
          y: 22,
          opacity: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.siman-about-grid',
            start: 'top 82%',
            once: true,
          },
        });

        gsap.from('.siman-about-story', {
          y: 16,
          opacity: 0,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.siman-about-story',
            start: 'top 86%',
            once: true,
          },
        });

        gsap.from('.siman-about-closing', {
          y: 20,
          opacity: 0,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.siman-about-closing',
            start: 'top 90%',
            once: true,
          },
        });
      }

      return () => {
        roleDisposed = true;
        roleTl?.kill();
        fishTimers.forEach(t => t.kill());
        gsap.ticker.remove(onTick);
        window.removeEventListener('resize', updateViewBox);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerdown', onPointerDown);
        svg.querySelector('.water-ripples')?.replaceChildren();
      };
    },
    { scope: scopeRef, dependencies: [paused], revertOnUpdate: true }
  );

  return (
    <div ref={scopeRef}>
      <section className="siman-hero-stage" id="home-hero" data-header-theme="light">
        <div className="siman-hero-viewport" aria-label="Introduction and panoramic landscape">
          <svg className="siman-paper-grain" aria-hidden="true">
            <filter id="siman-paper-noise">
              <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#siman-paper-noise)" opacity="0.042" />
          </svg>

          <div
            ref={landscapeRef}
            className="siman-landscape-root"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: INITIAL_LANDSCAPE_MARKUP }}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){if(window.innerWidth<=720){var s=document.getElementById('siman-landscape-svg');if(s){s.setAttribute('viewBox','20 -250 1080 1210');s.setAttribute('preserveAspectRatio','xMinYMax slice');}}})();`,
            }}
          />

          <div className="siman-hero-content">
            <h1 className="siman-hero-headline">
              <span className="siman-sr-only">Hi, I&apos;m Rohith, an AI Engineer.</span>
              <span className="line siman-line-1" aria-hidden="true">Hi, I&apos;m Rohith,</span>
              <span className="line siman-role-stage" aria-hidden="true">
                <span className="siman-role-reserve">an AI Engineer.</span>
                <span className="siman-role-live">
                  <span className="siman-role-text">an AI Engineer.</span>
                  {!paused && <span className="siman-cursor">_</span>}
                </span>
              </span>
            </h1>
            <p className="siman-hero-description">
              Models are just the beginning.<br />
              The real work is building<br />
              what comes next.
            </p>
          </div>

          <div className="siman-transition-veil" aria-hidden="true" />
        </div>
      </section>

      <section className="siman-about-section" id="about" aria-label="About Rohith M">
        <div className="siman-about-ambient" aria-hidden="true" />
        <div className="siman-about-inner">
          <div className="siman-about-header">
            <span className="siman-about-kicker">01 — ABOUT</span>
            <h2 className="siman-about-lead">
              <span className="siman-sr-only">I’m an AI &amp; Data Science undergrad, working where machine learning, agentic AI and software engineering meet.</span>
              <span aria-hidden="true">
                <span className="siman-about-word">I’m</span>{' '}
                <span className="siman-about-word">an</span>{' '}
                <span className="siman-about-word">AI</span>{' '}
                <span className="siman-about-word">&amp;</span>{' '}
                <span className="siman-about-word">Data</span>{' '}
                <span className="siman-about-word">Science</span>{' '}
                <span className="siman-about-word">undergrad,</span>{' '}
                <span className="siman-about-word">working</span>{' '}
                <span className="siman-about-word">where</span>{' '}
                <span className="siman-about-word">machine</span>{' '}
                <span className="siman-about-word">learning,</span>{' '}
                <span className="siman-about-word"><em>agentic</em></span>{' '}
                <span className="siman-about-word"><em>AI</em></span>{' '}
                <span className="siman-about-word">and</span>{' '}
                <span className="siman-about-word">software</span>{' '}
                <span className="siman-about-word">engineering</span>{' '}
                <span className="siman-about-word">meet.</span>
              </span>
            </h2>
          </div>

          <div className="siman-about-grid">
            {aboutFocusAreas.map((area, index) => (
              <article className="siman-about-pillar" key={area.title}>
                <span className="siman-pillar-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
              </article>
            ))}
          </div>

          <div className="siman-about-story">
            <p>
              I started by exploring machine learning models and understanding how they learn from
              data.
            </p>
            <p>
              As I built more projects, my curiosity expanded to <em>everything around the model</em>:
              the agents, pipelines, APIs and systems that bring intelligence into real applications.
            </p>
          </div>

          <p className="siman-about-closing">
            I build the models, agents and engineering systems that turn ideas into dependable
            applications.
          </p>
        </div>
      </section>
    </div>
  );
}
