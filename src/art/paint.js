// All artwork is drafted in a 1024-unit portrait space. The renderer supplies
// an HTMLCanvasElement, OffscreenCanvas or Skia canvas with the same API.
export let makeCanvas=(w,h)=>{
  if(typeof OffscreenCanvas!=='undefined') return new OffscreenCanvas(w,h)
  const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
export function canvasFactory(fn){ makeCanvas=fn }
export const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
export const lerp=(a,b,t)=>a+(b-a)*t
export const smooth=(l,h,v)=>{const a=clamp((v-l)/(h-l));return a*a*(3-2*a)}
export function rand(seed=48){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export function rgb(hex){
  if(Array.isArray(hex)) return hex
  let n=parseInt(hex.slice(1),16)
  if(hex.length===4) return [(n>>8)*17,((n>>4)&15)*17,(n&15)*17]
  return [n>>16,(n>>8)&255,n&255]
}
export function hex(values){return '#'+values.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('')}
export function mix(a,b,f){a=rgb(a);b=rgb(b);return hex(a.map((x,i)=>lerp(x,b[i],f)))}
export const lum=a=>{const [r,g,b]=rgb(a);return (r*.27+g*.56+b*.17)/255}
export function tone(a,r,g=r,b=g){return hex(rgb(a).map((x,i)=>x+[r,g,b][i]))}
export function stops(g,values){values.forEach((x,i)=>Array.isArray(x)?g.addColorStop(x[0],x[1]):g.addColorStop(i/(values.length-1),x));return g}
export function path(d){
  if(typeof d==='string')return new Path2D(d)
  if(!Array.isArray(d))return d
  const p=new Path2D();p.moveTo(d[0],d[1])
  for(let i=2;i<d.length;i+=2)p.lineTo(d[i],d[i+1])
  return p
}

// Periodic fields in multiple lengths of bristle, scuff and small fibre.
// These are in paint coordinates. Nothing is sampled in screen space.
const fields={}
function tooth(style){
  if(fields[style])return fields[style]
  const N=512, data=new Float32Array(N*N), rnd=rand(133+style*21)
  function octave(nx,ny,a){
    const n=new Float32Array(nx*ny)
    for(let i=0;i<n.length;i++)n[i]=rnd()-.5
    for(let y=0;y<N;y++){
      const fy=y*ny/N, y0=Math.floor(fy), y1=(y0+1)%ny, v=fy-y0
      for(let x=0;x<N;x++){
        const fx=x*nx/N, x0=Math.floor(fx),x1=(x0+1)%nx, u=fx-x0
        data[y*N+x]+=a*lerp(lerp(n[y0*nx+x0],n[y0*nx+x1],u),lerp(n[y1*nx+x0],n[y1*nx+x1],u),v)
      }
    }
  }
  if(style===1){octave(5,9,.45);octave(8,68,.35);octave(18,220,.45);octave(42,512,.7);octave(290,512,.5)}
  else if(style===2){octave(512,512,1.15);octave(160,160,.6)}
  else{ octave(5,5,.63);octave(13,13,.55);octave(35,35,.43);octave(92,92,.47);octave(196,196,.54);octave(512,512,.78) }
  const c=makeCanvas(N,N), ctx=c.getContext('2d',{willReadFrequently:true}), pixels=ctx.createImageData(N,N)
  for(let i=0;i<data.length;i++){
    let d=data[i]
    let q=style===0?clamp((d-.135)*2.7)*(rnd()*.32+.68):style===1?clamp((d-.04)*2.1):clamp(d+.34)
    pixels.data[i*4+3]=Math.round(255*q)
  }
  ctx.putImageData(pixels,0,0); fields[style]=c;return c
}
const patterns=new Map()
function tint(color,style){
  let key=color+'-'+style
  if(patterns.has(key))return patterns.get(key)
  const c=makeCanvas(512,512),ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(tooth(style),0,0);ctx.globalCompositeOperation='source-in'
  ctx.fillStyle=color;ctx.fillRect(0,0,512,512)
  if(patterns.size>=24) patterns.delete(patterns.keys().next().value)
  patterns.set(key,c)
  return c
}

export class Paint{
  constructor(box,res=1,seed=411){
    const [x,y,w,h]=box
    this.box=box;this.res=res;this.r=rand(seed)
    const c=this.canvas=makeCanvas(Math.max(2,Math.ceil(w*res)),Math.max(2,Math.ceil(h*res)))
    const t=this.t=c.getContext('2d',{willReadFrequently:true})
    t.scale(c.width/w,c.height/h);t.translate(-x,-y)
  }
  uv(x,y){let [a,b,w,h]=this.box;return [(x-a)/w,(y-b)/h]}
  linear(x1,y1,x2,y2,...colors){return stops(this.t.createLinearGradient(x1,y1,x2,y2),colors)}
  radial(x1,y1,r,...colors){return stops(this.t.createRadialGradient(x1,y1,0,x1,y1,r),colors)}
  use(fn){const t=this.t;t.save();fn(t);t.restore()}
  transform(x,y,sx,sy,fn,angle=0){this.use(t=>{t.translate(x,y);t.rotate(angle);t.scale(sx,sy);fn(t)})}
  clip(d,fn,rule='nonzero'){this.use(t=>{t.clip(path(d),rule);fn(t)})}
  cut(d){this.use(t=>{t.globalCompositeOperation='destination-out';this.f('#000',d)})}
  f(c,d,a=1,rule='nonzero'){
    if(a<=0)return
    const t=this.t,alpha=t.globalAlpha;t.globalAlpha=alpha*clamp(a);t.fillStyle=c;t.fill(path(d),rule);t.globalAlpha=alpha
  }
  rect(c,x,y,w,h,a=1){const t=this.t,alpha=t.globalAlpha;t.globalAlpha=alpha*clamp(a);t.fillStyle=c;t.fillRect(x,y,w,h);t.globalAlpha=alpha}
  all(c,a=1){this.rect(c,...this.box,a)}
  line(c,d,w=1,a=1,round=false){
    const t=this.t,alpha=t.globalAlpha
    t.globalAlpha=alpha*clamp(a);t.lineJoin=round?'round':'miter';t.lineCap=round?'round':'butt'
    t.strokeStyle=c;t.lineWidth=w;t.stroke(path(d));t.globalAlpha=alpha
  }
  dot(c,x,y,rx,ry=rx,a=1,angle=0){
    const t=this.t,alpha=t.globalAlpha;t.globalAlpha=alpha*clamp(a)
    t.beginPath();t.ellipse(x,y,Math.abs(rx),Math.abs(ry),angle,0,Math.PI*2);t.fillStyle=c;t.fill();t.globalAlpha=alpha
  }
  // Broken pigment over a region of the painting.
  dust(c,d=null,a=.28,scale=.66,style=0,angle=0){
    const t=this.t,pat=t.createPattern(tint(c,style),'repeat')
    this.use(()=>{
      if(d)t.clip(path(d))
      else t.globalCompositeOperation='source-atop'
      t.translate(Math.floor(this.r()*269),Math.floor(this.r()*273))
      t.rotate(angle);t.scale(scale,scale)
      t.globalAlpha*=clamp(a);t.fillStyle=pat
      const s=2400/scale
      t.fillRect(-s,-s,2*s,2*s)
    })
  }
  // A single tapered stroke with individual split, irregular bristles.
  swipe(c,x,y,x2,y2,w,a=.85,end=.16,n=10){
    const dx=x2-x,dy=y2-y,L=Math.hypot(dx,dy)||1,nx=-dy/L*w*.5,ny=dx/L*w*.5
    const points=[x+nx,y+ny,x2+nx*end,y2+ny*end,x2-nx*end,y2-ny*end,x-nx,y-ny]
    this.f(c,points,a*.72)
    const r=this.r
    for(let i=0;i<n;i++){
      const v=r()*2.36-1.18,h=(r()-.62)*.18,g=(r()-.52)*.22,sw=.03+r()*.22
      const u=x+v*nx+h*dx,b=y+v*ny+h*dy,q=x2+v*nx*end+dx*g,z=y2+v*ny*end+dy*g
      this.f(c,[u,b,q,z,q+nx*sw*end,z+ny*sw*end,u+nx*sw,b+ny*sw],a*(.19+r()*.81))
    }
  }
  pigment(c,d,a=.4,scale=.48){this.f(c,d,a*.54);this.dust(c,d,a,scale)}
  // Clumps of angular cuts along hair and beard edges.
  tufts(c,x,y,x2,y2,n,vx,vy,w,a=1){
    for(let i=0;i<n;i++){
      const u=(i+this.r())/n,q=lerp(x,x2,u),t=lerp(y,y2,u)
      const s=.3+this.r()*.95,g=.3+this.r()*.85
      const m=Math.hypot(vx,vy)||1
      this.f(c,[q+vy/m*w*g,t-vx/m*w*g,q+vx*s+(this.r()-.5)*w,t+vy*s,q-vy/m*w*g,t+vx/m*w*g],a)
    }
  }
}

export function skinPalette(value){
  const k=lum(value)
  const ink=mix('#100911','#471019',clamp((k-.20)*1.39))
  const l=clamp((k-.14)*1.52),d=1-l,hl=1-clamp((k-.35)*2.56)
  return {
    base:value, ink,
    light:mix(value,'#ffefe1',.21+.03*l),
    sun:mix(value,'#ffe8d2',.29+.27*l),white:mix('#ffc5a5','#fffdfb',l),
    mid:tone(mix(value,'#a83839',.15),2,-3,-3),
    flush:mix(value,'#ad3b3d',.32), rose:mix(value,'#892c32',.43),
    half:mix(value,mix('#681f25','#200e1f',hl),.36+.12*d),shadow:mix(value,mix('#50141c','#0f0815',hl),.56+.05*d),
    deep:mix(value,ink,.7),bounce:mix(value,'#fe875d',.33),
    gold:mix(value,'#ffbc86',.4),
  }
}
export function hairPalette(value,tips,m=0){
  const a=lum(value),w=clamp(a*1.55)
  const hot=mix(value,'#ffa58f',.39+.11*w)
  return {
    ink:mix(value,'#150608',.83),dark:mix(value,'#230e12',.62),dusk:mix(value,'#341213',.32),
    base:value,mid:mix(value,'#ffc19b',.15),clay:mix(hot,tips,m*.38),
    sun:mix(mix(value,'#ffad9a',.67),tips,m*.8),fire:mix(mix(value,'#ffb09b',.85),tips,m*.84),
    strike:mix('#ffc1a2','#fff7e9',.24+w*.42),glint:'#fffdfa',
    tip:mix(value,tips,m),tipLight:mix(hot,tips,m*.85)
  }
}
