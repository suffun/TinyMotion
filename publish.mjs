// Static hosting output. Keep the offline file self-contained and portable.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'

import {landing} from './landing.mjs'
export function publish({html,items,cords,site,posters,butterfly,example}){
 const base=new URL(site||'http://127.0.0.1:4192/')
 if(!['http:','https:'].includes(base.protocol)||base.pathname!=='/'||base.search||base.hash||base.username||base.password)
  throw Error('TINYMOTION_PUBLIC_URL must be the public origin without a path')
 const write=(file,data)=>{
  const dest=path.join('dist',file)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,data)
 }
 const routes=new Map()
 function add(slug,title,description,image='eclipse'){
  routes.set(slug?slug+'/':'',{title,description,image})
 }
 add('','TinyMotion — Interactive theme transitions and pull cords','Preview light and dark themes on your site, adjust the motion and copy the code.')
 add('library','Transitions','Compare theme changes on the page or match them to a screenshot.')
 add('library/cinema','Motion Cinema','Watch the transition collection and pause on a design.')
 add('studio','Transition studio','Customize easing, timing and color in a live preview.')
 add('cord','Pull Cords','Pull a cord to switch themes. Customize the handle and export the interaction.')
 add('docs','Documentation','Install and customize a TinyMotion theme switch with HTML, JavaScript, React or Vue.')
 const docs=html.slice(html.indexOf('<section id="docs"'),html.indexOf('</details></section>',html.indexOf('<section id="docs"')))
 for(const label of [...Array.from(docs.matchAll(/<h2>(.*?)<\/h2>/g),m=>m[1]),'Vue']){
  const name=label.replaceAll('&amp;','&')
  add('docs/'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,'TinyMotion documentation for '+name+'.')
 }
 for(const [file,group,name=file.replaceAll('-',' ')] of items){
  const id=file.toLowerCase()
  add('studio/'+id,name,'Customize the '+name+' theme transition. Preview timing, color and easing and export the code.',id)
 }
 for(const {id,name} of cords)add('cord/'+id,name,'Try the '+name+' pull cord, tune its movement and copy a theme switch for your site.')
 for(const [id,data] of Object.entries(posters)){
  write('posters/'+id+'.webp',Buffer.from(data.split(',')[1],'base64'))
 }
 const end=html.lastIndexOf('</script>')
 const marker=html.indexOf('<script>const posters=')
 if(marker<0||end<marker)throw Error('Application script missing')
 // Keep inactive studio DOM and iframe initialization off the landing path.
 const start=html.indexOf('<main id="transitions"')
 const stop=html.indexOf('<footer class="tm-end">')
 if(start<0||stop<=start||stop>marker)throw Error('Missing studio boundaries')
 const rooms=html.slice(start,stop)
 const chapters=html.slice(html.indexOf('<div class="chapters">'),html.indexOf('<div class="storyTour"'))
 if(!chapters.startsWith('<div class="chapters">'))throw Error('Missing chapters')
 const restoreStory='document.querySelector(".storyTour").insertAdjacentHTML("beforebegin",'+JSON.stringify(chapters)+');'
 const mount=restoreStory+'document.querySelector("footer.tm-end").insertAdjacentHTML("beforebegin",'+JSON.stringify(rooms)+');'
 const js="window.tmLanding?.release?.();\n"+mount+"\n"+html.slice(marker+8,end).replace(JSON.stringify(posters),JSON.stringify(Object.fromEntries(Object.keys(posters).map(id=>[id,'/posters/'+id+'.webp']))))
 const asset='app-'+createHash('sha256').update(js).digest('hex').slice(0,12)+'.js'
 write(asset,js)
 const home=landing(asset,example,butterfly)
 const first='home-'+createHash('sha256').update(home).digest('hex').slice(0,12)+'.js'
 write(first,home)
 const shell=(html.slice(0,start)+html.slice(stop,marker))
  .replace(chapters,'')
  .replace('<main id="home">','<main id="home" data-chapter="0">').replace('<body>','<body data-hosted="true">').replace('</head>','<script defer src="/'+asset+'"></script></head>')+html.slice(end+9)
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
 for(const [slug,{title,description,image}] of routes){
  const label=escape(title+(slug?' · TinyMotion':''))
  const url=new URL(slug,base).href
  const page=shell.replace(/<title>.*?<\/title>/,'<title>'+label+'</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1'+escape(description))
    .replace(/(<meta property="og:title" content=")[^"]*/,'$1'+label)
    .replace(/(<meta property="og:image" content=")[^"]*/,'$1'+base.origin+'/posters/'+image+'.webp')
    .replace(/(<meta property="og:image:alt" content=")[^"]*/,'$1'+image.replaceAll('-',' ')+' transition preview')
    .replace('</head>','<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'"></head>')
  write(slug+'index.html',slug?page:page.replace('/'+asset,'/'+first))
 }
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Array.from(routes.keys(),s=>'<url><loc>'+new URL(s,base).href+'</loc></url>').join('\n')+'</urlset>')
 write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base.origin+'/sitemap.xml\n')
 write('404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · TinyMotion</title><style>body{color-scheme:light dark;background:Canvas;color:CanvasText;font:18px system-ui;margin:15vh 8vw}h1{font-size:clamp(40px,7vw,96px);letter-spacing:-.06em;font-weight:500}a{color:inherit;margin-right:24px}</style><main>TinyMotion / 404<h1>This page is missing.</h1><a href="/">Home</a><a href="/library/">Transitions</a><a href="/cord/">Pull cords</a></main></html>')
 write('_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  X-Frame-Options: SAMEORIGIN\n/'+asset+'\n  Cache-Control: public, max-age=31536000, immutable\n/'+first+'\n  Cache-Control: public, max-age=31536000, immutable\n')
 // Discard previous generated bundles only after every page points to the new asset.
 for(const file of fs.readdirSync('dist')){
  if(file!==asset&&file!==first&&/^(app|home)-[a-f0-9]{12}\.js$/.test(file))fs.unlinkSync(path.join('dist',file))
 }
 console.log('Static routes',routes.size,base.origin)
}
