import {icon,esc,$,$$,threeLogo} from './design.js'
import {t,lang} from './i18n.js'
import {filename,download,downloadJSON} from './data.js'
import {fileView,release,videoType,encodeVideo} from './video.js'
import {cameraFor} from '../art/camera.js'
import {frame} from '../art/pose.js'
import {perform} from '../art/performance.js'

const motionOptions=run=>`
  <option value="idle" ${!run.orbit?'selected':''}>${t('Bekleme hareketi','Idle motion')}</option>
  <option value="orbit" ${run.orbit?'selected':''}>${t('Sağa ve sola dönüş','Side to side')}</option>
  <option value="demo">${t('Dönüş ve mimikler','Motion demo')}</option>`
const downloadLabel=ext=>t(ext+' indir','Download '+ext)
let noticeURL
function notices(){
  const embedded=document.querySelector('#licenses')
  if(!embedded)return './lisanslar.txt'
  return noticeURL??=URL.createObjectURL(new Blob([JSON.parse(embedded.textContent)],{type:'text/plain;charset=utf-8'}))
}
const waitFrame=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
export function openExport(dialogs,initial='png'){
  const {run,hist}=dialogs.api
  const c={...hist.c},name=filename(c)
  const items=[
    ['png','Image',t('Portre','Portrait'),'PNG'],
    ['film','Film',t('Animasyon','Animation'),'Video'],
    ['json','FileJson',t('Oyuncu','Player'),'JSON']
  ]
  const d=dialogs.open('export-dialog',t('Dışa aktar','Export'),
    '<div class="output-layout"><div class="format-list">'+items.map(([k,img,label,tag])=>'<button data-format="'+k+'">'+icon(img,20)+'<span>'+label+'</span><small>'+tag+'</small></button>').join('')+'</div><div class="details">'+
    '<div class="export-thumb"><canvas id="still"></canvas><span id="out-engine"></span></div><div id="settings"></div><a class="text-link" id="hk-notices" href="'+notices()+'" target="_blank" rel="noopener">'+t('Lisanslar ve telif hakları','Licenses and copyright')+'</a></div></div><footer class="dialog-actions out-bar"><div id="export-state" aria-live="polite"></div><button class="primary-button" id="export-file"></button></footer>')
  const canvas=$('#still'),engine=$('#out-engine'),send=$('#export-file'),state=$('#export-state'),form=$('#settings')
  let active,format,videoSeq=0,working=false
  const controller=new AbortController(),signal=controller.signal
  const scenePose={...run.pose}
  function locked(v){
    working=v
    d.querySelectorAll('[data-format],#settings select,#settings input,#export-file').forEach(b=>b.disabled=v)
  }
  function stage(percent,label=t('Hazırlanıyor','Preparing')){
    if(signal.aborted)return
    const amount=Math.min(100,Math.round(percent*100))
    state.innerHTML='<div class="job-progress"><div>'+icon('LoaderCircle',16)+'<span>'+label+'</span><b>'+t('%'+amount,amount+'%')+'</b></div><progress max="100" value="'+amount+'"></progress></div>'
  }
  function button(text,ic='Download'){
    send.innerHTML=icon(ic,18)+text
  }
  function complete(){
    if(signal.aborted)return
    locked(false);state.innerHTML='<span class="export-ok">'+icon('Check',18)+t('Dosya hazır','File ready')+'</span>'
    button(t('Tekrar indir','Download again'))
  }
  function failure(reason=t('Dosya oluşturulamadı. Tekrar deneyebilirsin.','Could not create the file. Try again.')){
    if(signal.aborted)return
    locked(false);state.innerHTML='<span class="job-error">'+icon('TriangleAlert',18)+esc(reason)+'</span>'
    button(t('Tekrar dene','Try again'),'RefreshCw')
  }
  function preview(){
    if(signal.aborted||!run.view.parts)return
    const transparent=$('#transparent')?.checked||false
    const isMovie=active==='film'
    const style=$('#mode')?.value
    const pose=isMovie?(style==='demo'?perform(c,0):frame(c,0,{turn:style==='orbit'?0:run.angle,nod:run.pitch,lookX:run.lookX,lookY:run.lookY},true)):scenePose
    const view=run.view,saved={...view.state}
    // Use the active renderer for a faithful preview while keeping the editor suspended.
    const ctx=canvas.getContext('2d')
    view.configure({w:410,h:410,...cameraFor(c),transparent})
    view.render(pose)
    canvas.width=canvas.height=410
    ctx.drawImage(view.canvas,0,0)
    view.configure(saved);view.render(scenePose)
  }
  run.ready().then(preview).catch(()=>failure(t('Model hazırlanamadı.','Could not prepare the model.')))
  engine.innerHTML=run.view.renderer?threeLogo+'Three.js':'CPU'
  async function checkCodec(){
    const seq=++videoSeq
    send.disabled=true;button(t('Denetleniyor','Checking'),'LoaderCircle')
    const result=await videoType(+$('#video-size').value)
    if(signal.aborted||active!=='film'||seq!==videoSeq)return
    format=result
    if(result){send.disabled=false;button(downloadLabel(result.ext.toUpperCase()));state.textContent=''}
    else {
      state.textContent=t('Video kodlama bu tarayıcıda desteklenmiyor.','Your browser does not support video encoding.')
      button(t('Video desteklenmiyor','Video unavailable'),'TriangleAlert')
    }
  }
  function show(k){
    if(working)return
    active=k
    state.replaceChildren();send.disabled=false
    $$('[data-format]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.format===k))
    switch(k){
      case 'png':
        form.innerHTML='<label for="image-size">'+t('Çözünürlük','Resolution')+'</label><select id="image-size"><option value="2048">2048 × 2048 px</option><option value="1024">1024 × 1024 px</option><option value="512">512 × 512 px</option></select><label class="inline-check"><input id="transparent" type="checkbox">'+t('Şeffaf arka plan','Transparent background')+'</label>'
        button(downloadLabel('PNG'));$('#transparent').onchange=preview
        break
      case 'json':
        form.innerHTML='<h3>'+esc(c.name)+'</h3><p>'+t(
          'Yüzü, kıyafeti, seçilen mimiği ve hareket ayarlarını kaydet. JSON dosyasını stüdyoda “Oyuncu dosyası aç” ile yükleyebilirsin.',
          'Save the face, kit, expression and motion settings. Use “Open player file” in the studio to load the JSON file.'
        )+'</p>'
        button(downloadLabel('JSON'));break
      case 'film':
        form.innerHTML='<div class="field-row"><div><label for="video-size">'+t('Boyut','Size')+'</label><select id="video-size"><option value="1024">1024 px</option><option value="768">768 px</option><option value="512">512 px</option></select></div><div><label for="mode">'+t('Animasyon','Animation')+'</label><select id="mode">'+motionOptions(run)+'</select></div></div><p id="video-desc"></p>'
        $('#video-size').onchange=checkCodec
        checkCodec()
        break

    }
    const scene=$('#mode')
    if(scene){
      if(c.track){
        scene.querySelector('[value="demo"]').textContent=t('Kendi klibim','My clip')
        scene.value='demo'
      }
      const update=()=>{
        const duration=scene.value==='demo'?'12':(12/(.5+c.speed*.01)).toLocaleString(lang,{maximumFractionDigits:1})
        $('#video-desc').textContent=t(
          '30 kare/sn · '+duration+' saniye. Her kare bu cihazda işlenir.',
          '30 fps · '+duration+' seconds. Each frame is rendered on this device.'
        )
        preview()
      }
      scene.onchange=update
      return update()
    }
    preview()
  }
  send.onclick=async()=>{
    if(working)return
    if(active==='json'){downloadJSON(c);complete();return}
    if(active==='film'&&!format)return
    try{
      locked(true)
      stage(.01)
      await run.ready();await waitFrame()
      if(signal.aborted)return
      let blob,ext
      if(active==='png'){
        const res=+$('#image-size').value
        const view=fileView(c,res,$('#transparent').checked)
        try{
          view.render(scenePose)
          stage(.76,t('PNG yazılıyor','Saving PNG'))
          blob=await new Promise(ok=>view.canvas.toBlob(ok,'image/png'));ext='png'
        }finally{release(view)}
      }else{
        const mode=$('#mode').value
        const settings={demo:mode==='demo',orbit:mode==='orbit',turn:run.angle,nod:run.pitch,lookX:run.lookX,lookY:run.lookY}
        blob=await encodeVideo(c,settings,format,p=>stage(p,t('Video işleniyor','Rendering video')),signal)
        ext=format.ext
      }
      if(signal.aborted)return
      if(!blob?.size)throw Error(t('Boş çıktı','Empty output'))
      download(blob,name+'.'+ext)
      complete()
    }catch(error){console.warn(error);failure()}
  }
  $$('#overlay [data-format]').forEach(el=>el.onclick=()=>show(el.dataset.format))
  dialogs.end=()=>controller.abort()
  show(initial)
}
