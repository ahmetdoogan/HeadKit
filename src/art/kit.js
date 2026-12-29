import {Paint,clamp,lerp,mix,lum,smooth,tone} from './paint.js'
import {spline} from './shape.js'
const shoulders='M-259 1321Q-180 1188 -3 1039C39 977 94 978 168 935Q252 893 349 826Q388 807 678 830Q823 924 928 965Q1021 996 1088 1115L1290 1321 1309 1638 -297 1653Z'
function jersey(p,a){
  const {c}=a,k=c.kitColor,t=c.trim,shade=mix(k,'#210818',.62),dark=mix(k,'#1c0b15',.83),light=mix(k,'#ff7776',.37),glint=mix(t,'#fffbef',.84),seam=mix(k,'#201223',.35)
  p.clip(shoulders,()=>{
    p.all(p.linear(52,1022,989,943,shade,[.34,k],[.67,k],light))
    if(c.kit===1||c.kit===8){
      const w=c.kit===1?93:47
      for(let i=-7;i<=7;i++){
        const x=513+i*w*(c.kit===1?2:1),s=(x-512)*.4
        p.f(t,[x-w*.46,800,x+(c.kit===1?w*.5:-.39*w),800,x+(c.kit===1?w*.5:-.39*w)+s,1632,x-w*.46+s,1632])
      }
    }
    if(c.kit===2)for(let i=0;i<5;i++){
      const y=895+i*172
      p.line(t,'M-120 '+(y-97)+'Q520 '+(y+80)+' 1270 '+(y-98),83)
    }
    if(c.kit===3)p.line(t,[213,1488,838,837],168)
    if(c.kit===4)p.rect(t,512,819,820,824)
    if(c.kit===5)for(let i=-8;i<8;i++)for(let j=0;j<10;j++)if(!((i+j)%2))p.rect(t,512+i*82,855+j*82,83,83)
    if(c.kit===6)p.f(t,'M-90 796L197 886Q295 1113 230 1369L-200 1518ZM1115 800L837 885Q733 1077 792 1364L1200 1508Z')
    if(c.kit===7||c.kit===11)for(let d of [-1,1])p.transform(512,0,d,1,()=>{
      for(let n=0;n<(c.kit===11?3:1);n++)p.line(t,[199,814+n*23,614,1062+n*23],c.kit===11?12:54)
    })
    if(c.kit===9)p.all(p.linear(512,882,512,1200,k,t))
    if(c.kit===10)for(let i=0;i<7;i++){
      let y=947+i*122
      p.line(t,[-87,y-111,312,y+30,512,y-22,727,y+30,1232,y-102],39)
    }
    p.f(shade,'M-73 1048L374 805 303 923 217 965 259 932 76 1049 185 976 55 1068Z',.63)
    p.f(dark,'M182 952L322 901 335 904 308 911Z',.73)
    p.f(light,'M181 1004L302 919 390 998 361 947 469 1022 258 987 251 1004 221 977Z',.72)
    p.f(dark,'M295 882Q415 1031 529 1010L671 968 734 897 669 962 512 985 356 901Z',.87)
    p.f(light,'M613 1028L776 937 689 1029 862 986 920 1083 714 1060Z',.53)
    p.f(k,'M684 908L778 937 818 975 795 931 882 1004 872 1036 722 969Z',.76)
    p.line(seam,'M7 1069L292 922 384 967 499 1009 670 968 741 895 987 1027',2,.89)
    p.line(light,'M29 1077L302 926 365 974 M746 907L972 1042',3,.72)
    p.dust(dark,'M31 960L311 846 364 951 188 973 12 1097Z',.66,.73)
    p.dust(shade,'M1 913L174 866 382 1033 271 995 243 1044 116 1027 31 1077Z',.49,.44)
    p.dust(light,'M6 1060L316 899 387 1034 132 1052Z',.47,.52)
    p.dust(shade,'M243 912L386 919 390 994 522 1024 334 1004Z',.45,.37)
    p.dust(light,'M528 1054L767 922 901 958 975 1043 853 1095Z',.76,.68)
    p.dust(dark,'M719 891L889 887 808 981 824 1048 783 1026Z',.32,.5)
    p.dust(tone(k,40,39,38),null,.31,.57,2)
    p.dust(dark,null,.13,.6,1,1.33)
    p.f(glint,'M699 829Q846 924 921 951L1087 997 1110 1091 965 998 979 1015 863 966 901 993 803 929 873 1005 780 929 820 978 755 918 711 882Z',.95)
    p.swipe(glint,733,886,811,995,17,.72,.13)
    p.swipe(glint,725,882,868,996,11,1,.16)
    p.swipe(glint,793,922,991,1004,15,.91,.44)
    p.swipe(glint,254,881,95,955,8,.94,.16)
    p.dust(k,'M736 868L1121 981 1032 1075 961 1005 724 911Z',.65,.64)
    p.dust(glint,'M762 860L878 939 999 950 1025 1029 911 981 777 934Z',.76,.66)
    p.line(shade,'M208 1003Q276 1163 193 1463M832 1003Q733 1190 837 1486',5,.7)
    p.line(t,'M189 993Q267 1207 176 1460M845 992Q749 1204 849 1488',2,.6)
    p.f(dark,'M-100 1078L132 1038 87 1195 218 1079 74 1337 280 1192 127 1526 -143 1646Z',.38)
    p.f(shade,'M1042 1038L870 1182 947 1143 793 1384 1042 1288Z',.55)
    p.dust(dark,'M-88 1104L1118 1182 1204 1439 114 1602Z',.27,.72)
  })
  p.swipe('#fffbef',262,882,147,944,4,.99,.09)
  p.swipe('#fffdf8',751,873,841,944,5,.9,.13)
}
function neckline(c,w){
  const rx=w+21
  const inner=c.collar===1?'M'+(512-rx)+' 845L512 963 '+(512+rx)+' 845':'M'+(512-rx)+' 845Q510 1039 '+(512+rx)+' 845'
  const h=c.collar===5?27:55
  const outer=c.collar===1?'L'+(512+rx+56)+' 881L512 1028 '+(512-rx-56)+' 881Z':'L'+(512+rx+h)+' 872Q510 '+(1112+h*.42)+' '+(512-rx-h)+' 872Z'
  return {cut:inner+'L'+(512+rx)+' 584 '+(512-rx)+' 584Z',band:inner+outer,inner,outer}
}
export function uniform(b){
  const {a}=b,{c,skin:s}=a,n=a.neckW,k=c.kitColor,t=c.trim,cut=neckline(c,n)
  let p=new Paint([-284,781,1592,729],b.res*.93,583)
  jersey(p,a)
  const arch=new Paint([232,785,560,150],b.res)
  for(let d of [-1,1])arch.transform(512,0,d,1,()=>{
    arch.f(mix(t,'#796e77',.4),[n-10,821,n+29,835,n+47,877,n+12,883,n-15,868])
    arch.f(d<0?mix(t,'#7e7a80',.42):'#fffdfa','M'+(n-24)+' 824 Q'+(n+15)+' 814 '+(n+35)+' 839 L'+(n+75)+' 869 '+(n+33)+' 906 '+(n+14)+' 836 '+(n-18)+' 836Z')
  })
  b.layer('Yaka · arka',arch,18,6,(x,y)=>[x,y,-14],{parent:'body',group:'Forma'})
  b.layer('Forma',p,58,34,(x,y)=>[x,y,-43+(y-877)*.68-(x-512)**2*.00052],{parent:'body',group:'Forma'})
  // Neck is a tapered continuous volume, its top tucked inside the jaw.
  const np=new Paint([269,449,486,556],b.res,4187)
  np.all(np.linear(341,841,683,812,s.shadow,s.half,s.base,s.base,s.sun))
  np.f(s.half,'M274 591L734 600 667 803 617 737 486 885 394 741 365 883 270 946Z')
  np.f(s.shadow,'M340 635L595 672 474 871 401 811 324 879Z')
  np.f(s.deep,'M325 618L435 704 384 856 333 830Z',.7)
  np.f(s.mid,'M398 874L428 784 523 825 473 896 451 861 460 889Z',.77)
  np.f(s.half,'M411 730L444 774 489 925 442 855 393 894 437 840Z')
  np.f(s.flush,'M542 901L578 811 618 756 551 906Z',.7)
  np.f(s.light,'M634 897L620 778 671 638 694 826Z')
  np.f(s.rose,'M410 702L417 769 400 817 397 791 367 873 415 741Z',.46)
  np.swipe(s.light,447,854,390,908,5,.79,.57)
  np.swipe(s.shadow,438,857,390,906,3,.79,.37)
  np.dust(s.light,'M306 756L407 818 450 793 444 899 326 901Z',.45,.72)
  np.dust(s.shadow,'M345 704L520 727 511 836 473 918 409 913Z',.58,.63)
  np.dust(s.deep,'M277 723L480 696 442 803 314 888Z',.49,.39)
  np.dust(s.base,'M384 822L427 816 559 850 463 944 432 915Z',.65,.55)
  np.dust(s.sun,'M583 872L708 665 711 894 640 834 607 894Z',.68,.59)
  np.dust(s.white,'M637 795L678 722 696 875 639 880Z',.81,.39)
  np.dust(s.deep,null,.074,.58,2)
  np.swipe(s.white,643,738,658,858,8,.95,.43)
  np.swipe(s.white,650,746,664,860,5,.97,.38)
  np.swipe(s.white,595,875,596,887,10,.6,.81)
  b.grid('Boyun',np,78,32,(u,v)=>{
    const t=(u*2-1)*Math.PI,q=Math.abs(Math.sin(t))
    const y=476+v*((c.collar===1?982-q*116:958-q*q*88)-476)
    const r=n-25*smooth(845,650,y)+22*smooth(789,868,y)
    const x=512+Math.sin(t)*r
    const z=-34+(n-12+43*smooth(774,952,y))*Math.cos(t)
    return [[x,y,z],np.uv(512+Math.sin(t)*(r+146-n),y)]
  },{parent:'body',group:'Boyun',solid:true})
  // The collar and cloth have a common neckline so a very wide neck
  // cannot poke through the shirt.
  const shirt=new Paint([211,777,612,379],b.res,1744)
  const trim=mix(t,'#353341',.24),g=shirt.linear(299,852,690,937,trim,t,t,mix(t,'#ffffff',.36))
  const covers='M'+(512-(n+24))+' 848 Q512 1044 '+(512+(n+24))+' 848 L782 914 743 1046 288 1046 263 923Z'
  const flap=c.collar===1?'M'+(512-(n+21))+' 845L512 963 '+(512+(n+21))+' 845 766 892 709 1061 316 1061 245 900Z':covers
  shirt.clip(shoulders,()=>{
    shirt.f(mix(k,'#160d14',.59),cut.band)
    shirt.use(ctx=>{ctx.translate(0,6);shirt.f(mix(k,'#1b0b19',.7),cut.band)})
    shirt.clip(cut.band,()=>{
      shirt.all(g)
      for(let i=-9;i<=9;i++){
        const t=Math.PI*.5+i*.133,x=512+Math.cos(t)*310,y=620+Math.sin(t)*394
        shirt.line(trim,[512,639,x,y],2.25,.83)
        shirt.line(trim,[518,638,x+5,y],1.35,.58)
      }
      shirt.f(trim,'M211 808L357 809 407 900 349 919 413 993 275 920Z',.54)
      shirt.swipe('#fffcfa',674,830,723,910,20,.82,.32)
      shirt.dust('#6b6568','M255 789L362 883 391 936 504 1012 333 973Z',.36,.39)
      shirt.dust('#ffffff','M275 863L326 859 389 939 338 968Z',.64,.54)
      shirt.line(trim,cut.inner,6,.38)
      if(c.collar===3){shirt.line(k,cut.inner,42);shirt.line(t,cut.inner,29)}
      if(c.collar===4)shirt.line(k,cut.inner,31)
    })
  })
  for(const d of [-1,1])shirt.transform(512,0,d,1,()=>{
    if(c.collar===2){
      shirt.f(trim,[n-4,808,n+30,828,n+70,932,n-69,953,n-16,902])
      shirt.f(t,[n-14,800,n+30,828,n+63,925,n-75,943,n-10,880])
      shirt.line(k,[n-11,808,n+24,835,n+53,918,n-64,937],4)
    }
    if(c.collar===4){
      shirt.f(t,[n-19,788,n+34,810,n+42,890,n-26,915])
      shirt.swipe(trim,n-18,800,n+16,896,8,.5,.71)
    }
  })
  b.layer('Yaka',shirt,48,23,(x,y)=>[x,y,184+(y-892)*.34-(x-512)**2*.00126+Math.max(0,n-146)],{parent:'body',group:'Forma'})
}
