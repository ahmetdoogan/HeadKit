import {clamp,mix,lerp,lum,smooth,tone} from './paint.js'

// A painted lock uses its own Bézier spine, asymmetric cut ends and
// independently directed highlight/shadow planes.
export function lock(p,a,curve,width,style='sweep',bias=0){
  const H=a.hair,r=p.r
  const [x0,y0,x1,y1,x2,y2,x3,y3]=curve
  const flux=clamp((x0+x2+x3-840)/1330+bias)
  const dye=a.c.dye*.01
  const root=mix(H.ink,H.base,flux),deep=mix(H.ink,H.dusk,flux)
  const mid=mix(H.dusk,H.clay,clamp(flux*.86+bias*.3))
  const ends=mix(mid,H.tip,dye*.89)
  const sun=mix(mix(H.mid,H.fire,flux),H.tipLight,dye*.65)
  const glint=mix(sun,H.glint,clamp((flux-.65)*1.32))
  const edge=style==='cut'?.15:style==='curve'?.045:.012
  const maxT=style==='curl'?1.21:1
  function point(t,u){
    const v=1-t
    const x=x0*v**3+3*x1*t*v*v+3*x2*t*t*v+x3*t**3
    const y=y0*v**3+3*y1*t*v*v+3*y2*t*t*v+y3*t**3
    const dx=(x1-x0)*v*v+2*(x2-x1)*v*t+(x3-x2)*t*t
    const dy=(y1-y0)*v*v+2*(y2-y1)*v*t+(y3-y2)*t*t
    const span=style==='curl'?.4+.6*Math.cos((t-.31)*Math.PI):style==='sweep'?.34+.73*Math.cos((t-.36)*2.93):.22+.78*Math.cos((t-.46)*3.14)
    const w=width*.5*Math.max(edge,span)*u/(Math.hypot(dx,dy)||1)
    return [x-dy*w,y+dx*w]
  }
  function lobe(c,t0,t1,start,end,v,w,alpha=1,n=7){
    let points=[]
    for(let i=0;i<=n;i++)points.push(...point(lerp(t0,t1,i/n),lerp(start,end,i/n)))
    for(let i=n;i>=0;i--)points.push(...point(lerp(t0,t1,i/n),lerp(v,w,i/n)))
    p.f(c,points,alpha)
  }
  const grad=p.linear(x0,y0,x3,y3,root,mid,ends)
  lobe(grad,0,1,-1,-1,1,1,1,13)
  lobe(deep,.02,.98,.43,.5,.99,1,.86)
  lobe(root,.1,.58,-.2,.8,.46,.82,.6)
  lobe(sun,.23,.88,-.82,-.87,-.31,-.77,.53)
  lobe(sun,.34,.63,-.42,-.81,.33,-.54,.34)
  lobe(glint,.51,.83,-.87,-.92,-.13,-.66,.57)
  if(dye>.11)lobe(mix(H.tip,H.glint,.19),.58,.99,-.86,-1,.36,.51,dye*.91)
  for(let j=0;j<4;j++){
    const v=r()*1.85-1,t=.21+r()*.48
    lobe(j%2?root:glint,t,Math.min(.98,t+.14+r()*.26),v,v-.32,v+.03+r()*.12,v-.29,.42+r()*.4,3)
  }
  if(width>42||r()>.54){
    const u=.3+r()*.22,V=r()-.55,T=u+r()*.21+.08
    const from=point(u,V),to=point(T,V-.23)
    p.swipe(r()>.52?sun:deep,...from,...to,width*.125,.53,.07,5)
  }
  if(flux>.87)lobe(H.glint,.43,.998,-1,-1,-.89,.22,.77)
}
function glossy(p,a,hull,fn,opt={}){
  const H=a.hair,dx=opt.flip?1:0
  const grad=p.linear(259,242,752,86,H.ink,H.dusk,H.base,H.clay,H.sun)
  p.clip(hull,()=>{
    p.all(grad)
    p.f(H.dark,'M233 356L290 81 354 137 440 24 374 219 511 160 469 222 389 266 297 363Z',.66)
    p.f(H.mid,'M294 234L470 50 602 35 481 107 644 53 698 193 533 240 501 166 556 118 395 198Z',.5)
    p.f(H.sun,'M528 45L741 23 733 260 686 210 708 273 631 130 581 153 626 78Z',.71)
    p.dust(H.clay,'M232 35L577 3 435 82 296 302Z',.63,.69)
    p.dust(H.ink,'M212 225L427 79 396 222 327 286 291 462Z',.65,.5)
    fn()
    p.dust(H.base,'M374 61L530 36 680 86 583 162 634 254 339 262Z',.52,.47)
    p.dust(H.dark,'M293 93L462 53 421 136 490 115 398 193 504 261 348 295 242 173Z',.61,.43)
    p.dust(H.fire,'M330 127L496 19 594 59 454 128 479 87 338 186Z',.48,.61)
    p.dust(H.ink,'M237 130L415 137 529 231 442 272 369 210 304 385Z',.61,.42)
    p.dust(H.fire,'M525 8L828 91 725 284 569 260 693 182 625 191Z',.59,.59)
    p.dust(H.sun,'M285 53L685 41 649 157 469 119 314 212Z',.48,.3)
    p.clip('M441 -96L863 -110 850 339 729 302 678 149 593 68 449 37Z',()=>p.line(H.glint,hull,12,.91))
    p.clip('M599 -37L808 52 749 280 725 165 669 96Z',()=>{p.line(H.fire,hull,23,.36);p.line(H.glint,hull,3.4,.93)})
    p.f(mix(H.ink,H.base,.25),'M183 274L287 -74 545 -66 486 37 457 28 381 73 270 220 278 309 250 387Z',.62)
  })
  p.dust(H.ink,null,.12,.51,2)
}
export function quiff(p,a,type){
  const H=a.hair,r=p.r
  const top=type===2
  const hull=top?'M298 295L282 234Q266 147 347 103Q368 78 459 63Q577 48 644 31L623 53 663 46 645 62Q723 66 736 158L716 251 695 276 642 183Q579 230 500 217L438 213Q348 192 298 295Z':
    'M282 271Q252 163 295 148Q283 102 338 97Q362 45 437 74Q475 24 532 53Q591 21 632 64Q692 39 715 114Q768 119 744 198Q755 262 709 285L674 214 651 198 648 224 600 203Q545 179 480 222L430 239Q369 209 328 254L293 312Z'
  glossy(p,a,hull,()=>{
    if(top){
      for(let i=0;i<12;i++){
        const x=298+18*i
        lock(p,a,[x,241+r()*42,x-15,152-r()*52,x+44,109-i*5,x+120+r()*47,48+r()*42],54+r()*41,'curve')
      }
      for(let i=0;i<5;i++)lock(p,a,[740-i*9,248+i*9,728-i*7,147,694-i*21,67,663-i*14,48],55-i*3,'cut',.07)
      for(let i=0;i<8;i++){
        const x=353+29*i
        lock(p,a,[x,209+i%3*11,x+84,157,x+100,112,x+120+r()*33,48+r()*11],66-i*2,'sweep',.11)
      }
      p.swipe(H.ink,656,126,639,194,6,.86,.17)
      p.swipe(H.ink,380,198,422,81,12,.54,.11)
      p.swipe(H.fire,548,162,616,76,11,.91,.09)
      p.swipe(H.sun,522,161,578,107,6,.84,.06)
      p.swipe(H.glint,671,70,711,155,7,.86,.23)
    }else{
      for(let i=0;i<6;i++)lock(p,a,[296+i*12,327,279,187-i*9,276+i*37,127-i*9,404+i*37,74],68,'sweep',-.12)
      for(let j=0;j<3;j++)for(let i=0;i<7;i++){
        const x=309+i*58+j*20,y=107+j*52+r()*39
        lock(p,a,[x-15,y+34,x-86,y-39,x+49,y-146,x+82,y-29],104-r()*27,'curve',.01+.05*j)
      }
      for(let i=0;i<4;i++){
        const x=376+i*83,y=183+r()*59
        lock(p,a,[x-23,y-15,x+88,y-89,x+107,y+52,x+31,y-7],46+r()*24,'curl')
      }
    }
  })
  if(top){
    lock(p,a,[471,204,518,153,615,144,642,19],48,'curve',.15)
    lock(p,a,[487,198,579,202,654,91,654,48],19,'curve',.14)
    p.f(H.dark,'M325 142Q322 102 445 64Q330 107 325 142Z')
    p.f(H.clay,'M410 105Q483 49 639 26Q491 60 410 105Z')
    p.f(H.glint,'M632 70Q702 36 735 154Q711 38 632 70Z')
    p.f(H.glint,'M715 159Q742 183 724 241Q751 190 715 159Z')
  }else{
    lock(p,a,[354,213,363,311,542,195,545,255],59,'sweep',-.11)
    lock(p,a,[500,174,537,154,552,241,497,242],38,'curve',.09)
    p.f(H.glint,'M684 87Q759 66 747 173Q745 72 684 87Z')
    p.f(H.dark,'M283 210Q243 173 313 111Q232 168 283 210Z')
  }
}
export function spikes(p,a,type){
  const H=a.hair,r=p.r
  const narrow=type===12,fringe=type===13,fwd=type===15
  const hull=narrow?'M372 238L356 153 394 161 426 64 465 80 474 21 501 62 561 8 566 63 607 39 645 125 663 185 615 231 541 214 507 251 487 228 407 227Z':
    fringe?'M279 271L283 157 301 164 323 108 340 116 373 80 389 99 449 68 467 80 535 59 531 71 590 66 635 97 665 93 694 137 716 148 747 254 715 296 702 257 682 259 691 284 655 257 644 268 623 251 548 259 555 281 497 264 511 274 422 261 414 276 362 255 348 284 306 277 301 303Z':
    'M282 274L253 174 298 207 282 128 310 144 331 78 356 110 398 72 427 92 451 47 490 60 523 39 561 57 628 43 625 68 683 78 669 97 728 118 721 150 752 192 732 272 691 209 657 244 641 213 549 228 539 216 485 237 461 218 383 210 345 231 306 281Z'
  glossy(p,a,hull,()=>{
    for(let j=0;j<4;j++)for(let i=0;i<(narrow?6:10);i++){
      let x=(narrow?409:308)+i*(narrow?40:43)
      let y=(narrow?171:144)+j*31+r()*16
      let f=(x-512)/218
      const dx=fringe?11:22+f*90+r()*26,dy=(fringe?-80:106)+r()*34
      lock(p,a,[x,y,x,y-dy*.36,x+dx*.35,y-dy*.85,x+dx,y-dy],40+r()*37,'cut',r()*.25-.09)
    }
  })
  const count=narrow?9:14
  for(let i=0;i<count;i++){
    const x=(narrow?388:299)+i*(narrow?31:32),dx=((x-512)/220)
    const y=112+Math.abs(dx)*100+r()*23,tx=x+dx*34+(r()-.42)*101,ty=y-88-r()*45
    if(fringe)lock(p,a,[x,177,x-11,220,x-8,257,x-33+r()*64,278+r()*24],32+r()*34,'sweep')
    else lock(p,a,[x-dx*36,y+22,x,y-44,x+dx*19,y-59,tx,Math.max(7,ty)],31+r()*54,'curve',r()*.2)
  }
  if(fwd)for(let i=0;i<10;i++){
    const x=354+33*i,y=130+r()*54
    lock(p,a,[x+49,y,x+65,y+44,x+52,y+93,x-33+r()*33,y+115+r()*54],45+r()*47,'curve',.08)
  }
  p.dust(H.ink,null,.28,.47)
  p.dust(H.fire,null,.28,.56)
}
export function curtain(p,a,type){
  const H=a.hair,r=p.r,q=type===17||type===16,wide=type===18
  const hull=q?'M281 286Q267 185 308 137L328 140Q325 115 363 94L395 94Q401 68 451 61Q492 44 525 55L562 52 575 59Q666 62 696 110Q758 161 739 275L713 329 676 237Q665 188 599 206L534 228 505 237 479 218 427 207Q387 188 365 220L327 261 300 335Z':
    'M279 393Q230 308 271 231Q262 129 333 111Q383 49 441 61Q496 41 516 85Q534 41 607 66Q719 90 735 181Q759 230 749 260Q784 335 724 409L697 321 669 257 632 215 550 197 519 170 499 194 381 244 353 316 322 375Z'
  glossy(p,a,hull,()=>{
    if(q){
      for(let i=0;i<19;i++){
        const x=283+i*25,f=(x-512)/230,y=231+Math.abs(f)**3*141
        lock(p,a,[x,y,x+f*11,y-119,512+201*f,72,506+77*f,47+r()*16],43+r()*33,'sweep',i%3*.053-.03)
      }
      p.f(H.ink,'M370 228L508 64 395 207 484 148 441 210Z',.29)
    }else for(let side of [-1,1]){
      for(let i=0;i<9;i++)lock(p,a,[517+side*4,74+i*8,512+side*(195-i*11),-12+i*16,512+side*204,197+i*7,512+side*(256-i*7),305+i*9],111-i*4,'sweep',-.04)
      for(let i=0;i<6;i++){
        const t=side*(119+i*11)
        lock(p,a,[521+side*7,106+i*9,512+t*.48,137+i*13,512+t,168+i*4,512+side*(224-i*9),288+i*21],65-i*5,'curve',.03)
      }
    }
  })
  if(!q){
    lock(p,a,[502,145,489,232,364,202,353,344],63,'sweep',-.06)
    lock(p,a,[545,147,581,266,698,214,686,315],58,'curve',.11)
    p.f(H.glint,'M572 56Q679 47 711 124Q669 60 572 56Z')
    p.f(H.dark,'M451 60Q341 32 280 172Q343 42 451 60Z')
  }
  if(wide||type===23)for(const side of [-1,1]){
    for(let i=0;i<4;i++)lock(p,a,[512+side*192,212+i*19,512+side*298,284,512+side*151,395+i*10,512+side*(245+i*9),451+i*12],59-i*8,'curve',-.05)
  }
  if(type===16)p.swipe(a.c.accent,505,50,605,69,10,.82,.83)
  p.dust(H.ink,null,.27,.43)
  p.dust(H.sun,null,.24,.5,1,-.48)
}
