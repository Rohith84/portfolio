export type ProjectsRibbonController = {
  setProgress: (progress: number) => void;
  setMobile: (mobile: boolean) => void;
  dispose: () => void;
};

// Each rail is drawn from its leading edge in a fixed editorial composition.
// Coordinates are in thousandths of the viewport at the rail's reference beat.
const rails = [
  {
    path: 'M 1250 -360 C 1170 -45 975 242 688 278 C 478 306 285 214 213 -54 C 174 -198 164 -338 132 -510',
    anchor: 5, start: 3.15, duration: 2.55,
  },
  {
    path: 'M 847 -690 C 837 -343 836 -108 692 48 C 489 316 280 173 106 431 C 17 556 -52 784 -181 923',
    anchor: 8, start: 6.16, duration: 2.52,
  },
  {
    path: 'M 866 -680 C 810 -306 794 399 653 443 C 551 477 509 292 594 161 C 650 72 777 -110 836 -363 C 907 -654 1100 -595 1028 -389 C 910 -87 734 237 924 685 C 1034 943 1214 1007 1350 1031',
    anchor: 14, start: 11.0, duration: 4.0,
  },
];
const ns = 'http://www.w3.org/2000/svg';

export function createProjectsRibbon(host: HTMLElement): ProjectsRibbonController {
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');


  svg.setAttribute('aria-hidden', 'true');
  svg.style.display = 'block';
  const scrollLayer = document.createElementNS(ns, 'g');
  svg.append(scrollLayer);
  const strokes = rails.map(rail => {
    const path = document.createElementNS(ns, 'path');


    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'white');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('pathLength', '1');
    path.setAttribute('visibility', 'hidden');
    // A normalized dash length reveals each curve from its leading edge.

    scrollLayer.append(path);
    return path;
  });
  host.replaceChildren(svg);
  let mobile = false;
  let width = 0;
  let height = 0;
  let progress = 0;
  let disposed = false;

  function draw() {
    if (!width || !height || disposed) return;
    const beat = 1.8 + progress * 17.2;
    scrollLayer.setAttribute('transform', 'translate(0 ' + (-height * beat / 4) + ')');
    rails.forEach((rail, i) => {
      const t = Math.max(0, Math.min(1, (beat - rail.start) / rail.duration));
      const reveal = t * t * (3 - 2 * t);
      const path = strokes[i];
      path.setAttribute('visibility', t > 0 ? 'visible' : 'hidden');
      path.setAttribute('stroke-dasharray', reveal + ' 2');
    });
  }
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    // Bake the anisotropic coordinate mapping into the path so its cross
    // section remains circular. Dash units then correspond to screen distance.
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);

    rails.forEach((rail, i) => {
      let coordinate = 0;
      const path = strokes[i];
      path.setAttribute('d', rail.path.replace(/-?[\d.]+/g, value =>
        String(Number(value) * (coordinate++ % 2 ? height : width) / 1000)));
      path.setAttribute('transform', 'translate(0 ' + rail.anchor * height / 4 + ')');
      path.setAttribute('stroke-width', String(height * (mobile ? .0283 : .0454)));
    });
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  return {
    setProgress(value) { progress = Math.max(0, Math.min(value, 1)); draw(); },
    setMobile(value) { mobile = value; host.dataset.mobile = String(value); resize(); },
    dispose() { disposed = true; observer.disconnect(); svg.remove(); host.removeAttribute('data-mobile'); },
  };
}
