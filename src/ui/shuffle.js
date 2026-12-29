import {cast} from '../art/casting.js'
import {groups} from './options.js'
import {t} from './i18n.js'
import {mix} from '../art/paint.js'
import {icon,$,$$} from './design.js'

const sections=[
  ['face','Yüz ve çene','Face and jaw','head width height jawWidth chin cheek forehead'],
  ['skin','Ten','Skin','skin skinDetail age'],
  ['ear','Kulak ve boyun','Ears and neck','ears earSize earHeight neck neckLength'],
  ['hair','Saç','Hair','hair hairColor hairSize side hairDesign tipColor dye'],
  ['eye','Göz','Eyes','eye eyeSize eyeHeight eyeGap eyeTilt iris lid eyeColor'],
  ['brow','Kaş','Brows','brow browColor browThick browGap browHeight notch'],
  ['nose','Burun','Nose','nose noseWidth noseLength noseBridge noseTip'],
  ['mouth','Ağız','Mouth','lips mouthWidth mouthHeight lipSize lipTone'],
  ['beard','Sakal ve bıyık','Beard and mustache','beard stash beardColor beardLength beardDensity stashSize'],
  ['gear','Aksesuar','Accessories','eyewear mask jewel jewelSide piercing band neckwear accent'],
  ['state','Maç hâli','Match effects','sweat dirt redness tears mark markSide paint'],
  ['mood','Mimik','Expression','expression intensity idle']
].map(([key,tr,en,keys])=>({key,tr,en,fields:keys.split(' ')}))
const store='forma.shuffle.v1'
const backgroundStore='forma.shuffle.background.v1'
const scenes=groups.backdrop.map((_,i)=>i)
const backdropColors=['#ae0a21','#973558','#bd4d2e','#ad761b','#127457','#186465','#1f5287','#385cac','#56488a','#683e70','#42566a','#263246']
const all=sections.map(x=>x.key)
let keep=new Set()
let includeBackground=false
try{
  includeBackground=sessionStorage.getItem(backgroundStore)==='true'
  const prev=JSON.parse(sessionStorage.getItem(store))
  if(Array.isArray(prev))keep=new Set(prev.filter(x=>all.includes(x)))
  if(keep.size===all.length)keep.clear()
}catch{}

