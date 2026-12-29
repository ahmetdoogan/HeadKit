import {clamp,mix,lerp,smooth,rand} from './paint.js'
import {lock} from './locks.js'

// Coils use angular nests of strokes. Density, lift, curl radius and
// hairline change with the cut. The strand seed is stable while animating.
export function curl(p,a,x,y,s,spin,light,shape=0){
  const h=a.hair,r=p.r,t=a.c.dye/100,glow=clamp(light),gloss=clamp(light-.28)
  const sh=mix(h.ink,h.dusk,glow),mid=mix(mix(h.dark,h.mid,glow*.77),h.tip,t*.86)
  const lit=mix(mix(h.dusk,h.sun,glow**1.3),h.tipLight,t*.84)
  const hi=mix(h.clay,h.glint,clamp((light-.27)*1.03))
  p.transform(x,y,s*.01*(spin<0?-1:1),s*.01,()=>{
    p.f(sh,shape?'M-82 50 Q-129 -28 -59 -75 Q12 -122 79 -50L66 -45 114 -12 96 48 76 36 Q47 86 0 90L15 73 -42 98 -81 67Z':
      'M-76 69 Q-146 10 -84 -48L-88 -64 -51 -62Q-36 -117 14 -86Q81 -112 83 -45Q121 -20 95 40L105 54 74 58Q52 112 -9 74Q-53 110 -76 69Z')
    p.f(mid,'M-89 29Q-113 -60 -51 -51L-59 -26 Q-53 -82 2 -83 L-9 -69Q67 -95 79 -21L92 -25 88 17 78 11Q50 74 5 58L21 46Q-45 80 -60 13L-56 51Z')
    p.f(sh,'M-61 52Q-79 -26 -26 -32L-39 -8Q10 -44 42 -4L33 -22Q97 9 24 42Q42 4 2 5Q-47 0 -27 51L-40 49 -20 74Z',.87)
    p.f(lit,'M-80 16Q-95 -43 -31 -48L-28 -32Q22 -96 67 -51L32 -57 41 -48Q5 -53 -34 -21L-42 -31Z',.94)
    p.f(lit,'M-19 58Q33 85 69 39L29 54 37 45Z',.72)
    p.f(hi,'M-23 -68Q15 -100 62 -65L17 -74 27 -67 11 -71Z',gloss)
    if(shape){
      p.f(sh,'M-17 -54Q62 -82 72 -14L85 -22 62 29 55 9Q17 42 4 24Q60 18 44 -18Q28 -50 -17 -54Z',.8)
      p.f(hi,'M6 -72L58 -52 32 -63 54 -27 22 -49Z',gloss*.89)
    }
    if(s>24){
      p.swipe(hi,-62,-23,-21,-54,10,.57,.17,5)
      p.swipe(lit,16,-42,57,-30,8,.77,.3,4)
    }
  },Math.abs(spin))
}
export function curls(p,a,cut){
  const h=a.hair,r=p.r
  const full=cut===7,short=cut===6,wave=cut===9
  const w=full?256:short?201:wave?219:197,ht=full?123:short?67:wave?99:88,cy=full?164:short?153:wave?157:139
  const radius=full?34:short?11:wave?39:25
  const cx=512,cap='M289 273Q266 126 369 97Q537 22 675 126Q754 173 721 272L665 217Q519 199 353 227Z'
  p.f(h.dark,cap)
  p.dot(p.linear(259,260,746,118,h.ink,h.dusk,h.mid),cx,cy,w+8,ht+7)
  const n=Math.ceil(2*Math.PI*w/(radius*1.04))
  for(let i=0;i<n;i++){
    const f=i/n*Math.PI*2,dx=Math.cos(f),dy=Math.sin(f)
    const x=cx+dx*w,y=cy+ht*dy
    if(y>cy&&Math.abs(dx)>.7)continue
    const size=radius*(r()*.44+.72)
    const light=.66+dx*.51-dy*.21
    curl(p,a,x,y,size,(r()-.5)*2.5,light,Math.round(r()))
    if(r()>.45){
      p.transform(x,y,size/100,size/100,()=>{
        p.line(light>1?h.glint:h.dark,'M-87 24Q-102 -90 -33 -82Q17 -148 69 -100Q101 -84 87 -47',3+r()*3,.86,true)
      },f+Math.PI/2)
    }
  }
  const nRow=Math.ceil(ht*2/(radius*1.13))
  for(let i=0;i<=nRow;i++){
    const dy=lerp(-.88,.98,i/nRow),rx=w*Math.sqrt(1-dy*dy)
    const nx=Math.ceil(rx*2/(radius*1.17))
    for(let j=0;j<=nx;j++){
      let dx=(j/nx*2-1)*rx
      let x=cx+dx+(r()-.5)*radius,y=cy+dy*ht+(r()-.5)*radius
      const light=.51+dx/w*.43-dy*.21+r()*.27
      curl(p,a,x,y,radius*(r()*.49+.84),r()*2-1,light,Math.round(r()))
    }
  }
  for(let side of [-1,1]){
    const count=full?7:short?2:wave?5:3
    for(let i=0;i<count;i++){
      const u=i/count
      let x=512+side*(w-4-u*(full?24:11)),y=cy+29+u*(full?139:wave?120:71)
      curl(p,a,x,y,radius*(.7+r()*.5),r()*.51-1,.52+side*.47,1)
    }
    if(full)for(let i=0;i<8;i++){
      const u=i/8
      curl(p,a,512+side*(232-u*65),229+u*59,31+r()*8,r()-.58,.47+side*.32,Math.round(r()))
    }
  }
  if(wave){
    const strands=[[654,167,710,208,647,310,608,260],[513,160,451,192,576,293,486,312],[507,238,396,338,337,236,427,212],[356,152,271,205,295,286,340,281],[622,170,604,242,534,263,564,304]]
    for(let i=0;i<strands.length;i++)lock(p,a,strands[i],49+r()*17,'curl')
  }
  p.dust(h.ink,null,.57,.56)
  p.dust(h.clay,null,.55,.45)
  p.dust(h.ink,null,.33,.33)
  p.dust(h.fire,null,.22,.48,2)
  p.use(t=>{
    t.globalCompositeOperation='source-atop'
    p.f(h.fire,[567,-44,841,-24,805,372,744,298,740,192,700,131,719,149,681,83,584,47],.31)
    for(let i=0;i<23;i++){
      const x=625+r()*142,y=60+(x-627)**2*.0065+r()*29
      p.swipe(i%3?h.fire:h.glint,x,y,x+8+r()*12,y+8+r()*21,6+r()*13,.86,.12,6)
    }
  })
}
export function braid(p,a,points,w,dye=0,twist=false){
  const h=a.hair,r=p.r
  const [x0,y0,x1,y1,x2,y2,x3,y3]=points
  const coord=t=>{
    let v=1-t
    return [v**3*x0+3*t*v*v*x1+3*t*t*v*x2+t**3*x3,v**3*y0+3*t*v*v*y1+3*t*t*v*y2+t**3*y3]
  }
  let count=Math.max(6,Math.ceil((Math.hypot(x3-x0,y3-y0)+85)/(w*.55)))
  const dx=(x3-x0)/(count-1)
  let path='M'+x0+' '+y0+'C'+points.slice(2).join(' ')
  p.line(h.ink,path,w,.94,true)
  p.line(h.dusk,path,w*.87,.99,true)
  for(let i=0;i<count;i++){
    const t=i/(count-1),[x,y]=coord(t),[before,prev]=coord(t-.01)
    const light=clamp(.28+(x-350)/656+r()*.17)
    const c=mix(mix(h.dark,h.mid,light),h.tip,dye*smooth(.43,.83,t))
    const L=mix(h.mid,h.fire,clamp((light-.4)*1.4))
    const width=w*(1-.17*t)
    p.transform(x,y,(i%2?-1:1)*width/64,width/64,()=>{
      p.f(c,twist?'M-27 -7L-17 -21 14 -25 28 -6 23 28 9 36 -28 21Z':'M-26 -31Q13 -18 28 -1L20 29 -7 34Q-38 7 -26 -31Z')
      p.f(h.ink,twist?'M-25 29L-14 -20 3 -27 -4 2 2 24Z':'M-26 -26L7 0 25 15 0 9 -8 25 -27 8Z',.45)
      p.f(L,twist?'M6 -7L16 -21 21 7 11 29Z':'M-17 -21L14 -7 25 5 11 2Z',.85)
      if(light>.9)p.swipe(h.glint,23,-15,22,16,4,.86,.32,4)
    },Math.atan2(y-prev,x-before)-Math.PI*.5)
  }
  if(twist){
    p.dot(mix(h.dusk,h.tip,dye),x3,y3,w*.42,w*.46)
    p.swipe(h.mid,x3-w*.29,y3,x3+w*.3,y3+w*.32,3,.73,.4,4)
  }
}
export function braids(p,a,cut){
  const H=a.hair,r=p.r
  const path='M291 302Q268 113 415 77Q533 29 667 108Q751 169 730 294L651 211Q516 190 352 229Z'
  p.f(H.dark,path)
  if(cut===8){
    p.f(mix(H.base,a.skin.half,.72),path)
    for(let i=-5;i<=5;i++){
      const x=512+i*34.4,dx=i*i*2.2
      const u=512+i*18,v=72+i*i*1.96
      braid(p,a,[u,v,x+i*6,84,x+i*9,134,x+4,190+dx],30-i*i*.07,a.c.dye*.01)
      p.line(i>3?H.fire:H.ink,'M'+(u+9)+' '+v+' Q'+(x+25+i*10)+' 111 '+(x+14)+' '+(188+dx),2,.79)
    }
  }else{
    const count=cut===22?15:13
    for(let k=0;k<2;k++)for(let i=0;i<count;i++){
      let dx=i/(count-1)*2-1,drift=(r()-.5)*71
      const tx=512+dx*193+drift*.45,ty=92+dx*dx*69+k*52+r()*42
      let yend=(cut===22?222:260)+r()*(cut===22?45:58)+dx*dx*29
      if(Math.abs(dx)>.83&&cut===10)yend+=37
      if(!k)yend-=44
      const size=(cut===22?18:27)+r()*13
      const xend=tx+drift*.36+dx*9
      braid(p,a,[tx-dx*71,ty,tx+dx*48,ty-94+k*17,tx+drift,yend-70,xend,yend],size,a.c.dye*.01,cut===10)
      if(i%5===1&&k===1){
        const col=p.linear(xend-size/2,0,xend+size/2,0,'#976737','#fff4bc','#be7e30')
        p.line(col,[xend-size*.42,yend-14,xend+size*.45,yend-11],13,.96)
        p.line('#fff8cb',[xend-size*.25,yend-17,xend+size*.46,yend-14],1.5,.94)
      }
    }
  }
  p.dust(H.ink,null,.52,.42)
  p.dust(H.clay,null,.42,.53)
  p.dust(H.glint,null,.14,.44,2)
}
