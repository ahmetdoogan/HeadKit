import {Paint,clamp,lerp,mix,lum,tone,smooth} from './paint.js'

// Both eyes are convex patches. The pupil projection stays in head space
// while the aperture closes, so the iris is occluded rather than scaled.
function iris(a,d,res){
  const p=new Paint([-94,-65,188,130],res*1.15),c=a.c.eyeColor,r=a.eye.iris
  const white='#fff9f2',warm=d<0?'#b69088':'#e8c7bd'
  p.all(p.linear(0,-19,0,28,'#765257',[.35,'#b09a98'],[.37,'#e9e5e2'],white))
  p.f(warm,'M-71 -8L-44 -5 -38 13 -68 14ZM42 -12L63 -3 42 25Z',.64)
  p.dot(mix(c,'#201018',.52),0,0,r+.55)
  p.dot(p.linear(-2,-r,4,r,mix(c,'#160f18',.61),c,mix(c,'#f6bc7d',.19)),0,0,r)
  p.f(mix(c,'#271117',.6),[-r*.96,-r*.18,-r*.91,-r*.45,r*.92,-r*.45,r*.75,.41*r,0,0],.8)
  for(let i=0;i<27;i++){
    const f=i*.2321,r1=r*(.65+p.r()*.27)
    p.line(i%2?'#231624':'#ffd185',[Math.cos(f)*r*.5,Math.sin(f)*r*.5,Math.cos(f)*r1,Math.sin(f)*r1],.5+p.r(),.10)
  }
  p.dot('#200f13',.7,-.6,r*.51,r*.49)
  p.dot('#fffefa',r*.46,-r*.03,Math.max(2,r*.15),Math.max(2.3,r*.17))
  p.dot('#fff4ee',r*.29,-r*.18,.87,1,.76)
  return p
}
const browShape=[
  [1,1,0,0],[1,.76,-3,-5],[.96,.44,-1,4],[1,.7,0,14],[1.06,1.26,2,-3],[.96,.79,11,3],[.8,.93,-1,-1],[1,1.04,11,-4],[.99,.76,2,5],[.99,.7,9,11],[1.06,1.04,-3,3],[0,0,0,0],
  [.98,.46,4,13],[1.04,.97,8,5],[.96,.92,-1,.5],[.91,.88,3,4],[1.07,.56,-2,2],[.97,.65,-1,6]
]
function eyebrow(b,d){
  const {a}=b,{c,eye:e,by}=a
  if(c.brow===11)return
  const [w,h,tilt,arch]=browShape[c.brow],pal=a.brow
  const p=new Paint([-19,-39,181,81],b.res),L=d<0
  const color=p.linear(0,0,133,-6,L?pal.dark:pal.dusk,L?pal.dusk:pal.base,L?pal.base:pal.clay)
  let outline='M6 19Q-9 -4 11 -13L4 -2Q14 -17 37 -18L92 -18Q118 -17 139 17Q116 8 81 6L90 11 62 6 72 12 52 9 67 14Q33 12 6 19Z'
  if(c.brow===1||c.brow===4)outline='M5 16L0 -8 8 -16 5 -9 15 -17 66 -18Q116 -25 138 15L108 8 116 12 84 7 93 12 44 10 56 13Z'
  if(c.brow===3||c.brow===5||c.brow===9)outline='M3 18Q-4 -1 7 -10L4 -4 19 -15 82 -24 100 -20 141 19 109 3 81 -4 90 1 54 3 64 7 39 6Z'
  if(c.brow===13)outline='M2 9L10 -13 83 -22 107 -15 143 16 89 0 4 19Z'
  if(c.brow===15)outline='M0 18Q27 -39 105 -9L141 9Q70 -2 54 6L7 20Z'
  if(c.brow===17)outline='M4 14Q-4 0 8 -11C57 -39 122 -11 139 9Q85 -4 47 9L19 17Z'
  p.f(color,outline)
  p.f(pal.dark,'M6 20Q-9 11 -8 -9Q-4 7 6 20ZM-1 4Q-4 -11 11 -17Q1 -8 -1 4')
  p.clip(outline,()=>{
    p.f(pal.dark,'M-3 -20L26 -15 17 3 23 21 5 23Z',.71)
    p.swipe(pal.mid,28,-9,83,9,12,.6,.08)
    p.swipe(pal.dark,46,-15,64,1,16,.47,.17)
    p.swipe(pal.sun,94,-24,121,2,6,.7,.22)
    for(let i=0;i<13;i++){
      let x=p.r()*103+5
      p.swipe(i%3?pal.dark:pal.sun,x,-18,x+11+p.r()*19,6-p.r()*9,1.8+p.r()*5,.2+p.r()*.36,.13,6)
    }
    if(!L){
      p.swipe('#fffefa',97,-21,136,12,4,.96,.51)
      p.swipe('#fffefa',100,-11,122,5,3,.82,.28)
      p.swipe('#fffefa',111,-10,126,2,1.5,.97,.23)
    }
    p.dust(pal.ink,'M17 -28L111 -28 128 -2 79 -6 59 16 17 12Z',.38,.28)
  })
  p.dust(pal.sun,null,.36,.37)
  if(c.brow===10){p.tufts(pal.dusk,7,1,44,-9,9,-8,-16,3);p.tufts(pal.base,59,-5,106,-4,12,-16,-13,2)}
  if([4,L?1:2].includes(c.notch)||(!L&&c.notch===3)||(c.mark===1&&((c.markSide===0)!==L)))p.cut([101,-35,108,-35,92,22,86,22])
  if(c.notch===3&&!L)p.cut([88,-35,95,-35,79,22,73,22])
  const cx=512+d*(e.x-63+a.p('browGap')*14),width=(.86+.14*e.w/53)*w
  const fullness=a.p('browThick')
  const height=h*(1+fullness*(fullness>.4?.36+.12*.4/fullness:.48))
  const key=d<0?'L':'R'
  b.layer('Kaş '+key,p,32,6,(x,y,state)=>{
    const u=clamp(x/137),clear=clamp((e.y-by-32-Math.max(0,height-1)*10)/12,.26,1)
    const f=(state['brow'+key]||0)*33*clear,ang=(state['angle'+key]||0)*(.62+.38*clear)
    const xx=cx+d*x*width,yy=by+(c.brow===14?d*(6-13*u):0)+y*height-tilt*(u-.3)-arch*Math.sin(u*Math.PI)+f*(1-.24*u)+ang*(19-35*u)-e.tilt*(u-.2)*.6
    return a.face(xx,yy,8)
  },{keys:['brow'+key,'angle'+key],group:'İfade'})
}

