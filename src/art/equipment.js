import {Paint,clamp,lerp,smooth,mix,lum,rand,tone,path} from './paint.js'
import {earPoint} from './ears.js'

const carbon='#1c1c27',dark='#0d0c14',metal='#777689',gold='#e5b14f',warm='#fff4d3',snow='#fffdf8'
function bolt(p,x,y,r=5,gem=false){
  p.dot('#1b1624',x-.8,y+1.7,r+1)
  p.dot(p.linear(x-r,y-r,x+r,y+r,warm,metal,snow),x,y,r)
  p.dot(gem?'#c9eaff':'#4b4044',x,y,r*.53)
  p.dot(snow,x+r*.24,y-r*.36,r*.31)
}
function tape(p,x,y,w,h,angle,cloth='#efc39c',pad='#c78065'){
  p.transform(x,y,w/112,h/36,()=>{
    const f='M-54 -15L-42 -18 55 -16 57 14 48 17 -55 16Z'
    p.use(t=>{t.translate(-1.7,3.5);p.f('#47212c',f,.55)})
    p.f(p.linear(-54,0,56,0,mix(pad,'#84625e',.44),cloth,mix(cloth,snow,.44)),f)
    p.f(pad,[-23,-17,19,-17,21,16,-23,16],.69)
    p.line(snow,[-52,-13,50,-13],1.8,.83)
    for(let d of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<3;j++)p.dot('#78383a',d*(27+i*7),j*8-7,1.3,1.3,.74)
    p.swipe(snow,-16,-6,13,-8,4,.49,.59)
    p.dust('#fffefa',f,.41,.31)
  },angle)
}
function clothPatch(p,x,y,w,h,ang,col){
  p.transform(x,y,1,1,()=>{
    p.rect('#231923',-w/2-1,-h/2+2,w,h)
    p.rect(col,-w/2,-h/2,w,h)
    p.swipe(mix(col,carbon,.56),-w/2,-h/2,w/2,-h/2,4,.99,.78)
    p.swipe(snow,-w/4,-h*.36,w/2,-h*.4,3,.72,.34)
    p.dust(snow,[-w/2,-h/2,w/2,-h/2,w/2,h/2,-w/2,h/2],.5,.36)
  },ang)
}
export function medical(b){
  const {a}=b,{eye:e,c,skin:s}=a
  if(![6,7,9,10].includes(c.mark)&&c.mask!==4)return
  const p=new Paint([304,187,413,568],b.res,717),d=c.markSide?-1:1
  if(c.mark===6)tape(p,512+d*(e.x+8),e.y+91,102,32,-d*.37)
  if(c.mark===7){
    const ceiling=e.y-34-Math.max(0,e.h-1)*12-(c.mask||c.eyewear?9:0)
    const yy=Math.min(a.by-6,ceiling-27)
    clothPatch(p,512+d*(e.x+20),yy,21,53,d*.18,'#f5eede')
    clothPatch(p,512+d*(e.x+31),yy-2,15,52,d*.39,'#fff9ef')
  }
  if(c.mark===9){
    tape(p,512+d*65,a.by-71,124,44,d*.18,'#eee9db','#eee5d8')
    p.swipe('#ae202e',512+d*64,a.by-82,512+d*67,a.by-63,6,.68)
  }
  if(c.mark===10)tape(p,512+d*28,a.mouth.y+85,83,31,d*.32)
  if(c.mask===4){
    const y=lerp(e.y,a.nose.y,.49),w=44*a.nose.bridge
    clothPatch(p,512,y,clamp(w*2,63,110),28,0,c.accent)
    p.f(mix('#201724',c.accent,.52),[490,y-13,498,y-13,499,y+14,486,y+14])
    p.swipe(snow,525,y-11,528,y+12,5,.84,.5)
  }
  b.layer('Spor bandı',p,68,75,(x,y,o)=>{
    const eyebrow=c.mark===7&&y<e.y+3
    const moved=y+(eyebrow?(8+15*smooth(33,69,e.y-y))*(o[d<0?'browL':'browR']||0):0)
    const depth=y>a.mouth.y+38&&c.beard!==1?51:eyebrow?17:7
    return a.face(x,moved,depth)
  },{keys:c.mark===7?[d<0?'browL':'browR']:[],rigJaw:true,group:'Maç hâli'})
}

