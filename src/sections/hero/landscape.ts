// Procedural hand-drawn pen-and-ink panoramic SVG landscape engine
// Warm ivory light theme — 100% programmatic SVG, zero external images

import tracedTrees from './tracedTrees.json';

const SVG_NS = 'http://www.w3.org/2000/svg';

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface SvgNode {
  tag: string;
  attrs: Record<string, string>;
  children: SvgNode[];
  appendChild: (child: SvgNode) => SvgNode;
  setAttribute: (k: string, v: string | number) => void;
}

function el(
  tag: string,
  attrs: Record<string, string | number> = {}
): SvgNode {
  const stringAttrs: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) {
    stringAttrs[k] = String(v);
  }
  const node: SvgNode = {
    tag,
    attrs: stringAttrs,
    children: [],
    appendChild(child: SvgNode) {
      node.children.push(child);
      return child;
    },
    setAttribute(k: string, v: string | number) {
      node.attrs[k] = String(v);
    },
  };
  return node;
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderSvgNode(node: SvgNode): string {
  const attrStr = Object.entries(node.attrs)
    .map(([k, v]) => ` ${k}="${escapeAttr(v)}"`)
    .join('');
  if (node.children.length === 0) {
    return `<${node.tag}${attrStr}/>`;
  }
  const inner = node.children.map(renderSvgNode).join('');
  return `<${node.tag}${attrStr}>${inner}</${node.tag}>`;
}

function smoothPath(pts: Array<[number, number]>, close = false): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  if (close) d += ' Z';
  return d;
}

function sampleRidge(
  xStart: number,
  xEnd: number,
  steps: number,
  baseY: number,
  peakFn: (t: number) => number,
  rng: () => number,
  roughness = 6
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = xStart + (xEnd - xStart) * t;
    const micro =
      Math.sin(t * 21.7) * roughness * 0.5 +
      Math.cos(t * 43.3) * roughness * 0.35 +
      (rng() - 0.5) * roughness * 0.85;
    const y = baseY - peakFn(t) + micro;
    pts.push([x, y]);
  }
  return pts;
}

