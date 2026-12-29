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
await copyFile('src/page.html','public/index.html')
