import assert from 'node:assert/strict'
import {createCanvas,Path2D,loadImage} from '@napi-rs/canvas'
import {strFromU8,unzipSync} from 'fflate'
import {archivePlayers} from '../src/ui/batch-render.js'
import {list,History} from '../src/ui/data.js'
import {canvasFactory} from '../src/art/paint.js'
import {lineup} from '../src/art/catalog.js'

const storage=new Map()
globalThis.localStorage={
  getItem:key=>storage.get(key),
  setItem(key,value){storage.set(key,value)}
}
const squad=new History()
const rows=Array.from({length:50},(_,i)=>({
  id:'generated-'+i,thumb:'',data:{...lineup[i%lineup.length],name:'Şahin Çelik',number:7}
}))
assert.equal(squad.saveGroup(rows),50)
assert.equal(squad.saveGroup(rows),0)
assert.equal(list().length,50)
localStorage.setItem=()=>{throw new Error('Quota exceeded')}
assert.equal(squad.saveGroup([{...rows[0],id:'extra'}]),null)
assert.equal(list().length,50)

const controller=new AbortController()
let done=0
const blob=await archivePlayers(rows,{json:true},controller.signal,n=>done=n)
assert.equal(done,50)
const files=unzipSync(new Uint8Array(await blob.arrayBuffer()))
const keys=Object.keys(files).sort()
assert.equal(keys.length,50)
for(const [i,name] of keys.entries()){
  assert(!name.includes('/'))
  assert.equal(name.slice(0,3),String(i+1).padStart(3,'0'))
  assert.deepEqual(JSON.parse(strFromU8(files[name])),rows[i].data)
}
const cancelled=await archivePlayers(rows,{json:true},controller.signal,n=>{
  if(n===2)controller.abort()
})
assert.equal(cancelled,undefined)

// Exercise the same ZIP writer and software renderer on a machine without WebGL.
canvasFactory(createCanvas)
globalThis.Path2D=Path2D
globalThis.document={createElement(){
  const canvas=createCanvas(1,1),get=canvas.getContext.bind(canvas)
  canvas.getContext=key=>key==='2d'?get('2d'):null
  canvas.toBlob=callback=>callback(new Blob([canvas.toBuffer('image/png')]))
  return canvas
}}
const options={png:true,json:true,transparent:true,size:512}
const both=await archivePlayers(rows.slice(0,2),options,new AbortController().signal,()=>{})
const entries=unzipSync(new Uint8Array(await both.arrayBuffer()))
for(const key of keys.slice(0,2)){
  const img=await loadImage(entries[key.replace('.json','.png')])
  assert.equal(img.width,512)
  const ctx=createCanvas(512,512).getContext('2d')
  ctx.drawImage(img,0,0)
  assert.equal(ctx.getImageData(0,0,1,1).data[3],0)
  assert.equal(ctx.getImageData(256,256,1,1).data[3],255)
}
console.log('50-player ZIP, matching files, alpha, duplicate names, storage limits and cancellation OK')