function hoop(p,x,y,rx,ry,w,color=gold){
  let corona=new Path2D()
  corona.ellipse(x,y,rx,ry,0,0,6.284)
  p.line(dark,corona,w+2.2)
  p.line(p.linear(x-rx,y-ry,x+rx,y+ry,mix(dark,color,.44),color,warm,mix('#9e5131',color,.36),snow),corona,w)
  p.dot(snow,x+rx,y,1+w*.35,2+w*.84,.96)
}
export function earwear(b){
  const {a}=b,{c}=a
  if(c.jewel)for(let d of [-1,1]){
    if((c.jewelSide===1&&d===1)||(c.jewelSide===2&&d===-1))continue
    const p=new Paint([675,456,120,159],b.res*1.32),x=735,y=[1,5,11].includes(c.ears)?513:523
    if(c.jewel===1){
      bolt(p,x,y,9,true)
      p.f(snow,[x,y-15,x+2,y-2,x+15,y,x+2,y+2,x,y+16,x-2,y+2,x-15,y,x-3,y-1])
    }
    if([2,3].includes(c.jewel)){
      hoop(p,x,y+18,12,21,5.5)
      if(c.jewel===3)hoop(p,x+16,y+4,10,18,4,'#cacddd')
    }
    if(c.jewel===4){p.dot(dark,x,y,10);p.dot('#3d3e53',x+2,y-1,6);p.swipe('#a7a6b1',x+1,y-5,x+6,y-2,2,.85)}
    if(c.jewel===5){
      bolt(p,x,y,5,true);p.line(gold,[x,y,x,y+24],3)
      p.f('#f3c253',[x,y+13,x+5,y+23,x+18,y+24,x+7,y+32,x+9,y+44,x,y+37,x-11,y+43,x-8,y+31,x-17,y+24,x-5,y+22])
      p.swipe(warm,x,y+18,x+7,y+38,6,.93)
    }
    if(c.jewel===6){
      bolt(p,x,y,6);p.line('#fff7e6',[x,y+4,x+1,y+49],5)
      p.line(metal,[x-2,y+4,x-1,y+49],2)
    }
    b.layer((d<0?'Sol':'Sağ')+' küpe',p,16,17,(x,y)=>earPoint(a,d,x,y,21),{group:'Takı'})
  }
  if(c.piercing){
    const p=new Paint([383,239,334,409],b.res*1.38,79)
    const n=a.nose,x=512+n.w*.73,y=n.y-14
    if(c.piercing===1)bolt(p,x,y,6.3,true)
    if(c.piercing===2)hoop(p,x+1,y+5,12,16,4.8,'#dfe3eb')
    if(c.piercing===3)hoop(p,512,n.y+16,17,17,5,gold)
    if(c.piercing>=4){
      for(let j=0;j<(c.piercing===5?2:1);j++){
        let bx=512+a.eye.x+21+j*15
        p.line(metal,[bx,a.by-18,bx-6,a.by+17],3)
        bolt(p,bx,a.by-18,5.7)
        bolt(p,bx-6,a.by+17,5.1)
      }
    }
    b.layer('Piercing',p,48,52,(x,y,o)=>{
      let y1=y+(c.piercing>=4?(o.browR||0)*27-(o.angleR||0)*7:0)
      const q=a.face(x,y1,c.piercing<4?22:14)
      if(c.piercing===2||c.piercing===3)q[2]=Math.max(q[2],a.Z(512,n.y-14)+4)
      return q
    },{keys:c.piercing>=4?['browR','angleR']:[],group:'Takı'})
  }
}

