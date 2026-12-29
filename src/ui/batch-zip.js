import {icon,esc,$} from './design.js'
import {archivePlayers} from './batch-render.js'
import {download} from './data.js'

// Freeze the selection and the recipe order when the user opens this panel.
export function openZip(dialogs,tab,items){
  const count=items.length
  const file='HeadKit-'+count+'.zip'
  const d=dialogs.open('zip-dialog','ZIP indir',`
    <div class="pack-content">
      <div class="pack-summary">
        <div class="pack-faces">${items.slice(0,5).map(({picture,data})=>`<img src="${esc(picture)}" alt="" style="background:${data.bgColor}">`).join('')}</div>
        <h3>${count} oyuncu</h3>
      </div>
      <label for="pack-format">Dosyalar</label>
      <select id="pack-format">
        <option value="both">PNG + JSON</option>
        <option value="png">PNG</option>
        <option value="json">JSON</option>
      </select>
      <p id="pack-caption"></p>
      <div id="pack-images">
        <label for="pack-size">Portre boyutu</label>
        <select id="pack-size">${[512,1024,2048].map(n=>`<option value="${n}" ${n===1024?'selected':''}>${n} × ${n} px</option>`).join('')}</select>
        <label class="inline-check"><input type="checkbox" id="pack-transparent">Şeffaf arka plan</label>
      </div>
      <div id="pack-status" role="status" aria-live="polite"></div>
    </div>
    <footer class="dialog-actions">
      <button class="secondary-button" id="pack-return">Geri</button>
      <button class="primary-button" id="pack-start">${icon('Download',17)}ZIP indir</button>
    </footer>`)
  let work=null,ready=null
  const format=$('#pack-format'),size=$('#pack-size'),transparent=$('#pack-transparent')
  const start=$('#pack-start'),back=$('#pack-return'),status=$('#pack-status')
  const buttonText=start.innerHTML
  function update(){
    ready=null
    start.innerHTML=buttonText
    status.replaceChildren()
    $('#pack-images').hidden=format.value==='json'
    $('#pack-caption').textContent={
      both:'Her oyuncu için bir portre ve HeadKit’te yeniden açabileceğin bir ayar dosyası.',
      png:'Her oyuncu kendi mimiğiyle önden görüntülenir.',
      json:'Her oyuncu için bir ayar dosyası. “Dosya aç” ile düzenlemeye devam edebilirsin.'
    }[format.value]
  }
  const fields=[format,size,transparent]
  for(const input of fields)input.onchange=update
  update()
  dialogs.end=()=>{work?.abort();ready=null}
  back.onclick=()=>{
    if(work){work.abort();return}
    dialogs.squad(tab)
  }
  start.onclick=async()=>{
    if(work)return
    if(ready){download(ready,file);return}
    work=new AbortController()
    const signal=work.signal
    for(const el of fields)el.disabled=true
    start.disabled=true
    start.innerHTML=icon('LoaderCircle',17)+'Hazırlanıyor'
    back.textContent='İptal et'
    status.innerHTML=`<div class="job-progress"><span></span><progress max="${count}" value="0"></progress></div>`
    const progress=n=>{
      status.querySelector('span').textContent=`${n} / ${count} oyuncu hazır`
      status.querySelector('progress').value=n
    }
    progress(0)
    try{
      const options={size:+size.value,transparent:transparent.checked,png:format.value!=='json',json:format.value!=='png'}
      const result=await archivePlayers(items,options,signal,progress)
      if(signal.aborted||!d.isConnected)return
      ready=result
      download(ready,file)
      status.innerHTML=`<span class="export-ok">${icon('Check',16)}${file} hazır · ${(ready.size/1048576).toLocaleString('tr',{maximumFractionDigits:2})} MB</span>`
    }catch(error){
      if(!signal.aborted){
        console.error(error)
        status.innerHTML='<span class="job-error">ZIP hazırlanamadı. Daha az oyuncu veya daha küçük bir boyut dene.</span>'
      }
    }finally{
      if(signal.aborted)status.textContent='İndirme iptal edildi. Seçimlerin korunuyor.'
      work=null
      start.disabled=false
      for(const el of fields)el.disabled=false
      start.innerHTML=ready?icon('Download',17)+'Tekrar indir':buttonText
      back.textContent='Geri'
    }
  }
}
