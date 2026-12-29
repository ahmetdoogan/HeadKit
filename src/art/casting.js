import {colors,defaults,sanitize} from './catalog.js'
import {mix,lum,clamp} from './paint.js'

// A starting portrait is constructed in related groups rather than rolling
// every slider independently. The manual editor keeps the full design space.
// Column order: profile, width, length, mandible, chin, cheek, neck, neck length.
const structures=[
  [0,50,50,52,50,50,51,51],[0,59,48,53,50,51,57,48],[0,46,55,52,53,48,50,55],
  [1,57,48,60,52,50,47,51],[1,51,56,57,57,53,47,54],[2,46,55,47,43,49,57,45],
  [2,51,60,45,45,54,61,52],[3,55,48,63,57,42,52,49],[3,57,51,66,56,40,51,45],
  [4,59,46,62,56,52,46,53],[5,51,57,55,51,50,55,48],[5,49,63,56,46,55,51,56],
  [6,60,49,64,68,51,50,50],[7,44,55,44,42,53,56,53],[7,51,53,41,43,58,56,46],
  [8,54,46,59,53,44,51,52],[9,49,43,54,54,50,50,49],[10,56,52,67,66,43,48,56],
  [11,49,52,46,48,55,55,51],[12,43,51,42,44,54,56,53],[13,51,51,62,63,45,50,47],
  [14,59,41,59,56,47,48,51],[15,50,58,45,51,52,53,53]
]
// Eye shape, aperture, incline, upper lid and suitable brow silhouettes.
const glances=[
  [0,50,50,50,[0,1,3,4,8,13,15]],[0,54,47,47,[0,8,15,16]],[1,44,49,55,[1,5,7,8]],
  [2,57,51,43,[1,3,4,13]],[3,54,42,46,[0,1,8,13,15]],[4,52,56,48,[0,3,4,8]],
  [5,52,47,47,[1,4,6,13]],[6,44,51,51,[0,1,4,5,17]],[7,53,54,47,[0,3,6,8]],
  [8,48,49,51,[0,1,8,13]],[9,56,48,43,[1,4,15]],[10,48,53,52,[3,4,8,17]],
  [11,54,46,46,[0,5,8,15]],[12,52,52,45,[3,4,7,15]],[13,52,51,50,[0,1,4,13]],
  [14,52,41,48,[3,5,8,15]],[16,46,50,50,[1,4,6,8,13]],[17,51,47,51,[0,1,5,8]]
]
const bridge=[
  [0,49,50],[0,55,45],[1,55,56],[2,51,43],[3,44,54],[4,64,47],[5,53,56],
  [6,45,49],[7,55,39],[8,45,60],[10,50,51],[11,47,56],[12,57,61],[13,52,42],
  [14,52,38],[15,47,51],[16,51,52],[17,54,61],[18,44,55],[19,52,45]
]
// A beard with its companion moustache. Empty pairs and subtle stubble
// are common in football portraits. Very stylised shapes are manual options.
const grooming=[
  [1,1],[1,1],[1,1],[1,1],[1,1],[1,1],[1,1],[1,1],[1,1],[1,2],[1,8],
  [2,1],[2,1],[2,1],[2,2],[2,8],[2,9],[2,14],[13,1],[13,1],[13,2],[13,9],
  [16,1],[16,2],[3,0],[3,0],[3,2],[3,5],[3,8],[3,18],[4,2],[6,0],[6,2],
  [6,5],[7,0],[7,5],[8,2],[12,8],[0,0],[0,0],[11,0],[14,0],[17,0],[27,8],[29,5]
]
const short=[0,0,1,2,2,3,3,4,4,5,5,6,8,9,13,14,15,17,19,20,21,22,24,24,25,26,27,28,31,32,34,37,39,40,42,46,47,50,53,55]
const long=[7,10,11,16,18,23,29,30,33,35,36,38,41,43,44,48,49,51,52,54]
const styles=new Set([5,8,11,13,15,19,21,22,25,31,32,34,39,46,49,55])
const neat=new Set([0,1,2,3,4,5,9,14,15,16,17,19,20,21,24,25,26,27,28,31,37,39,40,47,50,53,55])
const lightBeards=new Set([1,2,3,6,13,16])
const fullBeards=new Set([0,11,14,17,29])
const profileFields=['head','width','height','jawWidth','chin','cheek','neck','neckLength']
export function cast(c=defaults,rng=Math.random,locked={}){
  const pick=list=>list[Math.floor(rng()*list.length)]
  const spread=range=>(rng()+rng()+rng()-1.5)*range*.67
  const tweak=(v,range=13)=>Math.round(v+spread(range))
  const face={...defaults}
  for(const k of ['name','country','number','role','kit','collar','kitColor','trim','backdrop','bgColor','showNumber','lighting','speed','track','custom'])if(k in c)face[k]=c[k]
  const profile=pick(structures)
  profileFields.forEach((k,i)=>face[k]=i?tweak(profile[i],k==='neckLength'?11:12):profile[i])
  face.forehead=tweak(50,14)
  face.age=tweak(28,25)
  face.ears=pick([0,0,1,4,4,5,5,6,7,8,10,11])
  face.earSize=tweak([0,1,5,6].includes(face.ears)?50:42,12)
  face.earHeight=tweak(49,13)

  const [eye,size,tilt,lid,brows]=pick(glances)
  Object.assign(face,{eye,eyeSize:tweak(size,8),eyeHeight:tweak(50,13),eyeGap:tweak(50,11),eyeTilt:tweak(tilt,9),iris:tweak(52,11),lid:tweak(lid,10)})
  face.brow=pick(brows)
  face.browThick=tweak([0,4,7].includes(face.brow)?46:57,15)
  face.browGap=tweak(50,11)
  face.browHeight=tweak(52,10)

  const [nose,nw,nl]=pick(bridge)
  Object.assign(face,{nose,noseWidth:tweak(nw,12),noseLength:tweak(nl,11),noseBridge:tweak(50,12),noseTip:tweak(50,11)})
  face.lips=pick([0,0,0,1,2,3,4,6,7,9,10,13,14,15])
  face.mouthWidth=tweak(face.lips===4?44:55,10)
  face.mouthHeight=tweak(50,10)
  face.lipSize=tweak([2,7,10].includes(face.lips)?45:54,12)
  face.lipTone=tweak(48,14)

  const style=pick(rng()<.85?short:long)
  face.hair=style===c.hair?pick(short.filter(x=>x!==c.hair)):style
  // Choose companions around the retained silhouette before placing details.
  if(locked.hair)face.hair=c.hair
  else if(locked.beard&&!lightBeards.has(c.beard)&&!neat.has(face.hair))
    face.hair=pick(short.filter(x=>neat.has(x)&&x!==c.hair))
  face.hairSize=tweak(48,17);face.side=tweak(50,14)
  const pigment=pick([...colors.skin.slice(0,17),...colors.skin.slice(18,27),'#d99978','#edb09b','#814733','#a26046','#724336'])
  face.skin=mix(pigment,pick(['#e2a07d','#914938','#f1c5ac']),rng()*.056)
  const light=lum(face.skin)
  let tint=pick(light<.48?[0,0,0,0,1,1,1,1,2,2,2,3,3,4,5,6]:[0,0,1,1,1,2,2,2,3,3,4,4,5,6,7,8,9,10])
  if(locked.beard&&fullBeards.has(c.beard)&&tint>=8)tint=pick([0,1,2,3,4,5,6,7])
  face.hairColor=locked.hair?c.hairColor:mix(colors.hair[tint],pick(['#241720','#8d5241','#44271d']),rng()*.12)
  face.browColor=mix(face.hairColor,'#37201d',clamp(.07+(lum(face.hairColor)-.18)*.95,.06,.72))
  face.beardColor=mix(face.hairColor,face.browColor,.44+rng()*.48)
  face.eyeColor=pick(colors.eyes.slice(0,rng()<.55?6:12))
  if(rng()<.56)face.eyeColor=pick(['#462b22','#6b3e27','#5d3728','#854b28','#583323'])
  face.skinDetail=pick([0,0,0,0,0,0,1,2,3,4,6,7])
  let [beard,stash]=pick(grooming)
  const paleHair=locked.hair?lum(face.hairColor)>=lum(colors.hair[8]):tint>=8
  const shortNeck=locked.neck&&(c.neckLength<51||c.neck<50)
  if(locked.beard){beard=c.beard;stash=c.stash}
  else if(!neat.has(face.hair)&&!lightBeards.has(beard))[beard,stash]=pick([[1,1],[2,1],[3,2],[13,1]])
  else if(fullBeards.has(beard)&&(paleHair||shortNeck)){beard=3;stash=0}
  Object.assign(face,{beard,stash,beardLength:tweak(fullBeards.has(beard)?39:48,11),beardDensity:tweak(68,16),stashSize:tweak(49,10)})
  if(fullBeards.has(beard)){
    face.neckLength=Math.max(face.neckLength,51)
    face.neck=Math.max(face.neck,50)
  }
  // One recognisable detail per look leaves the silhouette uncluttered.
  const detail=pick(['none','none','none','none','stud','stud','hoop','line','notch','scar','band','sweat'])
  if(detail==='stud'||detail==='hoop'){face.jewel=detail==='stud'?1:2;face.jewelSide=pick([0,0,1,2])}
  if(detail==='scar'){face.mark=pick([1,1,2,3]);face.markSide=pick([0,1])}
  if(detail==='notch')face.notch=pick([1,2])
  if(detail==='line'&&styles.has(face.hair))face.hairDesign=pick([1,2,2,3])
  if(detail==='band'&&[7,10,14,16,18,23,30,33,35,36,41,43,48,52].includes(face.hair))face.band=pick([1,1,2])
  if(detail==='sweat')face.sweat=tweak(31,14)
  if(rng()<.07&&styles.has(face.hair)){
    face.tipColor=pick(['#cf9058','#bd7147','#e6c987','#96493a'])
    face.dye=tweak(53,17)
  }
  face.idle=pick([0,0,0,1,3,4])
  face.expression=pick([0,0,0,0,1,1,1,2,2,2,3,6,7,7,20])
  face.intensity=face.expression===0?100:tweak(82,16)
  return sanitize(face)
}
