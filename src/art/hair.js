import {Paint,mix,lerp,clamp,smooth,lum} from './paint.js'
import {spline} from './shape.js'
import {quiff,curtain,spikes,lock} from './locks.js'
import {curls,braids} from './coils.js'
import {extraBack,extraCrown} from './cuts.js'
import {parted} from './fringe.js'
const cap=[[0,100,77],[54,124,100],[84,162,134],[130,207,176],[173,227,206],[229,239,225],[277,240,226],[326,233,219],[370,225,211],[418,216,199],[475,210,200],[542,199,188]]
export function hair(b){
  const a=b.a,{c,hair:H}=a
  if(c.hair===20||c.band===6)return
  behind(b);extraBack(b)
  if(c.hair>1)scalp(b)
  const p=new Paint([164,-68,696,595],b.res,131771)
  if(c.hair<=1){
    if(c.hair===1)p.transform(1024,0,-1,1,()=>parted(p,a,true))
    else parted(p,a)
  }
  if([2,3].includes(c.hair))quiff(p,a,c.hair)
  if([4,6,7,9].includes(c.hair))curls(p,a,c.hair)
  if([8,10,22].includes(c.hair))braids(p,a,c.hair)
  if([11,12,13,15].includes(c.hair))spikes(p,a,c.hair)
  if([14,16,17,18,23].includes(c.hair))curtain(p,a,c.hair)
  if(c.hair>=24)extraCrown(p,a)
  if(c.hair<=1&&c.dye){p.use(t=>{t.globalCompositeOperation='source-atop';p.all(p.linear(316,396,605,81,H.tip,H.tip+'95',H.tip+'06'),c.dye*.0093)})}
  const reach=a.hairSize<0&&c.hair>=22&&![45,54].includes(c.hair)?a.hairSize*.56:a.hairSize
  const xp=(x,y)=>512+(x-512)*(1+reach*.042*smooth(395,150,y))
  const yp=y=>y-reach*40*smooth(390,98,y)
  if(![5,19,21,31,39].includes(c.hair))b.layer('Saç · ön bukleler',p,84,62,(x,y)=>{
    const xx=xp(x,y),yy=yp(y)
    if(c.hair===45||c.hair===54){
      const t=y+(yy-y)*.19,r=Math.max(3,a.at(t)),width=r+2+smooth(116,247,t)*3
      const rel=clamp((xx-512)/(r+17),-1,1)
      const fx=512+Math.sin(rel*1.35)*width
      return [a.X(fx,t),a.Y(t),a.Z(fx,t,false)+6.5]
    }
    const r=spline(cap,y,1),z=spline(cap,y,2)*a.arc(x-512,r)
    const inner=a.Z(xx,yy,false)
    const height=Math.max(0,z,inner+9)+smooth(396,220,y)*8
    if(c.band>0&&c.band<6&&![0,1,13,14,16,17,18,29,37,43,48].includes(c.hair)){
      // Compress shorter locks into the elastic across the temples.
      const rad=a.at(yy)
      const side=clamp(Math.abs(xx-512)/rad)
      const line=clamp(a.by-(c.band===1?57:68),238,309)-31*side*side
      const leash=smooth(-27,3,[0,10,26,19,32,36][c.band]-Math.abs(yy-line))
      const limit=512+Math.sign(xx-512)*Math.min(rad,Math.abs(xx-512))
      return [lerp(a.X(xx,y),a.X(limit,yy),leash),a.Y(yy),lerp(height,a.Z(limit,yy,false)+4,leash)]
    }
    return [a.X(xx,y),a.Y(yy),height]
  },{group:'Saç'})

  if(c.hair<=1){
    const base=new Paint([250,12,524,465],b.res*.76,715)
    const under=()=>{base.f(base.linear(285,228,747,215,H.dark,H.dusk,H.base,H.mid),
      'M267 445L212 -15 799 -16 783 441 729 408 720 308 692 311 683 176Q599 269 461 319L326 383 314 414 311 444Z')
      base.dust(H.ink,null,.72,.46)
      base.dust(H.clay,null,.47,.6)
      base.f(H.dark,[291,230,372,133,335,263,315,369])
      base.swipe(H.mid,301,320,342,152,8,.54,.15)
    }
    if(c.hair===1)base.transform(1024,0,-1,1,under);else under()
    b.grid('Saç · dip',base,92,56,(u,v)=>{
      const t=(u-.5)*Math.PI,y=63+v*366,r=a.at(y),x=512+r*Math.sin(t),m=1+reach*.03*smooth(410,210,y)
      return [[512+(a.X(x,y)-512)*m+Math.sin(t)*5,a.Y(y-Math.max(0,reach)*24*smooth(390,110,y)),a.Z(x,y,false)+5*Math.cos(t)],base.uv(x,y)]
    },{group:'Saç'})
  }
  stripe(b)
  const back=new Paint([234,27,556,433],b.res*.78)
  back.all(back.linear(278,300,747,266,H.ink,H.dusk,H.base))
  if([2,4,5,6,8,9,10,11,12,13,19,21,22].includes(c.hair))back.all(back.linear(512,188,512,426,H.dark+'00',H.dusk,hairTone(a)))
  back.dust(H.clay,null,.43,.55)
  back.dust(H.ink,null,.37,.35,2)
  b.grid('Saç · ense',back,54,37,(u,v)=>{
    const y=65+v*(349+21*a.p('side')),z=a.at(y,3)+7
    const edge=(.22+.167*smooth(184,342,y)) *Math.PI
    const t=edge+(2*Math.PI-2*edge)*u
    const x=512+(a.at(y)+(c.hair===21?1:5+reach*2))*Math.sin(t)
    const yy=y-Math.max(0,reach)*24*smooth(393,100,y)
    const cz=Math.cos(t)>0?a.Z(512+a.at(y)*Math.sin(t),y,false)+2.2:a.at(y,4)+z*Math.cos(t)
    return [[a.X(x,y),a.Y(yy),cz],back.uv(x,y)]
  },{group:'Saç'})
}

