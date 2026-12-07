// A damped wave equation on a sheet of connected transmission lines.
// Horizontal tension is higher than transverse tension, so a pluck runs
// along its strand before the adjacent strands pick it up.
export function mountSignalField(canvas, paused = false) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return () => {};
  const rows = 42, cols = 145, count = rows * cols;
  const displacement = new Float32Array(count);
  const velocity = new Float32Array(count);
  const rest = new Float32Array(count);
  const projected = new Float32Array(count);
  const xs = new Float32Array(cols);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const step = 1 / 120;
  let width = 0, height = 0, unit = 1, elapsed = 0, carry = 0, last = 0;
  let frame = 0, visible = false, nextPulse = 0, cycle = 0, scrollPhase = 0;
  let px = 0, py = 0, pointerActive = false;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio, 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    unit = Math.min(1, height / 720);
    for (let c = 0; c < cols; c++) xs[c] = width * (c / (cols - 1) * 1.08 - .04);
    for (let r = 0; r < rows; r++) {
      const depth = r / (rows - 1);
      for (let c = 0; c < cols; c++) {
        const x = c / (cols - 1), u = (x - .24 - .22 * depth) * 5;
        const v = (x - .8 + .19 * depth) * 7;
        rest[r * cols + c] = height * (.69 + .36 * depth ** 1.55)
          - unit * (55 * Math.exp(-u*u) + 30 * Math.exp(-v*v)) * (1 - .5 * depth);
      }
    }
    position(); draw();
  }
  function position() {
    for (let i = 0; i < count; i++) projected[i] = rest[i] + unit * displacement[i] + scrollPhase;
  }
  function impulse(col, row, strength, wide, deep) {
    for (let r = Math.max(1, Math.floor(row - deep*2)); r < Math.min(rows-1,row+deep*2); r++) {
      for (let c = Math.max(1,Math.floor(col-wide*2)); c < Math.min(cols-1,col+wide*2); c++) {
        const a = (c-col)/wide, b = (r-row)/deep;
        velocity[r*cols+c] += strength * Math.exp(-a*a-b*b);
      }
    }
  }
  function advance() {
    elapsed += step;
    if (elapsed >= nextPulse) {
      const lane = 5 + ((cycle * 13) % 30);
      const source = cycle % 2 ? cols - 12 : 12;
      impulse(source,lane,-240,4,6);
      impulse(source + (cycle%2 ? 5 : -5), lane,115,3,5);
      nextPulse = elapsed + 1.45 + (cycle % 3)*.25;
      cycle++;
    }
    for (let r = 1; r < rows-1; r++) {
      for (let c = 1; c < cols-1; c++) {
        const i = r*cols+c, h = displacement[i];
        const along = displacement[i-1]+displacement[i+1]-2*h;
        const across = displacement[i-cols]+displacement[i+cols]-2*h;
        velocity[i] += step*(780*along+62*across-1.8*h-1.9*velocity[i]);
      }
    }
    for (let i=0;i<count;i++) displacement[i] += step*velocity[i];
  }
  function draw() {
    ctx.fillStyle='#000'; ctx.fillRect(0,0,width,height);
    for (let r=0;r<rows;r++) {
      const depth=r/(rows-1);
      ctx.strokeStyle='rgba(255,255,255,'+(.21+.57*depth)+')';
      ctx.lineWidth=.75+.55*depth;
      ctx.beginPath(); ctx.moveTo(xs[0],projected[r*cols]);
      for(let c=1;c<cols;c++) ctx.lineTo(xs[c],projected[r*cols+c]);
      ctx.stroke();
    }
  }
  function tick(now) {
    carry += last ? Math.min((now-last)/1000,.05) : step;
    last=now;
    while(carry>=step){advance();carry-=step}
    position(); draw(); frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); last=0; carry=0;
    if (visible && !document.hidden && !paused && !reduced.matches) frame=requestAnimationFrame(tick);
    else if (paused || reduced.matches) { position(); draw(); }
  }
  function input(e) {
    if(paused || reduced.matches || !width || !height) return;
    const rect=canvas.getBoundingClientRect(), x=e.clientX-rect.left,y=e.clientY-rect.top;
    const col=Math.max(1,Math.min(cols-2,Math.round((x/width+.04)/1.08*(cols-1))));
    let row=0, dist=Infinity;
    for(let r=1;r<rows-1;r++){const d=Math.abs(y-projected[r*cols+col]);if(d<dist){dist=d;row=r}}
    const delta=pointerActive?Math.hypot(x-px,y-py):0;
    px=x;py=y;pointerActive=true;
    if(dist>height*.12) return;
    const strength=e.type==='pointerdown'?225:Math.min(150,delta*3);
    impulse(col,row,-strength*Math.exp(-dist/(height*.06)),3.4,3.2);
  }
  function leave(){pointerActive=false}
  function scroll(){if(visible)scrollPhase=Math.min(1,Math.max(-1,canvas.getBoundingClientRect().top/height))*22*unit}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;scroll();sync()});
  const sizing=new ResizeObserver(resize);
  const listeners=new AbortController();
  const options={passive:true,signal:listeners.signal};
  for(const name of ['pointermove','pointerdown']) canvas.addEventListener(name,input,options);
  for(const name of ['pointerleave','pointercancel','pointerup']) canvas.addEventListener(name,leave,options);
  window.addEventListener('scroll',scroll,options);
  document.addEventListener('visibilitychange',sync,options); reduced.addEventListener('change',sync,options);
  resize(); sizing.observe(canvas); observer.observe(canvas);
  return ()=>{listeners.abort();sizing.disconnect();observer.disconnect();cancelAnimationFrame(frame)};
}
