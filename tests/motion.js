import assert from 'node:assert/strict'
import {lineup,sanitize,groups} from '../src/art/catalog.js'
import {frame,controls} from '../src/art/pose.js'
import {templates,cleanTrack} from '../src/art/track.js'
import {perform} from '../src/art/performance.js'
import {cameraFor} from '../src/art/camera.js'

const n=360
let frames=0,loops=0,angles=0
function check(values){
  assert(Object.values(values).every(Number.isFinite))
  assert(Math.abs(values.lookX)<=1&&Math.abs(values.lookY)<=1)
  assert(Math.abs(values.turn)<=28&&Math.abs(values.nod)<=11)
  assert(values.teeth<=2.03*values.jaw+1e-6)
  for(const k of ['L','R']){
    assert(values['blink'+k]>=0&&values['blink'+k]<=1)
    if(values['blink'+k]===1)assert(values['squint'+k]===0&&values['lift'+k]===0)
  }
}
assert.equal(groups.expression.length,24)
assert.equal(controls.flatMap(g=>g[1]).length,20)
assert.equal(cleanTrack([]),null)
assert.equal(cleanTrack([{frame:3},{frame:3}]),null)
assert.equal(cleanTrack([{frame:52},{frame:3},{frame:1}])[0].frame,0)
for(let c of lineup) {
  const camera=cameraFor(c)
  assert(camera.span>0&&Number.isFinite(camera.centerY))
  assert.deepEqual(frame(c,0),frame(c,12))
  for(let i=0;i<24;i++)for(let turn of [-26,0,26]){
    for(let nod of [-9,9]){
      const v=frame({...c,expression:i},.3,{turn,nod})
      check(v);angles++
    }
  }
  for(const plan of [null,...templates(c)]){
    const actor=plan?sanitize({...c,track:plan.keys}):c
    assert.deepEqual(perform(actor,0),perform(actor,12))
    let previous
    for(let i=0;i<=n;i++){
      const pose=perform(actor,i/30)
      check(pose)
      if(previous)assert(Math.abs(previous.turn-pose.turn)<3)
      previous=pose
      frames++
    }
    loops++
  }
}
console.log(loops,'loops,',frames,'frame samples,',angles,'extreme angle/expression pairs verified')
