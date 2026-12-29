import {createCanvas,Path2D} from '@napi-rs/canvas'
import {canvasFactory} from '../src/art/paint.js'
import {thumbnailRig,thumbnail,baseFor,imageGroups} from '../src/art/thumbnail.js'
import {lineup,groups} from '../src/art/catalog.js'
import fs from 'node:fs'
globalThis.Path2D=Path2D;canvasFactory(createCanvas)
fs.mkdirSync('public/thumbs',{recursive:true})
const args=process.argv.slice(2)
for(let name of args.length?args:imageGroups){
  const arr=name==='lineup'?lineup:groups[name]
  const session=thumbnailRig(name)
  console.time(name)
  for(let i=0;i<arr.length;i++){
    const target='public/thumbs/'+name+'-'+i+'.webp'
    const model=session.build(baseFor(name,i))
    const c=thumbnail(model,name,i,name==='lineup'?386:name==='expression'?276:232)
    fs.writeFileSync(target,c.toBuffer('image/webp',89))
    if(global.gc)global.gc()
  }
  console.timeEnd(name)
}