// All eye equipment is registered to the eye and nose coordinates, never
// a preset screen coordinate. A separate side piece curves towards each ear.
function planeZ(a,x,y){
  const dx=Math.abs(x-512)
  const center=a.Z(512,a.eye.y+6,false)+23
  return Math.max(a.Z(x,y)+14,center-.00161*dx**2+3)
}
export function faceguard(b){
  const {a}=b,{c,eye:e,nose:n}=a,t=c.mask
  if(!t||t===4)return
  const main=t===1?carbon:t===2?'#edece2':t===3?c.kitColor:'#3a3542'
  const shade=mix(main,dark,.78),L=mix(main,'#a6a8b8',.48)
  const w=461,y0=e.y
  const p=new Paint([512-w*.5,e.y-102,w,n.y-e.y+157],b.res*1.25,1813)
  p.transform(512,y0,1,1,()=>{
    let edge='M-213 -29L-183 -55 -103 -78 -65 -61 0 -48 72 -63 124 -78 184 -51 213 -30 211 19 175 71 119 91 63 83 45 57 -42 57 -64 83 -119 91 -175 71 -211 24Z'
    if(t===5)edge='M-207 -14L-157 -39 -58 -34 3 -44 53 -72 149 -81 211 -33 215 38 155 92 94 98 38 58 -40 48 -89 28 -136 16 -212 24Z'
    p.clip(edge,()=>{
      p.rect(p.linear(-210,0,210,0,shade,main,L,main,mix(main,snow,.31)),-251,-220,515,513)
      p.f(shade,'M-215 -38L-108 -64 -122 -22 -23 -53 13 -61 -3 61 -133 92 -190 69Z')
      p.f(L,'M4 -46L120 -76 198 -45 90 -32 41 24Z')
      p.f(main,'M-197 24L-65 12 -35 58 -163 80Z')
      p.f(L,'M40 28L164 35 137 76 82 74Z')
      if(t===1)for(let i=-14;i<14;i++){
        p.line('#77798a',[i*18,-85,i*18+90,95],2.1,.37)
        p.line('#080911',[i*18,-85,i*18-90,95],3,.49)
      }
      p.line(shade,edge,9,.92)
      p.dust(snow,[-42,-57,198,-91,235,-12,199,61,73,52,142,-24],.36,.4)
      p.dust(dark,[-231,-87,-9,-47,-35,68,-189,91],.69,.45)
      p.swipe(snow,118,-76,198,-38,5,.95,.37)
      p.swipe(snow,139,76,196,36,4,.81,.31)
    })
    const h=n.y-e.y-17
    const w=clamp(n.w*.81,39,62)
    const flap=[-36,-38,28,-42,w,h-11,0,h+12,-w,h-7]
    p.f(main,flap)
    p.f(shade,[-36,-37,-8,-36,-13,h-6,-w,h-6])
    p.f(L,[-5,-33,22,-34,31,h-13,-3,h-9])
    p.f(shade,[-w,h-10,12,h-3,w,h-10,2,h+12])
    p.swipe(snow,18,-26,24,h-7,5,.91,.48)
    for(let d of [-1,1])p.transform(e.x*d,0,d*(e.w+21)/74,Math.max(1,e.h*.86),()=>{
      const hole='M-71 -10Q-48 -41 13 -39L60 -32Q82 -1 57 26Q40 44 -18 39Q-62 34 -71 -10Z'
      p.line(dark,hole,12);p.line(L,hole,6);p.cut(hole)
      if(!(d<0&&t===5)){
        for(let i=0;i<4;i++)p.line(shade,[i*11-12,51,i*11-20,68],5,.92,true)
      }
      bolt(p,75,-13,5)
      bolt(p,84,4,4)
    })
  })
  b.layer('Koruyucu maske',p,92,54,(x,y)=>{
    const dx=x-512,r=a.at(y),abs=Math.abs(dx)
    const xx=abs>161?512+Math.sign(dx)*(161+(r-162)*Math.sin(clamp((abs-161)/57)*1.44)):x
    const z=Math.max(a.Z(xx,y)+14,planeZ(a,xx,y)-10-smooth(129,200,abs)*102)
    return [a.X(xx,y),a.Y(y),z]
  },{group:'Aksesuar'})
}
const frames=[
  '',
  'M-69 0C-69 -79 68 -80 68 -1C68 81 -69 81 -69 0Z',
  'M-69 -40Q-67 -50 -47 -50L54 -49Q74 -48 72 -31L67 26Q65 48 43 49L-41 47Q-62 45 -65 25Z',
  'M-66 -26Q-53 -58 13 -55Q71 -56 73 -26L66 37Q52 73 10 62L-54 27Q-80 11 -66 -26Z',
  'M-73 -44Q-28 -59 77 -46L68 15Q63 49 37 49L-37 45Q-65 41 -69 16Z',
  'M-73 -28L76 -44Q65 29 28 38L-38 34Q-69 28 -73 -28Z',
  'M-74 -33Q-58 -60 17 -54L74 -32 65 21 23 47 -38 48 -65 28Z',
  'M-67 -29L-26 -56 34 -55 71 -25 65 31 25 58 -36 54 -66 26Z',
  'M-72 -11C-73 -79 68 -63 70 -16Q79 59 6 56Q-71 54 -72 -11Z'
]
export function glasses(b){
  const {a}=b,{c,eye:e}=a,k=c.eyewear
  if(!k)return
  const shade=[4,5].includes(k),wire=[3,7,8].includes(k)
  const p=new Paint([257,e.y-108,510,216],b.res*1.25,523)
  const center=clamp(e.x,89,117),sx=clamp((e.w+23)/76,.79,1.15)
  const w=wire?4.2:k===6?13:k===4?12:8.4
  const C=wire?(k===8?metal:gold):(k===6?c.accent:carbon)
  const bridge=center-65*sx
  const edge=frames[k]
  p.transform(512,e.y,1,1,()=>{
    const arch='M'+(-bridge)+' -15 Q0 -41 '+bridge+' -15'
    p.line(dark,arch,w+3);p.line(C,arch,w)
    p.swipe(mix(snow,C,.38),-bridge,-19,bridge,-21,2,.85,.12)
    if(k===3){p.line(dark,[-68,-48,68,-48],6);p.line(gold,[-68,-48,68,-48],4)}
    if(k===5)p.line(C,[-163,-39,163,-39],17)
    for(let d of [-1,1])p.transform(d*center,0,d*sx,1,()=>{
      let lens=p.linear(23,-62,17,55,'#859cb0','#202034','#1a1221')
      p.clip(edge,()=>{
        if(shade)p.rect(lens,-96,-92,192,188)
        else p.rect('#bce7ff',-96,-92,192,188,k===6?.23:.1)
        p.f('#e7f8ff',[-37,-81,-10,-70,72,15,61,27],shade?.23:.18)
        p.f('#ffffff',[4,-65,13,-63,70,-12,71,-5],.35)
        p.swipe(snow,d===1?10:4,-38,46,-21,4,.63,.16)
        if(shade)p.dust('#e0dfdc',null,.12,.44,2)
      })
      p.line(dark,edge,w+2.6)
      p.line(p.linear(-69,-49,60,38,mix(C,metal,.41),C,mix(C,dark,.67)),edge,w)
      p.line(mix(C,snow,.25),edge,1.2,.72)
      p.f(C,[62,-28,81,-27,82,-11,65,-7])
      bolt(p,72,-19,3.2)
      if(k!==1)p.swipe(snow,-16,-50,44,-48,2.1,.81,.14)
      else p.line(snow,'M-22 -55 Q34 -68 54 -36',2.2,.93)
    })
  })
  const extra=c.mask&&c.mask!==4?16:6
  // Temples are independent curved surfaces from the hinge to the ear.
  for(let d of [-1,1]){
    const arm=new Paint([0,0,135,29],b.res)
    arm.f(C,[0,2,111,6,134,20,133,27,109,16,0,20])
    arm.f(dark,[0,16,121,12,115,19,0,22])
    arm.swipe(snow,6,4,88,8,2,.89,.31)
    const x0=512+(center+71*sx)*d,y0=e.y-21,z0=planeZ(a,x0,y0)+extra
    const target=earPoint(a,d,738,398,22)
    b.grid('Sap '+(d<0?'L':'R'),arm,28,4,(u,v)=>{
      const x=lerp(a.X(x0,y0),target[0],u)+d*Math.sin(u*Math.PI)*18
      return [[x,lerp(a.Y(y0),target[1],u)+(v-.39)*28,lerp(z0,target[2],u)+Math.sin(u*Math.PI)*32]]
    },{group:'Gözlük'})
  }
  const front=b.layer('Gözlük · cam ve çerçeve',p,78,24,(x,y)=>[a.X(x,y),a.Y(y),planeZ(a,x,y)+extra+3],{group:'Gözlük',alpha:.035,order:6})
  front.blend=true
}

