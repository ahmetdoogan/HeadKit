import {icon,esc,btn,emblem,$,$$,playerName,thumb,flag,region,toast} from './ui/design.js'
import {lang,t,onLanguageChange,setLanguage} from './ui/i18n.js'
import {groups} from './ui/options.js'
import {sanitize} from './art/catalog.js'
import {Runner} from './ui/runner.js'
import {History,list} from './ui/data.js'
import {mixFace,mixSettings} from './ui/shuffle.js'
import {Panel} from './ui/panel.js'
import {Dialogs} from './ui/dialogs.js'

$('#app').innerHTML=`
  <header class="topbar"></header>
  <main id="studio" class="workspace">
    <section id="stage" class="stage">
      <canvas id="model" tabindex="0"></canvas>
      <div class="stage-tint"></div>
      <div class="stage-tools"></div>
      <div class="player-bar"></div>
      <div class="processing" id="progress" hidden>${icon('LoaderCircle',17)}<span></span></div>
      <div class="starting">${icon('LoaderCircle',32)}</div>
    </section>
    <nav id="rail" class="rail"></nav>
    <aside id="custom" class="custom"></aside>
  </main>`

function navigation(action,glyph,caption,extra=''){
  const current=action==='studio'?' aria-current="page"':''
  return `<button data-action="${action}" aria-label="${caption}" title="${caption}"${current}>
    ${icon(glyph,action==='story'?17:18)}<span>${caption}</span>${extra}</button>`
}

