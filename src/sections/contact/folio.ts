/** Orthographically projected metal leaves. Torsion passes between adjacent hinges. */
export function mountFolio(canvas: HTMLCanvasElement, paused=false, iris=false) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const count=109, twist=new Float32Array(count), speed=new Float32Array(count);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let width=0,height=0,time=0,last=0,frame=0,visible=false,scroll=0;
  let previous: {x:number;y:number;at:number}|null=null;
  const anchors=new Float32Array(count);
  function paint(){
    if(!ctx || !width || !height)return;
    ctx.clearRect(0,0,width,height);
    const radius=Math.min(width*.68,height*.99);
    const center=height*(iris?.78:.99)+height*.1*scroll;
    // Draw the far rim first. Each leaf widens at its tip and tapers into the hub.
    for(let i=0;i<count;i++){
      const t=i/(count-1),a=-Math.PI+t*Math.PI;
      const fold=.72*Math.sin(a*2.3+time*.49)+.38*Math.cos(a*4.1-time*.21)+twist[i]+scroll*.9;
      const sweep=iris?.68+.23*Math.cos(time*.36):.28;
      const inner=iris?.46:.16;
      ctx.beginPath();
      for(let k=0;k<=22;k++){
        const s=k<=11?k/11:(22-k)/11, side=k<=11?-1:1;
        const bend=a+sweep*(1-s)**2+.20*Math.sin(fold)*s*s;
        const r=radius*(inner+(1-inner)*s);
        const lip=side*(.7+radius*.021*s)*Math.cos(fold);
        const x=width*.5+r*Math.cos(bend)-lip*Math.sin(bend);
        const y=center+r*(iris?.44:.40)*Math.sin(bend)+lip*Math.cos(bend)
          -radius*.16*s*Math.sin(fold)+radius*.04*Math.cos(bend*2)*s;
        if(k===11)anchors[i]=x;
        if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.closePath();
      const highlight=Math.max(0,Math.cos(fold*2+a*1.6-.2));
      const tone=Math.round(36+80*highlight+127*highlight**12);
      ctx.fillStyle='rgb('+tone+','+tone+','+tone+')';ctx.fill();
      ctx.strokeStyle='rgba(234,234,234,'+(.12+.3*highlight)+')';ctx.lineWidth=.65;ctx.stroke();
    }
  }
  function tick(now:number){
    const dt=last?Math.min(.033,(now-last)/1000):.012;last=now;time+=dt;
    for(let i=0;i<count;i++){
      const left=twist[Math.max(0,i-1)],right=twist[Math.min(count-1,i+1)];
      speed[i]+=(220*(left+right-2*twist[i])-12*twist[i]-3.9*speed[i])*dt;
    }
    for(let i=0;i<count;i++)twist[i]+=speed[i]*dt;
    paint();frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;previous=null;
    if(visible&&!document.hidden&&!paused&&!reduced.matches)frame=requestAnimationFrame(tick);
    else paint();
  }
  function resize(){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,1.65);
    width=rect.width;height=rect.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx?.setTransform(dpr,0,0,dpr,0,0);paint();
  }
  function stroke(e:PointerEvent){
    if(paused||reduced.matches||!e.isPrimary)return;
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    const dx=previous?x-previous.x:0,dy=previous?y-previous.y:0;
    const age=previous?Math.max(8,e.timeStamp-previous.at):16;
    const kick=e.type==='pointerdown'?5:Math.max(-8,Math.min(8,(dx-dy*.65)/age*2))*Math.min(1,Math.hypot(dx,dy)/22);
    for(let i=0;i<count;i++){
      const range=(anchors[i]-x)/Math.max(36,width*.067);
      speed[i]=Math.max(-15,Math.min(15,speed[i]+kick*Math.exp(-range*range)));
    }
    previous={x,y,at:e.timeStamp};
  }
  const reset=()=>{previous=null};
  const updateScroll=()=>{if(visible)scroll=Math.min(1,Math.max(-1,canvas.getBoundingClientRect().top/Math.max(1,height)))};
  const ro=new ResizeObserver(resize),io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;updateScroll();sync()});
  const ac=new AbortController(),opt={passive:true,signal:ac.signal};
  canvas.addEventListener('pointermove',stroke,opt);canvas.addEventListener('pointerdown',stroke,opt);
  for(const ev of ['pointerleave','pointercancel','pointerup'])canvas.addEventListener(ev,reset,opt);
  window.addEventListener('scroll',updateScroll,opt);document.addEventListener('visibilitychange',sync,opt);
  reduced.addEventListener('change',sync,opt);resize();ro.observe(canvas);io.observe(canvas);
  return ()=>{ac.abort();io.disconnect();ro.disconnect();cancelAnimationFrame(frame)};
}
