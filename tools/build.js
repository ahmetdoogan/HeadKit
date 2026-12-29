import {build} from 'esbuild'
import {copyFile,readFile,writeFile} from 'node:fs/promises'

const css=['src/style.css','src/dialog.css','src/ui/shuffle-extra.css','src/ui/batch.css']
const sheets=await Promise.all(css.map(file=>readFile(file,'utf8')))

await build({
  entryPoints:{app:'src/app.js',worker:'src/ui/worker.js'},
  outdir:'public',
  bundle:true,
  minify:true,
  legalComments:'eof',
  format:'iife',
  platform:'browser',
  target:'es2021',
  logLevel:'info',
  charset:'utf8'
})
await writeFile('public/headkit.css',sheets.join('\n'))
let page=await readFile('src/page.html','utf8')
if(process.env.HEADKIT_SITE_URL){
  const base=new URL(process.env.HEADKIT_SITE_URL.replace(/\/+$/,'')+'/')
  if(base.protocol!=='https:')throw new Error('HEADKIT_SITE_URL must use HTTPS')
  await copyFile('docs/social.jpg','public/social.jpg')
  page=page.replace('</head>',`<meta property="og:type" content="website">
<meta property="og:title" content="HeadKit — Football portrait studio">
<meta property="og:description" content="Create 3D football portraits, animate expressions and download your squad as PNG or JSON.">
<meta property="og:url" content="${base.href}">
<meta property="og:image" content="${new URL('social.jpg',base).href}">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="Three illustrated footballers in yellow, red and blue shirts beside the HeadKit logo">
<meta name="twitter:card" content="summary_large_image">
</head>`)
}
await writeFile('public/index.html',page)