// Rebuild only the controls, leaving the canvas, active pose and editor intact.
function renderShell(){
  document.documentElement.lang=lang
  document.title=t('HeadKit — Futbolcu Stüdyosu','HeadKit — Football portrait studio')
  $('meta[name=description]').content=t(
    '3B futbolcu portreleri oluştur, mimiklerini canlandır ve seçtiğin kadroyu PNG ya da JSON olarak indir.',
    'Create 3D football portraits, animate expressions and download your squad as PNG or JSON.'
  )
  const language=t('Dil','Language')
  const exportLabel=t('Dışa aktar','Export')
  $('.topbar').innerHTML=`
    <button class="wordmark" aria-label="${t('HeadKit stüdyosu','HeadKit studio')}" data-action="studio">
      ${emblem}<span>Head<b>Kit</b></span>
    </button>
    <div class="main-line"></div>
    <nav class="primary-nav" aria-label="${t('Bölümler','Sections')}">
      ${navigation('studio','UserRoundPen',t('Stüdyo','Studio'))}
      ${navigation('squad','UsersRound',t('Kadrom','Squad'),'<small id="savedCount" hidden></small>')}
      ${navigation('batch','Layers3',t('Toplu üret','Batch'))}
      ${navigation('story','Film',t('Klip','Clip'),'<i id="has-clip" hidden></i>')}
    </nav>
    <div class="toolbar">
      <label class="language-picker" title="${language}">
        ${icon('Earth',16)}
        <span aria-hidden="true">${lang.toUpperCase()}</span>${icon('ChevronDown',12,2)}
        <select id="language" aria-label="${language}">
          <option lang="en" value="en">English</option>
          <option lang="tr" value="tr">Türkçe</option>
        </select>
      </label>
      ${btn('undo','Undo2',t('Geri al (Ctrl+Z)','Undo (Ctrl+Z)'),'muted',19)}
      ${btn('redo','Redo2',t('Yinele (Ctrl+Shift+Z)','Redo (Ctrl+Shift+Z)'),'muted',19)}
      <i class="main-line"></i>
      ${btn('load','FolderOpen',t('Oyuncu dosyası aç','Open player file'),'muted open-file',20)}
      <button class="export-button" aria-label="${exportLabel}" data-action="export">
        ${icon('Download',18,2.25)}<span>${exportLabel}</span>
      </button>
    </div>`
  const picker=$('#language')
  picker.value=lang
  picker.onchange=()=>setLanguage(picker.value)
  $('#stage').setAttribute('aria-label',t('Canlı futbolcu portresi','Live player portrait'))
  $('#model').setAttribute('aria-label',t('Futbolcuyu çevirmek için sürükle veya yön tuşlarını kullan.','Drag or use the arrow keys to turn the player.'))
  const presets=t('Hazır oyuncular','Presets')
  $('.stage-tools').innerHTML=`
    <button class="pick-preset glass" data-action="presets" aria-label="${presets}" title="${presets}">
      <span class="stack">${[2,1,0].map(i=>'<img src="'+thumb('lineup',i)+'" alt="">').join('')}</span>
      <span>${presets}</span>${icon('ChevronDown',16,2.1)}
    </button>
    <div class="right-tools">
      <div class="zoom glass">
        ${btn('out','Minus',t('Uzaklaştır','Zoom out'),'',18)}
        ${btn('in','Plus',t('Yakınlaştır','Zoom in'),'',18)}
      </div>
      ${btn('expand','Maximize',t('Tam ekran','Full screen'),'glass',18)}
    </div>`
  $('.player-bar').innerHTML=`
    <button class="player-name" data-action="identity" aria-label="${t('Oyuncu bilgilerini düzenle','Edit player details')}">
      <span class="passport" id="passport"></span><strong id="playerName"></strong>
      <i class="edit-name">${icon('Pencil',15,2.2)}</i>
    </button>
    <div class="motion-dock glass">
      ${btn('play','Pause',t('Duraklat','Pause'),'play',17)}<i></i>
      ${btn('left','ChevronLeft',t('Sola çevir','Turn left'),'turn',19)}
      <button id="front" class="front" data-action="front" title="${t('Bakışı ve yakınlaştırmayı sıfırla','Reset view and zoom')}">${t('Önden','Front')}</button>
      ${btn('right','ChevronRight',t('Sağa çevir','Turn right'),'turn',19)}<i></i>
      ${btn('orbit','Orbit',t('Otomatik döndür','Auto-rotate'),'orbit',25)}
    </div>`
  $('#progress span').textContent=t('Hazırlanıyor','Preparing')
  $('#rail').setAttribute('aria-label',t('Özelleştirme','Customize'))
}
renderShell()
const hist=new History()
const api={hist,apply,refresh,renderInfo,showPanel,resetDraft}
let panel,dialogs
const run=api.run=new Runner($('#model'),hist.c,{
  controls:controlUI,
  busy:show=>{$('#progress').hidden=!show},
  first:()=>{
    $('#stage').classList.add('rendered')
    const hash=location.hash.split('/')
    if(hash[0]==='#klip')dialogs.story()
    if(hash[0]==='#toplu-uret')dialogs.squad('batch')
  }
})
panel=api.panel=new Panel(api)
dialogs=api.dialogs=new Dialogs(api)
function controlUI(){
  const dock=$('.motion-dock')
  dock.querySelector('.play').innerHTML=icon(run.paused?'Play':'Pause',17)
  const title=run.paused?t('Oynat','Play'):t('Duraklat','Pause')
  dock.querySelector('.play').setAttribute('aria-label',title)
  dock.querySelector('.play').title=title
  $$('.orbit').forEach(el=>el.setAttribute('aria-pressed',run.orbit))
  panel?.refreshControls()
}
function renderInfo(){
  const c=hist.c
  $('#playerName').textContent=playerName(c.name||t('İsimsiz oyuncu','Unnamed player'),c.country)
  $('#passport').innerHTML='<span class="country" title="'+esc(region(c.country))+'">'+flag(c.country)+'</span><span>'+esc(region(c.country))+'</span><i></i><span>'+groups.role[c.role]+'</span><i></i><span>#'+String(c.number).padStart(2,'0')+'</span>'
  $('#has-clip').hidden=!c.track
  const n=list().length;$('#savedCount').textContent=n;$('#savedCount').hidden=!n
}
function refresh(){
  $('[data-action="undo"]').disabled=!hist.undoList.length
  $('[data-action="redo"]').disabled=!hist.redoList.length
  renderInfo()
}
function apply(value,opts={}){
  if(!hist.apply(value,opts))return false
  run.set(hist.c)
  if(opts.panel!==false)panel.draw(true)
  refresh()
  return true
}
function resetDraft(value){
  apply({track:null,custom:null,...value})
  run.reset()
}
function showPanel(index,page){panel.open(index,page)}
function travel(n){
  panel.finalizeEdit()
  if(hist.go(n)){
    run.set(hist.c);panel.draw(true);refresh()
  }
}
function expand(){
  let active=$('#stage').classList.toggle('expanded')
  $('#app').classList.toggle('full',active)
  const b=$('[data-action="expand"]')
  b.innerHTML=icon(active?'Minimize':'Maximize',18)
  b.title=active?t('Editöre dön','Back to editor'):t('Tam ekran','Full screen');b.setAttribute('aria-label',b.title)
  run.needFit=true
}
const actions={
  studio:()=>{dialogs.close();if($('#app').classList.contains('full'))expand()},
  presets:()=>dialogs.squad('presets'),squad:()=>dialogs.squad('saved'),
  batch:()=>dialogs.squad('batch'),
  identity:()=>dialogs.identity(false),save:()=>dialogs.identity(true),
  export:()=>dialogs.export(),load:()=>$('#file').click(),
  story:()=>dialogs.story(),undo:()=>travel(-1),redo:()=>travel(1),
  mixSettings:()=>mixSettings(dialogs),
  shuffle:()=>{apply(mixFace(hist.c));toast(t('Yeni görünüm hazır','New look ready'),'Shuffle')},
  resetPage:()=>panel.reset(),play:()=>run.play(),orbit:()=>run.orbitToggle(),
  front:()=>run.reset(),left:()=>run.setPose(run.yawNow-13),right:()=>run.setPose(run.yawNow+13),
  in:()=>run.zoomBy(.12),out:()=>run.zoomBy(-.12),expand
}
$('#app').addEventListener('click',e=>{
  const button=e.target.closest('[data-action]')
  if(button)actions[button.dataset.action]?.()
})
$('#file').onchange=async e=>{
  const file=e.target.files?.[0]
  if(!file)return
  try{
    if(file.size>90000)throw Error()
    const obj=JSON.parse(await file.text())
    if(!obj||typeof obj!=='object'||!['head','skin','name','hair'].every(k=>k in obj))throw Error()
    dialogs.close();resetDraft(sanitize(obj))
    toast(t('Oyuncu açıldı','Player loaded'))
  }catch{toast(t('Geçerli bir JSON dosyası seç.','Choose a valid JSON file.'),'TriangleAlert')}
  finally{e.target.value=''}
}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(dialogs.active){e.preventDefault();dialogs.close()}
    else if($('#app').classList.contains('full'))expand()
    return
  }
  if(dialogs.active||e.target.matches('input,textarea,select,[contenteditable]'))return
  const key=e.key.toLowerCase()
  if(e.ctrlKey||e.metaKey){
    if(key==='z'){e.preventDefault();travel(e.shiftKey?1:-1)}
    if(key==='y'){e.preventDefault();travel(1)}
    if(key==='s'){e.preventDefault();dialogs.identity(true)}
  }else if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();run.play()}
  else if(e.key==='0')run.reset()
})
controlUI();refresh()
onLanguageChange(()=>{
  panel.finalizeEdit()
  $('#toast').hidden=true
  renderShell()
  panel.refreshLanguage()
  controlUI()
  refresh()
  $('#language').focus({preventScroll:true})
  run.needFit=true
})
window.addEventListener('hashchange',()=>{
  if(location.hash==='#toplu-uret'&&!dialogs.active)dialogs.squad('batch')
})
window.addEventListener('storage',()=>renderInfo())
window.addEventListener('pageshow',()=>{run.needFit=true})
