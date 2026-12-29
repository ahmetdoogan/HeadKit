import {createServer} from 'node:http'
import {readFile,realpath} from 'node:fs/promises'
import {extname,join,sep} from 'node:path'

const root=await realpath('public')
const host=process.env.HOST||'127.0.0.1'
const port=Number(process.argv[2]||process.env.PORT||3000)
const mime={
  '.html':'text/html; charset=utf-8',
  '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.txt':'text/plain; charset=utf-8',
  '.svg':'image/svg+xml',
  '.woff2':'font/woff2',
  '.webp':'image/webp'
}

createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){
    res.writeHead(405,{Allow:'GET, HEAD'}).end()
    return
  }
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const file=await realpath(join(root,pathname==='/'?'index.html':pathname))
    const type=mime[extname(file)]
    if(!type||!file.startsWith(root+sep))throw new Error('Unsupported path')
    const data=await readFile(file)
    res.writeHead(200,{
      'Content-Type':type,
      'Content-Length':data.length,
      'Cache-Control':'no-cache',
      'X-Content-Type-Options':'nosniff'
    })
    res.end(req.method==='HEAD'?undefined:data)
  }catch{
    res.writeHead(404).end('Not found')
  }
}).listen(port,host,()=>console.log('HeadKit running at http://'+host+':'+port+'/'))
