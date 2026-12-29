import {Output,BufferTarget,Mp4OutputFormat,WebMOutputFormat,CanvasSource,canEncodeVideo} from 'mediabunny'
import {perform} from '../art/performance.js'
import {frame} from '../art/pose.js'
import {speedScale} from '../art/camera.js'
import {StudioView} from '../three.js'
import {cameraFor} from '../art/camera.js'
import {model} from '../art/model.js'

export function fileView(c,w,transparent=false){
  const canvas=document.createElement('canvas')
  const view=new StudioView(canvas)
  view.light.value=c.lighting*.01
  view.configure({w,h:w,...cameraFor(c),transparent})
  const sculpt=model(c,{res:w>1500?2.05:1.44,density:1})
  view.assign(sculpt.parts)
  return view
}
export function release(view){
  if(!view)return
  view.dispose()
  view.renderer?.forceContextLoss()
  view.canvas.width=view.canvas.height=1
}
export async function videoType(size){
  if(!window.VideoEncoder||!window.VideoFrame)return null
  const p={width:size,height:size,bitrate:Math.round(size*size*9.5)}
  for(let codec of ['avc','vp9','vp8']){
    if(await canEncodeVideo(codec,p).catch(()=>false))return {...p,codec,ext:codec==='avc'?'mp4':'webm'}
  }
  return null
}
export async function encodeVideo(c,settings,format,progress,signal){
  const {width,codec,bitrate,ext}=format
  const fps=30,duration=settings.demo?12:12/speedScale(c)
  const total=Math.round(fps*duration)
  const target=new BufferTarget()
  const out=new Output({format:ext==='mp4'?new Mp4OutputFormat({fastStart:'in-memory'}):new WebMOutputFormat(),target})
  const view=fileView(c,width)
  try{
    const source=new CanvasSource(view.canvas,{codec,bitrate,keyFrameInterval:1})
    out.addVideoTrack(source,{frameRate:fps})
    await out.start()
    for(let i=0;i<total;i++){
      if(signal.aborted){await out.cancel();return}
      const t=i/total*12
      const turn=settings.orbit?22*Math.sin(t*Math.PI/6):settings.turn
      const pose=settings.demo?perform(c,t):frame(c,t,{turn,nod:settings.nod,lookX:settings.lookX,lookY:settings.lookY},true)
      view.render(pose)
      await source.add(i/fps,1/fps)
      if(i%3===0){
        progress((i+1)/total)
        await new Promise(r=>setTimeout(r,0))
      }
    }
    source.close()
    await out.finalize()
    progress(1)
    return new Blob([target.buffer],{type:'video/'+ext})
  }finally{release(view)}
}
