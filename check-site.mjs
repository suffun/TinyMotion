import {readFileSync,existsSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {gzipSync} from 'node:zlib'
const read=file=>readFileSync(new URL('./dist/'+file,import.meta.url),'utf8')
const urls=Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g),m=>new URL(m[1]))
const pages=new Set(urls.map(u=>u.href))
assert.equal(pages.size,urls.length)
assert.equal(urls.filter(u=>/^\/cord\/[\w-]+\/$/.test(u.pathname)).length,28)
assert.equal(urls.filter(u=>/^\/studio\/[\w-]+\/$/.test(u.pathname)).length,21)
const root=urls[0].origin
assert.ok(read('robots.txt').includes(root+'/sitemap.xml'))
const scripts=new Set()
for(const url of urls){
 const page=read(url.pathname.slice(1)+'index.html')
 assert.equal(url.origin,root)
 assert.ok(page.includes('rel="canonical" href="'+url.href+'"'),url.href)
 const src=page.match(/<script defer src="\/(.*?)"/)?.[1]
 assert.ok(src)
 scripts.add(src)
 const image=new URL(page.match(/property="og:image" content="(.*?)"/)[1])
 assert.equal(image.origin,root)
 assert.ok(existsSync(new URL('./dist'+image.pathname,import.meta.url)))
}
assert.equal(scripts.size,2)
const app=read([...scripts].find(s=>s.startsWith('app-')))
const home=read([...scripts].find(s=>s.startsWith('home-')))
new Function(home)
assert.ok(!home.includes('function setupEditor('))
new Function(app)
assert.ok(read('404.html').includes('Page not found'))
assert.ok(!app.includes('data:image/webp;base64,'+readFileSync(new URL('./src/posters/eclipse.webp',import.meta.url)).toString('base64')))
// Guard the hosted entry independently of the self-contained offline file.
const entry=read('index.html')
assert.ok(!entry.includes('<iframe'), 'An inactive preview frame reached the homepage')
assert.ok(!entry.includes('<main id="transitions"'), 'Studio markup reached the homepage')
assert.ok(app.includes(JSON.stringify('<main id="transitions"').slice(1,-1)))
const transfer=gzipSync(entry).length+gzipSync(home).length
assert.ok(transfer<=160*1024,'Compressed homepage exceeds 160 KiB')
console.log('Verified',pages.size,'routes. Compressed shell and script',transfer,'bytes')
