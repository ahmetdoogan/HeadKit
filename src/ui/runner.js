import {t} from './i18n.js'
import {StudioView} from '../three.js'
import {StudioModel} from '../art/cache.js'
import {frame,combine,expression,idleMotion,rest} from '../art/pose.js'
import {clamp,lerp} from '../art/paint.js'
import {cameraFor,speedScale} from '../art/camera.js'
import {defaults} from '../art/catalog.js'
const poseOnly=new Set(['intensity','expression','idle','speed','name','country','role','lighting','track','custom'])
const fingerprint=c=>Object.keys(c).filter(k=>!poseOnly.has(k)).map(k=>c[k]).join('|')
const equal=(a,b)=>Math.abs(a-b)<.00008
const chase=(a,b,rate,dt)=>equal(a,b)?b:lerp(a,b,1-Math.exp(-rate*dt))
export function makeWorker(){
  try{
    if(typeof OffscreenCanvas==='undefined'||typeof Worker==='undefined')return null
    if(window.__HEADKIT_WORKER__){
      const url=URL.createObjectURL(new Blob([window.__HEADKIT_WORKER__],{type:'text/javascript'}))
      const worker=new Worker(url)
      URL.revokeObjectURL(url)
      return worker
    }
    return new Worker('worker.js')
  }catch{return null}
}
export class Runner{
  constructor(canvas,c,opts={}){
    this.opts=opts
    this.canvas=canvas
    this.data=c;this.loaded=c
    this.view=new StudioView(canvas)
    this.mode=this.view.renderer?'Three.js':'CPU'
    this.paused=matchMedia('(prefers-reduced-motion: reduce)').matches
    this.orbit=false;this.suspended=false;this.pin=false
    this.time=0;this.last=0;this.rot=0;this.seq=0;this.complete=0
    this.spinStart=0;this.autoTime=0;this.disposed=false
    this.angle=0;this.pitch=0;this.lookX=0;this.lookY=0;this.zoom=1
    this.yawNow=0;this.pitchNow=0;this.xNow=0;this.yNow=0;this.zoomNow=1
    this.face=expression(c.expression,c.intensity/100,c);this.motion=idleMotion(0)
    this.pose=frame(c,0);this.partMap=new Map()
    const gl=this.view.renderer?.getContext()
    let debug=gl?.getExtension('WEBGL_debug_renderer_info')
    const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):''
    this.soft=/swiftshader|llvmpipe|software|basic render/i.test(gpu)||!this.view.renderer
    this.maxPixels=this.soft?650:1536
    this.level=this.soft?1.15:Math.min(1.8,Math.max(1.37,window.devicePixelRatio))
    this.density=this.soft?.68:.97
    this.worker=this.view.renderer?makeWorker():null
    if(this.worker){
      this.worker.onmessage=event=>{
        if(event.data.type==='parts')this.receive(event.data)
        if(event.data.type==='failure')this.fallback(event.data.error)
      }
      this.worker.onerror=e=>this.fallback(e.message)
    }
    this.needFit=true
    this.resize=new ResizeObserver(()=>{this.needFit=true;this.dirty=true})
    this.resize.observe(canvas.parentElement)
    this.wire()
    this.set(c,true)
    this.frame=this.frame.bind(this)
    this.raf=requestAnimationFrame(this.frame)
  }
  fallback(error){
    if(!this.worker)return
    console.warn(t('Yerel model hazırlayıcısı etkin','Using the local model builder'),error)
    this.worker.terminate();this.worker=null
    this.working=false;this.set(this.data,true)
  }
  set(c,force=false){
    this.data={...c}
    this.dirty=true
    this.view.light.value=c.lighting*.01
    const next=fingerprint(c)
    if(!force&&next===this.stamp)return
    this.stamp=next;this.seq++
    if(!this.working)this.request()
  }
  request(){
    if(this.disposed)return
    this.working=true
    clearTimeout(this.busyTimer)
    this.busyTimer=setTimeout(()=>this.opts.busy?.(true),240)
    const job={type:'parts',seq:this.seq,c:this.data,level:this.level,density:this.density}
    if(this.worker)this.worker.postMessage(job)
    else setTimeout(()=>{
      this.model??=new StudioModel({res:this.level,density:this.density})
      this.receive({...job,parts:this.model.build(job.c).parts})
    },16)
  }
  receive({parts,c,seq}){
    if(this.disposed)return
    const next=new Map()
    const meshes=parts.map(p=>{
      if(!p.uid)return p
      const part=p.pos?p:this.partMap.get(p.uid)
      next.set(p.uid,part)
      return part
    })
    this.loaded=c
    this.needFit=true
    this.view.assign(meshes)
    for(let [id,p] of this.partMap)if(!next.has(id))p?.paint?.canvas?.close?.()
    this.partMap=next
    this.working=false;this.dirty=true;this.complete=seq
    if(this.seq!==seq){this.request();return}
    clearTimeout(this.busyTimer)
    this.opts.busy?.(false)
    this.opts.ready?.()
  }
  async ready(){
    for(let i=0;i<900;i++){
      if(!this.working&&this.seq===this.complete&&this.view.parts)return this
      await new Promise(resolve=>requestAnimationFrame(resolve))
    }
    throw Error(t('Model yüklenemedi','Could not load the model'))
  }
  notify(){this.dirty=true;this.opts.controls?.()}
  setPose(angle,pitch=this.pitch){
    this.angle=clamp(angle,-26,26);this.pitch=clamp(pitch,-9,9)
    this.orbit=false;this.notify()
  }
  reset(){
    this.zoom=1;this.lookX=this.lookY=0;this.setPose(0,0)
  }
  orbitToggle(){
    this.orbit=!this.orbit
    if(this.orbit){this.paused=false;this.autoTime=Math.asin(clamp(this.yawNow/22,-1,1))/.53}
    else this.angle=this.yawNow
    this.notify()
  }
  play(){
    this.paused=!this.paused
    this.notify()
  }
  zoomBy(amount){
    this.zoom=clamp(this.zoom+amount,.87,1.68)
    this.notify()
  }
  wire(){
    const canvas=this.canvas
    let grab
    canvas.addEventListener('pointerdown',e=>{
      if(grab||e.button!==0)return
      canvas.setPointerCapture(e.pointerId)
      grab={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:this.yawNow,nod:this.pitchNow}
      canvas.classList.add('grabbed')
    })
    canvas.addEventListener('pointermove',e=>{
      if(!grab||e.pointerId!==grab.id)return
      const f=88/(canvas.clientWidth*this.zoom)
      this.setPose(grab.yaw+(e.clientX-grab.x)*f,grab.nod+(e.clientY-grab.y)*f*.68)
    })
    const stop=e=>{if(grab?.id===e.pointerId){grab=null;canvas.classList.remove('grabbed')}}
    canvas.addEventListener('pointerup',stop)
    canvas.addEventListener('pointercancel',stop)
    canvas.addEventListener('lostpointercapture',stop)
    canvas.addEventListener('dblclick',()=>this.reset())
    canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoomBy(-Math.sign(e.deltaY)*.08)},{passive:false})
    canvas.addEventListener('keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft')this.setPose(this.angle+(e.key==='ArrowRight'?4:-4))
      else if(e.key==='ArrowUp'||e.key==='ArrowDown')this.setPose(this.angle,this.pitch+(e.key==='ArrowDown'?2:-2))
      else if(e.key==='Home')this.reset()
      else if(e.key==='+'||e.key==='-')this.zoomBy(e.key==='+'?.1:-.1)
      else return
      e.preventDefault()
    })
  }
  fit(){
    const r=this.canvas.parentElement.getBoundingClientRect()
    if(r.width<1||r.height<1)return
    const factor=Math.min(2,Math.max(this.soft?1:1.35,window.devicePixelRatio||1),this.maxPixels/Math.max(r.height,.86*r.width))
    const w=Math.max(1,Math.round(r.width*factor)),h=Math.max(1,Math.round(r.height*factor))
    const {span,centerY}=cameraFor(this.loaded,w/h,'stage')
    this.view.configure({w,h,span:span/this.zoomNow,centerY:centerY-88*(this.zoomNow-1)})
    this.needFit=false
  }
  frame(now){
    this.raf=requestAnimationFrame(this.frame)
    if(this.suspended||document.hidden){this.last=now;return}
    let dt=clamp((now-this.last)*.001,0,.12)
    if(this.soft&&dt<.030&&!this.dirty)return
    this.last=now
    if(this.override)return
    const c=this.data
    if(!this.paused){
      this.time+=dt*speedScale(c)
      this.autoTime+=dt*speedScale(c)
      const movement=idleMotion(this.time,c.idle)
      for(const k in movement)this.motion[k]=chase(this.motion[k]||0,movement[k],k.startsWith('blink')?300:25,dt)
    }
    const target=expression(c.expression,c.intensity*.01,c)
    let changing=false
    for(let k in this.face){
      if(this.face[k]!==target[k])changing=true
      this.face[k]=chase(this.face[k],target[k],13,dt)
    }
    const turn=this.orbit?Math.sin(this.autoTime*.53)*22:this.angle
    const nextZoom=chase(this.zoomNow,this.zoom,16,dt)
    if(nextZoom!==this.zoomNow){this.zoomNow=nextZoom;this.needFit=true}
    if(this.yawNow!==turn||this.pitchNow!==this.pitch||this.xNow!==this.lookX||this.yNow!==this.lookY)changing=true
    this.yawNow=chase(this.yawNow,turn,19,dt)
    this.pitchNow=chase(this.pitchNow,this.pitch,18,dt)
    this.xNow=chase(this.xNow,this.lookX,16,dt);this.yNow=chase(this.yNow,this.lookY,16,dt)
    if(!this.needFit&&!this.dirty&&this.paused&&!changing)return
    if(this.needFit)this.fit()
    this.pose=combine(this.face,this.motion,{turn:this.yawNow,nod:this.pitchNow,lookX:this.xNow,lookY:this.yNow})
    this.view.render(this.pose)
    if(!this.first&&this.view.parts){
      this.first=true
      requestAnimationFrame(()=>this.opts.first?.())
    }
    this.dirty=false
  }
  dispose(){
    this.disposed=true
    cancelAnimationFrame(this.raf)
    this.worker?.terminate()
    clearTimeout(this.busyTimer)
    this.resize.disconnect()
    this.view.dispose()
  }
}
