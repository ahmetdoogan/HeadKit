import {icon,esc,btn,$,$$,toast} from './design.js'
import {groups} from './options.js'
import {t} from './i18n.js'
import {interpolateKnot,templates,sampleTrack,cleanTrack,count,maxPoses} from '../art/track.js'
import {cameraFor} from '../art/camera.js'
import {perform} from '../art/performance.js'
import {clamp} from '../art/paint.js'
import {StudioView} from '../three.js'

const templateTitles={
  'Kameraya dönüş':'Face the camera',
  'Gol sevinci':'Goal celebration',
  'Sahayı tarama':'Scan the pitch',
  'Portre dönüşü':'Head turn',
  'Sakin portre':'Still portrait'
}
const copy=track=>track.map(k=>({...k}))
const two=i=>String(i).padStart(2,'0')
const code=frame=>two(Math.floor(frame/30))+':'+two(frame%30)
const options=list=>list.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('')
const dial=(k,label,lo,hi)=>'<label for="dial-'+k+'" class="story-dial"><span>'+label+'<output></output></span><input id="dial-'+k+'" type="range" data-dial="'+k+'" min="'+lo+'" max="'+hi+'"></label>'
function dataText(key,n){
  if(['intensity','hold'].includes(key))return t('%'+n,n+'%')
  if(key==='frame')return code(n)
  if(key.startsWith('look'))return (n>0?'+':'')+n
  return n+'°'
}
export function openStory(layer){
  const {hist,run}=layer.api,c=hist.c,choices=templates(c)
  let track=copy(c.track||choices[0].keys)
  let actor={...c,track}
  const titles=choices.map(({title})=>t(title,templateTitles[title]??title))
  const easing=t(['Akıcı','Sabit hız','Hızlan','Yavaşla'],['Smooth','Linear','Ease in','Ease out'])
  const playLabel=t('Klibi oynat','Play clip')
  const addLabel=t('Poz ekle','Add pose')
  const motion=layer.open('story-dialog',t('Klip kurgusu','Clip editor'),`
    <div class="story-workspace">
      <div class="story-screen">
        <canvas id="story-canvas" aria-label="${t('Baş açısını ayarlamak için duraklatıp sürükle.','Pause and drag to adjust the head angle.')}"></canvas>
        <div class="story-badge">${icon('Film',16)}<span>${t('12 sn · 30 kare/sn','12 s · 30 fps')}</span></div>
        <div id="story-loading">${icon('LoaderCircle',23)}</div>
      </div>
      <div id="keys-panel">
        <div class="story-heading">
          ${btn('k-prev','ChevronLeft',t('Önceki poz','Previous pose'),'',16)}
          <strong id="key-name"></strong>
          ${btn('k-next','ChevronRight',t('Sonraki poz','Next pose'),'',16)}
          ${btn('k-delete','Trash2',t('Pozu sil','Delete pose'),'',16)}
        </div>
        <div class="key-scroll">
          <div class="pose-inputs">
            <div class="story-pick">
              <label for="dial-expression">${t('Mimik','Expression')}</label>
              <select id="dial-expression" data-dial="expression">${options(groups.expression)}</select>
            </div>
            ${dial('intensity',t('Şiddet','Intensity'),0,100)}
            ${dial('turn',t('Baş yönü','Head turn'),-26,26)}
            ${dial('nod',t('Baş eğimi','Head tilt'),-9,9)}
            ${dial('lookX',t('Yatay bakış','Horizontal gaze'),-100,100)}
            ${dial('lookY',t('Dikey bakış','Vertical gaze'),-100,100)}
            <div class="story-pick">
              <label for="dial-ease">${t('Geçiş','Easing')}</label>
              <select id="dial-ease" data-dial="ease">${options(easing)}</select>
            </div>
            ${dial('hold',t('Bekleme','Hold'),0,93)}
          </div>
          <div class="frame-input">${dial('frame',t('Poz zamanı','Pose time'),0,359)}</div>
        </div>
      </div>
    </div>
    <div class="story-editor">
      <div class="story-toolbar">
        ${btn('clip-play','Play',playLabel,'',16)}
        ${btn('clip-start','RotateCcw',t('Başa dön','Jump to start'),'',16)}
        <time id="clip-time">00:00</time>
        <div class="clip-stack">
          ${btn('clip-undo','Undo2',t('Klipte geri al','Undo clip edit'),'',16)}
          ${btn('clip-redo','Redo2',t('Klipte yinele','Redo clip edit'),'',16)}
        </div>
        <select class="pill-select" aria-label="${t('Klip şablonu','Clip template')}" id="templates">${options(titles)}<option value="-1" disabled>${t('Özel klip','Custom clip')}</option></select>
        <button class="secondary-button" id="new-key" aria-label="${addLabel}" title="${addLabel}">${icon('Plus',16)}<span>${addLabel}</span></button>
      </div>
      <div class="story-strip">
        <div id="beat-markers" class="beat-markers"></div>
        <div class="scrub-track"><input aria-label="${t('Klip konumu','Clip position')}" type="range" id="timeline" min="0" max="359" value="0" step="1"></div>
        <div id="ticks">${Array.from({length:7},(_,i)=>'<span>'+two(2*i)+t(' sn',' s')+'</span>').join('')}</div>
      </div>
    </div>
    <footer class="dialog-actions story-actions">
      <button class="clear-story" id="remove-clip" ${!c.track?'hidden':''}>${icon('Trash2',16)}${t('Klibi sil','Delete clip')}</button>
      <button class="secondary-button" id="export-clip">${icon('Download',16)}${t('Dışa aktar','Export')}</button>
      <button class="primary-button" id="keep-clip">${icon('Check',17)}${t('Klibi kaydet','Save clip')}</button>
    </footer>`)
  const action=k=>motion.querySelector('[data-action="'+k+'"]')
  const scrub=$('#timeline'),stamp=$('#clip-time'),markers=$('#beat-markers'),add=$('#new-key'),library=$('#templates'),play=action('clip-play'),screen=$('#story-canvas')
  const view=new StudioView(screen)
  let w=run.soft?470:896,loaded=false,active=0,position=0,playing=false,dirty=true,alive=true,last,raf,anchor,editStart
  const undo=[],redo=[]
  const snapshot=()=>({track:copy(track),frame:Math.round(position),active})
  function refresh(){
    action('clip-undo').disabled=!undo.length;action('clip-redo').disabled=!redo.length
    action('k-delete').disabled=track.length<=2
    add.disabled=track.length>=maxPoses
    play.innerHTML=icon(playing?'Pause':'Play',16)
    play.title=playing?t('Duraklat','Pause'):playLabel;play.setAttribute('aria-label',play.title)
    $('#keys-panel').classList.toggle('acting',playing)
  }
  function remember(from){
    if(!from||JSON.stringify(from.track)===JSON.stringify(track))return
    undo.push(from)
    if(undo.length>80)undo.shift()
    redo.length=0;refresh()
  }
  function setTrack(value){
    track=copy(value);actor.track=track;dirty=true
  }
  function travel(back=true){
    const src=back?undo:redo,target=back?redo:undo
    if(!src.length)return
    const item=src.pop();target.push(snapshot());editStart=null
    setTrack(item.track);select(item.active);library.value='-1'
  }
  function markerList(){
    markers.innerHTML=track.map(({expression,frame},i)=>{
      const title=two(i+1)+' · '+groups.expression[expression]+' · '+code(frame)
      return '<button data-knot="'+i+'" aria-label="'+title+'" title="'+title+'" aria-pressed="'+(active===i)+'" style="left:'+frame/count*100+'%"><i></i></button>'
    }).join('')
  }
  function setDial(el,v){
    el.value=v
    if(el.type==='range'){
      const amt=(v-el.min)/Math.max(1,el.max-el.min)
      el.style.setProperty('--filled',100*amt+'%')
      el.parentElement.querySelector('output').textContent=dataText(el.dataset.dial,v)
    }
  }
  function inspector(){
    const key=track[active]
    $('#key-name').textContent=t('Poz ','Pose ')+two(active+1)+' / '+two(track.length)
    const time=$('#dial-frame')
    time.min=active?track[active-1].frame+1:0
    time.max=active?(track[active+1]?.frame??count)-1:359
    time.disabled=active===0
    for(const el of $$('[data-dial]'))setDial(el,key[el.dataset.dial])
    for(const knot of markers.querySelectorAll('button'))knot.setAttribute('aria-pressed',String(active===Number(knot.dataset.knot)))
  }
  function positionAt(value,keep){
    position=clamp(value,0,count-.001)
    const index=sampleTrack(track,position).index
    if(!keep&&index!==active){active=index;inspector()}
    const f=Math.floor(position)
    stamp.textContent=code(f)
    scrub.value=f
    scrub.style.setProperty('--filled',100*f/(count-1)+'%')
    dirty=true
  }
  function pause(){if(playing){playing=false;refresh()}}
  function select(index){
    playing=false;active=(index+track.length)%track.length
    markerList();inspector()
    positionAt(track[active].frame,true)
    refresh()
  }
  function toggle(){playing=!playing;last=performance.now();refresh()}
  function frame(now){
    if(!alive)return
    raf=requestAnimationFrame(frame)
    if(!loaded||document.hidden){last=now;return}
    if(playing){
      const dt=Math.max(0,Math.min(300,now-last))
      if(dt*30<990)return
      positionAt((position+dt*.03)%count,false);last=now
    }
    if(!dirty)return
    view.render(perform(actor,position/30))
    dirty=false
  }
  function begin(){
    if(editStart)return
    pause();editStart=snapshot()
    positionAt(track[active].frame,true)
    library.value='-1'
  }
  function commit(){
    if(!editStart)return
    remember(editStart);editStart=null
  }
  $('#keys-panel').addEventListener('input',e=>{
    const el=e.target.closest('[data-dial]')
    if(!el)return
    begin()
    const key=el.dataset.dial
    track[active][key]=+el.value
    setDial(el,+el.value)
    if(key==='expression'||key==='frame')markerList()
    positionAt(track[active].frame,true)
  })
  $('#keys-panel').addEventListener('change',commit)
  $('#keys-panel').addEventListener('focusout',commit)
  play.onclick=toggle
  action('clip-start').onclick=()=>select(0)
  action('clip-undo').onclick=()=>travel(true)
  action('clip-redo').onclick=()=>travel(false)
  action('k-prev').onclick=()=>select(active-1)
  action('k-next').onclick=()=>select(active+1)
  action('k-delete').onclick=()=>{
    if(track.length<=2)return
    const before=snapshot()
    track.splice(active,1)
    track[0].frame=0
    select(Math.min(active,track.length-1))
    library.value='-1';remember(before)
  }
  library.onchange=()=>{
    const before=snapshot(),tmpl=choices[+library.value]
    if(!tmpl)return
    setTrack(tmpl.keys);select(0);remember(before)
  }
  function pointKey(e){
    const r=markers.getBoundingClientRect()
    return clamp(Math.round((e.clientX-r.left)/r.width*count),0,count-1)
  }
  markers.onpointerdown=e=>{
    if(e.button!==0)return
    const element=e.target.closest('[data-knot]')
    if(!element){pause();positionAt(pointKey(e));return}
    select(+element.dataset.knot)
    if(active){
      markers.setPointerCapture(e.pointerId)
      anchor={id:e.pointerId,index:active,from:snapshot(),x:e.clientX}
    }
  }
  markers.onclick=e=>{
    if(e.detail===0&&e.target.closest('[data-knot]'))select(+e.target.closest('[data-knot]').dataset.knot)
  }
  markers.onpointermove=e=>{
    if(!anchor||anchor.id!==e.pointerId||Math.abs(e.clientX-anchor.x)<3)return
    let i=anchor.index
    track[i].frame=clamp(pointKey(e),track[i-1].frame+1,(track[i+1]?.frame??count)-1)
    library.value='-1'
    markerList();inspector();positionAt(track[i].frame,true)
  }
  markers.onlostpointercapture=()=>{
    if(anchor){remember(anchor.from);anchor=null}
  }
  add.onclick=()=>{
    if(track.length>=maxPoses)return
    pause()
    let n=Math.round(position)
    if(n>=count||track.some(k=>k.frame===n)){
      let slot=0
      for(let j=0;j<track.length;j++){
        const i=(active+j)%track.length
        const gap=(track[i+1]?.frame??count)-track[i].frame
        if(gap>1&&(!slot||gap>=16)){
          n=track[i].frame+Math.floor(gap/2);slot=gap
          if(gap>=16)break
        }
      }
    }
    const from=snapshot(),knot=interpolateKnot(track,n)
    track.push(knot);track.sort((a,b)=>a.frame-b.frame)
    library.value='-1';select(track.indexOf(knot));remember(from)
  }
  scrub.onpointerdown=pause
  scrub.oninput=()=>{pause();positionAt(+scrub.value)}
  let grab
  screen.onpointerdown=e=>{
    if(grab||e.button!==0)return
    pause();begin()
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,...track[active]}
    screen.setPointerCapture(e.pointerId)
  }
  screen.onpointermove=e=>{
    if(!grab||grab.id!==e.pointerId)return
    const f=81/screen.clientWidth
    track[active].turn=clamp(Math.round(grab.turn+(e.clientX-grab.x)*f),-26,26)
    track[active].nod=clamp(Math.round(grab.nod+(e.clientY-grab.y)*f*.54),-9,9)
    inspector();dirty=true
  }
  screen.onlostpointercapture=()=>{grab=null;commit()}
  motion.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();travel(!e.shiftKey);return}
    if(e.target.matches('button,select,input'))return
    if(e.code==='Space'){e.preventDefault();toggle()}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();pause();positionAt(Math.floor(position)+(e.key==='ArrowRight'?1:-1))
    }
  }
  function save(exportAfter=false){
    const data=cleanTrack(track)
    layer.close();layer.api.apply({track:data},{panel:false})
    if(exportAfter)layer.export('film')
    else toast(t('Klip oyuncuya kaydedildi','Clip saved to player'),'Film')
  }
  $('#keep-clip').onclick=()=>save(false)
  $('#export-clip').onclick=()=>save(true)
  $('#remove-clip').onclick=()=>{layer.close();layer.api.apply({track:null},{panel:false});toast(t('Özel klip kaldırıldı','Custom clip removed'))}
  library.value=c.track?'-1':'0'
  select(0)
  run.ready().then(()=>{
    if(!alive)return
    view.configure({w,h:w,...cameraFor(c)})
    view.light.value=c.lighting*.01
    view.assign(run.view.parts)
    loaded=true;dirty=true
    $('#story-loading').hidden=true
    raf=requestAnimationFrame(frame)
  }).catch(()=>{if(alive)toast(t('Klip önizlemesi yüklenemedi','Could not load the clip preview'),'TriangleAlert')})
  layer.end=()=>{
    alive=false;cancelAnimationFrame(raf)
    view.dispose();view.renderer?.forceContextLoss()
  }
}
