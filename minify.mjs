import {createRequire} from 'node:module'
import {mkdirSync,writeFileSync} from 'node:fs'
import {cordSource} from './cord-source.mjs'
const {minify}=createRequire(import.meta.url)(process.env.TM_TERSER||'terser')
const {items,cordPackage}=new Function(cordSource+';return {items:[...scenes,...newCords,{name:"Ember",settings:cordDefaults},{name:"Mercury",settings:mercuryDefaults}],cordPackage}')()
mkdirSync('packages/minified',{recursive:true})
let before=0,after=0
for(const {name,settings} of items){
 const src=cordPackage(settings,'embed')
 const [head,script]=src.split('<script>')
 const {code}=await minify(script.split('</script>')[0],{compress:{passes:1},format:{inline_script:true}})
 new Function(code)
 const out=head+'<script>'+code+'</script>'
 before+=Buffer.byteLength(src);after+=Buffer.byteLength(out)
 writeFileSync('packages/minified/'+name.replaceAll(' ','-')+'.min.html',out)
}
writeFileSync('packages/minified/README.md','# TinyMotion floating embeds\n\n© 2026 Sufiyan Khan. Paste one snippet before the closing body tag. Style your dark theme with html.dark or html[data-theme="dark"]. Each file is a fragment for an existing site.\n')
console.log(items.length,'snippets',before,'to',after,'bytes')