// Sports bands follow the outer volume of the cranium. The strip curves up
// at the ears and remains behind the hanging side locks.
export function headwear(b){
  const {a}=b,{c}=a,k=c.band
  if(!k)return
  const hat=k===6,base=c.accent,dk=mix(base,dark,.64),mid=mix(base,carbon,.23),hot=mix(base,snow,.57)
  const h=[0,13,48,34,58,66,104][k],Y=clamp(a.by-(k===1?57:68),238,309)
  const texture=new Paint([225,-19,574,165],b.res*1.2,191)
  texture.all(texture.linear(264,61,759,32,dk,mid,base,hot))
  texture.f(dk,[255,0,394,7,324,28,418,16,349,44,273,92],.48)
  texture.f(mid,[624,0,719,5,744,44,622,65,654,49,655,68,581,72],.34)
  texture.line(dk,[240,h-3,810,h-3],4)
  texture.line(hot,[220,1,805,1],4)
  if(k===3)texture.cut([212,8,809,8,809,h-8,212,h-8])
  if(k===4){
    texture.rect(c.kitColor,212,h*.2,637,h*.6)
    texture.swipe(base,487,20,543,21,5,1,.21)
    texture.f(base,[492,42,502,18,515,18,504,42,521,42,538,30,515,30])
  }
  if(k===5){
    for(let i=-9;i<10;i++)texture.f(c.kitColor,[380+i*38,-7,396+i*38,-7,355+i*38,74,339+i*38,74])
    texture.rect(base,463,8,98,51)
    texture.f(dark,[484,49,499,17,546,17,541,26,508,26,505,31,533,31,527,40,500,40,496,49])
  }
  if(hat){
    for(let i=245;i<793;i+=8)texture.line(dk,[i,0,i+4,107],2,.48)
    texture.rect(dk,456,26,114,51)
    texture.f('#fff4e2',[479,67,496,34,555,34,548,44,509,44,506,50,541,50,535,59,501,59,498,67])
  }
  texture.dust('#17121c',null,.24,.38)
  texture.dust(hot,null,.4,.54)
  texture.swipe(snow,700,h*.2,749,h*.4,7,.82,.32)
  const tight=[5,19,20,21,31,39,45,54].includes(c.hair)
  const strand=[7,33,36,43].includes(c.hair)
  let radius=(y)=>a.at(y)+(hat?26:strand?17:tight?3.4:7)
  b.grid(hat?'Bere · kıvrım':'Saç bandı',texture,98,10,(u,v)=>{
    const t=(u-.5)*Math.PI*1.22,y=Y+(v-.51)*h-31*Math.sin(t)**2
    const q=Math.sin(t),wrap=hat||!tight?0:smooth(.73,1,Math.abs(q))
    const r=lerp(radius(y),a.at(y)+(tight?1.9:4),wrap)
    const f=512+r*q
    const z=(a.at(y,2)+lerp(tight&&!hat?12:48,9,wrap))*Math.sign(Math.cos(t))*Math.sqrt(Math.max(0,1-Math.abs(q)**2.9))
    return [[a.X(f,y),a.Y(y),z],texture.uv(f,h*v)]
  },{group:'Başlık'})
  if(hat){
    const p=new Paint([221,-82,584,465],b.res)
    p.all(p.linear(261,83,746,232,dk,mid,base,hot))
    p.f(dk,'M280 39L509 1 405 127 426 42 367 160 298 254Z',.61)
    p.f(mid,'M477 -18L666 140 599 22 727 196 744 243 634 280Z',.37)
    for(let j=0;j<67;j++){
      const x=229+j*8.4
      p.line(dk,'M512 5 Q'+x+' 40 '+x+' 340',3,.28)
      p.line(hot,'M512 5 Q'+(x+4)+' 36 '+(x+4)+' 340',1.6,.41)
    }
    p.dust(dark,null,.31,.54,2);p.dust(snow,null,.37,.42)
    b.grid('Bere',p,98,32,(u,v)=>{
      let phi=(u-.5)*Math.PI*2,t=v*1.64,cy=Y-28
      let x=512+Math.sin(phi)*247*Math.sin(t),y=cy-(cy-22)*Math.cos(t)
      let z=254*Math.cos(phi)*Math.sin(t)
      return [[512+(x-512)*a.sx,a.Y(y),z],p.uv(x,y)]
    },{group:'Başlık'})
  }
}
export function neckgear(b){
  const {a}=b,{c,neckW:n}=a,k=c.neckwear
  if(!k)return
  const p=new Paint([188,572,648,530],b.res,219)
  if(k===3||k===4){
    const gold=k===3?'#f5c753':'#c4c9d1',shade=k===3?'#674027':'#4c434a'
    for(let i=0;i<43;i++){
      let t=i/42,x=512+(t*2-1)*(n-3),y=901-104*(t*2-1)**2
      p.transform(x,y,(n+14)/162,1,()=>{
        hoop(p,0,0,7,i%2?2.2:3.9,3.1,gold)
      },-Math.atan((t*2-1)*1.16))
    }
    p.dot(shade,512,921,12,15);p.dot(gold,512,920,10,13);p.dot(warm,516,913,3,4,.95)
    p.f(shade,[504,920,512,914,519,920,512,928],.73)
    b.layer('Zincir',p,56,31,(x,y)=>[x,y,Math.max(155+(y-812)*.3-(x-512)**2*.0018,191+(y-892)*.34-(x-512)**2*.00126)+Math.max(0,n-146)],{parent:'body',group:'Takı'})
    return
  }
  const main=k===1?c.accent:c.kitColor,trim=k===1?c.kitColor:c.trim,L=mix(main,snow,.49),dk=mix(main,dark,.73),shade=mix(main,carbon,.36)
  const silhouette=k===1?'M313 696Q470 737 714 684L724 783 713 800 743 864 651 926 568 947 485 954 387 916 288 859 312 796 303 766Z':
    k===2?'M287 763L441 806 723 727 759 762 742 826 786 865 715 924 728 1095H613L583 959 437 958 423 1096H307L342 925 249 883 284 832Z':
    'M345 771L709 763 726 865Q511 1038 305 864Z'
  p.clip(silhouette,()=>{
    p.all(p.linear(282,753,719,777,dk,shade,main,L))
    if(k===2){
      for(let j=0;j<8;j++)p.line(trim,[219,744+j*77,771,1017+j*77],36,.91)
      for(let j=0;j<6;j++)p.line(trim,[309,861+j*69,729,696+j*69],22,.89)
    }
    if(k===5)for(let x=265;x<765;x+=7)p.line(dk,[x,711,x+(x-512)*.19,1011],2,.52)
    p.f(dk,'M273 722Q452 832 693 750L554 819 592 816 514 852 659 842Q462 914 282 822Z',.62)
    p.f(shade,'M261 849Q512 934 712 816L633 878 714 875 668 1048 554 936 470 933 313 865Z',.71)
    p.f(L,'M382 734Q574 777 719 711L695 736 719 720 654 781 682 752 598 772Z',.59)
    p.swipe(L,461,825,303,757,11,.62,.16)
    p.swipe(shade,654,786,412,857,11,.59,.09)
    p.swipe(L,713,825,561,901,9,.74,.06)
    p.swipe(L,621,841,492,878,6,.74,.42)
    p.dust(dark,null,.34,.63)
    p.dust(snow,null,.27,.37,2)
    p.line(dk,silhouette,9)
    p.line(L,silhouette,3)
    if(k===1){
      p.f(trim,[614,857,627,830,669,819,663,832,635,840,633,844,659,839,651,848,629,854,626,861])
      p.swipe(snow,721,755,732,842,6,.88,.46)
    }
  })
  b.layer('Boyun aksesuarı',p,58,34,(x,y)=>{
    const dx=(x-512)*(n+69)/215
    // Below the jaw the fabric must sit in front of the neck and behind
    // the beard. Fold the upper edge down for longer lower faces.
    const offset=clamp(a.Y(722)-(k===1?685:729),0,k===1?127:74)
    const yy=y+offset*(1-smooth(704,960,y))
    const collarDepth=211+Math.max(0,n-146)+.38*(yy-890)-dx*dx*.001
    const topDepth=clamp(n-17,111,162)-dx*dx*.00131
    let z=lerp(topDepth,collarDepth,smooth(755,881,yy))
    if([2,4].includes(c.collar))z=Math.max(z,193+(yy-892)*.34-dx*dx*.00126+Math.max(0,n-146))
    return [512+dx,yy,z]
  },{parent:'body',group:'Boyun'})
}

