import {lineup,defaults} from './catalog.js'
import {frame} from './pose.js'
import {raster} from './soft.js'
import {cameraFor} from './camera.js'
import {StudioModel} from './cache.js'
import {backdrop} from './stage.js'
import {uniform} from './kit.js'
import {makeCanvas} from './paint.js'

export const imageGroups=['lineup','expression','hair','beard','stash','head','eye','brow','nose','lips','ears','skinDetail','eyewear','mask','band','jewel','piercing','neckwear','mark','paint','kit','collar','backdrop','hairDesign','notch']
const feature={eye:[364,395],brow:[391,362],nose:[370,476],lips:[342,601],ears:[690,451],jewel:[324,494,743],piercing:[480,472],stash:[513,595],beard:[753,559],neckwear:[611,818],band:[716,302],hair:[739,323],hairDesign:[433,282,632],mask:[694,416],skinDetail:[708,447],head:[823,423],notch:[420,361,557],eyewear:[676,422],mark:[548,447],paint:[670,446],kit:[1024,929],collar:[670,828]}
export function baseFor(key,i){
  if(key==='lineup')return lineup[i]
  if(key==='expression')return {...defaults,expression:i}
  const c={...defaults,hair:2,beard:1,stash:1}
  if(key==='kit'||key==='collar'||key==='neckwear')Object.assign(c,{kitColor:'#b31634',trim:'#eee4cf',beard:2})
  if(key==='hairDesign')c.hair=5
  if(key==='band')c.hair=3
  if(key==='hair')c.beard=2
  if(key==='head'||key==='ears')c.hair=19
  if(key==='hair'&&[4,6,7,8,10,22,30,31,32,33,34,35,36,38,52].includes(i))Object.assign(c,{hairColor:'#312329',skin:'#b77654'})
  if(key==='stash'||key==='beard')c.hairColor='#502d26'
  if(key==='eyewear'||key==='mark')c.beard=2
  if(key==='backdrop')c.number=4
  return {...c,[key]:i}
}
export function thumbnailRig(key,options={}){
  return new StudioModel({res:options.res||.64,density:options.density||.62,omit:key==='backdrop'?[]:key==='lineup'||key==='expression'||key==='kit'||key==='collar'||key==='neckwear'?[backdrop]:[backdrop,uniform]})
}
export function thumbnail(b,key,index,size=208){
  const c=b.c,q=feature[key],isRoster=key==='lineup'
  let {centerY,span}=cameraFor(c,1,'thumb'),centerX=512
  if(q){span=q[0];centerY=q[1];centerX=q[2]||512}
  if(key==='expression'){span-=79;centerY-=25}
  if(key==='mark'&&index===10)centerY=592
  if(key==='notch'&&index===1)centerX=453
  if(key==='hair'&&[33,34,35,48,52].includes(index)){span=801;centerY=343}
  const angle=key==='ears'||key==='jewel'||key==='hairDesign'?-17:key==='nose'?14:0
  const pose=frame(c,0,{turn:angle},false)
  const high=raster(b.parts,pose,{w:Math.floor(size*1.64),span,centerY,centerX})
  const dest=makeCanvas(size,size),ctx=dest.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(high,0,0,size,size)
  return dest
}
