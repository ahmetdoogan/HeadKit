import {Paint,clamp,lerp,mix,smooth,tone,lum} from './paint.js'
export function mouth(b){
  const {a}=b,{mouth:m,skin:s,c}=a
  const ink=mix(s.ink,'#210910',.7),lip=tone(mix(s.shadow,s.flush,.3),a.p('lipTone')*17,-a.p('lipTone')*13,-a.p('lipTone')*11)
  const lower=mix(lip,s.base,c.lips===7?.59:.48)
  const keys=['smile','jaw','teeth','smirk','pout','upper','narrow']
  // Each contour is a closed pair of interpolating curves. The incisors,
  // lower teeth and tongue meet exactly at rest and open independently.
  function coords(u,o){
    const r=u*2-1,ar=Math.abs(r),gap=1-r*r,bell=gap**.82
    const jaw=o.jaw||0,smile=o.smile||0,narrow=o.narrow||0,smirk=o.smirk||0,pout=o.pout||0,teeth=o.teeth||0,upper=o.upper||0
    const x=m.x+r*m.w*(1+smile*.15-.44*narrow+pout*-.13+Math.abs(smirk)*.06)
    const corner=smile*21+m.curve-jaw*14
    const base=m.y+1-(9+corner)*r*r+smirk*r*17+(c.lips===8?r*6:0)
    const part=base-jaw*13*bell-upper*9*gap+pout*7*gap
    const bottom=base+jaw*49*(1-ar**3.2)**.54+pout*6*gap
    const top=part-m.lip*((c.lips===10?18:c.lips===7?10:15)*bell+(c.lips===15?8.3:c.lips===9?0:c.lips===13?6.1:3.8)*Math.sin(ar*7.8)*gap-1.7*gap)+smile*1.4*gap
    const low=bottom+(m.lip*(c.lips===10?12:c.lips===13?14:19)+Number(c.lips===7)*5)*bell+gap*pout*9-smile*2*gap
    const tooth=part+teeth*18*(1-ar**4)**.62
    const tongue=bottom-jaw*16*(1-ar**2.55)
    const lowerTeeth=bottom-teeth*5.2*bell
    return {top,part,bottom,tooth,tongue,lowerTeeth,low,x,r,gap,ar,bell,jaw,teeth}
  }
  function strip(name,color,z,f,from=0,to=1,rows=3){
    b.ribbon(name,color,(u,v,o)=>{
      let k=coords(lerp(from,to,u),o),y=f(k,u,v,o)
      const dx=k.x-512
      const z0=a.Z(k.x,m.y+(y-m.y)*.35,false)
      return [a.X(k.x,m.y),a.Y(y),z0+(1-dx*dx/13000)*8+z-k.jaw*3]
    },{keys,group:'Ağız',rows,divisions:48})
  }
  strip('Alt dudak gölgesi',s.half,0,(k,u,v)=>lerp(k.bottom+6*k.bell,k.low+4*k.bell,v))
  strip('Ağız içi',ink,1,(k,u,v)=>lerp(k.part-1,k.bottom+1,v))
  strip('Dil',mix(s.rose,'#bf4249',.38),2,(k,u,v)=>lerp(k.tongue,k.bottom,v))
  strip('Dil ışığı',mix(s.mid,'#df7470',.64),2.8,(k,u,v)=>k.tongue+v*4*k.jaw*Math.sin(Math.PI*u),.26,.73)
  strip('Üst diş gölgesi','#c7998c',3,(k,u,v)=>lerp(k.part,k.tooth,v))
  strip('Üst dişler','#fff5e5',3.8,(k,u,v)=>lerp(k.part+2.4*k.teeth*k.bell,k.tooth,v),.08,.92)
  strip('Alt dişler','#eed5c6',3,(k,u,v)=>lerp(k.lowerTeeth,k.bottom,v),.09,.91)
  strip('Üst dudak',lip,4,(k,u,v)=>lerp(k.top,k.part,v))
  strip('Alt dudak',lower,4,(k,u,v)=>lerp(k.bottom,k.low,v))
  strip('Üst kontur',s.deep,4.8,(k,u,v)=>k.top+v*1.32*k.bell,.04,.93)
  strip('Dudak çizgisi',ink,5.5,(k,u,v)=>k.part+(v-.57)*(1.2+1.6*k.bell))
  strip('Alt kontur',s.ink,5.1,(k,u,v)=>k.bottom+(v-.55)*(.55+1.3*k.jaw))
  strip('Dudak parıltısı',s.white,5.4,(k,u,v)=>lerp(k.bottom,k.low,.27)+v*Math.sin(Math.PI*u)*4.4+1.3,.64,.78)
  strip('Dudak parıltısı II',s.light,5.2,(k,u,v)=>lerp(k.bottom,k.low,.23)+v*Math.sin(Math.PI*u)*2,.71,.83)
  strip('Işık çizgisi',s.sun,4.95,(k,u,v)=>k.low-2.4*v*Math.sin(Math.PI*u),.22,.79)
  strip('Üst ışık',s.light,5.05,(k,u,v)=>k.top-v*2.1*Math.sin(Math.PI*u),.46,.62)
  for(let d of [-1,1]){
    b.ribbon('Ağız köşesi '+d,s.deep,(u,v,o)=>{
      let k=coords((d+1)*.5,o),x=k.x+d*(u*4-v*5),y=k.part+u*8-(v-.5)*6
      return a.face(x,y,10+(1-u)*3,false)
    },{keys,group:'Ağız',divisions:3})
  }
  if(c.stash===1){
    const p=new Paint([451,a.nose.y+9,122,59],b.res)
    const h=m.y-a.nose.y
    p.transform(512,a.nose.y,1,h/73,()=>{
      p.f(s.half,[-24,9,18,6,9,19,5,51,-3,47,-10,19],.59)
      p.swipe(s.light,15,24,13,49,4,.55,.16)
      p.dust(s.shadow,[-49,13,39,12,28,37,-36,39],.3,.48)
    })
    b.layer('Filtrum',p,18,7,(x,y)=>a.face(x,y,3),{group:'Ağız'})
  }
}
