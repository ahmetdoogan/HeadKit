import {stages} from './model.js'
import {Sculpt} from './mesh.js'
import {anatomy} from './shape.js'
import {sanitize} from './catalog.js'
// A color change need not rebuild the whole bust. Parts unchanged between
// recipes retain their WebGL buffers, textures and shape key arrays.
const skull=' head width height jawWidth chin cheek forehead neckLength'
const eye=' eye eyeSize eyeHeight eyeGap eyeTilt lid iris'
const nose=' nose noseWidth noseLength noseBridge noseTip'
const features=' browHeight browThick lips mouthWidth mouthHeight lipSize'
const face=skull+eye+nose+features
const uses=new Map(stages.map((fn,i)=>[fn,[
  'backdrop bgColor number showNumber',
  'skin neck kitColor trim kit collar',
  'skin ears earSize earHeight'+skull,
  'skin skinDetail age redness dirt paint mark markSide kitColor trim'+face,
  'skin eyeColor brow browColor browGap browThick notch mark markSide'+face,
  'skin stash lipTone'+face,
  'skin hair hairColor tipColor dye hairSize side hairDesign band accent'+face,
  'skin stash beard beardColor beardLength beardDensity neck neckwear accent'+face,
  'beardColor stash stashSize'+face,
  'beard mark markSide mask eyewear accent'+face,
  'piercing jewel jewelSide earSize earHeight ears'+face,
  'sweat tears'+face,
  'mask kitColor'+face,
  'mask eyewear accent ears earSize earHeight'+face,
  'band accent hair kitColor'+face,
  'neckwear neck collar accent trim kitColor'+skull
][i].split(' ')]))
export class StudioModel{
  constructor(options={}){
    this.res=options.res||1
    this.density=options.density||1
    this.previous=new Map()
    this.omit=options.omit||[]
  }
  build(data){
    const c=sanitize(data),b=new Sculpt(anatomy(c),this.res,this.density)
    for(let fn of stages){
      if(this.omit.includes(fn))continue
      const stamp=uses.get(fn).map(k=>c[k]).join('|')
      const cached=this.previous.get(fn)
      if(cached?.stamp===stamp)b.parts.push(...cached.parts)
      else{
        const start=b.parts.length
        fn(b)
        this.previous.set(fn,{stamp,parts:b.parts.slice(start)})
      }
    }
    return b
  }
  clear(){this.previous.clear()}
}
