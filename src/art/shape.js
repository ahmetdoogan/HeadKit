import {clamp,lerp,smooth,skinPalette,hairPalette,mix,lum} from './paint.js'
import {param} from './catalog.js'

export function spline(table,v,col=1){
  if(v<=table[0][0])return table[0][col]
  const last=table.length-1
  if(v>=table[last][0])return table[last][col]
  let i=0;while(i<last-1&&v>table[i+1][0])i++
  const a=table[Math.max(i-1,0)],b=table[i],c=table[i+1],d=table[Math.min(i+2,last)]
  const t=(v-b[0])/(c[0]-b[0])
  return lerp(b[col],c[col],t*t*(3-2*t))+t*(1-t)*(c[0]-b[0])*((1-t)*(c[col]-a[col])/(c[0]-a[0])-t*(d[col]-b[col])/(d[0]-b[0]))
}
const skull=[
  // y, cheek radius, front depth, rear depth, side seam depth
  [63,2,0,0,-30],[78,82,72,74,-23],[110,150,129,141,-20],
  [158,191,165,178,-12],[218,218,191,200,-4],[276,224,200,209,0],
  [331,222,204,214,2],[368,216,194,211,2],[398,211,185,210,3],
  [445,207,195,207,5],[473,203,198,199,7],[516,195,193,185,12],
  [568,188,190,167,17],[605,184,191,146,22],[645,176,190,122,28],
  [683,158,177,96,41],[714,131,173,75,57],[747,88,145,61,77],[765,55,109,56,101],[776,3,2,3,118]
]
const crania=[
  // overall width, length, chin, lower jaw, cheekbone, temple
  [1,1,0,0,0,0],[.99,.99,0,-15,-2,6],[1.08,.94,12,3,6,0],
  [.98,1.01,-12,-16,14,-11],[.94,1.05,3,-6,-2,-4],[1.05,.94,12,0,5,10],
  [.96,1,-17,-18,2,6],[1.035,.98,21,13,-2,-4],[.97,1.025,-6,-3,13,-1],
  [1,1.055,-4,-10,0,17],[.93,.98,-19,-14,-4,1],[1.04,1.025,12,23,-8,-14],
  [1.01,1,32,14,0,-9],[1.03,.973,-22,-24,8,13],[.899,1.08,-1,-3,0,-5],[1.047,.902,5,4,0,4]
]
const noses=[
  // width, length, tip, protrusion, bridge, crookedness
  [1,0,0,0,1,0],[.9,-27,-3,-9,1,0],[.93,7,5,11,1.3,0],[1.26,-8,0,0,1.25,0],
  [.74,8,2,5,.74,0],[.93,-15,-10,7,.83,0],[1.08,-4,4,6,1.1,0],
  [.97,18,7,6,.85,0],[1.19,-17,-6,-17,.8,0],[1,1,2,5,1.01,-11],[.84,1,0,0,1.05,0],[1.01,-7,0,-5,1.28,0],
  [.83,-20,-5,-1,.79,0],[.99,14,12,13,1.13,0],[.93,24,6,15,.91,4],
  [1.28,0,-3,4,.82,0],[1.03,-7,0,-13,.7,0],[.82,-29,-1,-7,.91,0],
  [1.4,-13,-4,-8,1.15,0],[.81,14,-5,12,.76,-3]
]
const eyeShapes=[
  // width,height,bend,tilt,shadow
  [1,1,0,0,1],[1,1.38,.8,0,1],[1.04,.75,-1,-1,.93],[1.03,.86,-1,10,.5],[.99,.92,1,-9,1.2],[.97,.89,-1,3,1.35],
  [.88,1.25,2.3,0,.9],[1.02,.82,-2,2,1.4],[1.06,1.02,1,4,.7],
  [1.13,.81,-1.8,0,.5],[1.06,1.09,-.4,6,.67],[.85,.91,.5,-.5,.91],
  [1.04,.81,0,-6,1.31],[.98,1.01,1,-2,.86],[.94,1.07,-.35,12,.58],
  [1.02,.66,.13,-4,1.41],[1.04,1.41,1.7,4,.81],[1.07,.8,-1.1,7,1.2]
]
const lips=[
  [1,1,0],[1,.61,-2],[1.02,1.5,1],[.9,1.14,2],[1.19,.94,1],[.77,1,-1],[1.06,.81,5],[1,1.2,1],[1,1,1],[1.03,.95,2],[.93,1.33,0],[.73,.77,0],[1,1,-9],[1,.84,-1],[1.23,.62,0],[1.02,1.08,0]
]
// A soft bound stays one-to-one across the whole slider, while limiting
// combined extremes (for instance a long preset plus two length sliders).
function fit(v,l,h,lo,hi){
  if(v<l)return l-(l-lo)*Math.tanh((l-v)/(l-lo))
  if(v>h)return h+(hi-h)*Math.tanh((v-h)/(hi-h))
  return v
}
export function anatomy(c){
  const p=k=>param(c,k),H=crania[c.head],N=noses[c.nose],E=eyeShapes[c.eye],L=lips[c.lips]
  const skin=skinPalette(c.skin)
  const hair=hairPalette(c.hairColor,c.tipColor,c.dye/100),brow=hairPalette(c.browColor,c.browColor),beard=hairPalette(c.beardColor,c.beardColor)
  let sx=H[0]+p('width')*.105,sy=H[1]+p('height')*.072
  const aspect=sy/sx,ratio=Math.sqrt(aspect/fit(aspect,.855,1.102,.82,1.177))
  sx*=ratio;sy/=ratio
  const lift=fit(-p('neckLength')*38,-24,24,-32,32)
  const ey=398-fit(p('eyeHeight')*28,-17,17,-25,25)
  const eye={y:ey,x:102+fit(p('eyeGap')*17,-7,7,-12,12),w:53*E[0]*(1+p('eyeSize')*.19),h:E[1]*(1+p('eyeSize')*.19),tilt:E[3]+p('eyeTilt')*12,curve:E[2],fold:E[4]+p('lid')*.5,iris:(21.4+p('iris')*6)*(1+p('eyeSize')*.15)}
  eye.w=fit(eye.w,44,60,40,65)
  eye.h=fit(eye.h,.85,1.4,.79,1.48)
  eye.tilt=fit(eye.tilt,-8,10,-11,13)
  eye.x=fit(eye.x,eye.w+34,Math.min(115,178-eye.w),eye.w+28,Math.min(119,184-eye.w))
  const minGap=41+Math.max(0,eye.h-1)*11+Math.max(0,p('browThick'))*10
  const by=ey-fit(52+p('browHeight')*25,minGap+2,70,minGap-4,78)
  const nose={x:512,y:548+N[1]+p('noseLength')*25,w:54*N[0]*(1+p('noseWidth')*.29),tip:N[2]+p('noseTip')*9,depth:72+N[3]+p('noseBridge')*15,bridge:N[4]*(1+p('noseBridge')*.25),bend:N[5]}
  nose.y=ey+fit(nose.y-ey,120,168,106,181)
  nose.w=fit(nose.w,44,73,39,81)
  const mouth={x:512,y:621+clamp((nose.y-548)*.6-p('mouthHeight')*25, -41,40),w:66*L[0]*(1+p('mouthWidth')*.27),lip:L[1]*(1+p('lipSize')*.42),curve:L[2]}
  mouth.w=fit(mouth.w,58,78,51,85)
  mouth.lip=fit(mouth.lip,.61,1.5,.54,1.67)
  mouth.y=fit(mouth.y,602,633,594,642)
  mouth.y=nose.y+fit(mouth.y-nose.y,61,86,56,98)
  mouth.y=Math.max(mouth.y,nose.y+49+mouth.lip*5+Math.max(0,nose.tip*.5))
  const ear={y:455-p('earHeight')*33,scale:(1+p('earSize')*.23)*[1,.79,1.08,.96,1,.88,.98,.94,1.02,1,.92,1.09][c.ears]}
  ear.scale=fit(ear.scale,.82,1.10,.77,1.155)
  if([2,7,8,9,11].includes(c.ears))ear.scale*=.93
  const rows=[]
  for(let y=50;y<=784;y+=2){
    let r=spline(skull,y)
    const v=clamp(r/90),delta=v*((H[2]+p('chin')*30)*smooth(658,750,y)
       +(H[3]+p('jawWidth')*26)*smooth(490,640,y)*(1-smooth(688,772,y))
       +(H[4]+p('cheek')*13)*smooth(382,450,y)*(1-smooth(450,590,y))+(H[5]+p('forehead')*12)*(1-smooth(310,430,y)))
    // Preserve a taper below the cheekbone. In very angular designs the
    // mandibular angle still needs a continuous connection to the chin.
    const f=smooth(503,683,y)
    const amplitude=lerp(.30,.105,f)+.093*smooth(695,742,y)
    const low=(.15+.018*f)*r,high=amplitude*r
    const core=v*(H[2]*smooth(658,750,y)+H[3]*smooth(490,640,y)*(1-smooth(688,772,y))+H[4]*smooth(382,450,y)*(1-smooth(450,590,y)))
    const lo=Math.min(-low,core),hi=Math.max(high,core)
    const shape=y<=503||r<12?delta:fit(delta,lo,hi,Math.min(-.305*r,lo-.025*r),Math.max((amplitude+.096)*r,hi+.025*r))
    rows.push([r,Math.max(2,r+shape),spline(skull,y,2),spline(skull,y,3),spline(skull,y,4)])
  }
  // A prominent cheek and a narrow mandibular angle are correlated.
  // Constrain both with a continuous silhouette even at the slider stops.
  const cheekRadius=rows[210][1]
  const lower=[[470,.92],[530,.89],[600,.76],[644,.718],[680,.61],[716,.446],[740,.297],[776,0]]
  for(let i=211;i<rows.length;i++){
    const y=50+i*2
    const lo=cheekRadius*spline(lower,y),hi=cheekRadius+Math.min(2,(y-470)*.014)
    rows[i][1]=fit(rows[i][1],lo,hi,lo*.964,hi+cheekRadius*.026)
  }
  function at(y,col=0){
    let q=clamp((y-50)*.5,0,rows.length-1.0001),i=Math.floor(q)
    return lerp(rows[i][col],rows[i+1][col],q-i)
  }
  // X is loosely conformed in the centre, tightly along the silhouette.
  function X(x,y){const dx=x-512,r=at(y);return 512+(dx+Math.sign(dx)*(at(y,1)-r)*smooth(42,Math.max(96,r),Math.abs(dx)))*sx}
  const Y=y=>433+(y-433)*sy+lift
  function arc(x,r){
    const v=Math.abs(x/Math.max(r,2))
    return v<1?Math.sqrt(1-v**2.48):Math.max(-.16,(1-v)*1.2)
  }
  const gaussian=(dx,f)=>Math.exp(-dx*dx/(2*f*f))
  function noseHeight(x,y){
    let t=(y-ey)/(nose.y-ey)
    const dx=x-512-nose.bend*Math.sin(clamp(t)*Math.PI)
    const range=nose.w/54
    const w=lerp(25*nose.bridge,28*range,smooth(.3,.9,t))
    const bridge=gaussian(dx,w)*smooth(-.39,.9,t)*(1-smooth(nose.y-15+nose.tip*.35,nose.y+14+nose.tip*.6,y))
    const tip=gaussian(dx,18*range)*gaussian(y-(nose.y-18+nose.tip*.4),17)*.19
    const wing=gaussian(Math.abs(dx)-34*range,13*range)*gaussian(y-(nose.y-6),11)*.25
    return nose.depth*(bridge+tip+wing)
  }
  function sculpt(x,y){
    let ax=Math.abs(x-512),ex=ax-eye.x
    let eyeRidge=gaussian(ex,52)*(gaussian(y-by,23)*6-gaussian(y-ey,30)*10)
    const cheek=gaussian(ax-137,45)*gaussian(y-465,36)*(8+p('cheek')*5)
    const muzzle=gaussian(ax,69)*gaussian(y-mouth.y,37)*10
    return (eyeRidge+cheek+muzzle)*smooth(1,.75,ax/at(y))
  }
  function Z(x,y,nasal=true){
    const z=at(y,4)+at(y,2)*arc(x-512,at(y))
    return z+sculpt(x,y)+(nasal?noseHeight(x,y):0)
  }
  const face=(x,y,d=0,nasal=true)=>[X(x,y),Y(y),Z(x,y,nasal)+d]
  const mandible=(x,y)=>smooth(mouth.y-14,mouth.y+90,y)*lerp(1,.56,smooth(76,191,Math.abs(x-512)))
  return {c,skin,hair,brow,beard,sx,sy,lift,eye,by,nose,mouth,ear,at,X,Y,Z,face,sculpt,arc,mandible,noseHeight,
    neckW:fit(146+p('neck')*40,(122+Math.max(0,at(603,1)-182)*.34)*sx,158*sx,(111+Math.max(0,at(603,1)-182)*.32)*sx,176*sx),beardSize:p('beardLength'),hairSize:p('hairSize'),p}
}
