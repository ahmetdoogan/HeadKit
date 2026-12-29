import {Paint,clamp,lerp,mix,lum,rand,smooth,tone} from './paint.js'

function planes(p,a){
  const {skin:s,c}=a
  // Main wash. The sparse diagonal shapes are intentional changes of plane.
  p.all(p.linear(290,412,743,386,s.shadow,[.09,s.half],[.19,s.mid],[.56,s.base],[.9,s.base],s.light))
  p.f(s.half,'M272 217Q345 109 441 80L372 159 406 136 327 313 340 408 321 469 286 488Z',.32)
  p.dust(s.half,'M292 76L543 45 386 183 470 131 365 281 291 319Z',.48,.67)
  p.swipe(s.light,599,121,652,163,18,.58,.17)
  p.dust(s.sun,'M573 63L733 118 737 260 612 148 634 196 571 126Z',.52,.68)
  p.f(s.mid,'M361 320L484 224 529 257 555 350 506 380 444 346Z',.45)
  p.f(s.light,'M454 300L669 126 700 310 678 351 633 285 617 315Z',.24)
  p.f(s.rose,'M268 288L361 185 333 346 340 429 303 502Z',.4)
  p.f(s.shadow,'M294 379L340 401 322 443 367 485 420 661 320 625Z')
  p.f(s.half,'M323 449L364 486 409 636 349 569Z')
  p.f(s.mid,'M321 442L343 401 410 445 380 486Z',.7)
  p.f(s.base,'M326 438L346 406 388 436 432 448 377 493Z')
  p.f(s.light,'M364 463L440 426 421 468 393 487Z',.27)
  p.f(s.rose,'M345 399L413 432 396 420Z',.9)
  p.f(s.mid,'M373 488L461 411 480 391 485 541 433 557 396 620Z',.82)
  p.f(s.mid,'M553 418L629 486 675 429 632 611 573 519Z',.84)
  p.f(s.flush,'M672 466L718 428 692 543 627 623Z',.72)
  p.f(s.rose,'M666 486L716 435 696 482 682 476 658 552Z',.58)
  p.f(s.light,'M624 477L678 408 707 431 669 468Z',.62)
  p.f(s.half,'M337 555L445 625 578 668 588 714 474 797 366 732Z',.31)
  p.f(s.mid,'M416 633L491 650 565 652 607 630 570 705 474 725Z',.75)
  p.pigment(s.rose,'M295 264L371 330 349 420 361 412 329 454 365 475 343 538 293 505Z',.44)
  p.dust(s.deep,'M270 382L323 387 362 502 397 537 404 640 293 662Z',.34,.72)
  p.dust(s.half,'M312 443L357 402 407 461 385 488 333 459Z',.28,.24)
  p.dust(s.light,'M342 393L361 409 356 457 408 495 373 493 321 464Z',.46,.66)
  p.dust(s.shadow,'M355 402L393 424 369 420 421 453 371 441Z',.35,.45)
  p.dust(s.shadow,'M383 579L467 483 483 521 432 576 408 620Z',.26,.5)
  p.dust(s.light,'M352 510L418 568 492 534 458 611 471 684 414 683Z',.44,.66)
  p.dust(s.rose,'M539 417L627 480 682 438 618 534 590 537Z',.38,.49)
  p.dust(s.light,'M549 500L656 433 638 590 699 522 601 632Z',.41,.6)
  p.dust(s.deep,'M585 485L635 533 612 567 574 542Z',.12,.41)
  p.dust(s.light,'M491 646L596 657 575 709 455 725Z',.38,.49)
  p.dust(s.rose,'M354 560L398 619 477 553 472 585 412 665Z',.38,.52)
  p.dust(s.base,'M634 521L668 486 707 449 658 558 608 602Z',.63,.57)
  p.swipe(s.ink,341,467,325,521,3,.51,.13)
  p.swipe(s.ink,345,473,328,531,2,.45,.13)
  p.swipe(s.ink,348,478,334,519,4,.31,.12)
  p.swipe(s.light,366,484,392,568,5,.75,.06)
  p.swipe(s.half,372,488,393,563,2,.6,.06)
  p.swipe(s.shadow,687,462,676,509,5,.5,.07)
  p.swipe(s.shadow,681,468,669,505,3,.4,.07)
  p.swipe(s.shadow,696,457,682,505,3,.58,.05)
  p.swipe(s.white,659,467,710,430,8,.9,.28)
  p.swipe(s.white,662,475,693,450,5,.86,.33)
  p.swipe(s.white,655,462,689,438,3,.88,.11)
  p.swipe(s.white,676,461,705,440,3,.65,.07)
  p.dust(s.white,'M653 465L701 429 717 430 666 477Z',.62,.3)
  p.dust(s.base,'M646 456L693 428 716 431 677 477 651 493Z',.69,.26)
  p.dust(s.light,'M326 247L398 374 470 290 559 217 497 354 503 415 425 370Z',.28,.72)
  p.swipe(s.white,530,365,526,381,6,.87,.72)
  p.swipe(s.white,525,367,522,379,2,.73,.4)
  // Reflected light along the temple, and thin flecks across the shadow terminator.
  p.f(s.sun,'M697 140L765 139 762 482 705 449 719 375 698 393 725 317 701 336Z',.65)
  p.dust(s.white,'M686 184L745 135 733 403 685 374 719 291 702 306Z',.91,.58)
  p.swipe(s.white,742,301,718,396,11,.97,.52)
  p.swipe(s.white,730,329,715,392,6,.7,.68)
  if(c.age>24){
    const t=(c.age-24)/76
    for(let i=0;i<3;i++){
      const y=306-i*19
      p.f(s.shadow,'M427 '+y+' Q495 '+(y-6)+' 532 '+y+' Q565 '+(y+3)+' 613 '+(y-6)+' Q535 '+(y+8)+' 500 '+(y+2)+'Z',t*.59)
      p.swipe(s.light,480,y+4,535,y+5,2,t*.47)
    }
    for(let d of [-1,1]){
      const x=512+d*72,y=a.nose.y-15
      p.swipe(s.half,x,y,x+d*22,y+56,4,t*.76)
      p.swipe(s.light,x+d*5,y,x+d*22,y+47,6,t*.57)
      p.swipe(s.shadow,x+d*19,y+35,x+d*26,y+90,3,t*.33)
    }
  }
}
function skinMarks(p,a){
  const {skin:s,c}=a,d=c.skinDetail,r=p.r
  if(d===1||d===5)for(let i=0;i<(d===1?141:61);i++){
    let x=512+(r()-.5)*374,y=a.eye.y+53+r()*50-22*Math.abs(x-512)/184
    if(d===5)y=a.eye.y+38+r()*110
    if(Math.abs(x-512)<51)y-=15
    const sz=(.65+r()*2.1)*(d===5?1.49:1)
    p.dot(i%3?s.shadow:s.deep,x,y,sz,sz*(.5+r()*.57),r()*.45+.12,r()*3)
  }
  if(d===2){p.dot(s.deep,650,a.eye.y+48,5,4.3,.95);p.dot(s.ink,648,a.eye.y+48,2,2,.59);p.dot(s.shadow,408,577,2.6,2.7,.85)}
  if(d===3||c.redness||d===4){
    let a=(d===3?.38:d===4?.3:0)+c.redness/161
    const red=mix(s.mid,'#cd2131',.6)
    for(const x of [376,644]){
      p.transform(x,484,1,.63,()=>p.dot(p.radial(0,0,94,red,red+'00'),0,0,94,94,a))
    }
    if(d===4)p.f(mix(s.mid,'#c86e35',.3),'M280 304L395 311 513 334 650 311 737 258 714 378 646 342 534 384 318 355Z',.42)
  }
  if(d===6){
    p.swipe(s.shadow,414,a.mouth.y-4,421,a.mouth.y+12,5,.79)
    p.swipe(s.shadow,609,a.mouth.y-7,602,a.mouth.y+9,5,.79)
  }
  if(d===7)p.f(s.half,'M506 689Q517 677 525 688Q513 684 514 703Z')
  if(d===8){
    p.f(s.sun,'M294 354Q329 362 347 339C364 331 368 356 387 347Q418 343 413 366C414 386 442 389 428 416Q410 429 401 423C368 405 386 447 358 443Q340 472 326 453L290 479Z',.58)
    p.dot(s.sun,391,449,7,5,.54)
    p.dot(s.sun,410,438,3,5,.67)
    p.dot(s.sun,417,452,9,8,.57)
    p.f(s.sun,'M692 568C671 587 638 561 622 589C620 631 581 606 569 665L656 682Z',.73)
  }
}
function sockets(p,a){
  const {skin:s,c,eye:e}=a
  for(const side of [-1,1]){
    const left=side<0
    const x=512+side*e.x
    p.transform(x,e.y,side*e.w/53,1,()=>{
      p.f(left?s.half:s.rose,'M-68 -37Q-65 -55 -30 -52L38 -45 66 -31 49 -8 62 -2 10 -9 -19 7 -58 3 -67 0Z',left?.96:.74)
      p.f(left?s.shadow:s.half,'M-49 -36Q-12 -44 47 -35L71 -20 43 -31 -23 -29 -63 1 -66 -10Z',.83)
      p.f(left?s.flush:s.mid,'M-66 2Q-50 -28 -16 -29Q29 -34 52 -16L68 -3 29 8 -20 4Z')
      p.f(s.base,'M-52 1Q-25 -33 24 -23L50 -15 59 5Z',left?.32:.7)
      p.f(s.flush,'M-56 8Q-12 44 25 24Q46 21 60 4Q33 12 -18 3Z',left?1:.64)
      p.f(s.rose,'M-53 7Q-28 36 16 29Q-27 34 -54 17Z',left?.61:.49)
      p.dust(s.shadow,'M-69 -32L-17 -39 -44 -15 -29 0 -55 9 -68 4Z',.39,.4)
      p.dust(s.light,'M-57 -34L60 -25 67 -6 28 -19 -15 -17Z',.4,.38)
      p.dust(s.half,'M-54 8L15 16 41 10 24 23 -4 30 -39 24Z',.28,.45)
      p.swipe(s.half,56,6,76,20,3,.42,.12)
      p.swipe(s.half,54,9,70,23,2,.39,.16)
      if(c.age>27){
        const z=(c.age-27)/73
        p.swipe(s.deep,56,5,85,-2,2,z*.69)
        p.swipe(s.deep,53,8,83,16,1.8,z*.79)
        p.swipe(s.rose,-26,28,23,32,3,z*.94)
        p.swipe(s.light,-24,30,18,35,2,z*.92)
      }
    },-side*e.tilt/114)
  }
}
function bridge(p,a){
  const {skin:s,nose:n,c,eye:e}=a
  const h=n.y-e.y+21,w=n.w/54
  const ink=s.ink,dx=n.bend,k=clamp(n.bridge/w,.69,1.38)
  // Nose. Coordinates are relative to the bridge. Width, height, planes
  // and the actual depth field in shape.js are controlled separately.
  p.transform(512,e.y-21,w,h/171,()=>{
    const t=n.tip*171/h
    const round=[3,5,6,8,12,15,16,17,18].includes(c.nose)
    const s1=-36*k+dx,s2=-20*k+dx,s3=39*k+dx
    p.f(s.half,[-65,61,-32,-18,s2,12,-20,158,-45,174,-56,167,-36,107,-32,34])
    p.f(s.shadow,[s1,32,-34,-12,s2,2,-19,161,-40,171,-35,97])
    p.f(s.flush,[s2,0,s3*.23,12,40,158,0,176,-20,160])
    p.f(s.mid,[11,39,41,-7,33,17,64,77,41,63,53,164,34,162,8,172],.8)
    p.f(s.flush,[s1,37,-35,117,-51,172,-39,164,-26,155,-37,161],.6)
    p.f(s.rose,[-40,44,-88,97,-74,81,-36,13],.5)
    p.f(s.rose,[38,47,93,101,66,64,50,43],.44)
    p.dust(s.half,[-35,48,-88,101,-38,69,-49,80,-11,31],.4,.47)
    p.dust(s.base,[-48,-14,14,21,-12,46,11,59,-27,45,-33,117],.35,.36)
    p.dust(s.light,[19,13,36,35,61,75,46,74,55,156,0,160],.36,.64)
    p.dust(s.rose,[44,59,89,98,49,81,40,128],.42,.38)
    const svgTip=round?'M-54 171 Q-45 155 -22 158 Q-1 '+(172+t)+' 26 158 Q47 155 54 171 Q5 '+(202+t)+' -54 171Z':'M-54 171L-41 163 -20 159Q-2 '+(175+t)+' 21 161L34 158 51 162 54 170 34 181 10 '+(184+t*.5)+' -10 '+(184+t*.5)+' -41 178Z'
    p.f(s.shadow,svgTip)
    p.f(s.half,[-48,172,-27,164,-15,172,4,181,-12,183,-43,178],.64)
    p.f(s.deep,[19,178,38,165,54,169,32,182,15,183],.66)
    p.f(s.ink,round?'M-35 116Q-34 134 -46 149Q-62 168 -39 177L-15 184Q-64 179 -54 161Z':'M-35 116L-51 170 -13 185 -55 173Z')
    p.f(s.ink,round?'M40 113Q45 140 53 153Q67 177 18 184Q60 172 49 155Z':'M40 113L53 169 25 183 57 171Z')
    p.f(mix(s.ink,'#1c080e',.48),'M-41 169Q-32 162 -25 169L-14 178 -29 176Z')
    p.f(mix(s.ink,'#1c080e',.48),'M14 179L26 170Q36 165 44 170L36 175 26 177Z')
    p.line(s.ink,[-14,178,-3,181+t*.4,7,181+t*.4,17,177],1.6,.92)
    p.f(s.mid,[-11,156,10,134,29,148,18,159,-1,166],.55)
    p.swipe(s.white,16+dx*.64,25,20,116,5,.83,.32)
    p.swipe(s.light,20+dx*.8,41,25,126,3,.79,.16)
    p.swipe(s.white,18,145+t*.4,3,152+t*.4,3,.97,.47)
    p.swipe(s.white,18,140+t*.4,6,149+t*.4,2,.98,.42)
    p.f(s.white,'M1 '+(150+t*.4)+'Q11 '+(154+t*.4)+' 24 '+(143+t*.4)+'Q14 '+(157+t*.4)+' 1 '+(150+t*.4))
    if([2,9,13,14].includes(c.nose)){
      p.swipe(s.light,24+dx,47,18+dx,65,6,.71)
      p.f(s.shadow,[s2,-3,s2+2,65,s2-7,83,s2-2,108,-14,155,-22,148,s1,93,s1+6,48])
      p.swipe(s.sun,14+dx,51,24+dx,88,8,.67,.19)
    }
    if([3,8,11,15,16,18].includes(c.nose)){
      p.f(s.half,'M-54 163Q-46 141 -27 148L-7 156 -28 154 -52 172Z')
      p.f(s.half,'M18 158Q45 141 53 167Q41 157 18 158Z')
      p.f(s.light,'M-26 134Q4 104 30 145Q0 136 -26 157Z',.69)
      p.f(s.ink,'M-49 172Q-37 156 -19 175L-33 170 -45 174ZM17 177Q34 154 47 170L33 168Z')
      p.swipe(s.white,38,150,44,154,3,.8,.55)
    }
    if([12,17,5].includes(c.nose)){
      p.f(s.rose,'M-29 159Q-7 139 25 161L10 174 -8 172Z',.7)
      p.swipe(s.sun,6,134,-15,141,6,.74,.18)
      p.line(s.deep,'M-23 156Q-5 166 21 155',1.6,.82)
    }
    if([7,13,14].includes(c.nose))p.f(s.deep,'M-24 164Q5 189 23 164L7 189 -7 189Z',.83)
  })
}
function skinFX(p,a){
  const {skin:s,c}=a,r=rand(1925)
  if(c.dirt){
    const f=c.dirt/100
    for(let [x,y,q] of [[373,492,-.32],[637,567,.36],[437,274,-.9],[574,701,.2]]){
      p.transform(x,y,1,1,()=>{
        p.dust('#553021',[-47,-23,32,-8,56,7,42,24,15,16,-39,31],f*.87,.55)
        for(let i=0;i<38;i++)p.dot('#331c15',r()*109-55,r()*71-35,.3+r()**3*3,.6+r()*1.8,f*r()*.76)
        p.swipe('#6c3a21',-22,-4,53,9,16,.54*f,.14)
      },q)
    }
  }
  if(c.paint)for(let side of [-1,1]){
    p.transform(512+side*a.eye.x,a.eye.y+43,side,1,()=>{
      const dark='#291d26',f=c.kitColor,t=c.trim
      if(c.paint===1)p.swipe(dark,-20,0,46,1,16,.98,.64)
      if(c.paint===2||c.paint===4){p.swipe(f,-13,8,55,-4,9,1,.78);p.swipe(t,-11,16,52,5,8,1,.74)}
      if(c.paint===4)p.swipe(f,-11,23,51,13,8,1,.73)
      if(c.paint===3)p.swipe(f,10,0,30,66,17,1,.36)
      if(c.paint===5)for(let i=0;i<3;i++)p.swipe(i%2?t:f,-7+i*16,7,-15+i*16,48,9,1,.58)
    })
  }
  const x=512+(c.markSide?-1:1)*a.eye.x
  p.transform(x,a.eye.y,c.markSide?-1:1,1,()=>{
    const scar=(x,y,x2,y2,w)=>{
      p.swipe(s.white,x+1,y,x2+2,y2,w+1,.63,.17)
      p.swipe(mix(s.shadow,'#af3634',.2),x,y,x2,y2,w,.92,.16)
      p.swipe(s.deep,x,y,x2-2,y2,w*.24,.83,.19)
    }
    if(c.mark===1){scar(43,-115,22,-34,6);scar(21,-27,15,-8,4);scar(7,18,2,45,4)}
    if(c.mark===2)scar(63,26,2,126,8)
    if(c.mark===3)scar(-a.eye.x-35,120,-a.eye.x+28,85,5)
    if(c.mark===4){
      scar(-19,-112,46,-126,8)
      for(let i=0;i<7;i++)p.line(s.ink,[-13+i*8,-116-i*1.7,-10+i*8,-106-i*1.7],2.5)
    }
    if(c.mark===5)for(let i=0;i<3;i++)scar(27+i*10,38+i*8,-2+i*9,87+i*7,3)
    if(c.mark===8){
      p.dot(p.radial(6,16,58,'#45152ab6','#43214200'),6,16,58,49,.92)
      p.dust('#592034',[-41,5,36,3,52,32,5,53,-36,35],.29,.45)
    }
    if(c.mark===11){
      scar(34,54,-8,98,5);p.f('#96252c','M17 67L10 114 12 74Z',.91);p.dot('#861f2a',10,111,2,4,.87)
    }
  })
}
export function skull(b){
  const a=b.a,p=new Paint([276,48,472,744],b.res,3881)
  planes(p,a);sockets(p,a);skinMarks(p,a);bridge(p,a);skinFX(p,a)
  const s=a.skin
  p.dust(s.rose,'M390 419L493 389 459 510 384 555Z',.25,.62)
  p.dust(s.shadow,'M651 459L679 425 660 544 598 604 629 515Z',.32,.68)
  p.dust(s.light,'M331 458L412 480 446 528 412 594 366 524Z',.44,.58)
  p.dust(s.ink,null,.075,.61,2)
  p.dust(s.white,null,.045,.52,2)
  // Narrow line of reflected light follows the actual spherical edge.
  let outer=[],inner=[]
  for(let y=88;y<764;y+=2){
    let x=512+a.at(y)
    outer.push(x+4,y)
    inner.unshift(x-((y<391?1.8:y<621?.67:.95)+p.r()*.73),y)
  }
  p.f(s.white,[...outer,...inner],.79)
  // The back of the cranium has its own paint strip. A mirrored temple
  // would stretch the narrow highlight and the nose across the rear hemisphere.
  p.rect(p.linear(277,48,290,48,s.shadow,s.half,s.base),276,48,10,744)
  const distantSkin=x=>281+(x-512)*.014
  b.grid('Baş · ten',p,184,144,(u,v)=>{
    const t=(u-.5)*Math.PI*2,y=63+v*713,x=512+a.at(y)*Math.sin(t)
    const front=Math.cos(t)>=0
    let z=front?a.Z(x,y):a.at(y,4)+a.at(y,3)*Math.cos(t)
    return [[a.X(x,y),a.Y(y),z],p.uv(front?x:(distantSkin(x)),y)]
  },{rigJaw:true,solid:true})
}

