import assert from 'node:assert/strict'
import {cast} from '../src/art/casting.js'
import {defaults,groups,lineup} from '../src/art/catalog.js'
import {rand} from '../src/art/paint.js'

// Load a fresh module per session to exercise persisted settings without a DOM.
let session=0
async function load(locks=[],background){
  const data=new Map([['forma.shuffle.v1',JSON.stringify(locks)]])
  if(background!==undefined)data.set('forma.shuffle.background.v1',String(background))
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:key=>data.get(key)??null}})
  return import('../src/ui/shuffle.js?session='+session++)
}

const fieldsEqual=(actual,original,fields)=>{
  for(const k of fields.split(' '))assert.deepEqual(actual[k],original[k],k)
}
const hair='hair hairColor hairSize side hairDesign tipColor dye'
const beard='beard stash beardColor beardLength beardDensity stashSize'
const full=[0,11,14,17,29]
const neat=[0,1,2,3,4,5,9,14,15,16,17,19,20,21,24,25,26,27,28,31,37,39,40,47,50,53,55]
const random=Math.random
const storage=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
try{
  const normal=await load()
  assert.equal(normal.shuffleBackground(),false)
  const expected=rand(132)
  Math.random=rand(132)
  for(const p of lineup)assert.deepEqual(normal.mixFace(p),cast(p,expected))
  const on=await load([],true)
  assert.equal(on.shuffleBackground(),true)
  const scenes=new Set(),colors=new Set()
  let p={...defaults,showNumber:false,lighting:80,bgColor:'#AE0A21'}
  for(let i=0;i<240;i++){
    const base=Object.freeze(p)
    p=i%2?normal.mixFace(base,{background:true}):on.mixFace(base)
    fieldsEqual(p,base,'name country role number kit kitColor trim collar lighting showNumber speed track custom')
    assert.notEqual(p.backdrop,base.backdrop)
    assert.notEqual(p.bgColor,base.bgColor.toLowerCase())
    assert.match(p.bgColor,/^#[0-9a-f]{6}$/)
    scenes.add(p.backdrop);colors.add(p.bgColor)
    fieldsEqual(on.mixFace(p,{background:false}),p,'backdrop bgColor')
  }
  assert.equal(scenes.size,groups.backdrop.length)
  assert(colors.size>=8)
  assert.equal(normal.shuffleBackground(),false)
  assert.equal(on.shuffleBackground(),true)

  const hairLocked=await load(['hair'])
  const afro={...defaults,hair:7}
  const lightStyles=new Set()
  Math.random=rand(132)
  for(let i=0;i<1000;i++){
    const next=hairLocked.mixFace(afro)
    fieldsEqual(next,afro,hair)
    assert([1,2,3,6,13,16].includes(next.beard))
    lightStyles.add(next.beard)
  }
  assert.equal(lightStyles.size,6)
  const beardLocked=await load(['beard'],true)
  const styles=new Set()
  const neckLocked=await load(['ear'])
  for(let i=0;i<500;i++){
    const base={...defaults,beard:full[i%full.length],neck:35,neckLength:40}
    const next=beardLocked.mixFace(base)
    fieldsEqual(next,base,beard)
    assert(neat.includes(next.hair)&&next.hair!==base.hair)
    assert(next.neck>=50&&next.neckLength>=51)
    assert.notEqual(next.backdrop,base.backdrop)
    styles.add(next.hair)
    const short=neckLocked.mixFace(base)
    fieldsEqual(short,base,'neck neckLength')
    assert(!full.includes(short.beard))
    assert(!full.includes(hairLocked.mixFace({...base,hairColor:'#e6c087'}).beard))
  }
  assert(styles.size>20)
  // Explicit locks win even for a deliberately unconventional manual combination.
  const both=await load(['hair','beard','ear'])
  const manual={...afro,beard:11,neck:38,neckLength:39}
  fieldsEqual(both.mixFace(manual),manual,hair+' '+beard+' neck neckLength')
  console.log('Shuffle defaults, background overrides and locked hair, beard and neck OK')
}finally{
  Math.random=random
  if(storage)Object.defineProperty(globalThis,'sessionStorage',storage)
  else delete globalThis.sessionStorage
}
