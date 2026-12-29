import {cast} from '../src/art/casting.js'
import {lineup} from '../src/art/catalog.js'
import {rand} from '../src/art/paint.js'
import {anatomy} from '../src/art/shape.js'
import assert from 'node:assert/strict'
const seed=Number(process.argv[2])||33021,gen=rand(seed)
const n=Number(process.argv[3])||2500
const stats={hair:new Set(),head:new Set(),eye:new Set(),brow:new Set(),nose:new Set(),lips:new Set(),beard:new Set(),skin:new Set()}
const range=[[1e3,0],[1e3,0],[1e3,0],[1e3,0]]
const base={...lineup[1],dye:97,mask:3,eyewear:7,piercing:5,paint:4,dirt:44,sweat:89,tears:100}
for(let i=0;i<n;i++){
  const c=cast(i%4?lineup[(i*7)%lineup.length]:base,gen)
  const a=anatomy(c)
  assert(!c.piercing&&!c.eyewear&&!c.mask&&!c.tears&&!c.paint&&!c.dirt)
  assert([c.band,c.jewel,c.notch,c.hairDesign,c.mark,c.sweat].filter(Boolean).length<=1)
  assert(a.nose.y<a.mouth.y-42&&a.eye.y<a.nose.y-95)
  assert(a.eye.y-a.by>37)
  assert([c.chin,c.neck,c.height,c.width,c.jawWidth,c.browHeight,c.eyeHeight].every(n=>n>=24&&n<=79))
  const data=[a.sy/a.sx,a.mouth.y-a.nose.y,a.nose.y-a.eye.y,a.eye.y-a.by]
  data.forEach((v,k)=>{range[k][0]=Math.min(v,range[k][0]);range[k][1]=Math.max(v,range[k][1])})
  for(const k in stats)stats[k].add(c[k])
}
console.log(n,'generated',Object.entries(stats).map(([k,x])=>k+': '+x.size).join(' '))
console.log('bounds',range.map(q=>q.map(v=>Math.round(v*100)/100)))
