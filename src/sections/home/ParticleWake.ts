import { DataTexture, LinearFilter, MathUtils, RGBAFormat } from 'three';

// Each cell stores a displacement and velocity in units of canvas height.
// Grains sample the same smooth field at their independently projected positions.
export class ParticleWake {
  readonly width = 60;
  readonly height = 40;
  private readonly cells = this.width * this.height;
  private readonly dx = new Float32Array(this.cells);
  private readonly dy = new Float32Array(this.cells);
  private readonly vx = new Float32Array(this.cells);
  private readonly vy = new Float32Array(this.cells);
  private readonly pixels = new Uint8Array(this.cells * 4);
  readonly texture = new DataTexture(this.pixels, this.width, this.height, RGBAFormat);
  active = false;

  constructor() {
    this.texture.minFilter = this.texture.magFilter = LinearFilter;
    for (let i = 0; i < this.pixels.length; i += 2) this.pixels[i] = 128;
    this.texture.needsUpdate = true;
  }

  stroke(x0: number, y0: number, x1: number, y1: number, aspect: number, seconds: number) {
    const sx = (x1 - x0) * aspect, sy = y1 - y0;
    const length = Math.hypot(sx, sy);
    if (length < .0001) return;
    const speed = Math.min(4, length / Math.max(.008, seconds));
    const radius = .085 + .027 * speed;
    const reach = radius * 2.4;
    const minCol = Math.max(0, Math.floor((Math.min(x0,x1) - reach/aspect)*this.width));
    const maxCol = Math.min(this.width-1, Math.ceil((Math.max(x0,x1) + reach/aspect)*this.width));
    const minRow = Math.max(0, Math.floor((Math.min(y0,y1) - reach)*this.height));
    const maxRow = Math.min(this.height-1, Math.ceil((Math.max(y0,y1) + reach)*this.height));
    const alongX = sx/length, alongY = sy/length;
    for (let row=minRow; row<=maxRow; row++) {
      for (let col=minCol; col<=maxCol; col++) {
        const x = ((col+.5)/this.width-x0)*aspect, y=(row+.5)/this.height-y0;
        const along = MathUtils.clamp(x*alongX+y*alongY,0,length);
        const rx=(x-alongX*along)/radius, ry=(y-alongY*along)/radius;
        const influence=Math.exp(-1.8*(rx*rx+ry*ry));
        const side=alongX*ry-alongY*rx;
        const force=influence*Math.min(length,.30)*(6.2+1.15*speed);
        const cell=row*this.width+col;
        // Carry the core along the stroke and roll the two edges in opposite directions.
        this.vx[cell]=MathUtils.clamp(this.vx[cell]+force*(alongX-.96*side*ry),-2.4,2.4);
        this.vy[cell]=MathUtils.clamp(this.vy[cell]+force*(alongY+.96*side*rx),-2.4,2.4);
      }
    }
    this.active=true;
  }

  advance(delta: number) {
    if (!this.active) return;
    const dt=Math.min(delta,.25), spring=6.4, decay=Math.exp(-spring*dt);
    let alive=false;
    for (let i=0;i<this.cells;i++) {
      // Closed-form critically damped spring. No substeps or frame-based friction.
      const ax=this.vx[i]+spring*this.dx[i], ay=this.vy[i]+spring*this.dy[i];
      const x=(this.dx[i]+ax*dt)*decay, y=(this.dy[i]+ay*dt)*decay;
      this.dx[i]=x; this.dy[i]=y;
      this.vx[i]=(this.vx[i]-spring*ax*dt)*decay;
      this.vy[i]=(this.vy[i]-spring*ay*dt)*decay;
      if (Math.abs(x)+Math.abs(y)+Math.abs(this.vx[i])+Math.abs(this.vy[i])>.00015) alive=true;
      // Two bytes per signed component retain subpixel precision with linear filtering.
      const px=MathUtils.clamp(Math.round(32768+x*65535),0,65535);
      const py=MathUtils.clamp(Math.round(32768+y*65535),0,65535);
      const k=i*4;
      this.pixels[k]=px>>>8; this.pixels[k+1]=px&255;
      this.pixels[k+2]=py>>>8; this.pixels[k+3]=py&255;
    }
    this.texture.needsUpdate=true;
    this.active=alive;
  }
}
