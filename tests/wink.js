import assert from 'node:assert/strict'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {canvasFactory} from '../src/art/paint.js'
import {defaults,groups} from '../src/art/catalog.js'
import {anatomy} from '../src/art/shape.js'
import {eyes} from '../src/art/eyes.js'
import {Sculpt,deformed} from '../src/art/mesh.js'
import {frame,expression} from '../src/art/pose.js'

globalThis.Path2D=Path2D
canvasFactory(createCanvas)
function aperture(part,pose){
  const v=deformed(part,pose),stride=(part.nx+1)*3
  let width=0
  for(let i=stride;i<v.length;i++)width=Math.max(width,Math.abs(v[i]-v[i%stride]))
  return width
}
for(const eye of groups.eye.keys()){
  const c={...defaults,expression:12,eye}
  const b=new Sculpt(anatomy(c),.35,eye%2?.6:1)
  eyes(b)
  const part=name=>b.parts.find(p=>p.name===name)
  let last=Infinity
  for(let intensity=0;intensity<=100;intensity+=5){
    const pose=frame({...c,intensity},0,{turn:22,lookX:1},false)
    const gap=aperture(part('Göz L'),pose)
    assert(gap<=last)
    last=gap
    if(intensity>=70){
      assert.equal(gap,0)
      assert(aperture(part('İç köşe L'),pose)<.0001)
    }
    else assert(gap>0)
    assert(aperture(part('Göz R'),pose)>4)
    assert(aperture(part('Üst kirpik L'),pose)>1)
  }
  const blink=frame({...c,expression:0},1.72)
  for(const side of ['L','R'])assert.equal(aperture(part('Göz '+side),blink),0)
}
assert.equal(expression(12,.8,{custom:{12:{blinkL:50}}}).blinkL,.4)
console.log(groups.eye.length,'eye shapes checked for wink, lashes, both lids and manual control')
