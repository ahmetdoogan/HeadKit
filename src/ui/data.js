import {defaults,sanitize} from '../art/catalog.js'
import {uniqueKey} from './design.js'
import {t} from './i18n.js'
const draftKey='forma.studio.v2', squadKey='forma.team.v2'
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
export function download(blob,name){
  const a=document.createElement('a'),url=URL.createObjectURL(blob)
  a.href=url;a.download=name
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export const filename=c=>(c.name||t('futbolcu','player')).toLocaleLowerCase('tr').replace(/[^a-z0-9öçşğüı-]+/gi,'-').replace(/-+$/,'')+'-'+String(c.number).padStart(2,'0')
export function downloadJSON(c){download(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}),filename(c)+'.json')}
export const list=()=>read(squadKey,[]).filter(x=>x&&x.data&&typeof x.id==='string').map(x=>({...x,data:sanitize(x.data)}))
export class History{
  constructor(){
    const draft=read(draftKey,defaults)
    this.c=sanitize(draft);this.undoList=[];this.redoList=[]
  }
  apply(value,{remember=true}={}){
    let data=sanitize({...this.c,...value})
    if(JSON.stringify(data)===JSON.stringify(this.c))return false
    if(remember)this.record(this.c)
    this.c=data;this.persist()
    return true
  }
  record(snapshot){
    this.undoList.push(snapshot)
    if(this.undoList.length>120)this.undoList.shift()
    this.redoList=[]
  }
  persist(){write(draftKey,this.c)}
  go(direction){
    const [from,to]=direction<0?[this.undoList,this.redoList]:[this.redoList,this.undoList]
    if(from.length===0)return false
    to.push(this.c)
    this.c=from.pop()
    this.persist()
    return true
  }
  save(thumb,id){
    const current=list()
    // An edited copy must be independently selectable from its source.
    const fork=id?.startsWith('preset-')||id?.startsWith('generated-')
    const item={id:!id||fork?uniqueKey():id,data:this.c,thumb,ts:Date.now()}
    return write(squadKey,[item,...current.filter(it=>it.id!==id)])?item:null
  }
  saveGroup(items){
    // One storage write keeps a failed import from leaving half a squad.
    const current=list(), ids=new Set(current.map(item=>item.id))
    const fresh=items.filter(item=>!ids.has(item.id))
      .map(({id,data,thumb})=>({id,data:sanitize(data),thumb,ts:Date.now()}))
    if(!fresh.length)return 0
    return write(squadKey,[...fresh,...current])?fresh.length:null
  }
  remove(id){
    return write(squadKey,list().filter(it=>it.id!==id))
  }
  restore(item){
    return write(squadKey,[item,...list().filter(it=>it.id!==item.id)])
  }
}
