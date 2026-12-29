import {icon,esc,$,thumb,flag,region,toast,uniqueKey} from './design.js'
import {lineup} from '../art/catalog.js'
import {groups} from './options.js'
import {t,lang} from './i18n.js'
import {list,downloadJSON} from './data.js'
import {mixFace,shuffleBackground} from './shuffle.js'
import {PortraitBatch} from './batch-render.js'
import {openZip} from './batch-zip.js'

const matchKey=s=>s.toLocaleLowerCase(lang).replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const safePicture=item=>/^lineup:\d+$/.test(item.thumb)?thumb('lineup',+item.thumb.slice(7)):
  item.preset!=null?thumb('lineup',item.preset):
  (typeof item.thumb==='string'&&/^data:image\/(webp|png|jpeg);base64,/.test(item.thumb)?item.thumb:'')
const pad=n=>String(n).padStart(2,'0')
const recipe=(base,options,n)=>{
  const data=mixFace(base,{background:options.background})
  if(options.kit){
    const sample=lineup[Math.floor(Math.random()*lineup.length)]
    for(const k of ['kit','collar','kitColor','trim'])data[k]=sample[k]
  }
  data.name=t('Oyuncu ','Player ')+pad(n)
  data.number=(n-1)%99+1
  return data
}
function setup(state){
  return `<form id="batch-form">
    <div class="batch-count">
      <label for="batch-size">${t('Oyuncu sayısı','Players')}</label>
      <input id="batch-size" type="number" inputmode="numeric" min="1" max="50" required value="${state.count}" aria-describedby="batch-limit">
      <span id="batch-limit">/ 50</span>
    </div>
    <div class="batch-checks">
      <label class="inline-check"><input id="batch-background" type="checkbox" ${state.background??shuffleBackground()?'checked':''}>${t('Arka planı karıştır','Shuffle backgrounds')}</label>
      <label class="inline-check"><input id="batch-kit" type="checkbox" ${state.kit?'checked':''}>${t('Formayı karıştır','Shuffle kits')}</label>
    </div>
    <button id="batch-generate" class="primary-button">${icon('Shuffle',16)}${t('Üret','Generate')}</button>
  </form>`
}
function emptyState(tab,search){
  if(tab==='batch')return `<div class="batch-intro">
    <div class="batch-fan" aria-hidden="true">${[17,5,0].map(i=>`<img style="background:${lineup[i].bgColor}" src="${thumb('lineup',i)}" alt="">`).join('')}</div>
    <h3>${t('Bir seferde 50 oyuncuya kadar üret','Generate up to 50 players at once')}</h3>
    <p>${t('Stüdyoda kilitlediğin özellikler korunur. Beğendiklerini kadrona ekleyebilir veya ZIP olarak indirebilirsin.','Features you locked in the studio stay the same. Add your favorites to your squad or download them as a ZIP.')}</p></div>`
  return `<div class="empty-lineup">${icon(search?'Search':'UsersRound',42)}<h3>${search?t('Sonuç bulunamadı','No matches'):t('Kadron boş','Your squad is empty')}</h3>
    <p>${search?t('İsim, ülke, mevki veya numara ile ara.','Search by name, country, position or number.'):t('Kaydettiğin oyuncuları bu tarayıcıda bulabilirsin.','Players saved in this browser will appear here.')}</p>
    <button class="secondary-button" data-switch>${search?t('Aramayı temizle','Clear search'):t('Toplu üret','Batch')}</button></div>`
}
function tile(item,i,saved,generated,deleting){
  const c=item.data,name=esc(c.name||t('İsimsiz oyuncu','Unnamed player'))
  const action=generated?'data-check':'data-pick'
  return `<article class="roster-tile" style="--hue:${c.bgColor}" data-row="${i}">
    <button class="pick-player" ${action}="${i}" aria-label="${name}">
      <div class="roster-pic"><span>${pad(c.number)}</span><img src="${esc(safePicture(item))}" alt=""></div>
      <div class="roster-name"><strong>${name}</strong><small>${generated?groups.expression[c.expression]:flag(c.country)+' '+esc(region(c.country))+' · '+groups.role[c.role]}</small></div>
    </button>
    <button type="button" class="row-check" data-check="${i}" aria-label="${t(name+' seç','Select '+name)}" ${generated?'tabindex="-1"':''}>${icon('Check',16,3)}</button>
    ${generated?`<button class="manage edit-pick" data-pick="${i}" title="${t('Stüdyoda aç','Open in studio')}" aria-label="${t(name+' düzenle','Edit '+name)}">${icon('Pencil',15)}</button>`:''}
    ${saved?`<button title="${t('JSON indir','Download JSON')}" aria-label="${t(name+' dosyasını indir','Download JSON for '+name)}" class="manage save-as" data-backup="${i}">${icon('Download',16)}</button>
       <button title="${t('Kadrodan çıkar','Remove from squad')}" class="manage discard" aria-label="${t(name+' kaydını sil','Remove '+name+' from squad')}" data-discard="${i}">${icon('Trash2',15)}</button>`:''}
    ${deleting?`<div class="discard-check"><strong>${t('Kayıt silinsin mi?','Remove player?')}</strong><button data-confirm="${i}" class="remove">${t('Sil','Remove')}</button><button data-keep>${t('Vazgeç','Cancel')}</button></div>`:''}
  </article>`
}
export function openSquad(dialogs,tab){
  const {api}=dialogs
  const memory=list()
  const lastNumber=memory.reduce((n,p)=>Math.max(n,Number(/^(?:Oyuncu|Player) (\d{1,6})$/.exec(p.data.name)?.[1]||0)),0)
  const state=dialogs.collection??={batch:[],selected:new Map(),count:12,kit:false,number:0}
  state.number=Math.max(state.number,lastNumber)
  const {batch,selected}=state
  const saved=tab==='saved',generated=tab==='batch'
  const known=new Map(memory.map(p=>[p.id,p]))
  const presets=lineup.map((data,i)=>({id:'preset-'+i,preset:i,data,thumb:thumb('lineup',i)}))
  const all=generated?batch:saved?memory:presets
  const available=new Map([...memory,...presets,...batch].map(x=>[x.id,x]))
  for(const id of selected.keys()){
    if(available.has(id))selected.set(id,available.get(id))
    else selected.delete(id)
  }
  const d=dialogs.open('squad-dialog'+(generated?' generating-tab':''),t('Oyuncular','Players'),`
    <div class="dialog-top"><div class="sub-tabs">
      <button id="roster-presets" aria-pressed="${tab==='presets'}">${t('Hazır oyuncular','Presets')} <b>${lineup.length}</b></button>
      <button id="roster-saved" aria-pressed="${saved}">${t('Kadrom','Squad')} <b id="memory-count">${memory.length}</b></button>
      <button id="roster-batch" aria-pressed="${generated}">${t('Toplu üret','Batch')} <b id="batch-count" ${batch.length?'':'hidden'}>${batch.length}</b></button>
    </div>
    ${generated?'':`<label class="find-player">${icon('Search',17)}<input type="search" aria-label="${t('Oyuncu ara','Search players')}" placeholder="${t('Oyuncu ara','Search players')}" id="find-player" maxlength="40"></label>`}
    </div>${generated?setup(state):''}
    <div class="squad-bulk">
      <button id="toggle-visible"></button>
      <span id="selection-count" role="status"></span>
      <button id="clear-picks">${t('Seçimi temizle','Clear selection')}</button>
      ${generated?`<button id="clear-batch">${t('Seriyi temizle','Clear batch')}</button>`:''}
    </div>
    <div id="batch-progress" class="batch-meter" role="status" hidden>
      <div class="job-progress"><span></span><progress></progress></div>
      <button id="stop-batch">${t('Durdur','Stop')}</button>
    </div>
    <div class="squad-body"><div id="players" class="players"></div></div>
    <footer class="dialog-actions roster-actions">
      <button id="file-btn" class="secondary-button">${icon('FolderOpen',17)}${t('Dosya aç','Open player file')}</button>
      <button id="save-player" class="primary-button">${icon('BookmarkPlus',17)}${t('Kadroya ekle','Add to squad')}</button>
      <p id="batch-help">${t('Ürettiklerin bu sekmede sayfayı yenileyene kadar kalır.','Generated players stay here until you refresh the page.')}</p>
      <button id="save-group" class="secondary-button">${icon('BookmarkPlus',17)}${t('Kadroya ekle','Add to squad')}</button>
      <button id="download-group" class="primary-button">${icon('Archive',17)}${t('ZIP indir','Download ZIP')}</button>
    </footer>`)
  const grid=$('#players'),search=$('#find-player'),bulk=d.querySelector('.squad-bulk')
  let visible=[],deleting=-1,controller=null
  const count=$('#batch-count')
  function sync(){
    count.hidden=!batch.length
    count.textContent=batch.length
    bulk.hidden=!visible.length&&!selected.size
    const picked=visible.filter(i=>selected.has(all[i].id)).length
    const total=selected.size
    $('#toggle-visible').hidden=!visible.length
    $('#toggle-visible').innerHTML=visible.length&&picked===visible.length?
      icon('Check',16)+t('Seçimi kaldır','Deselect all'):icon('Square',15)+(search?.value?t('Sonuçları seç','Select results'):t('Tümünü seç','Select all'))
    $('#selection-count').textContent=total?total+t(' seçili',' selected'):''
    $('#clear-picks').hidden=!total
    if(generated)$('#clear-batch').hidden=!batch.length||!!controller||!!total
    $('#file-btn').hidden=$('#save-player').hidden=generated||!!total
    $('#batch-help').hidden=!generated||!!total
    $('#download-group').hidden=!total
    $('#save-group').hidden=![...selected.keys()].some(id=>!known.has(id))
    for(const el of grid.querySelectorAll('[data-check]')){
      const on=selected.has(all[el.dataset.check].id)
      el.setAttribute('aria-pressed',on)
      el.closest('article').classList.toggle('selected',on)
    }
  }
  function draw(){
    const q=matchKey(search?.value.trim()||'')
    visible=[]
    grid.innerHTML=all.map((item,i)=>{
      const c=item.data
      if(q&&!matchKey([c.name,c.number,region(c.country),groups.role[c.role]].join(' ')).includes(q))return ''
      visible.push(i)
      return tile(item,i,saved,generated,i===deleting)
    }).join('')||emptyState(tab,q)
    sync()
  }
  function toggle(item,on){
    if(on)selected.set(item.id,item)
    else selected.delete(item.id)
  }
  draw()
  dialogs.end=()=>controller?.abort()
  for(const key of ['presets','saved','batch'])$('#roster-'+key).onclick=()=>{if(tab!==key)dialogs.squad(key)}
  $('#file-btn').onclick=()=>$('#file').click()
  $('#save-player').onclick=()=>dialogs.identity(true)
  $('#toggle-visible').onclick=()=>{
    const add=visible.some(i=>!selected.has(all[i].id))
    for(const i of visible)toggle(all[i],add)
    sync()
  }
  $('#clear-picks').onclick=()=>{selected.clear();sync()}
  $('#download-group').onclick=()=>openZip(dialogs,tab,[...selected.values()].map(item=>({data:item.data,picture:safePicture(item)})))
  $('#save-group').onclick=()=>{
    const items=[...selected.values()].filter(item=>!known.has(item.id))
    const added=api.hist.saveGroup(items.map(item=>item.preset==null?item:{...item,thumb:'lineup:'+item.preset}))
    if(added===null){toast(t('Kayıt alanı dolu. ZIP ile indirebilirsin.','Storage is full. Download a ZIP instead.'),'TriangleAlert');return}
    for(const item of items)known.set(item.id,item)
    $('#memory-count').textContent=known.size
    api.renderInfo()
    toast(t(added+' oyuncu kadroya eklendi',added+(added===1?' player':' players')+' added to squad'))
    if(saved)dialogs.squad('saved')
    else sync()
  }
  if(search)search.oninput=draw
  grid.onclick=e=>{
    const hit=e.target.closest('button')
    if(!hit||!d.isConnected)return
    const a=hit.dataset
    if('check'in a){
      const item=all[a.check]
      toggle(item,!selected.has(item.id));sync()
    }else if('pick'in a){
      dialogs.close();api.resetDraft(all[a.pick].data)
    }else if('backup'in a)downloadJSON(all[a.backup].data)
    else if('discard'in a){deleting=Number(a.discard);draw()}
    else if('keep'in a){deleting=-1;draw()}
    else if('confirm'in a){
      const item=all[a.confirm]
      if(api.hist.remove(item.id)){
        selected.delete(item.id);api.renderInfo();dialogs.squad('saved');toast(t('Kayıt silindi','Player removed'))
      }
    }else if('switch'in a){
      if(search?.value){search.value='';draw()}
      else dialogs.squad('batch')
    }
  }
  if(!generated)return
  const form=$('#batch-form'),meter=$('#batch-progress'),clear=$('#clear-batch')
  const base=api.hist.c
  $('#stop-batch').onclick=()=>controller?.abort()
  clear.onclick=()=>{
    if(!clear.dataset.confirm){
      clear.textContent=t('Silinsin mi?','Clear batch?')
      clear.dataset.confirm='yes'
      setTimeout(()=>{clear.textContent=t('Seriyi temizle','Clear batch');delete clear.dataset.confirm},3500)
      return
    }
    batch.length=0
    dialogs.squad('batch')
  }
  $('#batch-size').onfocus=e=>e.target.select()
  $('#batch-size').onchange=e=>{if(e.target.validity.valid)state.count=e.target.valueAsNumber}
  $('#batch-background').onchange=e=>state.background=e.target.checked
  $('#batch-kit').onchange=e=>state.kit=e.target.checked
  form.onsubmit=async e=>{
    e.preventDefault()
    if(controller)return
    const n=$('#batch-size').valueAsNumber
    if(!Number.isInteger(n)||n<1||n>50)return
    const opts={kit:$('#batch-kit').checked,background:$('#batch-background').checked}
    controller=new AbortController()
    const {signal}=controller
    const progress=meter.querySelector('progress')
    const report=i=>{
      progress.max=n;progress.value=i
      meter.querySelector('span').textContent=`${i} / ${n} ${t('oyuncu hazır','ready')}`
    }
    const disabled=d.querySelectorAll('#batch-form button,#batch-form input,.sub-tabs button,#download-group,#save-group')
    disabled.forEach(el=>el.disabled=true)
    meter.hidden=false;report(0);sync()
    let renderer,ready=0
    try{
      renderer=new PortraitBatch(256,false,signal)
      for(let i=0;i<n;i++){
        if(signal.aborted)break
        const data=recipe(base,opts,state.number+1)
        const canvas=await renderer.render(data)
        if(signal.aborted)break
        const picture=canvas.toDataURL('image/webp',.87)
        const item={id:'generated-'+uniqueKey(),data,thumb:picture}
        state.number++
        if(!batch.length)grid.replaceChildren()
        const index=batch.push(item)-1
        grid.insertAdjacentHTML('beforeend',tile(item,index,false,true,false))
        visible.push(index)
        sync()
        if(!i)grid.children[index].scrollIntoView({block:'nearest'})
        report(++ready)
        await new Promise(ok=>setTimeout(ok,0))
      }
    }catch(error){
      if(!signal.aborted){console.error(error);toast(t('Üretim durdu. Daha küçük bir sayı dene.','Generation stopped. Try fewer players.'),'TriangleAlert')}
    }finally{
      renderer?.dispose()
      controller=null
      if(d.isConnected){
        disabled.forEach(el=>el.disabled=false)
        meter.hidden=true
        draw()
        if(signal.aborted)toast(t(ready+' oyuncu hazır. Üretim durduruldu.','Generation stopped. '+ready+(ready===1?' player':' players')+' ready.'),'Info')
      }
    }
  }
}
