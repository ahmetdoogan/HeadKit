import {icon,esc,$} from './design.js'
import {archivePlayers} from './batch-render.js'
import {download} from './data.js'
import {t,lang} from './i18n.js'

// Freeze the selection and the recipe order when the user opens this panel.
export function openZip(dialogs,tab,items){
  const count=items.length
  const file='HeadKit-'+count+'.zip'
  const d=dialogs.open('zip-dialog',t('ZIP indir','Download ZIP'),`
    <div class="pack-content">
      <div class="pack-summary">
        <div class="pack-faces">${items.slice(0,5).map(({picture,data})=>`<img src="${esc(picture)}" alt="" style="background:${data.bgColor}">`).join('')}</div>
        <h3>${count} ${t('oyuncu',count===1?'player':'players')}</h3>
      </div>
      <label for="pack-format">${t('Dosyalar','Files')}</label>
      <select id="pack-format">
        <option value="both">PNG + JSON</option>
        <option value="png">PNG</option>
        <option value="json">JSON</option>
      </select>
      <p id="pack-caption"></p>
      <div id="pack-images">
        <label for="pack-size">${t('Portre boyutu','Portrait size')}</label>
        <select id="pack-size">${[512,1024,2048].map(n=>`<option value="${n}" ${n===1024?'selected':''}>${n} × ${n} px</option>`).join('')}</select>
        <label class="inline-check"><input type="checkbox" id="pack-transparent">${t('Şeffaf arka plan','Transparent background')}</label>
      </div>
      <div id="pack-status" role="status" aria-live="polite"></div>
    </div>
    <footer class="dialog-actions">
      <button class="secondary-button" id="pack-return">${t('Geri','Back')}</button>
      <button class="primary-button" id="pack-start">${icon('Download',17)}${t('ZIP indir','Download ZIP')}</button>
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
      both:t('Her oyuncu için bir portre ve HeadKit’te yeniden açabileceğin bir ayar dosyası.','A portrait and an editable HeadKit file for each player.'),
      png:t('Her oyuncu kendi mimiğiyle önden görüntülenir.','Each portrait shows the player from the front with their chosen expression.'),
      json:t('Her oyuncu için bir ayar dosyası. “Dosya aç” ile düzenlemeye devam edebilirsin.','One editable file per player. Use “Open player file” to continue editing.')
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
    start.innerHTML=icon('LoaderCircle',17)+t('Hazırlanıyor','Preparing')
    back.textContent=t('İptal et','Cancel')
    status.innerHTML=`<div class="job-progress"><span></span><progress max="${count}" value="0"></progress></div>`
    const progress=n=>{
      status.querySelector('span').textContent=`${n} / ${count} ${t('oyuncu hazır','ready')}`
      status.querySelector('progress').value=n
    }
    progress(0)
    try{
      const options={size:+size.value,transparent:transparent.checked,png:format.value!=='json',json:format.value!=='png'}
      const result=await archivePlayers(items,options,signal,progress)
      if(signal.aborted||!d.isConnected)return
      ready=result
      download(ready,file)
      status.innerHTML=`<span class="export-ok">${icon('Check',16)}${file} ${t('hazır','ready')} · ${(ready.size/1048576).toLocaleString(lang,{maximumFractionDigits:2})} MB</span>`
    }catch(error){
      if(!signal.aborted){
        console.error(error)
        status.innerHTML='<span class="job-error">'+t('ZIP hazırlanamadı. Daha az oyuncu veya daha küçük bir boyut dene.','Could not create the ZIP. Try fewer players or a smaller portrait size.')+'</span>'
      }
    }finally{
      if(signal.aborted)status.textContent=t('İndirme iptal edildi. Seçimlerin korunuyor.','Download canceled. Your selection is unchanged.')
      work=null
      start.disabled=false
      for(const el of fields)el.disabled=false
      start.innerHTML=ready?icon('Download',17)+t('Tekrar indir','Download again'):buttonText
      back.textContent=t('Geri','Back')
    }
  }
}