export function shuffleBackground(){return includeBackground}
export function mixFace(c,{background=shuffleBackground()}={}){
  const next=mixPortrait(c)
  if(background){
    const different=(list,old)=>{
      const choices=list.filter(v=>v!==old)
      return choices[Math.floor(Math.random()*choices.length)]
    }
    next.backdrop=different(scenes,next.backdrop)
    next.bgColor=different(backdropColors,next.bgColor.toLowerCase())
  }
  return next
}
function mixPortrait(c){
  if(!keep.size)return cast(c)
  const open=sections.filter(s=>!keep.has(s.key))
  const fields=sections.filter(s=>keep.has(s.key)).flatMap(x=>x.fields)
  const solo=open.length===1?open[0].key:''
  const locked={hair:keep.has('hair'),beard:keep.has('beard'),neck:keep.has('ear')}
  function candidate(){
    const next=cast(c,Math.random,locked)
    for(const k of fields)next[k]=c[k]
    if(locked.hair&&!keep.has('brow'))next.browColor=mix(c.hairColor,'#341f21',.32)
    if(locked.hair&&!locked.beard)next.beardColor=mix(c.hairColor,'#422725',.12)
    return next
  }
  for(let n=0;n<40;n++){
    const next=candidate()
    if(solo==='beard'&&next.beard===c.beard&&next.stash===c.stash)continue
    if(solo==='mood'&&next.expression===c.expression)continue
    if(solo==='gear'&&!['eyewear','mask','jewel','piercing','band','neckwear'].some(k=>next[k]!==c[k]))continue
    if(solo==='state'&&!['mark','sweat','tears','redness','paint','dirt'].some(k=>next[k]!==c[k]))continue
    if(open.some(group=>group.fields.some(k=>next[k]!==c[k])))return next
  }
  const fallback=candidate()
  if(solo==='gear')fallback.jewel=c.jewel===1?2:1
  if(solo==='state')fallback.mark=c.mark===1?2:1
  if(solo==='mood')fallback.expression=c.expression===0?2:0
  if(solo==='beard')fallback.beard=c.beard===1?2:1
  return fallback
}
export function mixButton(){
  const title=t('Karıştırma ayarları','Shuffle settings')
  const count=t(keep.size+' bölümü koru',keep.size+(keep.size===1?' section locked':' sections locked'))
  const tip=keep.size?count+' · '+title:title
  const inner=keep.size?icon('Lock',14,2.1)+'<b>'+keep.size+'</b>':icon('SlidersHorizontal',16,2)
  return '<div class="mix-tools"><button data-action="shuffle" class="shuffle">'+icon('Shuffle',17,2)+t('Karıştır','Shuffle')+'</button><button type="button" aria-label="'+tip+'" title="'+tip+'" data-action="mixSettings" class="mix-settings" data-count="'+keep.size+'">'+inner+'</button></div>'
}
export function mixSettings(dialogs){
  const current=new Set(keep)
  let background=shuffleBackground()
  const buttons=sections.map(({key,tr,en})=>'<button class="keep-choice" data-protect="'+key+'"><i></i>'+t(tr,en)+'</button>').join('')
  const html='<div class="keep-body"><p></p>'+
    '<button type="button" role="switch" id="shuffle-background" aria-labelledby="shuffle-background-label" aria-describedby="shuffle-background-hint"><span><b id="shuffle-background-label">'+t('Arka planı da karıştır','Shuffle background')+'</b><small id="shuffle-background-hint">'+t('Sahne ve renk değişir. Işık ve numara korunur.','Changes the scene and color. Keeps the lighting and shirt number.')+'</small></span><i class="switch" aria-hidden="true"></i></button>'+
    '<div class="keep-grid">'+buttons+'</div><div class="keep-foot"><button id="keep-invert">'+icon('RefreshCw',14)+t('Tersini seç','Invert selection')+'</button><button id="keep-none">'+t('Seçimi temizle','Clear selection')+'</button></div></div>'+
    '<footer class="dialog-actions"><button class="secondary-button" data-action="close">'+t('Vazgeç','Cancel')+'</button><button class="primary-button" id="keep-apply">'+icon('Check',17,2.4)+t('Uygula','Apply')+'</button></footer>'
  const dialog=dialogs.open('keep-dialog',t('Karıştırma ayarları','Shuffle settings'),html)
  function sync(){
    const full=current.size===all.length
    for(const el of $$('.keep-choice')){
      const locked=current.has(el.dataset.protect)
      el.setAttribute('aria-pressed',String(locked))
      el.firstElementChild.innerHTML=icon(locked?'Lock':'LockOpen',16,2)
    }
    $('#keep-apply').disabled=full
    $('#keep-none').disabled=!current.size
    $('#keep-invert').disabled=!current.size
    $('#shuffle-background').setAttribute('aria-checked',String(background))
    $('.keep-body p').textContent=full
      ?t('Karıştırmak için en az bir kilidi aç.','Unlock at least one section to shuffle.')
      :t('Korumak istediğin bölümleri kilitle. Oyuncu bilgileri, forma ve klip her zaman korunur.','Lock the sections you want to keep. Player details, kit and clip always stay the same.')
  }
  dialog.onclick=e=>{
    const el=e.target.closest('button')
    if(!el)return
    const key=el.dataset.protect
    if(key){if(current.has(key))current.delete(key);else current.add(key)}
    else if(el.id==='shuffle-background')background=!background
    else if(el.id==='keep-none')current.clear()
    else if(el.id==='keep-invert')for(const k of all){if(current.has(k))current.delete(k);else current.add(k)}
    else if(el.id==='keep-apply'){
      keep=current
      includeBackground=background
      try{
        sessionStorage.setItem(store,JSON.stringify([...keep]))
        sessionStorage.setItem(backgroundStore,String(background))
      }catch{}
      dialogs.close()
      $('.mix-tools').outerHTML=mixButton()
      $('[data-action="mixSettings"]').focus({preventScroll:true})
      return
    }else return
    sync()
  }
  sync()
}
