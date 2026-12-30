import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {extname} from 'node:path'
const root=new URL('./dist/',import.meta.url)
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.txt':'text/plain','.xml':'application/xml'}
createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname
 const name=pathname.slice(1)+(pathname.endsWith('/')?'index.html':'')
 let data
 try{
  if(!/^[a-z0-9./-]+$/i.test(name)||name.includes('..')||!types[extname(name)])throw Error()
  data=readFileSync(new URL(name,root))
  res.setHeader('Content-Type',types[extname(name)])
 }catch{
  res.statusCode=404
  res.setHeader('Content-Type',types['.html'])
  data=readFileSync(new URL('404.html',root))
 }
 if(req.headers['accept-encoding']?.includes('gzip')){
  data=gzipSync(data)
  res.setHeader('Content-Encoding','gzip')
 }
 res.setHeader('Vary','Accept-Encoding')
 res.setHeader('Content-Length',data.length)
 res.end(data)
}).listen(4192,'127.0.0.1',()=>console.log('TinyMotion preview at http://127.0.0.1:4192/'))