function bead(p,x,y,r,d=.8){
  p.transform(x,y,r*.11,r*.11,()=>{
    p.f('#482334','M1 -28Q12 -6 11 0Q13 13 0 13Q-18 9 1 -28Z',.48*d)
    p.f('#badbff','M1 -29Q10 -8 9 0Q10 10 0 10Q-13 8 1 -29Z',.38*d)
    p.f('#ffffff','M0 -17Q-10 3 -2 7Q-6 2 0 -17Z',.99*d)
    p.dot('#ffffff',3,3,4.2,2.66,d,-.62);p.dot('#ffffff',5,-7,1.55,4,d,-.28)
  })
}
export function exertion(b){
  const {a}=b,{c,eye:e}=a
  if(c.sweat){
    const p=new Paint([303,185,422,422],b.res*1.15,446)
    const spots=[[673,309,8],[356,457,6],[579,258,4],[405,288,8],[655,481,9],[531,528,6],[686,377,6],[451,247,4],[351,334,9],[386,526,5],[626,237,8],[556,330,5],[607,492,4]]
    const n=Math.ceil(c.sweat/100*spots.length)
    for(let j=0;j<n;j++)bead(p,...spots[j],.93)
    for(let i=0;i<n*3;i++){
      const x=354+p.r()*316,y=232+p.r()*283
      if(Math.abs(y-e.y)>43)p.dot('#fff8ee',x,y,.8+p.r()*1.7,1+p.r()*1.9,.39+p.r()*.46)
    }
    const drop=b.layer('Ter',p,73,62,(x,y,o)=>{
      const dy=(o.dew||0)*(4+3*Math.cos((x+y)/81))
      return a.face(x,y+dy,9)
    },{keys:['dew'],group:'Maç hâli',order:2,alpha:.018})
    drop.blend=true
  }
  const p=new Paint([291,e.y-21,444,265],b.res*1.21,2387)
  for(let d of [-1,1]){
    const x=512+d*(e.x+e.w*.51)
    p.transform(x,e.y,d,1,()=>{
      const h=d>0?144:111
      p.f('#cdedff','M-23 13Q-6 11 25 6Q6 11 8 36L5 '+h+' -3 '+h+' -2 37Q2 16 -23 13Z',.51)
      p.f('#fffefa','M-22 12Q-4 12 23 6Q19 11 1 16Q9 43 0 '+(h-9)+'L3 36 -1 15Z',.88)
      p.swipe('#ffffff',6,24,4,h-4,2.4,.84,.24)
      p.dot('#fafcff',2,32,3,4,.86)
      bead(p,1,h+3,9,1)
    })
  }
  const q=b.layer('Gözyaşı',p,44,38,(x,y,o)=>{
    const k=smooth(e.y+15,e.y+147,y)
    const yy=y+k*(o.dew||0)*13
    return a.face(x,yy,11+k*20,false)
  },{group:'İfade',keys:['dew'],order:3,alpha:.023})
  q.blend=true
  if(!c.tears)q.visibility='cry'
  else q.fixedPresence=c.tears/100
}

