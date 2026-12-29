import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {canvasFactory} from '../src/art/paint.js'
import {model} from '../src/art/model.js'
import {lineup,groups} from '../src/art/catalog.js'
import {imageGroups} from '../src/art/thumbnail.js'

globalThis.Path2D=Path2D
canvasFactory(createCanvas)

let thumbnails=0
for(const group of imageGroups){
  const choices=group==='lineup'?lineup:groups[group]
  for(const index of choices.keys()){
    const path='public/thumbs/'+group+'-'+index+'.webp'
    assert(statSync(path).size>0,path)
    thumbnails++
  }
}

const mesh=model(lineup[0],{res:.44,density:.48})
const targets=new Set()
for(const {pos,uvs,idx,delta,name} of mesh.parts){
  assert(pos.length>0&&pos.length%3===0,name)
  assert(idx.length>0&&idx.length%3===0,name)
  assert.equal(uvs.length*3,pos.length*2,name)
  assert(pos.every(Number.isFinite)&&uvs.every(Number.isFinite),name)
  assert(idx.every(i=>Number.isInteger(i)&&i>=0&&i<pos.length/3),name)
  for(const [target,offsets] of Object.entries(delta)){
    assert.equal(offsets.length,pos.length,name+' '+target)
    assert(offsets.every(Number.isFinite),name+' '+target)
    targets.add(target)
  }
}
for(const key of ['blinkL','blinkR','jaw','smile'])assert(targets.has(key),key)
console.log(thumbnails,'thumbnails,',mesh.parts.length,'meshes,',targets.size,'morph targets verified')