export function buildLandscapeMarkup(
  options: { treeStyle?: 'current' | 'refined' } = {}
): string {
  const rng = createRng(91427);

  const svg = el('svg', {
    id: 'siman-landscape-svg',
    xmlns: SVG_NS,
    viewBox: '0 0 1800 960',
    preserveAspectRatio: 'xMidYMax slice',
    'aria-hidden': 'true',
  });

  // 1. Sky layer
  const skyLayer = el('g', { class: 'layer-sky', 'data-depth': '0.14' });

  const sunGroup = el('g', { class: 'sun-celestial' });
  sunGroup.appendChild(
    el('circle', {
      cx: 1205,
      cy: 275,
      r: 32,
      fill: '#FAF6EC',
      stroke: '#3A3630',
      'stroke-width': 1.0,
      'stroke-dasharray': '16 2.5 38 2 11 2',
      opacity: 0.72,
    })
  );
  for (let i = 0; i < 46; i++) {
    const a = rng() * Math.PI * 2;
    const rad = 37 + Math.pow(rng(), 0.75) * 30;
    sunGroup.appendChild(
      el('circle', {
        cx: (1205 + Math.cos(a) * rad).toFixed(1),
        cy: (275 + Math.sin(a) * rad).toFixed(1),
        r: (0.45 + rng() * 0.8).toFixed(2),
        fill: '#5E584E',
        opacity: (0.16 + rng() * 0.32).toFixed(2),
      })
    );
  }
  skyLayer.appendChild(sunGroup);

  for (let i = 0; i < 24; i++) {
    skyLayer.appendChild(
      el('circle', {
        cx: (180 + rng() * 1480).toFixed(1),
        cy: (95 + rng() * 340).toFixed(1),
        r: (0.5 + rng() * 0.75).toFixed(2),
        fill: '#6E685E',
        opacity: (0.14 + rng() * 0.22).toFixed(2),
      })
    );
  }

  const birdsLayer = el('g', { class: 'sky-birds-layer' });
  // Positioned in open sky over the distant mountain & horizon, well clear of the hero heading and top-right intro
  const initialBirds: Array<[number, number, number]> = [
    [935, 378, 1.24],
    [972, 362, 1.08],
    [1012, 386, 0.98],
    [1095, 255, 1.04],
    [1338, 336, 1.14],
    [1376, 322, 0.95],
  ];
  initialBirds.forEach(([bx, by, sc], idx) => {
    const bg = el('g', {
      class: `sky-bird sky-bird-${idx}`,
      'data-bx': bx,
      'data-by': by,
      'data-sc': sc,
      transform: `translate(${bx}, ${by}) scale(${sc})`,
    });
    bg.appendChild(
      el('path', {
        class: 'bird-wing',
        d: 'M -11 2.4 Q -5.5 -5.4 0 0 Q 5.5 -5.4 11 2.4',
        fill: 'none',
        stroke: '#26231F',
        'stroke-width': 1.22,
        'stroke-linecap': 'round',
        opacity: 0.9,
      })
    );
    birdsLayer.appendChild(bg);
  });
  skyLayer.appendChild(birdsLayer);
  svg.appendChild(skyLayer);

  // 2. Far Mountain Range
  const farLayer = el('g', { class: 'layer-far', 'data-depth': '0.28' });

  const rightRidge = sampleRidge(
    1310,
    1830,
    30,
    605,
    t => Math.sin(t * Math.PI * 0.9) * 118 + Math.sin(t * Math.PI * 2.9) * 15 + Math.cos(t * 9) * 5,
    rng,
    4.5
  );
  farLayer.appendChild(
    el('path', {
      d: `${smoothPath(rightRidge)} L 1830 660 L 1310 660 Z`,
      fill: '#F5F1E8',
      stroke: 'none',
    })
  );
  farLayer.appendChild(
    el('path', {
      d: smoothPath(rightRidge),
      fill: 'none',
      stroke: '#3B3832',
      'stroke-width': 1.15,
      'stroke-linecap': 'round',
      opacity: 0.8,
    })
  );
  for (let c = 1; c <= 6; c++) {
    const f = c / 7;
    const cPts = rightRidge
      .slice(2, -2)
      .map(([x, y]): [number, number] => [x, y + (605 - y) * f * 0.86 + (rng() - 0.5) * 2.5]);
    farLayer.appendChild(
      el('path', {
        d: smoothPath(cPts),
        fill: 'none',
        stroke: '#6A655C',
        'stroke-width': 0.72,
        'stroke-dasharray': `${1.5 + rng() * 3} ${3.5 + rng() * 5}`,
        opacity: (0.44 - f * 0.14).toFixed(2),
      })
    );
  }

  const mainMtn = sampleRidge(
    365,
    1545,
    76,
    612,
    t => {
      // Broad, organic, gently asymmetric summit plateau & long flowing slopes (Siman Li reference)
      const baseDome = Math.pow(Math.sin(Math.pow(t, 0.92) * Math.PI), 1.24) * 196;
      const summitDetail =
        Math.sin(t * Math.PI * 3.6 + 0.4) * 7.5 +
        Math.cos(t * Math.PI * 7.2) * 3.2 +
        Math.sin(t * Math.PI * 13.0) * 1.4;
      return Math.max(0, baseDome + summitDetail * Math.sin(t * Math.PI));
    },
    rng,
    2.6
  );
  farLayer.appendChild(
    el('path', {
      d: `${smoothPath(mainMtn)} L 1545 650 L 365 650 Z`,
      fill: '#F5F1E8',
      stroke: 'none',
    })
  );
  farLayer.appendChild(
    el('path', {
      d: smoothPath(mainMtn),
      fill: 'none',
      stroke: '#282520',
      'stroke-width': 1.25,
      'stroke-linecap': 'round',
      opacity: 0.9,
    })
  );

  for (let c = 1; c <= 12; c++) {
    const f = c / 13;
    const cPts = mainMtn
      .slice(2, -2)
      .map(([x, y]): [number, number] => [
        x + (rng() - 0.5) * 2.0,
        y + (612 - y) * f * 0.94 + Math.sin(x * 0.016 + c * 0.85) * 2.6,
      ]);
    farLayer.appendChild(
      el('path', {
        d: smoothPath(cPts),
        fill: 'none',
        stroke: '#5E5950',
        'stroke-width': 0.7,
        'stroke-dasharray': `${1.2 + rng() * 2.8} ${3.2 + rng() * 5.0}`,
        opacity: (0.46 - f * 0.22).toFixed(2),
      })
    );
  }

  // Delicate radiating runoff dotted lines from the upper summit dome
  for (let r = 0; r < 18; r++) {
    const idx = Math.floor(24 + r * 1.6);
    if (idx < mainMtn.length - 10) {
      const [sx, sy] = mainMtn[idx];
      const dx = (sx - 980) * 0.14;
      const drop = 42 + rng() * 48;
      farLayer.appendChild(
        el('path', {
          d: `M ${sx.toFixed(1)} ${(sy + 4).toFixed(1)} Q ${(sx + dx * 0.45).toFixed(1)} ${(sy + drop * 0.5).toFixed(1)} ${(sx + dx).toFixed(1)} ${(sy + drop).toFixed(1)}`,
          fill: 'none',
          stroke: '#5E5950',
          'stroke-width': 0.65,
          'stroke-dasharray': '1.0 3.6',
          opacity: '0.36',
        })
      );
    }
  }

  const stippleGroup = el('g', { class: 'mtn-stippling' });
  for (let i = 0; i < 650; i++) {
    const idx = Math.floor(3 + rng() * (mainMtn.length - 6));
    const [rx, ry] = mainMtn[idx];
    const depth = Math.pow(rng(), 0.72) * (600 - ry);
    const px = rx + (rng() - 0.5) * 20;
    const py = ry + depth;
    if (py < 606) {
      stippleGroup.appendChild(
        el('circle', {
          cx: px.toFixed(1),
          cy: py.toFixed(1),
          r: (0.4 + rng() * 0.65).toFixed(2),
          fill: '#3A3630',
          opacity: (0.16 + rng() * 0.34).toFixed(2),
        })
      );
    }
  }
  farLayer.appendChild(stippleGroup);
  svg.appendChild(farLayer);

  // 3. Midground Shorelines & Distant Architectural Structures
  const midLayer = el('g', { class: 'layer-mid', 'data-depth': '0.56' });

  // Mask distant mountain foot cleanly behind the left traced mid-ground shoreline (traced ridge terminates at x~713, y~585.5)
  midLayer.appendChild(
    el('path', {
      d: 'M -20 578 Q 220 574 455 580 T 714 586 L 714 675 L -20 675 Z',
      fill: '#F5F1E8',
      stroke: 'none',
    })
  );

  const leftShore = sampleRidge(
    712.5,
    925,
    24,
    648,
    t => {
      // Smooth S-curve descending seamlessly from the traced mid-ground ridge tip (712.5, 585.5) down to water (925, 648)
      const ease = 0.5 * (1 + Math.cos(t * Math.PI));
      return ease * 62.5;
    },
    rng,
    1.05
  );
  leftShore[0] = [712.5, 585.5];
  midLayer.appendChild(
    el('path', {
      d: `${smoothPath(leftShore)} L 925 675 L 712.5 675 Z`,
      fill: '#F5F1E8',
      stroke: 'none',
    })
  );
  midLayer.appendChild(
    el('path', {
      d: smoothPath(leftShore),
      fill: 'none',
      stroke: '#2C2924',
      'stroke-width': 1.12,
      'stroke-linecap': 'round',
    })
  );
  for (let c = 1; c <= 5; c++) {
    const f = c / 6;
    const cPts = leftShore.slice(0, -2).map(([x, y]): [number, number] => [x, y + (648 - y) * f * 0.88]);
    midLayer.appendChild(
      el('path', {
        d: smoothPath(cPts),
        fill: 'none',
        stroke: '#6B665D',
        'stroke-width': 0.68,
        'stroke-dasharray': '1.8 4.5',
        opacity: (0.42 - f * 0.14).toFixed(2),
      })
    );
  }

  const rightShore = sampleRidge(
    1140,
    1830,
    34,
    648,
    t => Math.sin(t * Math.PI * 0.92) * 52 + Math.sin(t * Math.PI * 2.6) * 8,
    rng,
    2.2
  );
  midLayer.appendChild(
    el('path', {
      d: `${smoothPath(rightShore)} L 1830 675 L 1140 675 Z`,
      fill: '#F5F1E8',
      stroke: 'none',
    })
  );
  midLayer.appendChild(
    el('path', {
      d: smoothPath(rightShore),
      fill: 'none',
      stroke: '#2C2924',
      'stroke-width': 1.15,
      'stroke-linecap': 'round',
    })
  );
  for (let c = 1; c <= 4; c++) {
    const f = c / 5;
    const cPts = rightShore.slice(0, -1).map(([x, y]): [number, number] => [x, y + (648 - y) * f * 0.88]);
    midLayer.appendChild(
      el('path', {
        d: smoothPath(cPts),
        fill: 'none',
        stroke: '#6B665D',
        'stroke-width': 0.68,
        'stroke-dasharray': '1.8 4.5',
        opacity: 0.38,
      })
    );
  }

  // Natural gently curved far-shore waterline bridging leftShore to rightShore
  const pLeft = leftShore[leftShore.length - 1];
  const pRight = rightShore[0];
  const bridgePts: Array<[number, number]> = [pLeft];
  const bridgeSteps = 22;
  for (let i = 1; i < bridgeSteps; i++) {
    const t = i / bridgeSteps;
    const bx = pLeft[0] + (pRight[0] - pLeft[0]) * t;
    const coveCurve = Math.sin(t * Math.PI) * 3.8 + Math.sin(t * Math.PI * 3.1) * 1.1;
    const wobble = (rng() - 0.5) * 1.2;
    const by = pLeft[1] + (pRight[1] - pLeft[1]) * t + coveCurve + wobble;
    bridgePts.push([bx, by]);
  }
  bridgePts.push(pRight);
  midLayer.appendChild(
    el('path', {
      d: smoothPath(bridgePts),
      fill: 'none',
      stroke: '#2C2924',
      'stroke-width': 1.14,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    })
  );

  // Continuous water-edge depth contours hugging the curved shoreline (leftShore -> bridgePts -> rightShore)
  const fullShoreline = [...leftShore.slice(6), ...bridgePts.slice(1, -1), ...rightShore.slice(0, -6)];
  const shoreDepthPrimary = fullShoreline.map(([x, y]): [number, number] => [x, y + 2.2 + (rng() - 0.5) * 0.5]);
  const shoreDepthSecondary = fullShoreline.slice(3, -3).map(([x, y]): [number, number] => [x, y + 5.2 + (rng() - 0.5) * 0.7]);
  midLayer.appendChild(
    el('path', {
      d: smoothPath(shoreDepthPrimary),
      fill: 'none',
      stroke: '#4E4A42',
      'stroke-width': 0.72,
      'stroke-dasharray': '7 5 15 8 4 10',
      'stroke-linecap': 'round',
      opacity: 0.42,
    })
  );
  midLayer.appendChild(
    el('path', {
      d: smoothPath(shoreDepthSecondary),
      fill: 'none',
      stroke: '#6C675E',
      'stroke-width': 0.54,
      'stroke-dasharray': '4 8 10 12',
      'stroke-linecap': 'round',
      opacity: 0.28,
    })
  );

  const pagodaX = 1480;
  const pagodaY = 597;
  const structure = el('g', { class: 'distant-structures' });
  structure.appendChild(
    el('path', {
      d: [
        `M ${pagodaX - 6} ${pagodaY} L ${pagodaX - 5} ${pagodaY - 26} L ${pagodaX + 5} ${pagodaY - 26} L ${pagodaX + 6} ${pagodaY}`,
        `M ${pagodaX - 11} ${pagodaY - 8} Q ${pagodaX} ${pagodaY - 12} ${pagodaX + 11} ${pagodaY - 8}`,
        `M ${pagodaX - 9} ${pagodaY - 17} Q ${pagodaX} ${pagodaY - 21} ${pagodaX + 9} ${pagodaY - 17}`,
        `M ${pagodaX - 7} ${pagodaY - 26} Q ${pagodaX} ${pagodaY - 29} ${pagodaX + 7} ${pagodaY - 26}`,
        `M ${pagodaX} ${pagodaY - 28} L ${pagodaX} ${pagodaY - 37}`,
        `M ${pagodaX - 42} ${pagodaY + 3} L ${pagodaX - 42} ${pagodaY - 6} L ${pagodaX - 27} ${pagodaY - 6} L ${pagodaX - 27} ${pagodaY + 3}`,
        `M ${pagodaX - 46} ${pagodaY - 6} Q ${pagodaX - 34} ${pagodaY - 13} ${pagodaX - 23} ${pagodaY - 6}`,
      ].join(' '),
      fill: '#F5F1E8',
      stroke: '#2C2924',
      'stroke-width': 0.9,
      'stroke-linejoin': 'round',
    })
  );
  midLayer.appendChild(structure);
  svg.appendChild(midLayer);

  // 4. Water Ripples, Wavelets & Distant Boat
  const waterLayer = el('g', { class: 'layer-water', 'data-depth': '0.56' });

  const samplePolylineY = (pts: Array<[number, number]>, targetX: number, fallback: number): number => {
    if (pts.length < 2 || targetX <= pts[0][0] || targetX >= pts[pts.length - 1][0]) return fallback;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      if (targetX >= x1 && targetX <= x2) {
        const f = (targetX - x1) / Math.max(0.001, x2 - x1);
        return y1 + (y2 - y1) * f;
      }
    }
    return fallback;
  };

  // Very faint, broken pen-and-ink reflection of the distant mountain silhouette near the shoreline
  const mtnReflectionGroup = el('g', { class: 'water-mountain-reflection' });
  for (let i = 0; i < 64; i++) {
    const f = Math.pow(rng(), 1.15); // denser near the shoreline, sparser toward the boat
    const wx = 785 + rng() * 545;
    const baseY = samplePolylineY(fullShoreline, wx, 650);
    const mtnTopY = samplePolylineY(mainMtn, wx, 612);
    const reflDepth = Math.max(0, 612 - mtnTopY) * 0.34;
    const wy = baseY + 3.5 + f * 62;
    if (wy - baseY <= reflDepth && wy < 718) {
      const fade = 1 - Math.min(1, (wy - baseY) / 64);
      const len = 7 + rng() * 17 + (1 - fade) * 8;
      const sx = wx + (rng() - 0.5) * 14;
      mtnReflectionGroup.appendChild(
        el('path', {
          d: `M ${sx.toFixed(1)} ${wy.toFixed(1)} Q ${(sx + len * 0.5).toFixed(1)} ${(wy + (rng() - 0.5) * 0.9).toFixed(1)} ${(sx + len).toFixed(1)} ${wy.toFixed(1)}`,
          fill: 'none',
          stroke: '#5C574E',
          'stroke-width': (0.48 + fade * 0.16).toFixed(2),
          'stroke-dasharray': `${(1.8 + rng() * 3.2).toFixed(1)} ${(2.8 + rng() * 4.6).toFixed(1)}`,
          opacity: (0.06 + fade * 0.2).toFixed(2),
        })
      );
    }
  }
  waterLayer.appendChild(mtnReflectionGroup);

  // Delicate shore-hugging ripples following the curved shoreline geometry
  for (let i = 0; i < 36; i++) {
    const wx = 790 + rng() * 820;
    const shoreY = samplePolylineY(fullShoreline, wx, 650);
    const distFromShore = 2.5 + Math.pow(rng(), 1.35) * 15;
    const wy = shoreY + distFromShore;
    const len = 7 + rng() * 16;
    const fade = 1 - distFromShore / 18;
    waterLayer.appendChild(
      el('path', {
        d: `M ${wx.toFixed(1)} ${wy.toFixed(1)} Q ${(wx + len * 0.5).toFixed(1)} ${(wy + (rng() - 0.5) * 1.1).toFixed(1)} ${(wx + len).toFixed(1)} ${wy.toFixed(1)}`,
        fill: 'none',
        stroke: '#545047',
        'stroke-width': (0.52 + fade * 0.16).toFixed(2),
        'stroke-dasharray': `${(2.2 + rng() * 3.8).toFixed(1)} ${(3.2 + rng() * 4.5).toFixed(1)}`,
        opacity: (0.18 + fade * 0.22).toFixed(2),
      })
    );
  }

  for (let i = 0; i < 110; i++) {
    const wy = 655 + rng() * 205;
    const wx = 260 + rng() * 1360;
    const len = 8 + rng() * 34;
    waterLayer.appendChild(
      el('path', {
        d: `M ${wx.toFixed(1)} ${wy.toFixed(1)} Q ${(wx + len * 0.5).toFixed(1)} ${(wy + (rng() - 0.5) * 1.8).toFixed(1)} ${(wx + len).toFixed(1)} ${wy.toFixed(1)}`,
        fill: 'none',
        stroke: '#6C675E',
        'stroke-width': (0.5 + rng() * 0.35).toFixed(2),
        'stroke-dasharray': `${2 + rng() * 4} ${3 + rng() * 5}`,
        opacity: (0.22 + rng() * 0.28).toFixed(2),
      })
    );
  }
  for (let i = 0; i < 24; i++) {
    const wx = 420 + rng() * 1050;
    const wy = 685 + rng() * 165;
    waterLayer.appendChild(
      el('path', {
        d: `M ${wx.toFixed(1)} ${wy.toFixed(1)} Q ${(wx + 3).toFixed(1)} ${(wy - 2).toFixed(1)} ${(wx + 6).toFixed(1)} ${wy.toFixed(1)} Q ${(wx + 9).toFixed(1)} ${(wy - 2).toFixed(1)} ${(wx + 12).toFixed(1)} ${wy.toFixed(1)}`,
        fill: 'none',
        stroke: '#5C574E',
        'stroke-width': 0.65,
        opacity: 0.34,
      })
    );
  }

  const boat = el('g', { class: 'water-boat', transform: 'translate(955, 742)' });

  // Seated boatman (drawn behind the hull gunwale so lower body sits naturally inside the boat)
  const boatman = el('g', { class: 'water-boatman' });
  boatman.appendChild(
    el('path', {
      class: 'boatman-legs',
      d: 'M 7 2 Q 11 0 13 3',
      fill: 'none',
      stroke: '#26231F',
      'stroke-width': 1.0,
      'stroke-linecap': 'round',
    })
  );

  const torso = el('g', {
    class: 'boatman-torso',
    style: 'transform-origin: 7px 1px',
  });
  torso.appendChild(
    el('path', {
      d: 'M 7 1 Q 6.5 -4.5 7.5 -9.5',
      fill: 'none',
      stroke: '#26231F',
      'stroke-width': 1.1,
      'stroke-linecap': 'round',
    })
  );
  torso.appendChild(
    el('circle', {
      class: 'boatman-head',
      cx: 7.8,
      cy: -12.3,
      r: 2.25,
      fill: '#F5F1E8',
      stroke: '#26231F',
      'stroke-width': 1.02,
    })
  );
  torso.appendChild(
    el('path', {
      class: 'boatman-arm-back',
      d: 'M 7.5 -8.5 Q 10.2 -7 12.8 -4.8',
      fill: 'none',
      stroke: '#26231F',
      'stroke-width': 0.92,
      'stroke-linecap': 'round',
      style: 'transform-origin: 7.5px -8.5px',
    })
  );
  torso.appendChild(
    el('path', {
      class: 'boatman-arm-front',
      d: 'M 7.5 -8.5 Q 10 -6.2 12.6 -4.6',
      fill: 'none',
      stroke: '#26231F',
      'stroke-width': 1.0,
      'stroke-linecap': 'round',
      style: 'transform-origin: 7.5px -8.5px',
    })
  );
  boatman.appendChild(torso);
  boat.appendChild(boatman);

  // Existing boat hull & bow lantern
  boat.appendChild(
    el('path', {
      d: 'M -36 0 Q 0 9 38 0 L 29 7 Q 0 13 -29 6 Z',
      fill: '#F5F1E8',
      stroke: '#26231F',
      'stroke-width': 1.15,
      'stroke-linejoin': 'round',
    })
  );
  boat.appendChild(
    el('path', {
      d: 'M -17 1 L -17 -9 Q -23 -9 -23 -4',
      fill: 'none',
      stroke: '#26231F',
      'stroke-width': 1.0,
      'stroke-linecap': 'round',
    })
  );
  boat.appendChild(
    el('circle', {
      cx: -23,
      cy: -3,
      r: 2.1,
      fill: '#FAF6EC',
      stroke: '#26231F',
      'stroke-width': 0.85,
    })
  );

  // Pivoting oar crossing outside the gunwale
  const oarG = el('g', {
    class: 'boatman-oar',
    style: 'transform-origin: 15px 1px',
  });
  oarG.appendChild(
    el('path', {
      d: 'M 12.4 -5.4 L 22.8 11.8 M 22.2 10.8 L 24.4 14.4',
      fill: 'none',
      stroke: '#26231F',
      'stroke-width': 0.98,
      'stroke-linecap': 'round',
    })
  );
  boat.appendChild(oarG);
  boat.appendChild(
    el('path', {
      d: 'M -52 12 Q 0 16 54 12 M -34 17 Q 0 20 36 17 M -18 22 Q 0 24 20 22',
      fill: 'none',
      stroke: '#5C574F',
      'stroke-width': 0.72,
      'stroke-dasharray': '2.5 4',
      opacity: 0.52,
    })
  );
  waterLayer.appendChild(boat);
  waterLayer.appendChild(el('g', { class: 'water-ripples' }));

  // Hand-drawn water birds spaced naturally along the foreground river edge
  const waterBirdsLayer = el('g', { class: 'water-birds-layer' });
  const waterBirdsSpec: Array<{ x: number; y: number; sc: number; facing: 1 | -1 }> = [
    { x: 926, y: 912, sc: 1.32, facing: 1 },
    { x: 958, y: 922, sc: 1.24, facing: -1 },
    { x: 1036, y: 920, sc: 1.36, facing: 1 },
    { x: 1066, y: 928, sc: 1.26, facing: -1 },
    { x: 1098, y: 918, sc: 1.42, facing: -1 },
  ];

  waterBirdsSpec.forEach(({ x, y, sc, facing }, idx) => {
    const birdG = el('g', {
      class: `water-bird water-bird-${idx}`,
      'data-wx': x,
      'data-wy': y,
      'data-sc': sc,
      'data-facing': facing,
      transform: `translate(${x}, ${y}) scale(${(sc * facing).toFixed(2)}, ${sc.toFixed(2)})`,
    });

    // Subtle water-contact ripple under standing feet
    birdG.appendChild(
      el('path', {
        class: 'wbird-feet-ripple',
        d: 'M -6.5 4.2 L 5.5 4.2',
        fill: 'none',
        stroke: '#5C574E',
        'stroke-width': 0.58,
        'stroke-dasharray': '3.5 2.5',
        opacity: 0.52,
      })
    );

    // Slender wading legs
    birdG.appendChild(
      el('path', {
        class: 'wbird-legs',
        d: 'M -1.2 0.2 L -1.8 4.1 M 1.1 0.2 L 1.6 4.1',
        fill: 'none',
        stroke: '#22201C',
        'stroke-width': 0.78,
        'stroke-linecap': 'round',
      })
    );

    // Body + pivoting head/neck + folded wing
    const bodyG = el('g', {
      class: 'wbird-body-group',
      style: 'transform-origin: 0px 0px',
    });
    bodyG.appendChild(
      el('path', {
        class: 'wbird-body',
        d: 'M -5.2 -0.6 Q -2.2 -3.8 2.6 -2.8 Q 4.8 -2.0 4.0 -0.1 Q 1.0 1.0 -3.8 0.4 L -7.6 -1.5 Z',
        fill: '#F5F1E8',
        stroke: '#22201C',
        'stroke-width': 0.96,
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
      })
    );
    bodyG.appendChild(
      el('path', {
        class: 'wbird-wing-folded',
        d: 'M -3.2 -1.3 Q 0.2 -2.6 2.8 -1.2',
        fill: 'none',
        stroke: '#3A3630',
        'stroke-width': 0.72,
        'stroke-linecap': 'round',
      })
    );

    const headG = el('g', {
      class: 'wbird-head',
      style: 'transform-origin: 3.2px -2.0px',
    });
    headG.appendChild(
      el('path', {
        d: 'M 3.0 -2.1 Q 4.4 -4.8 5.8 -5.3 Q 7.0 -5.4 7.1 -4.4 L 9.8 -3.9',
        fill: 'none',
        stroke: '#22201C',
        'stroke-width': 0.92,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      })
    );
    bodyG.appendChild(headG);
    birdG.appendChild(bodyG);

    // Delicate flapping wings (shown during takeoff, flight, and return)
    birdG.appendChild(
      el('path', {
        class: 'wbird-wing-flying',
        d: 'M -10.5 -2.8 Q -5.0 -9.0 0 -2.6 Q 5.0 -9.0 10.5 -2.8',
        fill: 'none',
        stroke: '#22201C',
        'stroke-width': 1.18,
        'stroke-linecap': 'round',
        opacity: 0,
      })
    );

    waterBirdsLayer.appendChild(birdG);
  });
  waterLayer.appendChild(waterBirdsLayer);

  // Small hand-drawn fish positioned in open water away from the boat, rocks, and water birds
  const waterFishLayer = el('g', { class: 'water-fish-layer' });
  const fishDefs = el('defs');
  waterFishLayer.appendChild(fishDefs);

  const waterFishSpec: Array<{ x: number; y: number; sc: number; dir: 1 | -1; arcW: number; arcH: number }> = [
    { x: 755, y: 748, sc: 0.98, dir: 1, arcW: 38, arcH: 25 },
    { x: 455, y: 706, sc: 0.92, dir: 1, arcW: 34, arcH: 22 },
    { x: 1245, y: 768, sc: 0.98, dir: -1, arcW: 38, arcH: 25 },
    { x: 1035, y: 836, sc: 1.06, dir: -1, arcW: 42, arcH: 28 },
  ];

  waterFishSpec.forEach(({ x, y, sc, dir, arcW, arcH }, idx) => {
    const clipId = `fish-surface-clip-${idx}`;
    const clip = el('clipPath', { id: clipId });
    // Local y=0 is the exact water surface; everything below y=0 stays underwater (clipped)
    clip.appendChild(el('rect', { x: -55, y: -55, width: 110, height: 55 }));
    fishDefs.appendChild(clip);

    const fishSlot = el('g', {
      class: `water-fish water-fish-${idx}`,
      'data-fx': x,
      'data-fy': y,
      'data-sc': sc,
      'data-dir': dir,
      'data-arcw': arcW,
      'data-arch': arcH,
      transform: `translate(${x}, ${y})`,
    });

    const clippedWrap = el('g', { 'clip-path': `url(#${clipId})` });
    const bodyWrap = el('g', {
      class: 'fish-body-wrap',
      opacity: 0,
    });

    // Organic curved fish silhouette + forked tail + delicate fin & gill linework
    bodyWrap.appendChild(
      el('path', {
        d: 'M -6.4 0 Q -1.5 -3.0 4.4 -1.4 Q 6.8 -0.6 7.5 0 Q 6.8 0.8 4.4 1.5 Q -1.5 3.0 -6.4 0 Z M -6.3 0 L -9.6 -2.2 Q -8.3 0 -9.6 2.2 Z',
        fill: '#F5F1E8',
        stroke: '#2C2924',
        'stroke-width': 0.9,
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
      })
    );
    bodyWrap.appendChild(
      el('path', {
        d: 'M -1.4 -2.2 Q 0.4 -4.1 1.8 -2.1 M 0.2 1.8 L -1.2 3.1 M 3.5 -1.1 Q 2.8 0 3.5 1.1',
        fill: 'none',
        stroke: '#3A3630',
        'stroke-width': 0.66,
        'stroke-linecap': 'round',
      })
    );

    clippedWrap.appendChild(bodyWrap);
    fishSlot.appendChild(clippedWrap);
    waterFishLayer.appendChild(fishSlot);
  });

  waterLayer.appendChild(waterFishLayer);
  svg.appendChild(waterLayer);

  // 5. Foreground Left Knoll & Vectorized Hand-Drawn Botanical Trees
  const foreLeftLayer = el('g', { class: 'layer-fore-left', 'data-depth': '0.56' });

  const knollMounds: Array<{ pts: Array<[number, number]>; base: number }> = [
    {
      pts: sampleRidge(80, 625, 32, 875, t => Math.sin(t * Math.PI) * 95 + Math.sin(t * 8) * 4, rng, 3.0),
      base: 970,
    },
    {
      pts: sampleRidge(-20, 275, 22, 922, t => Math.sin(t * Math.PI * 0.9) * 80, rng, 2.8),
      base: 970,
    },
    {
      pts: sampleRidge(420, 735, 24, 932, t => Math.sin(t * Math.PI) * 62, rng, 2.6),
      base: 970,
    },
    {
      pts: sampleRidge(735, 835, 12, 930, t => Math.sin(t * Math.PI) * 28, rng, 2.2),
      base: 970,
    },
  ];

  // Solid warm-ivory mask under the vectorized foreground knolls so water/horizon never bleeds through
  knollMounds.forEach(m => {
    const startX = m.pts[0][0];
    const endX = m.pts[m.pts.length - 1][0];
    foreLeftLayer.appendChild(
      el('path', {
        d: `${smoothPath(m.pts)} L ${endX} ${m.base} L ${startX} ${m.base} Z`,
        fill: '#F5F1E8',
        stroke: 'none',
      })
    );
  });

  const defs = el('defs');
  const treeArtwork = el('g', { id: 'traced-trees-artwork' });
  for (const d of tracedTrees.paths) {
    treeArtwork.appendChild(
      el('path', {
        d,
        fill: '#2B2823',
        'fill-rule': 'evenodd',
        stroke: 'none',
        opacity: 0.90,
      })
    );
  }
  defs.appendChild(treeArtwork);

  const addClipRect = (id: string, x: number, y: number, w: number, h: number) => {
    const cp = el('clipPath', { id });
    cp.appendChild(el('rect', { x, y, width: w, height: h }));
    defs.appendChild(cp);
  };
  addClipRect('tree-base-clip', -20, 402, 1120, 520);
  addClipRect('tree-crown-left-clip', -20, 0, 178, 405);
  addClipRect('tree-crown-mid-clip', 158, 0, 202, 405);
  addClipRect('tree-crown-right-clip', 360, 0, 380, 405);
  svg.appendChild(defs);

  const tracedGroup = el('g', {
    class: 'traced-trees-group',
    transform: 'translate(-10, 193.5) scale(0.90)',
  });
  tracedGroup.appendChild(
    el('use', {
      href: '#traced-trees-artwork',
      'clip-path': 'url(#tree-base-clip)',
    })
  );
  const crownConfigs: Array<[string, string]> = [
    ['tree-crown-left-clip', '95 403'],
    ['tree-crown-mid-clip', '223 403'],
    ['tree-crown-right-clip', '388 403'],
  ];
  crownConfigs.forEach(([clipId, pivot]) => {
    const clipWrap = el('g', { 'clip-path': `url(#${clipId})` });
    const swayWrap = el('g', { class: 'tree-crown-sway', 'data-pivot': pivot });
    swayWrap.appendChild(el('use', { href: '#traced-trees-artwork' }));
    clipWrap.appendChild(swayWrap);
    tracedGroup.appendChild(clipWrap);
  });
  foreLeftLayer.appendChild(tracedGroup);
  svg.appendChild(foreLeftLayer);

  // 6. Foreground Right Stationary Hand-Drawn Reeds & Grass (Siman Li reference)
  const foreRightLayer = el('g', { class: 'layer-fore-right' });

  // Delicate grounding waterline strokes in the open gap
  foreRightLayer.appendChild(
    el('path', {
      d: 'M 1308 953 L 1372 953 M 1296 958 L 1348 958',
      fill: 'none',
      stroke: '#3A3630',
      'stroke-width': 0.7,
      'stroke-linecap': 'round',
      opacity: 0.58,
    })
  );

  // Curated individual stationary blades & reeds: [d, strokeWidth, opacity, strokeColor?]
  const stationaryReeds: Array<[string, number, number, string?]> = [
    // Left loose cluster (x ~ 1126 - 1295)
    ['M 1126 958 C 1124 940, 1126 922, 1134 908', 0.65, 0.62],
    ['M 1148 960 Q 1145 944 1141 931', 0.55, 0.52],
    ['M 1166 959 C 1166 942, 1164 926, 1159 914', 0.62, 0.66],
    ['M 1166 946 Q 1171 934 1177 924', 0.55, 0.58],
    ['M 1188 961 Q 1189 945 1192 932', 0.58, 0.56],
    ['M 1205 958 C 1206 928, 1208 898, 1203 876', 0.72, 0.74],
    ['M 1212 959 C 1214 922, 1218 892, 1228 872 C 1234 862, 1242 861, 1246 869', 0.80, 0.78, '#26231F'],
    ['M 1216 958 C 1219 934, 1223 914, 1229 898', 0.60, 0.62],
    ['M 1242 960 C 1243 918, 1246 878, 1254 852 C 1259 838, 1269 836, 1275 848', 0.82, 0.80, '#26231F'],
    ['M 1245 928 Q 1239 912 1234 900', 0.55, 0.58],
    ['M 1253 959 C 1256 934, 1261 912, 1268 896', 0.65, 0.68],
    ['M 1266 961 Q 1264 944 1260 932', 0.52, 0.50],
    ['M 1284 958 C 1285 932, 1288 910, 1296 894 C 1300 887, 1306 887, 1309 894', 0.72, 0.70],
    ['M 1288 959 Q 1294 942 1301 928', 0.56, 0.54],

    // Central-right reed group (x ~ 1378 - 1532)
    ['M 1384 959 C 1385 924, 1385 888, 1390 864 C 1393 853, 1399 852, 1403 860', 0.78, 0.78, '#26231F'],
    ['M 1385 918 Q 1377 906 1371 898', 0.56, 0.62],
    ['M 1386 894 Q 1393 884 1400 879', 0.54, 0.58],
    ['M 1402 960 Q 1404 942 1408 928', 0.55, 0.54],
    ['M 1418 959 C 1419 938, 1421 918, 1427 905', 0.64, 0.66],
    ['M 1435 961 C 1435 944, 1432 928, 1427 916', 0.58, 0.58],
    ['M 1436 944 Q 1441 932 1446 922', 0.52, 0.52],
    ['M 1456 959 C 1457 936, 1458 914, 1463 898', 0.65, 0.68],
    ['M 1474 960 Q 1473 944 1470 932', 0.52, 0.50],
    ['M 1488 958 C 1489 922, 1491 886, 1487 862 C 1485 853, 1480 852, 1476 860', 0.78, 0.76, '#26231F'],
    ['M 1489 912 Q 1496 900 1502 893', 0.56, 0.60],
    ['M 1494 960 C 1497 938, 1501 918, 1507 906', 0.60, 0.60],
    ['M 1515 959 C 1517 916, 1521 874, 1530 848 C 1536 833, 1546 832, 1552 844', 0.82, 0.80, '#26231F'],
    ['M 1518 924 Q 1511 910 1505 899', 0.55, 0.58],
    ['M 1525 961 Q 1529 942 1535 926', 0.58, 0.55],

    // Far-right organic reed bed (x ~ 1548 - 1782)
    ['M 1552 958 C 1554 926, 1557 894, 1564 872 C 1568 860, 1575 858, 1580 867', 0.76, 0.75],
    ['M 1568 960 C 1569 938, 1571 916, 1576 900', 0.62, 0.64],
    ['M 1582 959 C 1584 922, 1588 886, 1597 862 C 1602 849, 1611 848, 1616 858', 0.80, 0.78, '#26231F'],
    ['M 1586 922 Q 1593 909 1600 901', 0.55, 0.58],
    ['M 1602 960 Q 1600 940 1596 925', 0.56, 0.54],
    ['M 1618 958 C 1620 932, 1623 908, 1629 892', 0.68, 0.68],
    ['M 1636 961 C 1637 942, 1640 924, 1645 911', 0.58, 0.58],
    ['M 1652 959 C 1654 920, 1658 882, 1666 858 C 1671 845, 1680 844, 1685 855', 0.80, 0.78, '#26231F'],
    ['M 1655 915 Q 1648 902 1642 892', 0.54, 0.56],
    ['M 1668 960 C 1671 936, 1675 914, 1681 898', 0.62, 0.64],
    ['M 1688 959 Q 1686 941 1682 928', 0.54, 0.52],
    ['M 1704 958 C 1706 926, 1710 894, 1718 872 C 1722 862, 1729 861, 1733 870', 0.75, 0.74],
    ['M 1718 960 C 1721 936, 1725 914, 1732 898', 0.62, 0.62],
    ['M 1738 959 C 1740 924, 1744 892, 1752 870 C 1756 860, 1763 859, 1767 868', 0.76, 0.74],
    ['M 1754 961 Q 1752 943 1748 930', 0.54, 0.52],
    ['M 1768 959 C 1770 936, 1774 914, 1780 898', 0.64, 0.64],
    ['M 1782 960 Q 1785 942 1790 928', 0.56, 0.54],
  ];

  stationaryReeds.forEach(([d, sw, op, color]) => {
    foreRightLayer.appendChild(
      el('path', {
        d,
        fill: 'none',
        stroke: color ?? '#2F2B26',
        'stroke-width': sw.toFixed(2),
        'stroke-linecap': 'round',
        opacity: op.toFixed(2),
      })
    );
  });

  // Subtle short basal grass tufts scattered irregularly along the shoreline
  const shortBasalXs = [
    1136, 1158, 1179, 1222, 1235, 1276, 1298,
    1394, 1411, 1448, 1466, 1503, 1538,
    1560, 1592, 1610, 1628, 1646, 1676, 1696, 1728, 1746, 1776,
  ];
  shortBasalXs.forEach((bx, idx) => {
    const by = 957 + (rng() - 0.5) * 5;
    const bh = 16 + rng() * 24;
    const lean = (idx % 2 === 0 ? 1 : -1) * (3 + rng() * 7);
    foreRightLayer.appendChild(
      el('path', {
        d: `M ${bx.toFixed(1)} ${by.toFixed(1)} Q ${(bx + lean * 0.35).toFixed(1)} ${(by - bh * 0.62).toFixed(1)} ${(bx + lean).toFixed(1)} ${(by - bh).toFixed(1)}`,
        fill: 'none',
        stroke: '#35312B',
        'stroke-width': (0.48 + rng() * 0.22).toFixed(2),
        'stroke-linecap': 'round',
        opacity: (0.42 + rng() * 0.28).toFixed(2),
      })
    );
  });
  svg.appendChild(foreRightLayer);

  return renderSvgNode(svg);
}

export const INITIAL_LANDSCAPE_MARKUP = buildLandscapeMarkup();

export function buildLandscape(
  container: HTMLElement,
  options: { treeStyle?: 'current' | 'refined' } = {}
): SVGSVGElement {
  container.innerHTML = options.treeStyle
    ? buildLandscapeMarkup(options)
    : INITIAL_LANDSCAPE_MARKUP;
  return container.querySelector('#siman-landscape-svg') as SVGSVGElement;
}
