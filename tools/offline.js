import fs from 'node:fs'
import path from 'node:path'
const target=path.resolve(process.argv[2]||'dist/HeadKit.html')
const read=(name,encoding='utf8')=>fs.readFileSync('public/'+name,encoding)
const base64=name=>read(name,'base64')
const embed=value=>JSON.stringify(value).replaceAll('<','\\u003c')
const inline=(mime,name)=>'data:'+mime+';base64,'+base64(name)
const css=read('headkit.css').replace(/url\((fonts\/[\w-.]+)\)/g,(_,name)=>'url('+inline('font/woff2',name)+')')
const files=(p,pattern)=>fs.readdirSync('public/'+p).filter(f=>pattern.test(f)).sort()
const thumbs=Object.fromEntries(files('thumbs',/\.webp$/).map(n=>[n.replace(/\.webp$/,''),base64('thumbs/'+n)]))
const code=read('app.js')
if(/<\/script/i.test(code))throw Error('app.js must be safe for inlining')
const inlineCode=[
'(()=>{',
'function assets(table,mime){',
'  const map={}',
'  for(const key in table){',
'    let link',
'    Object.defineProperty(map,key,{enumerable:true,get(){',
'      if(!link){',
'        const raw=atob(table[key]), bytes=new Uint8Array(raw.length)',
'        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)',
'        link=URL.createObjectURL(new Blob([bytes],{type:mime}))',
'        delete table[key]',
'      }',
'      return link',
'    }})',
'  }',
'  return map',
'}',
'window.__HEADKIT_WORKER__='+embed(read('worker.js'))+';',
'window.__HEADKIT_THUMBS__=assets('+embed(thumbs)+',"image/webp");',
'})()'].join('\n')
const page=read('index.html')
  .replace(/<link rel="preload".*?>/g,'')
  .replace('./headkit.svg',inline('image/svg+xml','headkit.svg'))
  .replace('<link rel="license" href="./lisanslar.txt">',()=>'<script type="application/json" id="licenses">'+embed(read('lisanslar.txt'))+'</script>')
  .replace('<link rel="stylesheet" href="./headkit.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="./app.js" defer></script>',()=>'<script>'+inlineCode+'</script>\n<script>'+code+'\n</script>')
if(!page.includes('window.__HEADKIT_THUMBS__=assets'))throw Error('Çevrimdışı paket oluşturulamadı')
fs.mkdirSync(path.dirname(target),{recursive:true})
fs.writeFileSync(target,page)
console.log(target,(Buffer.byteLength(page)/1048576).toFixed(1),'MiB',Object.keys(thumbs).length,'WebP')