function scalp(b){
  const {a}=b,{c,hair:H,skin:S}=a,style=c.hair
  const buzz=[5,19,21,31,39].includes(style),stubble=style===21,fade=[2,4,5,6,8,9,10,11,12,13,19,22].includes(style)
  const t=new Paint([252,26,520,458],b.res,645)
  const taper=H.ink
  const hline=style===54?'M212 14H817L730 345 691 289 676 138 653 83 601 53 485 41 389 85 347 177 318 315 285 349Z':
    style===45?'M213 17H815L756 304 707 292 651 155 583 94 508 136 443 105 355 184 306 339Z':
    style===39?'M211 8H811L758 349 695 275 629 189 562 205 510 240 457 205 389 197 336 279 282 348Z':
    style===31?'M218 -24L790 -24 731 372 692 328 649 234 392 235 332 326 295 367Z':
    style===49||style===34||style===12?'M218 -33L802 -33 735 274 700 241 652 175 610 179 556 194 513 226 466 193 410 178 372 168 328 266 293 274Z':
    style===17||style===16?'M218 -33L802 -33 732 350 700 294Q684 205 628 195L510 219 449 194 363 218 316 302 291 364Z':
    style===14||style===18?'M218 -33L802 -33 732 362 676 251 630 210 546 160 514 151 438 192 368 237 301 368Z':
    style===19?'M217 -43L810 -43 738 234 707 201 668 175 644 173 389 173 355 187 319 213 296 242Z':
    style===21?'M250 0H771L738 297 706 303Q671 166 620 205Q512 251 408 205Q353 177 332 276L284 316Z':
    'M244 -40L790 -40 751 368 695 293 675 236 648 207Q512 216 387 207L354 229 325 298 282 344Z'
  const g=t.linear(258,240,752,88,H.ink,H.dark,H.base,H.mid)
  if(fade||buzz){
    t.f(t.linear(0,221,0,393,H.dusk,mix(H.dusk,S.shadow,.53),S.half,hairTone(a)), 'M283 103L759 118 718 440 700 369 685 261 635 204 386 201 350 242 322 383 305 443Z')
    t.dust(S.base,null,.55,.52)
    t.dust(H.ink,null,.62,.49,2)
    t.dust(S.light,null,.29,.49,2)
  }
  t.clip(hline,()=>{
    t.all(g)
    if(stubble)t.all(S.rose,.79)
    if(style===19)t.f(mix(S.half,H.ink,.39),'M262 119L368 110 336 210 308 296 258 300ZM717 110L754 100 738 289 698 199Z')
    t.f(H.ink,'M290 166L383 67 338 210 358 171 308 302Z',.43)
    t.f(H.mid,'M504 16L708 71 772 277 683 120 614 97 644 131 552 88Z',.49)
    t.dust(H.mid,null,.64,.53)
    t.dust(S.base,null,stubble?.66:.31,.35)
    if(c.dye>0){
      t.f(H.tip,'M293 172Q302 246 394 211Q485 176 646 224Q725 216 762 173L790 -47 290 -47Z',buzz||fade?.82:.21)
      t.dust(H.fire,null,.52,.51)
    }
    t.dust(H.ink,null,.52,.39,2)
    t.dust(H.clay,null,.26,.53,2)
    if(style===31){
      for(let j=0;j<17;j++){
        const y=54+j*16
        t.line(H.dark,'M275 '+y+' Q515 '+(y+122-j*6)+' 763 '+(y-17),9,.62)
        t.line(H.sun,'M275 '+(y-5)+' Q515 '+(y+113-j*6)+' 763 '+(y-31),3.5,.51)
      }
    }
    if(buzz){
      for(let i=0;i<545;i++){
        let x=284+t.r()*459,y=65+t.r()*206
        t.line(i%3?H.ink:H.sun,[x,y,x+1+t.r()*3,y-3-t.r()*3],.5+t.r()*1.4,t.r()*.54)
      }
    }
    t.line(H.glint,'M527 58Q642 65 691 137',7,.93)
    t.swipe(H.sun,692,137,713,191,4,.66,.07)
    t.swipe(H.fire,662,120,711,220,9,.82,.43)
  })
  if(!fade&&!buzz&&!([25,27,31,32,34,38,45,49,52,54,55].includes(style))){
    for(let d of [-1,1])t.transform(512,0,d,1,()=>{
      t.f(d<0?H.dark:H.base,[227,182,216,395,197,436,185,305,169,211])
      t.swipe(H.dusk,190,311,216,414,9,.66,.21)
    })
  }
  const lift=buzz?(stubble?1:7+a.hairSize*5):4
  b.grid('Saç · dip',t,100,56,(u,v)=>{
    const phi=(u-.5)*Math.PI,y=63+v*(368+25*a.p('side')),x=512+a.at(y)*Math.sin(phi)
    const amount=lift*smooth(427,97,y)
    return [[a.X(x,y)+(1.8+amount*.58)*Math.sin(phi),a.Y(y-amount),a.Z(x,y,false)+(4+amount)*Math.cos(phi)],t.uv(x,y-24*a.p('side')*smooth(235,408,y))]
  },{group:'Saç'})
}
function hairTone(a){return mix(a.skin.half,a.hair.dusk,.26)}
function stripe(b){
  const {a}=b,{c,hair:H,skin:S}=a
  if(!c.hairDesign||c.hair===20)return
  const p=new Paint([670,214,95,175],b.res)
  const count=[0,1,2,1,2,3][c.hairDesign]
  for(let j=0;j<count;j++){
    const y=282+j*21
    let d=[686,y+28,740,y-17,743,y-8,690,y+32]
    if(c.hairDesign===3)d=[683,306,729,241,714,283,736,273,692,352,704,308]
    if(c.hairDesign===4)d='M689 '+(y+45)+' Q712 '+(y+7)+' 745 '+y+'Q714 '+(y+19)+' 689 '+(y+50)+'Z'
    p.f(mix(S.light,H.mid,.24),d)
    p.line(S.sun,d,1.5,.88)
  }
  const d=c.hair===1?-1:1
  b.grid('Saç · çizgi',p,31,18,(u,v)=>{
    const y=214+175*v,t=1+u*.57,x=512+(a.at(y)-.75)*Math.sin(t),xx=512+d*(x-512)
    const off=[5,19,21].includes(c.hair)?13:9
    return [[a.X(xx,y)+d*4,a.Y(y),a.Z(xx,y,false)+off],p.uv(x,y)]
  },{group:'Saç'})
}
function behind(b){
  const {a}=b,{c,hair:H}=a
  if(![16,18,23].includes(c.hair))return
  const p=new Paint([191,-56,642,848],b.res*.93,177)
  if(c.hair===16){
    p.transform(658,97,1.07,.8,()=>{
      p.dot(H.ink,0,0,95,86)
      for(let j=0;j<9;j++)lock(p,a,[-76,68,-135+j*13,-69,11+j*8,-134,76,-3+j*12],34,'sweep',.63)
      p.f(H.glint,'M-40 -76 Q80 -112 94 24 Q88 -95 -40 -76Z')
      p.swipe(H.fire,55,-63,84,-11,8,.84,.35)
    },.18)
  }else{
    const l=c.hair===18
    p.f(H.dark,'M322 235L708 150 751 471 747 573 611 709 406 709 281 569Z')
    for(let d of [-1,1])for(let j=0;j<9;j++){
      const x=512+d*(156+j*11),bias=d<0?-.19:.05
      let y=l?690+p.r()*87:527+p.r()*116
      lock(p,a,[512+d*(115+j*11),201,x+d*86,315,x-d*75,511,x+d*42,y],96-p.r()*43,'sweep',bias)
      lock(p,a,[x,386,x+d*85,493,x-d*66,y-97,x+d*67,y-53],82-j*4,'curve',bias)
    }
  }
  p.dust(H.ink,null,.66,.46);p.dust(H.sun,null,.47,.35)
  b.layer('Saç · arka tutamlar',p,54,68,(x,y)=>{
    let xx=512+(x-512)*(1+a.hairSize*.08)
    return [512+(xx-512)*a.sx,a.Y(y-.08*a.hairSize*(400-y)),-107+(x-512)**2*.00078+Math.sin(y*.03)*6]
  },{group:'Saç'})
}

