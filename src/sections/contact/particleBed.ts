type Grain = {
  x: number; y: number; u: number; v: number; homeX: number; homeY: number;
  angle: number; spin: number; radius: number; shape: number; phase: number;
};

export function mountParticleBed(canvas: HTMLCanvasElement, paused: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const shapes = Array.from({length:4}, () => new Path2D());
  shapes[0].arc(0,0,1,0,Math.PI*2);
  shapes[1].rect(-.91,-.91,1.82,1.82);
  shapes[2].moveTo(0,-1.17); shapes[2].lineTo(1.04,.72); shapes[2].lineTo(-1.04,.72); shapes[2].closePath();
  shapes[3].rect(-1.18,-.17,2.36,.34); shapes[3].rect(-.17,-1.18,.34,2.36);
  let width=0,height=0,dpr=1,spacing=1,clock=0,last=0,raf=0,visible=false;
  let grains: Grain[] = [];
  let heads=new Int32Array(), next=new Int32Array(), nx=0,ny=0;
  let previous: {x:number;y:number;time:number;id:number}|null=null;
  let seed=731;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;

  function resize() {
    const rect=canvas.getBoundingClientRect();
    const scale=Math.min(devicePixelRatio,1.75);
    if(!rect.width || !rect.height || (width===rect.width && height===rect.height && scale===dpr))return;
    width=rect.width; height=rect.height; dpr=scale;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    spacing=Math.max(11,Math.min(19,width/81));seed=731;grains=[];
    const rows=Math.ceil(height*.45/spacing)+1, cols=Math.ceil(width/spacing)+2;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const x=(c-.8+(r%2)*.5+(random()-.5)*.64)*spacing;
      const y=height*.57+(r+(random()-.5)*.66)*spacing;
      grains.push({x,y,homeX:x,homeY:y,u:0,v:0,angle:random()*6.28,spin:0,
        phase:random()*6.28,shape:Math.floor(random()*4),radius:spacing*(.205+.052*random())});
    }
    nx=Math.ceil(width/spacing)+4;ny=Math.ceil(height/spacing)+4;
    heads=new Int32Array(nx*ny);next=new Int32Array(grains.length);
    previous=null;draw();
  }
  function collide(){
    heads.fill(-1);
    for(let i=0;i<grains.length;i++){
      const a=grains[i];
      const x=Math.min(nx-2,Math.max(1,Math.floor(a.x/spacing)+2));
      const y=Math.min(ny-2,Math.max(1,Math.floor(a.y/spacing)+2));
      const bin=y*nx+x;
      for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){
        for(let j=heads[bin+row*nx+col];j>=0;j=next[j]){
          const b=grains[j],dx=a.x-b.x,dy=a.y-b.y,rs=(a.radius+b.radius)*1.3,d2=dx*dx+dy*dy;
          if(d2>=rs*rs||d2<.0001)continue;
          const d=Math.sqrt(d2),ex=dx/d,ey=dy/d,shift=(rs-d)*.4;
          a.x+=ex*shift;a.y+=ey*shift;b.x-=ex*shift;b.y-=ey*shift;
          const impulse=Math.min(0,(a.u-b.u)*ex+(a.v-b.v)*ey)*.40;
          a.u-=impulse*ex;a.v-=impulse*ey;b.u+=impulse*ex;b.v+=impulse*ey;
        }
      }
      next[i]=heads[bin];heads[bin]=i;
    }
  }
  function step(dt:number){
    clock+=dt;
    const drag=Math.exp(-2.65*dt);
    for(const g of grains){
      const drift=g.homeX/spacing*.062+g.homeY/spacing*.19;
      const tx=g.homeX+spacing*(.53*Math.sin(clock*1.16+drift)+.28*Math.cos(clock*1.5+g.phase));
      const ty=g.homeY+spacing*(.42*Math.cos(clock*1.27+drift)+.32*Math.sin(clock*1.7+g.phase));
      g.u=(g.u+6*(tx-g.x)*dt)*drag;g.v=(g.v+7*(ty-g.y)*dt)*drag;
      g.x+=g.u*dt;g.y+=g.v*dt;
      g.spin*=Math.exp(-2.4*dt);
      g.angle+=(g.spin+.34*Math.cos(clock*.91+g.phase))*dt;
      if(g.y<g.radius){g.y=g.radius;g.v=Math.abs(g.v)*.24}
      if(g.y>height+spacing*2){g.y=height+spacing*2;g.v=-Math.abs(g.v)*.18}
    }
    collide();
  }
  function draw(){
    if(!ctx)return;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#fff';
    for(const g of grains){
      const s=g.radius*dpr, a=s*Math.cos(g.angle),b=s*Math.sin(g.angle);
      ctx.setTransform(a,b,-b,a,g.x*dpr,g.y*dpr);ctx.fill(shapes[g.shape]);
    }
  }
  function frame(now:number){
    const dt=last?Math.min(.04,(now-last)/1000):1/90;last=now;
    const substeps=Math.max(1,Math.ceil(dt*90));
    for(let i=0;i<substeps;i++)step(dt/substeps);
    draw();raf=requestAnimationFrame(frame);
  }
  function sync(){
    cancelAnimationFrame(raf);last=0;previous=null;
    if(visible&&!document.hidden&&!paused&&!reduced.matches)raf=requestAnimationFrame(frame);
  }
  function brush(e:PointerEvent){
    if(!e.isPrimary||paused||reduced.matches)return;
    const rect=canvas.getBoundingClientRect(), x=e.clientX-rect.left,y=e.clientY-rect.top;
    const from=previous?.id===e.pointerId?previous:null;
    previous={x,y,time:e.timeStamp,id:e.pointerId};
    const dx=from?x-from.x:0,dy=from?y-from.y:0,length=Math.hypot(dx,dy);
    const tap=e.type==='pointerdown';
    if(!tap&&(!from||length<.4))return;
    const speed=length/Math.max(.008,(e.timeStamp-(from?.time??e.timeStamp))/1000);
    const radius=Math.min(width*.30,Math.max(58,height*.145));
    const kick=tap?height*.90:Math.min(height*2.85,speed*1.3)*Math.min(1,length/(radius*.36));
    for(const g of grains){
      const t=from&&length?Math.max(0,Math.min(1,((g.x-from.x)*dx+(g.y-from.y)*dy)/(length*length))):1;
      const rx=g.x-(x-dx*(1-t)),ry=g.y-(y-dy*(1-t)),dist=Math.hypot(rx,ry);
      if(dist>=radius)continue;
      const fall=1-dist/radius,f=kick*fall*fall*(3-2*fall);
      const ux=rx/Math.max(1,dist),uy=ry/Math.max(1,dist);
      g.u=Math.max(-width,Math.min(width,g.u+f*(.48*ux+.42*dx/(length||1))));
      g.v=Math.max(-height*3,Math.min(height*2,g.v+f*(.8*uy-.80+.26*dy/(length||1))));
      g.spin=Math.max(-12,Math.min(12,g.spin+f*(ux+.3*uy)/90));
    }
  }
  function leave(){previous=null}
  const ro=new ResizeObserver(resize);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  const listeners=new AbortController(),options={passive:true,signal:listeners.signal};
  for(const event of ['pointerdown','pointermove'] as const)canvas.addEventListener(event,brush,options);
  for(const event of ['pointerleave','pointerup','pointercancel'])canvas.addEventListener(event,leave,options);
  reduced.addEventListener('change',sync,options);document.addEventListener('visibilitychange',sync,options);
  resize();ro.observe(canvas);io.observe(canvas);
  return ()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();listeners.abort()};
}
