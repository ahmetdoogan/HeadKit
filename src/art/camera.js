import {anatomy} from './shape.js'
import {clamp} from './paint.js'
// The editor and file exports share this orthographic framing.
// Tall cuts and long necks keep a little breathing room even at the extremes.
const crowns=[52,52,19,41,31,55,62,9,57,13,37,8,8,57,48,8,11,52,45,55,62,62,52,48,52,49,29,32,52,52,59,54,33,3,4,7,55,43,57,55,26,51,49,49,45,48,53,27,11,1,46,52,-8,42,58,47]
export function cameraFor(c,aspect=1,mode='export'){
  const a=anatomy(c)
  const hairShift=([5,19,20,21,31,39].includes(c.hair)||c.band===6)?0:39*Math.max(0,a.hairSize)
  const top=a.Y((c.band===6?18:crowns[c.hair]??18)-hairShift)
  const pad=clamp(37-top,0,196)
  const wide=[7,18,33,36,41,43,48].includes(c.hair)
  let span=1024+pad*.88,centerY=512-pad*.56
  if(mode==='stage'){
    span=1092+pad*.87
    centerY=518-pad*.51
  }
  if(mode==='thumb'){
    span=1003+pad*.85
    centerY=502-pad*.49
  }
  const minWidth=(wide?759:682)*a.sx
  span=Math.max(span,minWidth/Math.max(.44,aspect))
  return {span,centerY,centerX:512}
}
export const speedScale=c=>.5+c.speed*.01
export function demoRotation(c,t=0){
  const f=(t%12)/12*2*Math.PI
  return {turn:22*Math.sin(f),nod:-2.25*Math.sin(2*f)}
}
