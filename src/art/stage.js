import {Paint,mix,clamp,lum,lerp,rand,smooth,tone} from './paint.js'
// Custom condensed shirt numerals, 440 by 660. The four is also the wall graphic.
const glyphs=[
  'M9 70L80 0 360 0 431 70 431 590 360 660 80 660 9 590ZM132 112L132 548 308 548 308 112Z',
  'M44 94L197 0 303 0 303 552 408 552 408 660 44 660 44 552 174 552 174 148 44 217Z',
  'M6 65L74 0 362 0 429 65 429 299 136 518 136 548 430 548 430 660 8 660 8 462 297 238 297 110 136 110 136 191 6 191Z',
  'M7 62L71 0 367 0 433 66 433 270 370 328 433 382 433 592 362 660 70 660 7 603 7 480 136 480 136 549 301 549 301 380 124 380 124 271 301 271 301 110 136 110 136 171 7 171Z',
  'M244 0L360 0 360 421 433 421 433 524 360 524 360 658 229 658 229 524 0 524 0 409ZM232 182L111 421 232 421Z',
  'M14 0H427V111H142V237H367L431 303V594L365 660H77L9 597V476H140V549H300V346H14Z',
  'M12 64L77 0H373L429 62V176H298V111H142V246H374L429 311V594L366 660H78L12 594ZM142 354V549H298V354Z',
  'M5 0H434V117L209 660H76L290 110H5Z',
  'M10 64L75 0H362L429 64V262L363 325 429 380V596L366 660H77L10 596V380L74 325 10 265ZM137 111V269H301V111ZM137 379V549H301V379Z',
  'M10 66L77 0H363L429 64V595L365 660H78L10 596V481H141V549H298V412H78L10 347ZM141 111V302H298V111Z'
]
function sign(p,x,y,n,scale,fill,alpha,dirty){
  const g=glyphs[n]
  p.transform(x,y,scale,scale,()=>{
    p.f(fill,g,alpha,'evenodd')
    if(dirty)p.clip(g,()=>p.dust('#41101e',null,.33,.79),'evenodd')
  })
}
export function backdrop(b){
  const {c}=b,style=c.backdrop
  const k=c.bgColor,bright=mix(k,'#ffffff',.48),dark=mix(k,'#0a050f',.66),deep=mix(k,'#0a0208',.85)
  const box=[-432,-348,1888,1720],res=Math.min(1.25,b.res),p=new Paint(box,res,4556),w=.53
  const g=new Paint(box,Math.min(res,w),824)
  g.all(k)
  if(style===0){
    g.all(g.linear(0,-35,0,1100,mix(k,'#3b020c',.66),[.18,k],[.61,mix(k,dark,.17)],dark))
    g.all(g.radial(206,341,540,mix(k,'#ff2145',.31),k+'00'))
    g.all(g.radial(980,860,698,deep,dark+'00'))
    g.all(g.radial(151,1040,361,deep,k+'00'),.77)
    g.all(g.radial(323,711,330,mix(k,'#f22337',.17),k+'00'))
    g.all(g.radial(885,47,561,bright,k+'00'))
    g.dust('#110910',null,.39,1.77)
    g.dust(mix(k,'#ffdf9d',.31),null,.25,.86)
  }
  if(style===1){
    g.all(g.linear(0,-123,0,1077,dark,mix(k,deep,.41),deep))
    for(let j=0;j<7;j++)g.line(mix(k,bright,.62),[512-520-j*85,-60,302-j*51,440,34-j*83,1148],24,.44)
    for(let j=0;j<7;j++)g.line(mix(k,bright,.62),[512+520+j*85,-60,722+j*51,440,978+j*83,1148],24,.44)
    for(let q of [-1,1])g.all(g.radial(512+q*372,207,332,bright,k+'00'),.77)
    g.dust(deep,null,.24,.68)
  }
  if(style===2){
    g.all(g.linear(0,-152,0,1086,deep,dark,k,deep))
    for(let s of [-1,1])for(let i=0;i<12;i++)for(let j=0;j<4;j++){
      let x=512+s*(345+i*36),y=197+j*34-i*6
      g.dot('#fff9e8',x,y,12,14,.58+g.r()*.42)
    }
    for(let s of [-1,1])g.all(g.radial(512+s*413,207,404,'#ffe6d5',bright+'00'),.6)
    for(let i=0;i<380;i++)g.dot(i%4?'#fff6e7':bright,g.r()*1868-400,550+g.r()*388,4+g.r()*15,5+g.r()*13,g.r()*.44)
  }
  if(style===3)g.all(g.radial(643,332,939,mix(k,'#fff6ed',.4),k,dark))
  if(style===4){
    g.all('#f0e5cf')
    g.f(k,'M-450 1145L1566 -118 1580 457 -429 1556Z')
    g.dust('#724f3b',null,.21,.6)
    g.dust('#ffedbc',null,.46,.5)
  }
  if(c.showNumber){
    const q=String(c.number)
    const single=q.length===1
    const fill=style===4?dark:'#fff4dd'
    const strength=style===0?.91:style===3?.26:style===5?.19:.51
    if(single)sign(g,56,124,c.number,1,fill,strength,style===0)
    else{
      sign(g,-6,140,+q[0],.96,fill,strength*.81,style===0)
      sign(g,617,140,+q[1],.96,fill,strength*.81,style===0)
    }
  }
  if(style===0){
    for(let x of [-227,76,493,947,1253]){
      g.rect(g.linear(x-18,0,x+26,0,deep+'00',deep+'af',deep+'00'),x-18,-400,43,1800)
      g.rect('#120714',x-4,-380,8,1858,.79)
      g.rect(bright,x+5,-380,5,1858,.19)
    }
    g.all(g.radial(962,85,528,'#ffcbc7',bright+'00'),.4)
    g.all(g.radial(827,150,556,bright+'83',bright+'00'),.42)
    g.all(g.linear(0,-280,0,1313,deep+'88',deep+'00',deep+'00',deep+'00',deep+'bd'))
  }
  p.use(t=>{
    if(style<=2)t.filter='blur('+Math.max(.6,3.25*res)+'px)'
    t.drawImage(g.canvas,...box)
  })
  if(style!==5){p.dust('#080914',null,.068,.97,2);p.dust('#fffbe3',null,.042,.96,2)}
  b.layer('Arka plan',p,1,1,(x,y)=>[x,y,-589],{parent:'back',solid:true,group:'Sahne'})
}
