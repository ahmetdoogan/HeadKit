import {icon,esc,btn,$,$$,flag,region,countries,toast} from './design.js'
import {groups} from './options.js'
import {t} from './i18n.js'
import {list} from './data.js'
import {openSquad} from './batch.js'
import {openExport} from './exports.js'
import {openStory} from './story.js'

function snapshot(source){
  const img=document.createElement('canvas'),size=248
  img.width=img.height=size
  const ctx=img.getContext('2d'),w=source.width,h=source.height,s=Math.min(w,h)
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(source,(w-s)/2,(h-s)/2,s,s,0,0,size,size)
  return img.toDataURL('image/webp',.84)
}
export class Dialogs{
  constructor(api){
    this.api=api
    this.overlay=$('#overlay')
    this.active=false
    this.overlay.addEventListener('click',e=>{
      if(e.target===this.overlay||e.target.closest('[data-action=close]'))this.close()
    })
    this.overlay.addEventListener('keydown',e=>{
      if(e.key!=='Tab'||!this.active)return
      const items=$$('#overlay button:not(:disabled),#overlay a[href],#overlay input:not(:disabled),#overlay select').filter(x=>x.offsetWidth)
      const first=items[0],last=items[items.length-1]
      if(!first)return
      if(e.shiftKey&&(document.activeElement===first||document.activeElement===this.active)){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    })
  }
  open(type,title,content){
    $('#toast').hidden=true
    if(!this.active)this.restore=document.activeElement
    this.end?.();this.end=null
    this.api.panel.finalizeEdit()
    this.api.run.suspended=true
    $('#app').inert=true
    this.overlay.classList.add('shown')
    this.overlay.innerHTML='<section class="dialog '+type+'" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1">'+
      '<header class="dialog-heading"><h2 id="dialog-title">'+title+'</h2>'+btn('close','X',t('Kapat','Close'),'muted',22)+'</header>'+content+'</section>'
    this.active=this.overlay.firstElementChild
    this.active.focus({preventScroll:true})
    return this.active
  }
  close(){
    if(!this.active)return
    this.end?.();this.end=null
    this.active=false
    this.overlay.classList.remove('shown')
    this.overlay.replaceChildren()
    $('#app').inert=false
    this.api.run.suspended=false;this.api.run.dirty=true
    this.restore?.focus?.({preventScroll:true})
  }
  squad(which='presets'){openSquad(this,which)}
  identity(save=false){
    const api=this.api,c=api.hist.c,run=api.run
    const rows=Array.from(new Set([...countries(),c.country])).map(cc=>'<option value="'+cc+'" '+(cc===c.country?'selected':'')+'>'+flag(cc)+' '+esc(region(cc))+'</option>').join('')
    const roles=groups.role.map((s,i)=>'<option value="'+i+'" '+(i===c.role?'selected':'')+'>'+s+'</option>').join('')
    const match=list().find(p=>p.data.name===c.name&&p.data.number===c.number&&p.data.country===c.country)
    const formPart='<form id="identity"><div class="identity-profile"><div class="identity-image"><img id="photo-id" alt=""></div><div><label for="edit-name">'+t('Ad soyad','Full name')+'</label><input id="edit-name" type="text" value="'+esc(c.name)+'" autocomplete="off" required maxlength="28" placeholder="'+t('Oyuncu adı','Player name')+'"></div></div><div class="identity-fields"><div><label for="edit-country">'+t('Ülke','Country')+'</label><select id="edit-country">'+rows+'</select></div><div><label for="edit-role">'+t('Mevki','Position')+'</label><select id="edit-role">'+roles+'</select></div><div><label for="edit-number">'+t('Numara','Number')+'</label><input type="number" required min="0" max="99" step="1" id="edit-number" inputmode="numeric" value="'+c.number+'"></div></div>'+
    (save?'<div class="local-hint">'+(match?'<label class="inline-check"><input type="checkbox" id="replace-entry" checked> '+t('Mevcut kaydı güncelle','Update saved player')+'</label>':'')+'<p>'+icon('Info',16)+'<span>'+t('Kadron bu tarayıcıda saklanır. Başka bir cihazda açmak için JSON dosyasını indir.','Your squad is saved in this browser. Download the JSON file to open this player on another device.')+'</span></p></div>':'')+
    '<footer class="dialog-actions"><button type="button" class="secondary-button" data-action="close">'+t('Vazgeç','Cancel')+'</button><button type="submit" class="primary-button">'+icon(save?'BookmarkPlus':'Check',18)+(save?t('Kaydet','Save'):t('Uygula','Apply'))+'</button></footer></form>'
    const dialog=this.open('identity-dialog',save?t('Kadroya ekle','Add to squad'):t('Oyuncu bilgileri','Player details'),formPart)
    const preview=$('#photo-id')
    const snap=()=>{if(dialog.isConnected)preview.src=snapshot(run.canvas)}
    if(run.view.parts)snap()
    run.ready().then(()=>{if(dialog.isConnected){run.view.render(run.pose);snap()}}).catch(()=>{})
    $('#edit-name').focus({preventScroll:true})
    $('#identity').onsubmit=async e=>{
      e.preventDefault()
      if(!$('#edit-name').value.trim()){toast(t('Bir oyuncu adı gir.','Enter a player name.'),'Info');return}
      api.apply({name:$('#edit-name').value.trim(),number:+$('#edit-number').value,country:$('#edit-country').value,role:+$('#edit-role').value})
      const id=$('#replace-entry')?.checked?match.id:undefined
      if(save){
        const button=e.target.querySelector('[type=submit]')
        button.disabled=true
        try{
          await run.ready()
          if(!dialog.isConnected)return
          run.view.render(run.pose)
          if(!api.hist.save(snapshot(run.canvas),id)){
            toast(t('Kayıt alanı dolu. JSON dosyasıyla yedekleyebilirsin.','Storage is full. Download a JSON backup.'),'TriangleAlert');return
          }
          api.renderInfo()
          toast(id?t('Oyuncu güncellendi','Player updated'):t(api.hist.c.name+' kadroya eklendi',api.hist.c.name+' added to squad'))
        }catch{toast(t('Kayıt tamamlanamadı.','Could not save the player.'),'TriangleAlert');return}
        finally{button.disabled=false}
      }
      this.close()
    }
  }
  story(){openStory(this)}
  export(tab){openExport(this,tab)}
}
