import {StudioModel} from '../art/cache.js'
import {thumbnailRig,thumbnail} from '../art/thumbnail.js'
import {groups} from '../art/catalog.js'
let cache,oldSettings,next=1
const uid=new WeakMap()
function compile(data){
  if(!cache||oldSettings!==data.level){
    oldSettings=data.level
    cache=new StudioModel({res:data.level,density:data.density})
  }
  const batch=cache.build(data.c)
  const transfer=[]
  const parts=batch.parts.map(el=>{
    if(uid.has(el))return {uid:uid.get(el)}
    const id=next++
    uid.set(el,id)
    let paint=el.paint
    if(typeof paint!=='string'){
      let canvas=paint.canvas.transferToImageBitmap()
      paint={canvas}
      transfer.push(canvas)
    }
    transfer.push(el.pos.buffer,el.uvs.buffer,el.idx.buffer,...Object.values(el.delta).map(v=>v.buffer))
    return {...el,paint,uid:id}
  })
  self.postMessage({type:'parts',seq:data.seq,parts,c:data.c},transfer)
}
let updateId=0
async function previews(data){
  const seq=++updateId,engine=thumbnailRig('expression',{res:.44,density:.48})
  const order=[data.c.expression,...groups.expression.map((_,i)=>i).filter(i=>i!==data.c.expression)]
  const b=engine.build({...data.c,intensity:100})
  for(const i of order){
    if(seq!==updateId)break
    b.c.expression=i
    const preview=thumbnail(b,'expression',i,205)
    const blob=await preview.convertToBlob({type:'image/webp',quality:.91})
    if(seq===updateId)self.postMessage({type:'expression',seq:data.seq,i,blob})
    await new Promise(resolve=>setTimeout(resolve,5))
  }
}
self.onmessage=({data})=>{
  try{
    if(data.type==='parts')compile(data)
    if(data.type==='expression')previews(data).catch(()=>self.postMessage({type:'stalled',seq:data.seq}))
    if(data.type==='cancel')updateId++
  }catch(e){self.postMessage({type:'failure',error:e.message})}
}
