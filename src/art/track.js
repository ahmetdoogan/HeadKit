import {expression} from './pose.js'
import {clamp,lerp,smooth} from './paint.js'

// Clips loop in frame space. Only validated, named fields enter the rig.
export const count=360,maxPoses=24
const integer=(v,l,h,otherwise=0)=>Number.isFinite(v)?clamp(Math.round(v),l,h):otherwise
export function cleanTrack(data){
  if(!Array.isArray(data))return null
  const accepted=new Map()
  for(const item of data.slice(0,maxPoses)){
    if(!item||typeof item!=='object'||!Number.isFinite(item.frame))continue
    const frame=integer(item.frame,0,count-1)
    accepted.set(frame,{
      frame,expression:integer(item.expression,0,23),intensity:integer(item.intensity,0,100,100),
      turn:integer(item.turn,-26,26),nod:integer(item.nod,-9,9),lookX:integer(item.lookX,-100,100),lookY:integer(item.lookY,-100,100),
      hold:integer(item.hold,0,93),ease:integer(item.ease,0,3)
    })
  }
  const sorted=[...accepted.values()].sort((a,b)=>a.frame-b.frame)
  if(sorted.length<2)return null
  sorted[0].frame=0
  return sorted
}
export function knot(frame,expression,turn=0,nod=0,lookX=0,lookY=0,hold=0,intensity=100,ease=0){
  return {frame,expression,turn,nod,lookX,lookY,hold,intensity,ease}
}
export function sampleTrack(track,at){
  at=((at%count)+count)%count
  const after=track.findIndex(x=>x.frame>at)
  const next=after===-1?0:after
  const index=next?next-1:track.length-1
  const a=track[index],b=track[next],duration=(next?b.frame:count)-a.frame
  const f=clamp(((at-a.frame)/Math.max(1,duration)-a.hold/100)/(1-a.hold/100))
  const mix=a.ease===1?f:a.ease===2?f*f:a.ease===3?1-(1-f)**2:smooth(0,1,f)
  return {a,b,index,mix}
}
export function trackPose(track,t,c=null){
  const {a,b,mix}=sampleTrack(track,t*30)
  const pose=expression(a.expression,a.intensity*.01,c),end=expression(b.expression,b.intensity*.01,c)
  for(const k in pose)pose[k]=lerp(pose[k],end[k],mix)
  for(const k of ['turn','nod','lookX','lookY']){
    const offset=lerp(a[k],b[k],mix)*(k.startsWith('look')?.01:1)
    pose[k]=clamp(pose[k]+offset,k==='turn'?-28:k==='nod'?-11:-1,k==='turn'?28:k==='nod'?11:1)
  }
  return pose
}
export function interpolateKnot(track,n){
  const {a,b,mix}=sampleTrack(track,n)
  const key={...(mix<.5?a:b),frame:n}
  for(const k of ['turn','nod','lookX','lookY','intensity'])key[k]=Math.round(lerp(a[k],b[k],mix))
  return key
}
export function templates(c){
  const s=c.expression,I=c.intensity
  return [
    {title:'Kameraya dönüş',keys:[knot(0,s,-19,0,17,0,20,I),knot(61,7,-7,1,26,-6,28,65),knot(100,1,2,0,-4,0,25,88),knot(155,2,5,1,-9,2,8),knot(197,3,2,0,-5,-6,26,68),knot(230,2,0,-2,9,0,15),knot(276,6,17,0,0,0,10,86),knot(311,0,8,-1,-32,0,2)]},
    {title:'Gol sevinci',keys:[knot(0,7,-14,1,-22,-5,51),knot(55,9,-4,-1,14,-19,46,73),knot(92,2,8,0,21,0,10),knot(122,3,16,1,13,0,10),knot(150,5,22,-2,0,0,40),knot(188,5,5,2,-12,0,2,94),knot(205,3,-4,5,0,0,5),knot(234,4,-11,0,0,0,44),knot(286,3,1,-2,-12,-3,17,78),knot(318,1,-4,0,-34,0,12)]},
    {title:'Sahayı tarama',keys:[knot(0,0,0,0,3,0,32),knot(38,0,-1,-1,-66,0,8),knot(90,7,-23,0,-6,0,41,64),knot(127,7,-16,1,60,-4,19,72),knot(191,14,3,1,19,-6,11,70),knot(235,1,20,-1,31,0,18,83),knot(281,7,14,-2,-45,0,12,60),knot(329,2,1,0,-15,0,7,54)]},
    {title:'Portre dönüşü',keys:[knot(0,s,0,0,0,0,0,I,3),knot(90,s,23,-1,-33,0,0,I,2),knot(180,s,0,0,0,0,0,I,3),knot(270,s,-23,1,33,0,0,I,2)]},
    {title:'Sakin portre',keys:[knot(0,s,0,0,0,0,40,I),knot(180,s,0,0,0,0,40,I)]}
  ]
}