export function eyes(b){
  const a=b.a,{skin:s,c,eye:e}=a
  for(const d of [-1,1]){
    const k=d<0?'L':'R',ink=mix(s.ink,'#180f16',.62)
    const cx=512+d*e.x,cy=e.y
    const projection={cx:a.X(cx-d*3,cy),cy:a.Y(cy-6*e.h),w:188*a.sx,h:130*a.sy,rangeX:18*a.sx,rangeY:10*a.sy}
    const keys=['blink'+k,'lift'+k,'squint'+k]
    function point(u,f,pose,offset=0,z=0){
      const r=u*2-1,arch=1-r*r,bell=arch**.83
      const x=cx+d*r*e.w
      const blink=pose['blink'+k]||0,wide=pose['lift'+k]||0,squint=pose['squint'+k]||0
      const base=cy+3-r*(1.4+e.tilt*.5)+arch*(2-blink*7.8)
      const cut=([13,17].includes(c.eye)?(Math.abs(r)<.48?.02:-.14)*arch:0)
      const custom=c.eye===9?1.7*arch:c.eye===10?-4.7*r*arch:c.eye===12?2.5*bell:c.eye===13?9*(Math.abs(r)-.4)*arch:c.eye===15?3*arch:c.eye===17?3.1*r*arch:0
      const upper=base+custom*(1-blink)+(-16.9*bell+e.curve*bell*-1.5+1.5*r*arch)*e.h*(1-blink)-wide*10*bell+squint*4*arch*e.h
      const lower=base+(c.eye===13?2*arch-r*arch:c.eye===10?r*arch*3:0)*(1-blink)+(9.3*bell+e.curve*bell*.6+1.3*r*arch)*e.h*(1-blink)+wide*3.2*bell-squint*9.1*arch*e.h
      const y=lerp(upper,lower,f)+offset
      const p=a.face(x,y,5.2+z+arch*2)
      return p
    }
    const pigment=iris(a,d,b.res)
    // Quantize both endpoints before subtracting. At full closure all rows
    // then land on exactly the same Float32 curve, including its depth.
    b.grid('Göz '+k,pigment,41,7,(u,v,state)=>[point(u,v,state).map(Math.fround)],{keys,dynamicUV:projection,solid:true,group:'İfade'})
    const strip=(title,color,fn,z,more={})=>b.ribbon(title+' '+k,color,(u,v,state)=>{
      const [t,dy]=fn(u,v,state)
      return point(u,t,state,dy,z)
    },{keys,group:'İfade',...more})
    const bell=u=>4*u*(1-u)
    strip('Kapak gölgesi',mix(s.deep,'#5b3231',.27),(u,v)=>[0,-1-(1-v)*3.9*bell(u)],-.3)
    strip('Üst kirpik',ink,(u,v)=>[0,-(.5+2*bell(u))+v*(1.1+2.42*bell(u)+u*1.2)],1.55)
    strip('Alt kirpik',ink,(u,v)=>[1,(-.2+v)*(.8+1.45*u)*clamp((u-.49)*4)+.2],1)
    // Upper crease widens as the lid opens. A second angled glint is
    // hand-placed on the light side instead of a specular ring.
    b.ribbon('Kapak çizgisi '+k,ink,(u,v,state)=>{
      const j=.12+u*.85,fade=Math.pow(Math.sin(Math.PI*u),.45),bl=state['blink'+k]||0
      return point(j,0,state,-e.fold*11.5-2+v*fade*1.7+u*2-bl*11,1.4)
    },{keys,group:'İfade'})
    if(d===1)b.ribbon('Kirpik ışığı',s.white,(u,v,state)=>{
      const j=.55+u*.42
      return point(j,0,state,-5.5+v*Math.sin(u*Math.PI)*2.55,1.4)
    },{keys,group:'İfade'})
    // Sharp canthi and lower reflected edge.
    b.ribbon('Göz köşesi '+k,ink,(u,v,state)=>{
      let p=point(.967+.033*u,0,state,0,1.65)
      p[0]+=d*8*u*a.sx;p[1]+=((v-.5)*3*(1-u)-u*.5)*a.sy
      return p
    },{keys,group:'İfade',divisions:6})
    b.ribbon('İç köşe '+k,s.ink,(u,v,state)=>{
      const open=1-(state['blink'+k]||0)
      const p=point(u*.09,1,state,1.4*v*(1-u)*open,1.65)
      if(c.eye!==7)p[1]+=2*(1-u)*a.sy*open
      return p
    },{keys,group:'İfade',divisions:5})
    eyebrow(b,d)
  }
}
