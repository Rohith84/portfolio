'use client';

import { useMemo } from 'react';
import './siman-reconstruction.css';

type Point = { x: number; y: number };
type PrimaryLimb = { at: number; angle: number; length: number; curve: number };
type TreeSpec = {
  id: string;
  x: number;
  y: number;
  height: number;
  width: number;
  topLean: number;
  bend: number;
  sideBias: number;
  seed: number;
  primaries: PrimaryLimb[];
};

const PAPER = '#f4f0e7';
const INK = '#292620';
const MID = '#777166';

function rngFrom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function pointOnBezier(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

function tangentOnBezier(p0: Point, p1: Point, p2: Point, p3: Point, t: number): number {
  const u = 1 - t;
  const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  return Math.atan2(dy, dx);
}

function pathFromPoints(points: Point[], close = false): string {
  if (points.length < 2) return '';
  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[Math.max(0, i - 2)];
    const p1 = points[i - 1];
    const p2 = points[i];
    const p3 = points[Math.min(points.length - 1, i + 1)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    path += ` C ${c1.x.toFixed(2)} ${c1.y.toFixed(2)} ${c2.x.toFixed(2)} ${c2.y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return close ? `${path} Z` : path;
}

function taperedRibbon(points: Point[], baseWidth: number): string {
  const left: Point[] = [];
  const right: Point[] = [];
  points.forEach((point, index) => {
    const prior = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    const angle = Math.atan2(next.y - prior.y, next.x - prior.x);
    const t = index / (points.length - 1);
    const half = (0.12 + baseWidth * Math.pow(1 - t, 0.84)) * 0.5;
    left.push({ x: point.x - Math.sin(angle) * half, y: point.y + Math.cos(angle) * half });
    right.push({ x: point.x + Math.sin(angle) * half, y: point.y - Math.cos(angle) * half });
  });
  return pathFromPoints([...left, ...right.reverse()], true);
}

function branchCurve(start: Point, angle: number, length: number, bend: number, noise: number, rand: () => number) {
  const direction = { x: Math.cos(angle), y: Math.sin(angle) };
  const normal = { x: -direction.y, y: direction.x };
  const end = {
    x: start.x + direction.x * length + normal.x * bend * length * 0.2,
    y: start.y + direction.y * length + normal.y * bend * length * 0.2,
  };
  const wobble = (rand() - 0.5) * noise * length;
  const p1 = {
    x: start.x + direction.x * length * 0.34 + normal.x * (bend * length * 0.08 + wobble),
    y: start.y + direction.y * length * 0.34 + normal.y * (bend * length * 0.08 + wobble),
  };
  const p2 = {
    x: end.x - direction.x * length * 0.28 + normal.x * (bend * length * 0.4 - wobble * 0.3),
    y: end.y - direction.y * length * 0.28 + normal.y * (bend * length * 0.4 - wobble * 0.3),
  };
  const points = Array.from({ length: 12 }, (_, index) => pointOnBezier(start, p1, p2, end, index / 11));
  const d = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} C ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  const tangent = (t: number) => tangentOnBezier(start, p1, p2, end, t);
  const sample = (t: number) => pointOnBezier(start, p1, p2, end, t);
  return { d, points, end, tangent, sample };
}

function treeSpecSet(): TreeSpec[] {
  return [
    {
    id: 'open-windward', x: 590, y: 612, height: 260, width: 8.5, topLean: -18, bend: 52, sideBias: -0.18, seed: 3187,
      primaries: [
        { at: 0.36, angle: -0.91, length: 0.34, curve: -0.24 },
        { at: 0.49, angle: 0.84, length: 0.32, curve: 0.26 },
        { at: 0.64, angle: -0.72, length: 0.25, curve: -0.17 },
        { at: 0.78, angle: 0.71, length: 0.24, curve: 0.19 },
        { at: 0.9, angle: -0.5, length: 0.16, curve: -0.1 },
      ],
    },
    {
      id: 'high-crowned', x: 760, y: 558, height: 390, width: 11.5, topLean: -20, bend: -34, sideBias: 0.08, seed: 7291,
      primaries: [
        { at: 0.28, angle: -0.93, length: 0.31, curve: 0.22 },
        { at: 0.41, angle: 0.78, length: 0.38, curve: -0.18 },
        { at: 0.56, angle: -0.81, length: 0.34, curve: -0.24 },
        { at: 0.69, angle: 0.71, length: 0.31, curve: 0.22 },
        { at: 0.82, angle: -0.56, length: 0.24, curve: -0.18 },
        { at: 0.92, angle: 0.44, length: 0.16, curve: 0.12 },
      ],
    },
    {
      id: 'arching-slope', x: 960, y: 584, height: 226, width: 8.7, topLean: 84, bend: -42, sideBias: 0.22, seed: 11867,
      primaries: [
        { at: 0.29, angle: -0.78, length: 0.31, curve: 0.19 },
        { at: 0.44, angle: 0.55, length: 0.4, curve: 0.24 },
        { at: 0.58, angle: -0.73, length: 0.32, curve: -0.2 },
        { at: 0.73, angle: 0.51, length: 0.3, curve: -0.18 },
        { at: 0.87, angle: -0.36, length: 0.2, curve: 0.14 },
      ],
    },
  ];
}

function ProceduralTree({ spec, order }: { spec: TreeSpec; order: number }) {
  const rand = rngFrom(spec.seed);
  const trunkStart: Point = { x: spec.x, y: spec.y };
  const trunkEnd: Point = { x: spec.x + spec.topLean, y: spec.y - spec.height };
  const trunkP1: Point = { x: spec.x + spec.topLean * 0.26 + spec.bend * 0.34, y: spec.y - spec.height * 0.31 };
  const trunkP2: Point = { x: spec.x + spec.topLean * 0.84 - spec.bend * 0.28, y: spec.y - spec.height * 0.74 };
  const trunkPoints = Array.from({ length: 26 }, (_, index) => pointOnBezier(trunkStart, trunkP1, trunkP2, trunkEnd, index / 25));
  const trunkPath = `M ${trunkStart.x} ${trunkStart.y} C ${trunkP1.x} ${trunkP1.y} ${trunkP2.x} ${trunkP2.y} ${trunkEnd.x} ${trunkEnd.y}`;
  const limbs: React.ReactNode[] = [];
  let serial = 0;

  const drawLimb = (start: Point, angle: number, length: number, width: number, depth: number, bend: number, bias: number) => {
    if (depth > 4) return;
    const curve = branchCurve(start, angle, length, bend, depth === 0 ? 0.02 : 0.055, rand);
    const ribbon = taperedRibbon(curve.points, width);
    const key = `${spec.id}-${serial++}`;
    const strokeWidth = depth < 2 ? 0.62 : depth === 2 ? 0.52 : 0.38;
    limbs.push(
      <path
        key={key}
        d={ribbon}
        fill={PAPER}
        stroke={depth > 2 ? '#39352e' : INK}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        opacity={depth === 4 ? 0.76 : 0.9}
      />
    );
    if (depth <= 1 && width > 2.4) {
      const veinPoints = curve.points.map((p, index) => {
        const t = index / (curve.points.length - 1);
        const tangent = curve.tangent(t);
        const offset = width * 0.13 * (1 - t * 0.8);
        return { x: p.x + Math.sin(tangent) * offset, y: p.y - Math.cos(tangent) * offset };
      });
      limbs.push(<path key={`${key}-vein`} d={pathFromPoints(veinPoints)} fill="none" stroke={INK} strokeWidth="0.36" opacity="0.52" />);
    }

    if (depth >= 4) return;
    const count = depth === 0 ? 0 : 1 + Math.floor(rand() * 2);
    const sites: number[] = [];
    for (let child = 0; child < count; child++) {
      let at = depth === 1
        ? 0.34 + (child / Math.max(1, count - 1)) * 0.52 + (rand() - 0.5) * 0.2
        : 0.36 + rand() * 0.56;
      at = Math.max(0.24, Math.min(0.93, at));
      for (let attempt = 0; attempt < 4 && sites.some((prior) => Math.abs(prior - at) < 0.1); attempt++) at = Math.min(0.94, at + 0.08);
      sites.push(at);
      const side = rand() < (0.5 + bias) ? -1 : 1;
      const spread = depth === 1 ? 0.35 + rand() * 0.72 : depth === 2 ? 0.36 + rand() * 0.8 : 0.28 + rand() * 0.78;
      const tangent = curve.tangent(at);
      const childStart = curve.sample(at);
      const childAngle = tangent + side * spread + (rand() - 0.5) * 0.24;
      const ratio = depth === 1 ? 0.34 + rand() * 0.16 : depth === 2 ? 0.38 + rand() * 0.16 : 0.28 + rand() * 0.18;
      const childWidth = Math.max(0.62, width * (depth === 1 ? 0.48 + rand() * 0.1 : 0.5 + rand() * 0.1));
      drawLimb(childStart, childAngle, length * ratio, childWidth, depth + 1, (rand() - 0.5) * 0.6, bias * 0.55);
    }
  };

  const trunkGroup = (
    <g className="reconstruction-tree" key={spec.id} style={{ transformOrigin: `${spec.x}px ${spec.y}px`, animationDelay: `${order * -1.7}s` }}>
      <path d={taperedRibbon(trunkPoints, spec.width)} fill={PAPER} stroke={INK} strokeWidth="0.78" strokeLinejoin="round" />
      <path d={trunkPath} fill="none" stroke={INK} strokeWidth="0.42" opacity="0.65" />
      {spec.primaries.map((limb, index) => {
        const start = pointOnBezier(trunkStart, trunkP1, trunkP2, trunkEnd, limb.at);
        const tangent = tangentOnBezier(trunkStart, trunkP1, trunkP2, trunkEnd, limb.at);
        const startWidth = spec.width * (1 - limb.at * 0.74);
        drawLimb(start, tangent + limb.angle, spec.height * limb.length, Math.max(2.1, startWidth * 0.48), 1, limb.curve, spec.sideBias);
        return null;
      })}
      {limbs}
      {Array.from({ length: 5 }, (_, index) => {
        const at = 0.18 + index * 0.13;
        const p = pointOnBezier(trunkStart, trunkP1, trunkP2, trunkEnd, at);
        const tangent = tangentOnBezier(trunkStart, trunkP1, trunkP2, trunkEnd, at);
        const side = index % 2 === 0 ? -1 : 1;
        const nickLen = 5 + rand() * 7;
        const end = { x: p.x + Math.cos(tangent + side * 1.42) * nickLen, y: p.y + Math.sin(tangent + side * 1.42) * nickLen };
        return <path key={`${spec.id}-bark-${index}`} d={`M ${p.x.toFixed(1)} ${p.y.toFixed(1)} Q ${mix(p.x, end.x, 0.55).toFixed(1)} ${(mix(p.y, end.y, 0.55) - side * 1.8).toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`} fill="none" stroke={MID} strokeWidth="0.44" opacity="0.56" />;
      })}
    </g>
  );
  return trunkGroup;
}

const MOUND_PROFILE: Point[] = [
  { x: 0, y: 744 }, { x: 142, y: 690 }, { x: 285, y: 688 }, { x: 420, y: 650 },
  { x: 560, y: 615 }, { x: 700, y: 550 }, { x: 830, y: 568 }, { x: 965, y: 585 },
  { x: 1085, y: 674 }, { x: 1195, y: 726 }, { x: 1325, y: 746 }, { x: 1420, y: 694 },
  { x: 1530, y: 618 }, { x: 1660, y: 670 }, { x: 1800, y: 790 },
];

function surfaceY(x: number) {
  for (let i = 1; i < MOUND_PROFILE.length; i++) {
    if (x <= MOUND_PROFILE[i].x) {
      const a = MOUND_PROFILE[i - 1];
      const b = MOUND_PROFILE[i];
      const t = (x - a.x) / (b.x - a.x);
      return mix(a.y, b.y, t);
    }
  }
  return MOUND_PROFILE[MOUND_PROFILE.length - 1].y;
}

function foregroundGrass(rand: () => number, x: number, y: number, count: number, scale = 1) {
  return Array.from({ length: count }, (_, index) => {
    const offset = (rand() - 0.5) * 15 * scale;
    const height = (4 + Math.pow(rand(), 0.65) * 16) * scale;
    const lean = (rand() - 0.5) * 14 * scale;
    const bend = (rand() - 0.5) * 8 * scale;
    const width = 0.42 + rand() * 0.25;
    return <path key={`grass-${x}-${index}`} d={`M ${(x + offset).toFixed(1)} ${y.toFixed(1)} Q ${(x + offset + bend).toFixed(1)} ${(y - height * 0.55).toFixed(1)} ${(x + offset + lean).toFixed(1)} ${(y - height).toFixed(1)}`} fill="none" stroke={INK} strokeWidth={width} opacity={0.56 + rand() * 0.28} strokeLinecap="round" />;
  });
}

function miniTree(x: number, y: number, height: number, lean: number, seed: number) {
  const rand = rngFrom(seed);
  const top = { x: x + lean, y: y - height };
  const trunk = `M ${x} ${y} C ${x + lean * 0.16} ${y - height * 0.36} ${x + lean * 0.83} ${y - height * 0.72} ${top.x} ${top.y}`;
  const branches = Array.from({ length: 5 }, (_, index) => {
    const at = 0.35 + index * 0.11;
    const p = { x: x + lean * at, y: y - height * at };
    const side = index % 2 ? 1 : -1;
    const length = height * (0.14 + rand() * 0.08);
    const end = { x: p.x + side * length * 0.62, y: p.y - length * (0.4 + rand() * 0.2) };
    const mid = { x: mix(p.x, end.x, 0.55) + side * 2, y: mix(p.y, end.y, 0.5) };
    return <path key={`${seed}-${index}`} d={`M ${p.x} ${p.y} Q ${mid.x} ${mid.y} ${end.x} ${end.y}`} fill="none" stroke={MID} strokeWidth="0.85" opacity="0.65" />;
  });
  return <g key={`distant-tree-${seed}`}><path d={trunk} fill="none" stroke={MID} strokeWidth="0.9" opacity="0.68" />{branches}</g>;
}

function shrub(x: number, y: number, scale: number, seed: number) {
  const rand = rngFrom(seed);
  const twigs = Array.from({ length: 8 }, (_, index) => {
    const startX = x + (rand() - 0.5) * 15 * scale;
    const length = (5 + rand() * 13) * scale;
    const side = rand() > 0.5 ? 1 : -1;
    const endX = startX + side * length * (0.35 + rand() * 0.7);
    const endY = y - length * (0.45 + rand() * 0.6);
    return <path key={`${seed}-shoot-${index}`} d={`M ${startX.toFixed(1)} ${y.toFixed(1)} Q ${(mix(startX, endX, 0.55) + side * 1.5).toFixed(1)} ${(mix(y, endY, 0.5)).toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`} fill="none" stroke={INK} strokeWidth={0.48 + rand() * 0.24} strokeLinecap="round" opacity="0.8" />;
  });
  return <g key={`shrub-${seed}`}>{twigs}{Array.from({ length: 7 }, (_, i) => <circle key={`${seed}-dot-${i}`} cx={(x + (rand() - 0.5) * 28 * scale).toFixed(1)} cy={(y - rand() * 16 * scale).toFixed(1)} r={(0.8 + rand() * 1.3) * scale} fill={INK} opacity="0.46" />)}</g>;
}

function mountainTop(x: number) {
  const profile: Point[] = [
    { x: 820, y: 424 }, { x: 940, y: 407 }, { x: 1060, y: 354 },
    { x: 1180, y: 284 }, { x: 1300, y: 205 }, { x: 1420, y: 164 },
    { x: 1560, y: 147 }, { x: 1800, y: 92 },
  ];
  for (let i = 1; i < profile.length; i++) {
    if (x <= profile[i].x) {
      const a = profile[i - 1];
      const b = profile[i];
      const t = (x - a.x) / (b.x - a.x);
      return mix(a.y, b.y, t) + Math.sin(x * 0.034) * 3.5 + Math.sin(x * 0.011) * 4.5;
    }
  }
  return profile[profile.length - 1].y;
}

function EnvironmentLandscape() {
  const farDots = useMemo(() => Array.from({ length: 370 }, (_, index) => {
    const random = rngFrom(492781 + index * 19);
    const x = 800 + random() * 1000;
    const top = mountainTop(x);
    const y = top + random() * Math.min(270, 455 - top);
    return <circle key={`far-dot-${index}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(0.38 + random() * 0.62).toFixed(2)} fill={MID} opacity={(0.15 + random() * 0.28).toFixed(2)} />;
  }), []);
  const fieldDots = useMemo(() => Array.from({ length: 420 }, (_, index) => {
    const random = rngFrom(822901 + index * 23);
    const x = random() * 1800;
    const y = 426 + random() * 180;
    if (y > surfaceY(x) - 16) return null;
    return <circle key={`field-dot-${index}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(0.38 + random() * 0.5).toFixed(2)} fill={MID} opacity={(0.1 + random() * 0.2).toFixed(2)} />;
  }), []);
  const moundDots = useMemo(() => Array.from({ length: 1500 }, (_, index) => {
    const random = rngFrom(172003 + index * 29);
    const x = random() * 1800;
    const top = surfaceY(x);
    const y = top + 6 + Math.pow(random(), 0.82) * (875 - top);
    const opacity = 0.14 + random() * 0.3;
    return <circle key={`mound-dot-${index}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(0.36 + random() * 0.82).toFixed(2)} fill={index % 7 === 0 ? MID : INK} opacity={opacity.toFixed(2)} />;
  }), []);

  const mountainProfile: Point[] = Array.from({ length: 34 }, (_, index) => {
    const x = 805 + (995 * index) / 33;
    return { x, y: mountainTop(x) };
  });
  const mountainPath = pathFromPoints(mountainProfile);
  const moundLine = pathFromPoints(MOUND_PROFILE);
  const moundShape = `${moundLine} L 1800 900 L 0 900 Z`;
  const horizonLine = 'M 0 421 C 135 393 247 412 342 400 C 484 380 605 405 747 397 C 922 387 1023 404 1175 390 C 1370 368 1513 383 1800 363';

  const horizonTrees = [
    [82, 418, 29, -7, 221], [194, 407, 22, 6, 287], [302, 404, 30, 3, 331],
    [417, 398, 20, -5, 389], [1070, 397, 26, 4, 419], [1192, 386, 20, -4, 457],
    [1338, 379, 31, 5, 503], [1518, 375, 24, -7, 541], [1680, 371, 28, 2, 587],
  ] as const;

  const moundContourPaths = Array.from({ length: 9 }, (_, index) => {
    const depth = 28 + index * 24;
    const points = MOUND_PROFILE.map((point, i) => ({
      x: point.x + Math.sin(i * 1.71 + index * 0.68) * (2 + index * 0.38),
      y: Math.min(888, point.y + depth + Math.cos(i * 1.28 + index) * 3.8),
    }));
    return <path key={`mound-contour-${index}`} d={pathFromPoints(points)} fill="none" stroke={MID} strokeWidth="0.78" strokeDasharray={index % 3 === 0 ? '1.2 5.5' : '2 7'} opacity={0.28 - index * 0.014} />;
  });
  const radialMoundFalls = Array.from({ length: 58 }, (_, index) => {
    const x = 220 + index * 21 + (index % 3) * 5;
    const top = surfaceY(x) + 7;
    const length = 96 + rngFrom(index * 83 + 429)() * 190;
    const drift = (rngFrom(index * 227 + 153)() - 0.5) * 14;
    const p0 = { x, y: top };
    const p1 = { x: x + drift * 0.4, y: top + length * 0.34 };
    const p2 = { x: x + drift, y: top + length };
    return <path key={`mound-fall-${index}`} d={`M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`} fill="none" stroke={MID} strokeWidth="0.72" strokeDasharray="1 3.6" opacity={0.48 + (index % 4) * 0.035} />;
  });
  const mountainContours = Array.from({ length: 11 }, (_, index) => {
    const amount = 27 + index * 18;
    const points = mountainProfile.slice(2).map((point, j) => ({
      x: point.x,
      y: Math.min(418, point.y + amount + Math.sin(j * 0.63 + index) * 3.4),
    }));
    return <path key={`mountain-contour-${index}`} d={pathFromPoints(points)} fill="none" stroke={MID} strokeWidth="0.72" strokeDasharray="1.3 5.3" opacity={0.27 - index * 0.012} />;
  });

  return (
    <svg className="reconstruction-svg" viewBox="0 0 1800 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <clipPath id="reconstruction-mountain-clip"><path d={`${mountainPath} L 1800 440 L 805 440 Z`} /></clipPath>
        <clipPath id="reconstruction-mound-clip"><path d={moundShape} /></clipPath>
        <radialGradient id="reconstruction-sun">
          <stop offset="0" stopColor={PAPER} />
          <stop offset="0.76" stopColor={PAPER} />
          <stop offset="1" stopColor={MID} stopOpacity="0.08" />
        </radialGradient>
      </defs>
      <rect width="1800" height="900" fill={PAPER} />

      <g className="far-hills" data-depth="0.2">
        <path d="M 0 405 C 190 365 330 401 480 390 C 640 377 752 405 910 392 L 910 442 L 0 442 Z" fill={PAPER} stroke="none" />
        <path d="M 0 405 C 190 365 330 401 480 390 C 640 377 752 405 910 392" fill="none" stroke={INK} strokeWidth="1.15" opacity="0.82" />
        <path d="M 810 425 C 1010 367 1125 304 1258 238 C 1385 177 1545 154 1800 82 L 1800 458 L 810 458 Z" fill={PAPER} stroke="none" />
        <path d={mountainPath} fill="none" stroke={INK} strokeWidth="1.48" strokeLinejoin="round" opacity="0.82" />
        <g clipPath="url(#reconstruction-mountain-clip)">{farDots}{mountainContours}</g>
        <path d="M 0 442 C 252 434 446 442 642 438 C 840 435 1028 446 1245 438 C 1460 431 1614 441 1800 435" fill="none" stroke={MID} strokeWidth="0.8" strokeDasharray="2 5.5" opacity="0.4" />
        <g>{fieldDots}</g>
        {horizonTrees.map(([x, y, h, lean, seed]) => miniTree(x, y, h, lean, seed))}
      </g>

      <g className="sun-study" data-depth="0.15">
        <circle cx="1165" cy="90" r="53" fill="url(#reconstruction-sun)" opacity="0.48" />
        <circle cx="1165" cy="90" r="33" fill="none" stroke={INK} strokeWidth="1.15" opacity="0.78" />
        <circle cx="1165" cy="90" r="45" fill="none" stroke={MID} strokeWidth="1.05" strokeDasharray="2 6" opacity="0.46" />
        {Array.from({ length: 22 }, (_, i) => {
          const angle = (i / 22) * Math.PI * 2;
          const radius = 64 + rngFrom(i * 129 + 59)() * 9;
          return <circle key={`sun-dust-${i}`} cx={(1165 + Math.cos(angle) * radius).toFixed(1)} cy={(90 + Math.sin(angle) * radius).toFixed(1)} r="0.9" fill={MID} opacity="0.36" />;
        })}
      </g>

      <g className="mid-ground" data-depth="0.45">
        {[...Array(19)].map((_, i) => {
          const x = 38 + i * 93 + (i % 2) * 11;
          const y = 453 + Math.sin(i * 1.7) * 11;
          return <g key={`field-grass-${i}`}>{foregroundGrass(rngFrom(i * 41 + 210), x, y, 2 + (i % 3), 0.62)}</g>;
        })}
      </g>

      <g className="foreground-mound" data-depth="0.85">
        <path d={moundShape} fill={PAPER} stroke="none" />
        <g clipPath="url(#reconstruction-mound-clip)">{moundDots}{moundContourPaths}{radialMoundFalls}</g>
        <path d={moundLine} fill="none" stroke={INK} strokeWidth="1.55" strokeLinecap="round" opacity="0.9" />
        <path d="M 0 706 C 80 690 138 660 203 666 M 1238 716 C 1338 703 1411 635 1517 620 C 1612 608 1700 684 1800 790" fill="none" stroke={INK} strokeWidth="1.1" opacity="0.76" />
        <path d="M 0 752 C 130 722 198 704 276 716 M 1312 778 C 1410 738 1475 684 1553 674 C 1640 666 1714 731 1800 817" fill="none" stroke={MID} strokeWidth="0.78" strokeDasharray="1.5 5.7" opacity="0.39" />
        {MOUND_PROFILE.filter((_, index) => index % 2 === 0).map((point, index) => <g key={`top-grass-${index}`}>{foregroundGrass(rngFrom(index * 997 + 617), point.x, point.y - 1, 3 + (index % 3), 0.8)}</g>)}
        {shrub(575, 569, 1.1, 801)}
        {shrub(1016, 678, 0.82, 902)}
        {shrub(385, 634, 0.72, 1007)}
        <g className="mushroom-pair" stroke={INK} fill="none" strokeWidth="1.25" strokeLinejoin="round">
          <path d="M 966 653 L 966 639 Q 973 634 980 640 L 980 654 M 958 640 C 958 628 984 625 990 638 Q 989 643 981 643 Q 970 635 958 640 Z" />
          <path d="M 1000 659 L 1000 648 Q 1006 645 1011 649 L 1011 661 M 994 649 C 996 640 1016 640 1019 648 Q 1017 652 1011 651 Q 1004 646 994 649 Z" />
          <circle cx="973" cy="635" r="1" fill={INK} stroke="none" /><circle cx="1006" cy="645" r="0.8" fill={INK} stroke="none" />
        </g>
      </g>

      <g className="tree-layer" data-depth="1">
        {treeSpecSet().map((spec, index) => <ProceduralTree key={spec.id} spec={spec} order={index} />)}
      </g>
      <g className="rock-islets" fill={PAPER} stroke={INK} strokeWidth="1.1" opacity="0.88">
        <path d="M 1460 722 Q 1481 687 1518 708 Q 1530 718 1534 729 Z" />
        <path d="M 1550 744 Q 1572 712 1600 733 Q 1612 742 1618 753 Z" />
      </g>
    </svg>
  );
}

export default function SimanReconstruction() {
  return (
    <main className="siman-reconstruction">
      <EnvironmentLandscape />
      <header className="siman-reconstruction__intro">
        <h1>Hi, I’m Rohith,<br />an AI Engineer.</h1>
      </header>
    </main>
  );
}
