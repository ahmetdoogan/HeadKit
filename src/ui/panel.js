import {icon,btn,esc,thumb,labels,categories,tileGroup,colorMap,$,$$,toast} from './design.js'
import {colors,defaults} from '../art/catalog.js'
import {groups} from './options.js'
import {t,lang} from './i18n.js'
import {makeWorker} from './runner.js'
import {mixButton} from './shuffle.js'
import {controls,expression} from '../art/pose.js'

const speeds={
  tr:new Intl.NumberFormat('tr',{minimumFractionDigits:1,maximumFractionDigits:2}),
  en:new Intl.NumberFormat('en',{minimumFractionDigits:1,maximumFractionDigits:2})
}
const percentages=new Set(['intensity','dirt','sweat','tears','redness','dye','lighting'])
const slider=(key,label,v,lo=0,hi=100,step=1,display=valueText(key,v))=>
  '<label class="slider-setting" for="edit-'+key+'"><span>'+label+'<output id="out-'+key+'">'+display+'</output></span><input id="edit-'+key+'" data-slider="'+key+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+v+'" style="--filled:'+100*(v-lo)/(hi-lo)+'%"></label>'
function valueText(k,v){
  if(k==='speed')return speeds[lang].format(.5+Number(v)/100)+'×'
  if(k==='turn'||k==='nod')return Number(v)>0?'+'+v+'°':v+'°'
  return percentages.has(k)?t('%'+v,v+'%'):String(v)
}
function chips(k,c){
  return '<div class="chip-row">'+groups[k].map((label,i)=>'<button class="choice" data-field="'+k+'" data-option="'+i+'" aria-pressed="'+(c[k]===i)+'">'+esc(label)+'</button>').join('')+'</div>'
}
function swatches(k,c){
  const current=c[k].toLowerCase(),data=colors[colorMap[k]],same=data.some(s=>s.toLowerCase()===current)
  const list=data.map((v,i)=>{
    const hue=v.toLowerCase(),label=labels[k]+' '+(i+1)+', '+hue
    return '<button class="swatch" aria-label="'+label+'" title="'+hue+'" data-field="'+k+'" data-option="'+hue+'" aria-pressed="'+(hue===current)+'" style="--swatch:'+hue+'"><i></i></button>'
  }).join('')
  const linkLabel=k==='hairColor'?t('Kaş ve sakala uygula','Apply to brows and beard'):t('Saçla eşle','Match hair')
  const linker=['hairColor','browColor','beardColor'].includes(k)?'<button class="link-color" data-link="'+k+'">'+icon('Link2',16)+linkLabel+'</button>':''
  const custom=t('Özel ','Custom ')+labels[k].toLocaleLowerCase(lang)
  return '<div class="swatches">'+list+'<label class="swatch custom-color '+(!same?'manual':'')+'" style="--swatch:'+current+'"><i>'+icon('Plus',16,2)+'</i><input type="color" aria-label="'+custom+'" data-color="'+k+'" value="'+current+'"></label></div><div class="palette-caption">'+linker+'<span data-hex="'+k+'">'+current.toUpperCase()+'</span></div>'
}
const fineGroups=['Mouth and jaw','Eyes','Brows','Gaze and emotion']
const fineLabels={
  smile:'Smile',smirk:'Lip asymmetry',jaw:'Jaw opening',teeth:'Teeth visibility',
  upper:'Upper lip',pout:'Pucker',narrow:'Narrow mouth',
  blinkL:'Close left eye',blinkR:'Close right eye',squintL:'Squint left eye',squintR:'Squint right eye',
  liftL:'Open left eye',liftR:'Open right eye',browL:'Lower left brow',browR:'Lower right brow',
  angleL:'Left brow angle',angleR:'Right brow angle',lookX:'Horizontal gaze',lookY:'Vertical gaze',cry:'Tears'
}
function detail(c){
  const values=expression(c.expression,1,c)
  const options=groups.expression.map((label,i)=>'<option value="'+i+'" '+(i===c.expression?'selected':'')+'>'+esc(label)+(c.custom?.[i]?'  •':'')+'</option>').join('')
  const section=([group,rows],index)=>{
    const title=t(group,fineGroups[index])
    const reset=t(title+' ayarlarını sıfırla','Reset '+title.toLowerCase())
    return '<section class="fine-group"><div class="fine-caption"><h3>'+title+'</h3><button data-reset-fine="'+index+'" aria-label="'+reset+'" title="'+t('Bu grubu sıfırla','Reset this group')+'">'+icon('RotateCcw',14)+'</button></div><div class="fine-grid">'+
      rows.map(([name,label,lo,hi])=>slider('pose-'+name,t(label,fineLabels[name]),Math.round(100*values[name]),lo,hi)).join('')+'</div></section>'
  }
  return '<div class="fine-choice"><label for="fine-mood">'+labels.expression+'</label><select class="pill-select" id="fine-mood">'+options+'</select></div>'+
    '<p class="fine-description">'+t('Her ifade kendi ayarlarını saklar. Bu değişiklikler klipte de görünür.','Each expression keeps its own settings. Changes also appear in your clip.')+'</p>'+
    slider('intensity',labels.intensity,c.intensity)+controls.map(section).join('')
}
function tiles(k,c,dynamic){
  const selected=c[k]
  return '<div class="tile-set tile-'+k+'" style="--columns:'+tileGroup[k]+'">'+groups[k].map((label,i)=>{
    const pending=k==='expression'&&dynamic.pending&&!dynamic[i]
    const img=k==='expression'&&dynamic[i]?dynamic[i]:pending?'':thumb(k,i)
    return '<button class="tile" data-field="'+k+'" data-option="'+i+'" aria-pressed="'+(i===selected)+'" title="'+esc(label)+'"><span class="tile-pic'+(pending?' preparing':'')+'">'+(pending?icon('Smile',25):'')+(k==='expression'&&c.custom?.[i]?'<i class="custom-dot" title="'+t('Özel mimik','Custom expression')+'"></i>':'')+'<img '+(img?'src="'+img+'" ':'')+'alt="" draggable="false" decoding="async" loading="'+(i<16?'eager':'lazy')+'"><span class="picked">'+icon('Check',11,3.4)+'</span></span><span class="caption">'+label+'</span></button>'
  }).join('')+'</div>'
}
export class Panel{
  constructor(api){
    this.api=api
    this.index=0;this.pages={};this.dynamic={}
    this.rail=$('#rail');this.core=$('#custom')
    this.scroll={}
    this.drawRail()
    this.rail.addEventListener('click',e=>{
      const el=e.target.closest('[data-cat]')
      if(!el)return
      this.open(+el.dataset.cat)
    })
    this.core.addEventListener('click',e=>this.click(e))
    this.core.addEventListener('input',e=>this.input(e))
    this.core.addEventListener('change',e=>{
      if(e.target.matches('[data-slider],[data-color]')){
        this.finalizeEdit()
        if(e.target.matches('[data-color]'))this.draw(true)
      }
    })
    this.core.addEventListener('focusout',()=>this.finalizeEdit())
    this.draw()
  }
  drawRail(){
    this.rail.innerHTML=categories.map((c,i)=>'<button class="cat" data-cat="'+i+'" aria-label="'+c.title+'" aria-pressed="'+(i===this.index)+'">'+icon(c.icon,25,1.68)+'<span>'+c.name+'</span></button>').join('')
  }
  refreshLanguage(){
    this.finalizeEdit()
    const {scrollTop,scrollLeft}=this.rail
    this.drawRail()
    this.rail.scrollTop=scrollTop
    this.rail.scrollLeft=scrollLeft
    this.draw(true)
    this.core.querySelector('[data-page][aria-pressed="true"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  get cat(){return categories[this.index]}
  get page(){return this.pages[this.index]||0}
  get fields(){return this.cat.pages[this.page].slice(1)}
  get stamp(){return this.index+'-'+this.page}
  get c(){return this.api.hist.c}
  rememberLocation(){
    if($('#options'))this.scroll[this.stamp]=$('#options').scrollTop
  }
  open(index,page){
    this.finalizeEdit()
    this.rememberLocation()
    this.index=index
    if(page!==undefined)this.pages[index]=page
    this.rail.querySelectorAll('.cat').forEach((t,i)=>t.setAttribute('aria-pressed',String(i===index)))
    this.rail.children[index].scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})
    this.draw()
  }
  field(k){
    const c=this.c,h=this.api.run
    if(k==='fine')return detail(c)
    if(k==='intensity'||k==='speed')return slider(k,labels[k],c[k])
    if(k==='gaze'){
      const toggle=(glyph,action,title,enabled)=>'<div class="check-line"><span>'+icon(glyph,20)+title+'</span><button aria-label="'+title+'" data-action="'+action+'" class="switch" aria-pressed="'+enabled+'"></button></div>'
      return toggle('Orbit','orbit',t('Otomatik dönüş','Auto-rotate'),h.orbit)+toggle('Activity','play',t('Animasyon','Animation'),!h.paused)
    }
    if(k==='pupils'){
      const title=t('Göz yönü','Eye direction')
      const names=t(
        ['Sol üst','Yukarı','Sağ üst','Sol','Merkez','Sağ','Sol alt','Aşağı','Sağ alt'],
        ['Up left','Up','Up right','Left','Center','Right','Down left','Down','Down right']
      )
      return '<div class="control-block"><div class="control-name">'+title+'</div><div class="gaze-pad" role="group" aria-label="'+title+'">'+names.map((name,i)=>{
        const x=i%3-1,y=Math.floor(i/3)-1
        return '<button class="gaze" title="'+name+'" aria-label="'+name+'" data-look="'+x+','+y+'" aria-pressed="'+(Math.sign(h.lookX)===x&&Math.sign(h.lookY)===y)+'">'+(i===4?icon('Eye',25):'<span style="transform:rotate('+Math.atan2(y,x)+'rad)">'+icon('ArrowRight',20)+'</span>')+'</button>'
      }).join('')+'</div></div>'
    }
    if(k==='angles')return slider('turn',t('Baş dönüşü','Head turn'),Math.round(h.angle),-26,26)+
      slider('nod',t('Baş eğimi','Head tilt'),Math.round(h.pitch),-9,9)+
      '<button class="subtle-button" data-action="front">'+icon('ScanFace',17)+t('Önden bak','Front view')+'</button>'
    const name=labels[k]
    if(tileGroup[k]){
      const header=this.fields.length>1&&k!=='expression'&&!(this.fields[0]===k&&['head','eye','brow','kit','backdrop','lips','mark','paint'].includes(k))
      return '<section class="control-block">'+(header?'<h3>'+name+'</h3>':'')+tiles(k,c,this.dynamic)+'</section>'
    }
    if(colorMap[k])return '<section class="control-block"><h3>'+name+'</h3>'+swatches(k,c)+'</section>'
    if(k==='idle')return '<div class="idle-options">'+groups.idle.map((v,i)=>'<button data-field="idle" data-option="'+i+'" class="idle-choice" aria-pressed="'+(i===c.idle)+'">'+icon(['Wind','Activity','HeartPulse','Sun','Eye'][i],21)+'<span>'+v+'</span>'+icon('Check',18)+'</button>').join('')+'</div>'
    if(groups[k])return '<section class="control-block"><h3>'+name+'</h3>'+chips(k,c)+'</section>'
    if(typeof c[k]==='boolean')return '<div class="check-line"><span>'+name+'</span><button aria-label="'+name+'" data-field="'+k+'" data-option="'+(!c[k])+'" class="switch" aria-pressed="'+c[k]+'"></button></div>'
    return slider(k,name,c[k])
  }
  draw(keep=false){
    if(keep)this.rememberLocation()
    const main=this.cat,c=this.c
    const hasSecond=main.pages.length>1
    const first=this.fields[0]
    const mainHeader='<div class="panel-heading"><h2>'+main.title+'</h2><div>'+btn('resetPage','RotateCcw',t('Bu sayfayı sıfırla','Reset this tab'),'muted',18)+'</div></div>'
    const pages=hasSecond?'<div class="sub-tabs">'+main.pages.map((pg,i)=>'<button data-page="'+i+'" aria-pressed="'+(i===this.page)+'">'+pg[0]+'</button>').join('')+'</div>':''
    const fields=this.fields.filter(k=>k!=='intensity')
    this.previews()
    this.core.innerHTML='<header class="editor-header">'+mainHeader+pages+'</header><div class="options" id="options">'+fields.map(k=>this.field(k)).join('')+(first==='expression'?'<div class="mobile-intensity">'+this.field('intensity').replaceAll('edit-intensity','edit-smIntensity').replaceAll('out-intensity','out-smIntensity')+'</div>':'')+'</div>'+
       (first==='expression'?'<div class="intensity">'+this.field('intensity')+'</div>':'')+
       '<footer class="edit-actions">'+mixButton()+'<button class="roster-button" data-action="save">'+icon('BookmarkPlus',18,2)+t('Kadroya ekle','Add to squad')+'</button></footer>'
    $('#options').scrollTop=this.scroll[this.stamp]||0
  }
  refreshControls(){
    const r=this.api.run
    this.core.querySelector('[data-action="orbit"]')?.setAttribute('aria-pressed',r.orbit)
    this.core.querySelector('[data-action="play"]')?.setAttribute('aria-pressed',!r.paused)
    for(const [k,v] of [['turn',Math.round(r.angle)],['nod',Math.round(r.pitch)]]){
      const el=$('#edit-'+k)
      if(el&&document.activeElement!==el){el.value=v;this.styleSlider(el)}
    }
    $$('.gaze').forEach(el=>{
      let [x,y]=el.dataset.look.split(',').map(Number)
      el.setAttribute('aria-pressed',String(Math.sign(r.lookX)===x&&Math.sign(r.lookY)===y))
    })
  }
  click(e){
    const el=e.target.closest('button')
    if(!el)return
    if(el.dataset.page!==undefined){this.open(this.index,+el.dataset.page);return}
    if(el.dataset.resetFine!==undefined){
      const id=this.c.expression,custom={...this.c.custom},values={...custom[id]}
      for(const [k] of controls[+el.dataset.resetFine][1])delete values[k]
      custom[id]=values
      this.api.apply({custom});return
    }
    if(el.dataset.look){
      const h=this.api.run,[x,y]=el.dataset.look.split(',').map(Number)
      h.lookX=x*.84;h.lookY=y*.8;h.notify();this.refreshControls();return
    }
    if(el.dataset.link){
      const k=el.dataset.link
      this.api.apply(k==='hairColor'?{browColor:this.c.hairColor,beardColor:this.c.hairColor}:{[k]:this.c.hairColor})
      toast(t('Renkler eşleşti','Colors matched'));return
    }
    if(el.dataset.field){
      const key=el.dataset.field,v=el.dataset.option
      const value=typeof this.c[key]==='string'?v:typeof this.c[key]==='boolean'?v==='true':+v
      if(this.c[key]===value)return
      let patch={[key]:value}
      if(key==='tipColor'&&this.c.dye<4)patch.dye=70
      if(key==='idle'&&this.api.run.paused)this.api.run.play()
      if(key==='expression'&&this.c.intensity===0)patch.intensity=100
      this.api.apply(patch,{panel:false})
      if(colorMap[key]||typeof value==='boolean'||(key==='expression'&&patch.intensity)){
        this.draw(true);return
      }
      el.closest('.tile-set,.chip-row,.idle-options')?.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',item===el))
    }
  }
  reset(){
    const patch={}
    this.fields.forEach(k=>{if(k in defaults)patch[k]=defaults[k]})
    if(this.fields.includes('fine')){
      patch.custom={...this.c.custom}
      delete patch.custom[this.c.expression]
      patch.intensity=100
    }
    if(this.fields.includes('pupils'))this.api.run.reset()
    if(this.fields.includes('gaze')&&this.api.run.orbit)this.api.run.orbitToggle()
    if(Object.keys(patch).length)this.api.apply(patch)
    this.refreshControls()
    toast(t('Sayfa sıfırlandı','Tab reset'),'RotateCcw')
  }
  finalizeEdit(){
    if(this.start){
      if(JSON.stringify(this.c)!==JSON.stringify(this.start))this.api.hist.record(this.start)
      this.start=null;this.api.refresh()
    }
  }
  styleSlider(el){
    const k=el.dataset.slider,v=+el.value
    el.style.setProperty('--filled',100*(v-el.min)/(el.max-el.min)+'%')
    const label=$('#out-'+k);if(label)label.textContent=valueText(k,v)
    if(k==='intensity'){
      const mini=$('#out-smIntensity');if(mini)mini.textContent=valueText(k,v)
      this.core.querySelectorAll('[data-slider="intensity"]').forEach(sl=>{sl.value=v;sl.style.setProperty('--filled',v+'%')})
    }
  }
  input(e){
    const t=e.target
    if(t.id==='fine-mood'){
      this.api.apply({expression:+t.value,intensity:this.c.intensity||100})
      return
    }
    if(t.dataset.slider){
      const k=t.dataset.slider,val=+t.value,h=this.api.run
      this.styleSlider(t)
      if(k==='turn')return h.setPose(val)
      if(k==='nod')return h.setPose(h.angle,val)
      if(!this.start)this.start=this.c
      if(k.startsWith('pose-')){
        const id=this.c.expression,custom={...this.c.custom}
        custom[id]={...custom[id],[k.slice(5)]:val}
        this.api.apply({custom},{remember:false,panel:false})
        $('#fine-mood').options[id].textContent=groups.expression[id]+(this.c.custom?.[id]?'  •':'')
        return
      }
      this.api.apply({[k]:val},{remember:false,panel:false})
    }
    if(t.dataset.color){
      let color=t.dataset.color
      if(!this.start)this.start=this.c
      t.parentElement.style.setProperty('--swatch',t.value)
      t.parentElement.classList.add('manual')
      this.api.apply({[color]:t.value,...(color==='tipColor'&&this.c.dye===0?{dye:72}:{})},{remember:false,panel:false})
      this.core.querySelector('[data-hex="'+color+'"]').textContent=t.value.toUpperCase()
    }
  }
  previews(){
    if(this.index||this.page)return
    const data={...this.c,track:undefined,expression:0,intensity:100,speed:50,idle:0,name:'',country:'',number:0,role:0,showNumber:true,backdrop:0,bgColor:'',lighting:26}
    const stamp=JSON.stringify(data)
    if(stamp===this.dynamicStamp)return
    if(!this.dynamicStamp)this.original=JSON.stringify({...defaults,name:'',country:'',number:0,role:0,bgColor:''})
    this.dynamicStamp=stamp
    const outdated=this.dynamic
    setTimeout(()=>{for(const v of Object.values(outdated))if(typeof v==='string')URL.revokeObjectURL(v)},2200)
    this.dynamic={}
    const urls=this.dynamic
    const seq=(this.previewSeq||0)+1;this.previewSeq=seq
    if(stamp===this.original){
      this.worker?.postMessage({type:'cancel'})
      return
    }
    if(!this.worker)this.worker=makeWorker()
    if(!this.worker)return
    urls.pending=true
    const fallback=()=>{
      if(seq!==this.previewSeq)return
      urls.pending=false
      for(const img of this.core.querySelectorAll('.tile-pic.preparing img')){
        img.src=thumb('expression',img.closest('[data-option]').dataset.option)
        img.parentElement.classList.remove('preparing')
        img.parentElement.querySelector(':scope > .glyph')?.remove()
      }
    }
    this.worker.onerror=()=>{fallback();this.worker.terminate();this.worker=null}
    this.worker.onmessage=e=>{
      const d=e.data
      if(d.type==='stalled'&&d.seq===this.previewSeq){fallback();return}
      if(d.type!=='expression'||d.seq!==this.previewSeq)return
      const prev=urls[d.i]
      if(prev)URL.revokeObjectURL(prev)
      urls[d.i]=URL.createObjectURL(d.blob)
      const img=this.core.querySelector('[data-field="expression"][data-option="'+d.i+'"] img')
      if(img){
        img.onload=()=>{
          img.parentElement.classList.remove('preparing')
          img.parentElement.querySelector(':scope > .glyph')?.remove()
        }
        img.src=urls[d.i]
      }
    }
    this.worker.postMessage({type:'expression',c:this.c,seq})
  }
}
