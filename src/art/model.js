import {earwear,medical,faceguard,glasses,headwear,neckgear,exertion} from './equipment.js'
import {backdrop} from './stage.js'
import {uniform} from './kit.js'
import {beard,moustache} from './beard.js'
import {hair} from './hair.js'
import {anatomy} from './shape.js'
import {Sculpt} from './mesh.js'
import {skull} from './face.js'
import {ears} from './ears.js'
import {eyes} from './eyes.js'
import {mouth} from './mouth.js'
import {sanitize} from './catalog.js'
export const stages=[backdrop,uniform,ears,skull,eyes,mouth,hair,beard,moustache,medical,earwear,exertion,faceguard,glasses,headwear,neckgear]
export function model(config,options={}){
  const c=sanitize(config),a=anatomy(c),b=new Sculpt(a,options.res||1,options.density||1)
  for(const stage of stages)if(!options.ignore?.includes(stage.name))stage(b)
  return b
}
