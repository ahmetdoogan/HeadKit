import {expression,combine,idleMotion,rest} from './pose.js'
import {trackPose} from './track.js'
import {demoRotation} from './camera.js'
import {clamp,lerp,smooth} from './paint.js'

// A seamless 12-second loop. The final sample coincides with the first.
export function acting(c,t){
  if(c.track?.length)return trackPose(c.track,t,c)
  const i=c.expression
  const timeline=[[.0,i],[1.07,i],[1.62,7],[2.43,7],[3,1],[3.65,1],[4.18,2],[4.7,2],[5.2,3],[5.81,3],[6.2,4],[6.77,4],[7.23,2],[7.84,2],[8.11,12],[8.41,12],[8.8,1],[9.22,1],[9.76,5],[10.36,5],[10.98,2],[11.71,i],[12,i]]
  t=((t%12)+12)%12
  let j=1
  while(timeline[j][0]<t)j++
  const [l,a]=timeline[j-1],[r,b]=timeline[j]
  const x=expression(a,a===i?c.intensity*.01:1,c),y=expression(b,b===i?c.intensity*.01:1,c)
  const f=smooth(l,r,t)
  for(let k in x)x[k]=lerp(x[k],y[k],f)
  return x
}
export function perform(c,t){
  return combine(acting(c,t),idleMotion(t,c.idle),c.track?.length?{}:demoRotation(c,t))
}
