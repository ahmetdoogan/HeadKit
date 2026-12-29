import {Zip,ZipPassThrough,ZipDeflate,strToU8} from 'fflate'
import {StudioView} from '../three.js'
import {frame} from '../art/pose.js'
import {cameraFor} from '../art/camera.js'
import {model} from '../art/model.js'
import {makeWorker} from './runner.js'
import {release} from './video.js'
import {filename} from './data.js'
import {t} from './i18n.js'

// One WebGL context per job. The worker can reuse an unchanged shirt or backdrop
// by its ID, but the previous player's other textures must be released promptly.
export class PortraitBatch {
  constructor(size,transparent,signal){
    this.size=size
    this.transparent=transparent
    this.signal=signal
    this.view=new StudioView(document.createElement('canvas'))
    this.worker=this.view.renderer?makeWorker():null
    this.buffer=new Map()
    this.level=size<512?.69:size>1500?2.05:1.44
    this.density=size<512?.65:1
    this.seq=0
  }
  build(c){
    const {worker,signal,level,density}=this
    if(!worker)return model(c,{res:level,density}).parts
    return new Promise((resolve,reject)=>{
      const stop=()=>reject(new DOMException(t('İptal edildi','Canceled'),'AbortError'))
      signal.addEventListener('abort',stop,{once:true})
      const clean=()=>signal.removeEventListener('abort',stop)
      const fallback=()=>{
        clean()
        worker.terminate()
        this.worker=null
        try{resolve(this.build(c))}catch(error){reject(error)}
      }
      worker.onerror=e=>{e.preventDefault();fallback()}
      worker.onmessage=({data})=>{
        if(data.type!=='parts'){fallback();return}
        clean()
        resolve(data.parts.map(p=>p.pos?p:this.buffer.get(p.uid)))
      }
      worker.postMessage({type:'parts',seq:++this.seq,level,density,c})
    })
  }
  async render(c){
    const {signal,view,size,transparent}=this
    if(signal.aborted)return
    const parts=await this.build(c)
    if(signal.aborted)return
    const next=new Map(parts.filter(p=>p.uid).map(p=>[p.uid,p]))
    view.light.value=c.lighting*.01
    view.configure({w:size,h:size,...cameraFor(c),transparent})
    view.assign(parts)
    for(const [id,p] of this.buffer)if(!next.has(id))p.paint?.canvas?.close?.()
    this.buffer=next
    view.render(frame(c,0,{},false))
    if(view.renderer?.getContext().isContextLost())throw Error(t('WebGL bağlantısı kesildi.','The WebGL context was lost.'))
    return view.canvas
  }
  dispose(){
    this.worker?.terminate()
    release(this.view)
    for(const part of this.buffer.values())part.paint?.canvas?.close?.()
    this.buffer.clear()
  }
}

export async function archivePlayers(players,{size,transparent,png,json},signal,progress){
  // PNG data is already compressed. Store it once, retaining Blob chunks so
  // the browser can back large archives with disk instead of one giant array.
  const chunks=[]
  let complete=false
  const zip=new Zip((err,chunk,last)=>{
    if(err)throw err
    chunks.push(new Blob([chunk]))
    complete=last
  })
  const renderer=png?new PortraitBatch(size,transparent,signal):null
  try{
    for(const [i,item] of players.entries()){
      if(signal.aborted)return
      const c=item.data
      const stem=String(i+1).padStart(3,'0')+'-'+filename(c)
      if(png){
        const canvas=await renderer.render(c)
        if(signal.aborted)return
        const image=await new Promise(ok=>canvas.toBlob(ok,'image/png'))
        if(!image?.size)throw Error(t('PNG oluşturulamadı.','Could not create the PNG.'))
        const file=new ZipPassThrough(stem+'.png')
        zip.add(file)
        file.push(new Uint8Array(await image.arrayBuffer()),true)
      }
      if(signal.aborted)return
      if(json){
        const file=new ZipDeflate(stem+'.json',{level:4})
        zip.add(file)
        file.push(strToU8(JSON.stringify(c,null,2)),true)
      }
      progress(i+1)
      if(!png&&i%8===0)await new Promise(ok=>setTimeout(ok,0))
    }
    zip.end()
    if(!complete)throw Error(t('ZIP tamamlanamadı.','Could not finish the ZIP archive.'))
    return new Blob(chunks,{type:'application/zip'})
  }finally{
    if(!complete)zip.terminate()
    renderer?.dispose()
  }
}
