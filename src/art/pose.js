import {clamp,lerp,smooth} from './paint.js'

export const rest={jaw:0,teeth:0,upper:0,pout:0,narrow:0,smirk:0,smile:0,browL:0,browR:0,angleL:0,angleR:0,blinkL:0,blinkR:0,squintL:0,squintR:0,liftL:0,liftR:0,lookX:0,lookY:0,tilt:0,nod:0,turn:0,cry:0,dew:0,breath:0,sway:0}
// Positive brow height moves down, angle raises the outer corner.
const pair=(key,val)=>({[key+'L']:val,[key+'R']:val})
export const moods=[
  {},
  {smile:.18,smirk:.42,angleL:.24,angleR:.25,browL:-.08,browR:-.39,squintL:.21,squintR:.16,tilt:-1.2,nod:-2},
  {smile:.67,smirk:.09,browL:-.14,browR:-.08,squintL:.24,squintR:.23,tilt:.85},
  {smile:1,jaw:.49,teeth:.94,...pair('squint',.48),...pair('brow',-.25),nod:-1.7},
  {smile:1,jaw:.94,teeth:.99,...pair('blink',1),...pair('brow',-.45),nod:-6.5,tilt:-2},
  {smile:.28,jaw:1,teeth:.89,upper:.75,...pair('squint',.92),...pair('angle',.9),...pair('brow',.08),nod:-7},
  {smile:.23,smirk:-.24,...pair('squint',.38),...pair('brow',-.13),nod:-6,lookY:.3},
  {smile:-.24,...pair('squint',.36),...pair('angle',.81),...pair('brow',.31),nod:3.2,lookY:-.29},
  {smile:-.48,jaw:.26,teeth:.53,upper:.55,...pair('squint',.47),...pair('angle',1.11),...pair('brow',.29),nod:4.3,lookY:-.34},
  {jaw:.7,teeth:.23,narrow:.59,...pair('brow',-.91),...pair('lift',.97),nod:-2.2},
  {smile:-.55,jaw:.17,narrow:.14,teeth:.18,...pair('angle',-.92),...pair('brow',-.28),...pair('lift',.37),tilt:2.3,lookX:.31},
  {smile:-.73,pout:.61,...pair('angle',-.81),...pair('brow',-.03),...pair('squint',.21),nod:4.2,lookY:.52},
  {blinkL:1,angleL:.57,browL:.51,browR:-.38,smile:.63,smirk:.31,tilt:-4,squintR:.13},
  {smirk:-.87,smile:.38,angleL:-.38,angleR:.35,browL:-.52,browR:.16,squintR:.33,lookX:.68,turn:-3,tilt:2.8},
  {jaw:.34,narrow:.33,...pair('squint',.68),...pair('angle',-.36),...pair('brow',.14),nod:3,lookY:.28},
  {smile:-.66,...pair('blink',1),...pair('angle',-.65),...pair('brow',.2),nod:7,tilt:1.4},
  {cry:1,smile:-.63,jaw:.22,pout:.61,...pair('angle',-1),...pair('brow',-.21),...pair('squint',.19),nod:2.7,lookY:-.2},
  {jaw:.74,teeth:.56,upper:.22,browL:-.65,browR:.06,angleR:.65,liftL:.56,liftR:.24,smirk:.2,tilt:3.7,lookX:-.49},
  {smile:-.21,smirk:.42,squintR:.76,squintL:.05,browL:-.67,browR:.37,angleL:.35,angleR:.5,tilt:-3.2,lookX:-.6},
  {jaw:.37,pout:.7,narrow:1,...pair('brow',-.36),...pair('squint',.22),nod:-3.7},
  {smile:-.1,...pair('squint',.21),...pair('angle',.27),lookX:-.55,turn:4,nod:-3},
  {smile:.1,smirk:.79,browR:-.64,browL:.25,angleL:.6,squintL:.57,liftR:.24,tilt:-3},
  {jaw:.55,narrow:.46,upper:.06,...pair('blink',.86),...pair('brow',-.16),nod:-3.4},
  {jaw:.76,teeth:.91,smile:.82,...pair('lift',.71),...pair('brow',-.58),tilt:-2}
]
export const cycle=12
const tau=Math.PI*2
function blink(t,when,width=1){
  const a=(t-when)/width
  return smooth(-.078,-.006,a)*(1-smooth(.021,.146,a))
}
const interval=(t,a,b,r=.15)=>smooth(a-r,a,t)*(1-smooth(b,b+r,t))
// Edits are scoped to one actor and one expression. Store only overridden
// integer hundredths so normal presets and their compiled movies stay identical.
export const controls=[
  ['Ağız ve çene',[
    ['smile','Gülümseme',-90,100],['smirk','Dudak asimetrisi',-95,95],
    ['jaw','Çene açıklığı',0,100],['teeth','Diş görünürlüğü',0,100],
    ['upper','Üst dudak',-50,100],['pout','Dudak büzme',0,100],['narrow','Ağız daraltma',0,100]
  ]],
  ['Gözler',[
    ['blinkL','Sol göz kapama',0,100],['blinkR','Sağ göz kapama',0,100],
    ['squintL','Sol göz kısma',0,100],['squintR','Sağ göz kısma',0,100],
    ['liftL','Sol göz açma',0,100],['liftR','Sağ göz açma',0,100]
  ]],
  ['Kaşlar',[
    ['browL','Sol kaşı indirme',-100,80],['browR','Sağ kaşı indirme',-100,80],
    ['angleL','Sol kaş açısı',-100,112],['angleR','Sağ kaş açısı',-100,112]
  ]],
  ['Bakış ve duygu',[
    ['lookX','Yatay bakış',-100,100],['lookY','Dikey bakış',-100,100],['cry','Gözyaşı',0,100]
  ]]
]
const fields=controls.flatMap(g=>g[1])
export function cleanAdjustments(data){
  if(!data||typeof data!=='object')return
  const cleaned={}
  for(let i=0;i<moods.length;i++){
    const edits=data[i]
    if(!edits||typeof edits!=='object')continue
    for(let [k,,lo,hi] of fields){
      if(!Number.isFinite(edits[k]))continue
      const value=clamp(Math.round(edits[k]),lo,hi)
      if(value===Math.round(100*(moods[i][k]||0)))continue
      cleaned[i]??={}
      cleaned[i][k]=value
    }
  }
  if(Object.keys(cleaned).length)return cleaned
}
export function expression(i,amount=1,c=null){
  const pose={...rest},x=moods[i]||moods[0]
  for(const k in x)pose[k]=x[k]*amount
  const adjusted=c?.custom?.[i]
  if(adjusted)for(const key in adjusted)pose[key]=adjusted[key]*.01*amount
  // A wink closes before the smile reaches its peak. Keep explicitly
  // edited eyelids proportional to the artist's setting.
  if(i===12&&adjusted?.blinkL===undefined)pose.blinkL=smooth(0,.7,amount)
  return pose
}
export function idleMotion(t,mode=0){
  t=((t%cycle)+cycle)%cycle
  const p=t*tau/cycle,s=Math.sin,full=[1,1.23,1.24,.48,.26][mode]
  const glance=interval(t,2.1,3.58,.086)-interval(t,7.52,8.26,.1)
  let blinkAmount=blink(t,1.72)+blink(t,5.84,.91)+blink(t,6.13,.77)+blink(t,10.25,1.12)
  if(mode===3)blinkAmount=blink(t,2.73,1.31)+blink(t,9.34,1.32)
  if(mode===1)blinkAmount=blink(t,3.12,.83)+blink(t,7.55)+blink(t,10.8)
  return {
    turn:full*(s(p)*1.64+s(p*2)*.83+s(p*3)*.38+glance*.08+(mode===1?3*s(2*p):0)),
    tilt:full*(s(2*p)*.61-s(3*p)*.33+s(p)*.44),
    nod:full*(s(3*p)*.71+s(p)*.78+.2*s(p*5)+(mode===1?2*s(4*p):0)),
    breath:(mode===2?1.55:mode===3?.74:1)*(s((mode===2?6:3)*p)*.83-.17*s((mode===2?12:6)*p)),
    dew:s(2*p)*.37+.43,sway:s(p)*2.88*full,blinkL:blinkAmount,blinkR:blinkAmount,
    lookX:full*(glance*.36+.055*s(5*p)-s(p)*.09),
    lookY:(interval(t,4.2,4.91,.14)*.19+s(p*2)*.076-.09*glance)*full,
    jaw:mode===2?.18+.073*s(6*p):0,browL:full*(.028*s(p)+.042*s(3*p)),
    browR:full*(.033*s(p)+.025*s(3*p)+.045*glance)
  }
}
export function combine(face,motion={},control={}){
  const pose={...rest,...face}
  for(let k in motion){
    if(k.startsWith('blink'))pose[k]=1-(1-pose[k])*(1-motion[k])
    else pose[k]=(pose[k]||0)+motion[k]
  }
  for(let k in control)pose[k]=(pose[k]||0)+control[k]
  for(let s of ['L','R']){
    const blink=clamp(pose['blink'+s])
    pose['blink'+s]=blink
    pose['squint'+s]*=1-blink
    pose['lift'+s]*=1-blink
  }
  pose.jaw=clamp(pose.jaw)
  pose.teeth=clamp(pose.teeth,0,Math.min(pose.jaw*2.03,1))
  pose.lookX=clamp(pose.lookX,-1,1);pose.lookY=clamp(pose.lookY,-1,1)
  pose.turn=clamp(pose.turn,-28,28);pose.nod=clamp(pose.nod,-11,11)
  return pose
}
export const frame=(c,t,control={},idle=true)=>combine(expression(c.expression,c.intensity/100,c),idle?idleMotion(t,c.idle):{},control)
export const pivot=[512,457,21]
export function rigPose(pose){
  const {turn,nod,tilt,breath,sway}=pose,rad=Math.PI/180
  return {head:{at:[512+sway,457-breath*4.2,21],rot:[nod*rad,turn*rad,-tilt*rad]},
    body:{at:[512+sway*.35,457-6.1*breath,21],rot:[0,0,-sway*.001]},
    back:{at:pivot,rot:[0,0,0]}}
}
// Orthographic projection also used by the non-WebGL thumbnail painter.
export function rotationMatrix(transform){
  const [rx,ry,rz]=transform.rot,[a,b,c]=[Math.cos(rx),Math.cos(ry),Math.cos(rz)],[d,e,f]=[Math.sin(rx),Math.sin(ry),Math.sin(rz)]
  // THREE Euler order YXZ, in the illustrator's Y-down frame.
  return [b*c+e*d*f,b*f-e*d*c,e*a,-a*f,a*c,d,-e*c+b*d*f,-e*f-b*d*c,b*a]
}
