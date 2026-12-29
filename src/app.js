import {icon,esc,btn,emblem,$,$$,locale,thumb,flag,region,toast} from './ui/design.js'
import {groups,lineup,defaults,sanitize} from './art/catalog.js'
import {Runner} from './ui/runner.js'
import {History,list} from './ui/data.js'
import {mixFace,mixSettings} from './ui/shuffle.js'
import {Panel} from './ui/panel.js'
import {Dialogs} from './ui/dialogs.js'
const shell='<header class="topbar">'+
  '<button class="wordmark" aria-label="HeadKit stüdyosu" data-action="studio">'+emblem+'<span>Head<b>Kit</b></span></button>'+
  '<div class="main-line"></div>'+
  '<nav class="primary-nav" aria-label="Bölümler">'+
  '<button aria-label="Stüdyo" data-action="studio" aria-current="page">'+icon('UserRoundPen',18)+'<span>Stüdyo</span></button>'+
  '<button aria-label="Kadrom" data-action="squad">'+icon('UsersRound',18)+'<span>Kadrom</span><small id="savedCount" hidden></small></button>'+
  '<button aria-label="Toplu üret" title="Toplu üret" data-action="batch">'+icon('Layers3',18)+'<span>Toplu üret</span></button>'+
  '<button aria-label="Klip" data-action="story">'+icon('Film',17)+'<span>Klip</span><i id="has-clip" hidden></i></button>'+
  '</nav>'+
  '<div class="toolbar">'+btn('undo','Undo2','Geri al (Ctrl+Z)','muted',19)+btn('redo','Redo2','Yinele (Ctrl+Shift+Z)','muted',19)+
  '<i class="main-line"></i>'+btn('load','FolderOpen','Oyuncu dosyası aç','muted open-file',20)+
  '<button class="export-button" aria-label="Dışa aktar" data-action="export">'+icon('Download',18,2.25)+'<span>Dışa aktar</span></button>'+
  '</div></header>'+
  '<main id="studio" class="workspace">'+
  '<section id="stage" class="stage" aria-label="Canlı futbolcu portresi">'+
  '<canvas id="model" tabindex="0" aria-label="Futbolcuyu çevirmek için sürükle veya yön tuşlarını kullan."></canvas>'+
  '<div class="stage-tint"></div>'+
  '<div class="stage-tools"><button class="pick-preset glass" data-action="presets" aria-label="Hazır oyuncular">'+
  '<span class="stack">'+[2,1,0].map(i=>'<img src="'+thumb('lineup',i)+'" alt="">').join('')+'</span><span>Hazır oyuncular</span>'+icon('ChevronDown',16,2.1)+'</button>'+
  '<div class="right-tools"><div class="zoom glass">'+btn('out','Minus','Uzaklaştır','',18)+btn('in','Plus','Yakınlaştır','',18)+'</div>'+btn('expand','Maximize','Tam ekran','glass',18)+'</div></div>'+
  '<div class="player-bar"><button class="player-name" data-action="identity" aria-label="Oyuncu bilgilerini düzenle"><span class="passport" id="passport"></span><strong id="playerName"></strong><i class="edit-name">'+icon('Pencil',15,2.2)+'</i></button>'+
  '<div class="motion-dock glass">'+btn('play','Pause','Duraklat','play',17)+'<i></i>'+
  btn('left','ChevronLeft','Sola çevir','turn',19)+'<button id="front" class="front" data-action="front" title="Bakışı ve yakınlaştırmayı sıfırla">Önden</button>'+btn('right','ChevronRight','Sağa çevir','turn',19)+'<i></i>'+
  btn('orbit','Orbit','Otomatik döndür','orbit',25)+'</div></div>'+
  '<div class="processing" id="progress" hidden>'+icon('LoaderCircle',17)+'<span>Hazırlanıyor</span></div>'+
  '<div class="starting">'+icon('LoaderCircle',32)+'</div></section>'+
  '<nav id="rail" class="rail" aria-label="Özelleştirme"></nav>'+
  '<aside id="custom" class="custom"></aside></main>'
$('#app').innerHTML=shell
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
  const title=run.paused?'Oynat':'Duraklat'
  dock.querySelector('.play').setAttribute('aria-label',title)
  dock.querySelector('.play').title=title
  $$('.orbit').forEach(el=>el.setAttribute('aria-pressed',run.orbit))
  panel?.refreshControls()
}
function renderInfo(){
  const c=hist.c
  $('#playerName').textContent=locale(c.name||'İsimsiz oyuncu')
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
  b.title=active?'Editöre dön':'Tam ekran';b.setAttribute('aria-label',b.title)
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
  shuffle:()=>{apply(mixFace(hist.c));toast('Yeni görünüm hazır','Shuffle')},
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
    toast('Oyuncu açıldı')
  }catch{toast('Geçerli bir JSON dosyası seç.','TriangleAlert')}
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
window.addEventListener('hashchange',()=>{
  if(location.hash==='#toplu-uret'&&!dialogs.active)dialogs.squad('batch')
})
window.addEventListener('storage',()=>renderInfo())
window.addEventListener('pageshow',()=>{run.needFit=true})

