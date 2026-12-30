// Hosted builds use prerendered paths. Local copies keep portable fragment links.
function routeKey(){
 if(location.hash||!document.body.dataset.hosted)return location.hash||'#home'
 return '#'+(location.pathname.slice(1).replace(/\/$/,'')||'home')+location.search
}
function routeURL(hash){
 if(!document.body.dataset.hosted)return hash
 if(/^#(?:studio|cord)\/[a-z0-9-]+\//.test(hash))return '/'+hash
 const [path,query]=hash.slice(1).split('?')
 if(!/^(home|library|docs|studio|cord)(\/[a-z0-9-]+){0,2}$/.test(path))return '/'
 return (path==='home'?'/':'/'+path+'/')+(query?'?'+query:'')
}
function replaceRoute(hash){history.replaceState(null,'',routeURL(hash))}
function shareURL(hash){return new URL(routeURL(hash),location.href).href}
function startNavigation(){
 function normalize(){
  if(document.body.dataset.hosted&&location.hash)replaceRoute(location.hash)
 }
 normalize()
 window.onhashchange=()=>{normalize();navigate()}
 if(document.body.dataset.hosted)window.addEventListener('popstate',()=>{
  if(!location.hash)navigate()
 })
 route()
}
function pageIdentity(view,id){
 const cord=view==='cord'
 const link=cord?Array.from(document.querySelectorAll('#cordCards article')).find(a=>a.dataset.cord===id):null
 const design=link?.querySelector('h2')?.textContent||(view==='studio'?current.name:null)
 const title=design||(view==='docs'&&id?document.getElementById('guide-'+id)?.querySelector('h2')?.textContent:null)||
  ({home:'Interactive theme transitions and pull cords',transitions:'Transitions',docs:'Documentation',cord:'Pull Cords'})[view]
 document.title=title+' · TinyMotion'
 const canonical=document.querySelector('link[rel=canonical]')
 if(canonical)canonical.href=location.origin+location.pathname
 const resume=$('#resumeDesign')
 try{
  const last=localStorage.getItem('tm-last-design')
  const next=design?JSON.stringify([cord?'cord':'studio',cord?id:current.id,design]):last
  if(next!==last)localStorage.setItem('tm-last-design',next)
  const [kind,slug,name]=JSON.parse(next||'[]')
  resume.hidden=!name||!['cord','studio'].includes(kind)||!/^[a-z0-9-]+$/.test(slug)
  if(!resume.hidden){
   resume.href='#'+kind+'/'+slug
   resume.textContent='Reopen '+name
  }
 }catch{resume.hidden=true}
}
function setupShortcuts(){
 const panel=$('#shortcuts')
 $('#openKeys').onclick=()=>panel.showModal()
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.defaultPrevented||e.target.isContentEditable||
    e.target.closest('input,textarea,select,dialog')||document.querySelector('dialog[open]'))return
  if(e.key==='?'){e.preventDefault();panel.showModal()}
  if(e.key==='/'&&!$('#cordGallery').hidden&&!$('#cord').hidden){
   e.preventDefault()
   const field=$('#cordSearch')
   if(!field.getClientRects().length)$('#filterToggle')?.click()
   field.focus()
  }
 })
 let last
 function surprise(cord){
  const options=cord?all('#cordCards article:not([hidden]) .cordActions a'):effects.filter(item=>!item.el.hidden)
  if(!options.length)return notice('Clear filters to discover more designs.')
  const pool=options.length>1?options.filter(item=>item!==last):options
  last=pool[Math.floor(Math.random()*pool.length)]
  if(cord)last.click()
  else play(last)
 }
 $('#randomEffect').onclick=()=>surprise(false)
 $('#randomCord').onclick=()=>surprise(true)
}
