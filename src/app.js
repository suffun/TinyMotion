const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const paths={
 undo:'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v3',redo:'M15 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v3',
 picture:'M3 4h18v16H3z M3 17l5-5 4 4 4-6 5 7 M10 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 remove:'M6 6l12 12M18 6 6 18',
 pause:'M8 5v14M16 5v14',
 moon:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',down:'M6 9l6 6 6-6',filter:'M3 5h18M6 12h12m-9 7h6',
 grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',list:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
 play:'M7 4v16l13-8z',code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',replay:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 link:'M10 14l4-4m-6 1-3 3a4 4 0 0 0 6 6l3-3m-4-10 3-3a4 4 0 0 1 6 6l-3 3',
 desktop:'M2 4h20v13H2zm10 13v4m-5 0h10',tablet:'M4 2h16v20H4zm7 17h2',mobile:'M6 2h12v20H6zm5 17h2',full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',copy:'M8 8h13v13H8zM4 16H3V3h13v1'}
function icon(k){return '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
all('i[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
$('.brand svg').setAttribute('data-symbiote-art','')
const theme=$('#theme'),preview=$('#preview'),box=$('#frameBox'),search=$('input[type=search]'),effect=$('#effect'),duration=$('#duration'),speed=$('#speed'),intensity=$('#intensity'),direction=$('#direction'),position=$('#position'),format=$('#format')
const positions=[[.94,.08],[.06,.08],[.5,.5],[.94,.92],[.06,.92]]
const editor=setupEditor(),tint=$('#tint'),start=$('#startColor'),end=$('#endColor')
const switchSize=$('#switchSize'),switchShape=$('#switchShape')
const refreshSegments=[speed,intensity,direction,position,switchShape].map(segmentControl)
const filename=()=>['index.html','ThemeToggle.jsx','motion.js',current.id+'.txt','ThemeToggle.vue'][format.selectedIndex]
const codeSheet=$('#codeSheet')
function openCode(){
 if(!codeSheet.open)codeSheet.showModal()
 codeSheet.scrollTop=0
}
$('#jump').onclick=openCode
$('#closeSheet').onclick=()=>codeSheet.close()
codeSheet.addEventListener('click',e=>{
 if(e.target!==codeSheet)return
 const b=codeSheet.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)codeSheet.close()
})
codeSheet.addEventListener('close',()=>{if(codeSheet.querySelector('.editor.wide'))$('#expand').click()})
const places=['top:20px;right:20px','top:20px;left:20px','top:50%;left:50%;transform:translate(-50%,-50%)','bottom:20px;right:20px','bottom:20px;left:20px']
let current=effects[0],active,timeout,hover,hoverTimer,chosen,picture="",previewId=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function notice(text,item,optionsForToast=0){
 clearTimeout(timeout)
 const toast=$('#toast');toast.hidden=false;toast.textContent=text
 if(item){
    const a=document.createElement('a');a.href='#studio/'+item.id;a.textContent='Get code ↗';toast.append(a)
 }
 toast.getAnimations().forEach(a=>a.cancel())
 const stay=item?Math.max(4700,optionsForToast+2400):1900
 if(!reduced.matches)toast.animate([{opacity:0,translate:'0 12px',scale:'.96',offset:0},{opacity:1,translate:'0 0',scale:'1',offset:310/stay},{opacity:1,translate:'0 0',scale:'1',offset:1-200/stay},{opacity:0,translate:'0 6px',scale:'.985'}],{duration:stay,easing:'linear'})
 timeout=setTimeout(()=>toast.hidden=true,stay)
}
function save(name,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function copy(text,button){
 try{await navigator.clipboard.writeText(text)}catch{
 const a=document.createElement('textarea');a.value=text;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)return notice('Clipboard unavailable. Use Download instead.')
 }
 confirmCopy(button)
 if(!button.matches(':focus,:hover'))notice(['share','cordShare'].includes(button.id)?'Link copied':'Code copied')
}
const switchSheet=document.createElement('style')
switchSheet.textContent=switchCSS
document.head.append(switchSheet)
const homeSwitch=$('#homeSwitch')
homeSwitch.onclick=()=>theme.click()
function updateThemeLabel(dark){
 const home=theme.parentElement.id==='dial'
 homeSwitch.hidden=!home
 homeSwitch.setAttribute('aria-checked',String(dark))
 homeSwitch.title=dark?'Switch to light mode':'Switch to dark mode'
 const label=(home?'Try ':'')+(dark?'light':'dark')+' mode'
 if(home){
  theme.innerHTML=lakeDial(dark)
  theme.removeAttribute('role');theme.removeAttribute('aria-checked')
 }else{
  theme.replaceChildren()
  theme.setAttribute('role','switch');theme.setAttribute('aria-checked',String(dark))
 }
 theme.classList.toggle('tmSwitch',!home)
 theme.classList.toggle('blue',home)
 theme.toggleAttribute('data-symbiote-ignore',home)
 theme.setAttribute('aria-label',home?label:'Dark mode')
 if(home)theme.title='Click or drag through sunset · ← Light / Dark →'
 else theme.title='Switch to '+label
}
// One WebGL context for repeated page-level pours. Release it after inactivity.
// Lower the next render's resolution after sustained slow frames. Never resize
// a running canvas, which would erase a frame of the reveal.
let studioBudget=0
const pool={}
let expiry
function retainSurface(){
 clearTimeout(expiry)
 expiry=setTimeout(()=>{
  pool.metal?.gl.getExtension('WEBGL_lose_context')?.loseContext()
  pool.metal=null;pool.solar=null
 },45000)
}
// Sample the finished mask, including soft edges and reversed playback.
// A single small alpha map avoids a full-resolution read per control.
function trackGalleryWash(wash,signal){
 if($('#transitions').hidden || $('#library').hidden)return
 const root=document.documentElement
 const target=root.classList.contains('dark')?'light':'dark'
 const map=document.createElement('canvas')
 map.width=Math.ceil(innerWidth/10)
 map.height=Math.ceil(innerHeight/10)
 const ctx=map.getContext('2d',{willReadFrequently:true})
 if(!ctx)return
 ctx.globalCompositeOperation='copy'
 const controls=[]
 for(const node of all(`
   header .brand svg, header .nav-line, header #theme.tmSwitch, #storySaved,
   #library .galleryOpen, #filtersToggle,
   #library .categoryStrip button, #filters .view button, #filters label,
   #library .collection-meta button, #library .card-buttons > *, #library .favorite
 `)){
   const r=node.getBoundingClientRect()
   if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight||r.left>=innerWidth||r.right<=0)continue
   // Read just outside the mark and underline, which are excluded from the wash.
   const cutout=node.matches('[data-symbiote-art],[data-symbiote-ignore]')
   // A contracting reveal can end exactly at the switch center. Sample
   // its leading edge while the last ring is still visible.
   const sampleX=node===theme && target==='light'?r.left+2:r.left+r.width/2
   const x=Math.floor(sampleX*map.width/innerWidth)
   const y=Math.floor((cutout?r.bottom+6:r.top+r.height/2)*map.height/innerHeight)
   controls.push({node,index:4*(y*map.width+x)+3,covered:false})
 }
 // Poster cutouts hide the mask under preview labels. Test their centers
 // against the reveal path before the renderer clears the artwork.
 const previews=[]
 for(const node of all('#library .art .play')){
   const r=node.getBoundingClientRect()
   if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)continue
   previews.push({node,x:r.left+r.width/2,y:r.top+r.height/2,covered:false})
 }
 function update(control,covered){
   if(covered===control.covered)return
   control.covered=covered
   if(covered)control.node.setAttribute('data-sweep-theme',target)
   else control.node.removeAttribute('data-sweep-theme')
 }
 wash.trackPreviews=path=>{
   for(const preview of previews)update(preview,ctx.isPointInPath(path,preview.x,preview.y,'evenodd'))
 }
 root.setAttribute('data-gallery-sweep',target)
 signal.addEventListener('abort',()=>{
   delete wash.trackPreviews
   for(const {node} of [...controls,...previews])node.removeAttribute('data-sweep-theme')
   root.removeAttribute('data-gallery-sweep')
 },{once:true})
 return ()=>{
   ctx.drawImage(wash,0,0,map.width,map.height)
   const pixels=ctx.getImageData(0,0,map.width,map.height).data
   for(const control of controls)update(control,pixels[control.index]>=128)
 }
}
function bind(item,opts={}){
 if(item.id==='liquid-metal'||item.id==='eclipse')retainSurface()
 active?.destroy();chosen=item
 let installing=true
 const budget=theme.parentElement.id==="dial"?(navigator.hardwareConcurrency<=4?460000:820000):navigator.hardwareConcurrency<=4?1350000:0
 active=item.mount(theme,{pool,budget,trackWash:trackGalleryWash,...opts,storageKey:'tinymotion-theme',onChange(dark){
 theme.removeAttribute('aria-pressed')
 if(installing)return
 document.dispatchEvent(new CustomEvent('page-effect',{detail:item.id}))
 updateThemeLabel(dark)
 }})
 installing=false
 updateThemeLabel(document.documentElement.classList.contains("dark"))
}
function play(item,opts){
 stopHover()
 const gallery=!$('#transitions').hidden
 const toast=$('#toast')
 toast.hidden=true
 clearTimeout(timeout)
 bind(item,opts)
 active.toggle()
 if(!gallery)return notice(item.name,item,opts?.duration??item.ms)
 // Keep the artwork unobstructed until the renderer has released its layers.
 const showActions=()=>{
   if($('#transitions').hidden||chosen!==item)return
   if(document.querySelector('[data-symbiote]')){
     timeout=setTimeout(showActions,80)
     return
   }
   toast.getAnimations().forEach(animation=>animation.cancel())
   toast.innerHTML='<button data-again>↻ Replay</button><a href="#studio/'+item.id+'">Customize</a><button data-copy>Copy code</button><button data-dismiss aria-label="Dismiss">×</button>'
   toast.hidden=false
   toast.querySelector('[data-again]').onclick=()=>play(item,opts)
   const duplicate=toast.querySelector('[data-copy]')
   duplicate.onclick=()=>copy(sample(item,'copy'),duplicate)
   toast.querySelector('[data-dismiss]').onclick=()=>{toast.hidden=true}
   const close=()=>{
     if(toast.matches(':hover,:focus-within'))timeout=setTimeout(close,1200)
     else toast.hidden=true
   }
   timeout=setTimeout(close,6800)
 }
 showActions()
}
function randomPlay(){
 const pool=effects.filter(item=>item!==chosen&&item.id!==$('#picker').value)
 play(pool[Math.floor(Math.random()*pool.length)])
}
$('#surprise').onclick=randomPlay
const easing=$('#easing')
bind(effects.find(item=>item.id==='ink-bleed'))
function stopHover(){
 clearTimeout(hoverTimer)
 if(!hover)return
 const old=hover
 hover=null
 old.classList.remove('running')
 old.style.opacity=0
 if(reduced.matches||document.hidden)old.remove()
 else setTimeout(()=>old.remove(),180)
}
function startHover(el,item,tap=false,point){
 stopHover()
 if(!tap&&(reduced.matches||!matchMedia('(hover:hover)').matches))return
 hoverTimer=setTimeout(()=>{
 if(!tap&&!el.matches(':hover')||document.querySelector('[data-symbiote]'))return
 const frame=hover=document.createElement('iframe')
 frame.tabIndex=-1;frame.setAttribute('aria-hidden','true')
 frame.onload=()=>{if(hover===frame)frame.classList.add('running')}
 frame.srcdoc=sample(item,tap?'hero':'hover',false,specimen,point);el.append(frame)
 if(tap)hoverTimer=setTimeout(stopHover,(reduced.matches?0:item.ms)+800)
 },tap?0:220)
}
reduced.addEventListener('change',stopHover)
document.addEventListener('visibilitychange',stopHover)
const posterObserver=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue
  target.onerror=()=>{
   target.onerror=null
   target.hidden=true
   const retry=document.createElement('span')
   retry.textContent='Preview '+target.closest('article').querySelector('h3').textContent
   retry.className='posterFallback'
   target.after(retry)
  }
  target.src=posters[target.dataset.poster]
  posterObserver.unobserve(target)
 }
},{rootMargin:'360px'})
const galleryObserver=new IntersectionObserver(entries=>{
 for(const entry of entries)if(!entry.isIntersecting&&hover&&entry.target.contains(hover))stopHover()
})
// Set srcdoc before connecting the frame so the browser does not push
// each preview load onto the top-level Back/Forward history.
function replacePreview(frame,html){
 if(!html&&!frame.hasAttribute('srcdoc'))return
 const parent=frame.parentNode,next=frame.nextSibling
 frame.remove()
 if(html)frame.srcdoc=html
 else frame.removeAttribute('srcdoc')
 parent.insertBefore(frame,next)
}
// Keep studio defaults independent of the gallery and showcase order.
for(const item of effects)effect.add(new Option(item.name,item.id))
const galleryOrder=['butterfly-aurora','liquid-metal','pixel-dissolve','symbiote','eclipse']
const galleryRank=item=>{
 const index=galleryOrder.indexOf(item.id)
 return index<0?galleryOrder.length:index
}
const galleryEffects=[...effects].sort((a,b)=>galleryRank(a)-galleryRank(b))
for(const item of galleryEffects){
 const el=document.createElement('article')
 el.innerHTML=`<div class="art"><img data-id="${item.id}" loading="lazy" data-poster="${item.id}" alt="" draggable="false" decoding="async"><button class="hit" aria-label="Preview effect — ${item.name}"><span class="play">${icon('play')}<span>Preview effect</span></span></button></div>
 <div class="info"><h3>${item.name}</h3><time data-group="${item.group}" datetime="PT${item.ms/1000}S">${item.ms/1000}s</time><div class="card-buttons"><a href="#studio/${item.id}" aria-label="Customize ${item.name}">${icon('sliders')}Customize</a><button class="duplicate" aria-label="Copy code for ${item.name}">${icon('copy')}Copy code</button></div></div>`
 el.querySelector('.info').append(favoriteButton("transition:"+item.id,item.name,()=>filter()))
 const art=el.querySelector('.art')
 galleryObserver.observe(art)
 posterObserver.observe(art.querySelector("img"))
 art.querySelector('button').onclick=()=>play(item)
 art.onpointerenter=e=>{if(e.pointerType==='mouse')startHover(art,item)}
 art.onpointerleave=e=>{if(e.pointerType==='mouse')stopHover()}
 el.querySelector('.duplicate').onclick=e=>copy(sample(item,'copy'),e.currentTarget)
 $('#cards').append(el);item.el=el

}
const category=$('#category')
const categories=document.createElement('div')
categories.className='categoryStrip'
categories.setAttribute('role','group');categories.setAttribute('aria-label','Filter transitions')
category.closest('.select').before(categories)
for(const option of category.options){
 const chip=document.createElement('button')
 chip.textContent=option.value||'All'
 chip.onclick=()=>{category.value=option.value;arrange(()=>filter())}
 categories.append(chip)
}
function filter(event){
 if(event)return arrange(()=>filter())
 Array.from(categories.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===category.selectedIndex))
 stopHover()
 let count=0
 for(const item of effects){
 item.el.hidden=!item.name.toLowerCase().includes(search.value.trim().toLowerCase())||($('#category').value==='Favorites'?!favorites.has('transition:'+item.id):!!($('#category').value&&item.group!==$('#category').value))
 if(!item.el.hidden)count++
 }
 const badge=$('#count')
 if(badge.textContent!==String(count===effects.length?count:count+' matching')&&badge.textContent&&!reduced.matches)
  badge.animate([{transform:'translateY(-3px)',opacity:.35},{transform:'translateY(1px)'},{transform:'none'}],{duration:260,easing:'ease-out'})
 badge.textContent=count===effects.length?String(count):count+' matching'
 $('#effectWord').textContent=count===1?'effect':'effects'
 $('#empty').hidden=!!count
}
const filterButton=$('#filtersToggle'),compactFilters=matchMedia('(max-width:680px)')
function showFilters(open){
 filterButton.setAttribute('aria-expanded',String(open))
 $('#filters').hidden=compactFilters.matches&&!open
}
filterButton.onclick=()=>showFilters($('#filters').hidden)
compactFilters.addEventListener('change',()=>showFilters(!!search.value||!!$('#category').value))
showFilters(false)
search.oninput=$('#category').onchange=filter
$('#reset').onclick=()=>{search.value=$('#category').value='';arrange(()=>filter())}
filter()
function segments(attr,cb){
 const group=all('[data-'+attr+']')
 group.forEach(el=>{el.setAttribute('aria-pressed',el.classList.contains('active'));el.onclick=()=>{
 group.forEach(b=>{b.classList.toggle('active',b===el);b.setAttribute('aria-pressed',b===el)})
 cb(el.dataset[attr])}})
}
segments('view',v=>arrange(()=>$('#cards').className=v))
segments('size',v=>{preview.style.width=v;replay()})
function options(){
 return {...composition(),bloom:current.id==='symbiote'?bloomValues():undefined,buttonSize:+switchSize.value,radius:['99px','10px','3px'][switchShape.selectedIndex],easing:easing.value,duration:Math.round(+duration.value*[1.5,1,.68][speed.selectedIndex]),intensity:intensity.value,tint:tint.value/100,startColor:start.value,endColor:end.value}
}
/*TRANSITION_EXPORT*/
const usageExamples={
 Vue:`<script setup>
import ThemeToggle from './ThemeToggle.vue'
</script>

<template>
  <ThemeToggle />
</template>`,
 React:`import ThemeToggle from './ThemeToggle.jsx'

export default function App() {
  return <ThemeToggle />
}`,
 JavaScript:`<button id="theme" type="button">
  Toggle theme
</button>
<script type="module">
import mount from './motion.js'
const button =
  document.querySelector('#theme')
const motion = mount(button)

// Before removing the button,
// call motion.destroy().
</script>`
}
$('#copyUsage').onclick=e=>copy($('#usageCode').textContent,e.currentTarget)
function code(){
 const opts=options(),src=moduleCode(current,opts),style=places[position.selectedIndex]
 const react=`"use client"
import {useEffect,useRef} from 'react'
${src}
export default function ThemeToggle(){
 const button=useRef(null)
 useEffect(()=>{
   const el=button.current
   const motion=mount(el,{onChange:dark=>{el.removeAttribute('aria-pressed');el.setAttribute('aria-checked',String(dark))}})
   return ()=>motion.destroy()
 },[])
 return <><style>{${JSON.stringify(switchCSS)}}</style><button ref={button} type="button" className="tmSwitch" role="switch" aria-label="Dark mode" aria-checked="false" 
 style={{position:'fixed',zIndex:10,${style.split(';').map(a=>a.split(':')[0]+":'"+a.split(':')[1]+"'").join(',')},'--switch-width':'${opts.buttonSize}px','--track':'${opts.radius}','--knob':'${opts.radius==='99px'?'50%':opts.radius}'}} /></>
}`
 const vue=()=>`<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
${src}
const button = ref(null)
let motion
onMounted(() => {
  motion = mount(button.value, {onChange(dark){
    button.value.removeAttribute('aria-pressed')
    button.value.setAttribute('aria-checked',String(dark))
  }})
})
onBeforeUnmount(() => motion?.destroy())
<\/script>
<template>
  <button ref="button" type="button" class="tmSwitch" aria-label="Dark mode" role="switch" aria-checked="false" />
</template>
<style scoped>
${switchCSS}
button.tmSwitch {position:fixed;z-index:10;${style};--switch-width:${opts.buttonSize}px;--track:${opts.radius};--knob:${opts.radius==='99px'?'50%':opts.radius}}
</style>`
 const data=[()=>sample(current,'export'),()=>react,()=>src+'\nexport default mount',()=>'Integrate this TinyMotion '+current.name+' theme transition into my website. Mount it on the existing theme button at '+position.value+'. Use my current theme system, preserve content and respect reduced motion. Clean up with destroy() on unmount. Here is the complete module:\n'+src,vue][format.selectedIndex]()
 editor(data,filename())
 const example=usageExamples[format.value]||''
 $('#usage').hidden=!example
 $('#usageCode').textContent=example
 $('#help').textContent=['Save as index.html and open in a browser. No dependencies.','Save as ThemeToggle.jsx and render <ThemeToggle />. Requires React. Style your dark theme with html.dark.','Save as motion.js beside your HTML file. Use html.dark for dark colors. Serve both files over HTTP.','Paste into your coding assistant with your website project open.','Save as ThemeToggle.vue and render <ThemeToggle /> in Vue 3. Style html.dark globally.'][format.selectedIndex]+' · '+(new Blob([data]).size/1024).toFixed(1)+' KB'
}
const easeGraph=document.createElementNS('http://www.w3.org/2000/svg','svg')
easeGraph.setAttribute('viewBox','0 0 48 22');easeGraph.setAttribute('class','easeCurve');easeGraph.setAttribute('aria-hidden','true')
easing.before(easeGraph)
function syncSettings(){
 syncBloom()
 $('#hexA').value=start.value.toUpperCase();$('#hexB').value=end.value.toUpperCase()
 $('output[for=switchSize]').textContent=switchSize.value+' px'

 const curve=['L46 2','C20 20 46 2 46 2','C2 20 28 2 46 2','C22 20 26 2 46 2'][easing.selectedIndex]
 easeGraph.innerHTML='<path d="M2 20 '+curve+'"/>'

 displayComposition()
 for(const [i,b] of all('.quickSet button').entries()){
  b.setAttribute('aria-pressed',+duration.value===current.ms&&speed.selectedIndex===i&&intensity.selectedIndex===i&&easing.selectedIndex===[3,0,2][i])
 }
 for(const input of [duration,tint,switchSize])input.style.setProperty('--fill',100*(input.value-input.min)/(input.max-input.min)+'%')
 tint.style.setProperty('--tone','linear-gradient(90deg,'+start.value+','+end.value+')')
 $('#amount').textContent=tint.value+'%'
 $('#original').disabled=+tint.value===0
 const seconds=(playbackMs()/1000).toFixed(2)+' s'
 $('output[for=duration]').textContent=seconds
 duration.setAttribute('aria-valuetext',seconds)
}
let loadedPreview='',loadingPreview=0
function update(playNow=false){
 clearTimeout(liveEditTimer)
 endComparison()
 inspectFrame.value=0
 showFrameValue()
 $('#frameLabel').hidden=reduced.matches
 saveEdit()
 clearTimeout(pendingCode)
 clearTimeout(pendingColor)
 refreshSegments.forEach(fn=>fn())
 syncSettings()
 code()
 previewId++
 $('#fps').textContent=reduced.matches?'Reduced motion':playNow?'Playing…':'Local preview'
 $('#replay').setAttribute('aria-label','Play preview of '+current.name)
 preview.title=current.name+' theme transition preview'
 const track=$('.stage .controls')
 track.classList.remove('playing')
 const key=[current.id,position.selectedIndex,layerChoice.value,picture?direction.selectedIndex:"",picture?"image":"deck"].join(':')
 const startTrack=()=>{
  if(playNow&&!reduced.matches){
   void track.offsetWidth
   track.style.setProperty('--run',playbackMs()+'ms')
   track.classList.add('playing')
  }
 }
 if(loadedPreview===key){
  preview.contentWindow.postMessage({kind:'tm-playback',id:previewId,opts:{...options(),budget:studioBudget},play:playNow,dark:direction.selectedIndex===1},'*')
  startTrack()
  return
 }
 loadedPreview=''
 const token=++loadingPreview
 preview.onload=()=>{
  if(token!==loadingPreview)return
  loadedPreview=key
  startTrack()
 }
 replacePreview(preview,sample(current,'demo',playNow))
}
function replay(){update(true)}
$('#exit').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();leave()}
function screenshotAction(){
 $('#matchUpload').textContent=picture?'Remove screenshot':'Choose screenshot'
 if(!picture)showMatch(null)
 $('#tryScreen').textContent=picture?'Remove screenshot':'Use your screenshot'
 const local=$('#local')
 local.setAttribute('aria-label',picture?'Remove screenshot':'Use a screenshot')
 local.innerHTML=icon(picture?'remove':'picture')
}
$('#matchUpload').onclick=()=>$('#local').click()
$('#tryScreen').onclick=()=>$('#local').click()
$('#local').onclick=()=>{
 if(picture){picture='';screenshotAction();update()}
 else $('#image').click()
}
$('#image').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))return notice('Choose a PNG, JPEG or WebP image')
 try{
  const bitmap=await createImageBitmap(file)
  const factor=Math.min(1,1920/bitmap.width,3000/bitmap.height)
  const surface=document.createElement('canvas')
  surface.width=bitmap.width*factor;surface.height=bitmap.height*factor
  surface.getContext('2d').drawImage(bitmap,0,0,surface.width,surface.height)
  bitmap.close()
  if($('#studio').hidden)return
  showMatch(analyzeScreen(surface))
  $('#motionMatch').open=true
  picture=surface.toDataURL('image/jpeg',.92)
  screenshotAction();update()
 }catch{notice('Could not open this image')}
}
window.addEventListener('message',e=>{
 if(e.source===preview.contentWindow&&e.data?.preview===previewId){
  if(e.data.fps>=10&&e.data.fps<35)studioBudget=850000
  else if(e.data.fps>54)studioBudget=0
  $('#fps').textContent=reduced.matches?'Reduced motion':e.data.fps?'~'+e.data.fps+' FPS':'Instant switch'
  $('.stage .controls').classList.remove('playing')
 }
})
reduced.addEventListener('change',()=>{
 $('.stage .controls').classList.remove('playing')
 $('#fps').textContent=reduced.matches?'Reduced motion':'Local preview'
})
$('#replay').onclick=replay
$('#resetSettings').onclick=()=>{
 restoreComposition(new URLSearchParams())
 notice('Settings reset')
 loadBloom(bloomDefaults)
 duration.value=current.ms
 speed.selectedIndex=intensity.selectedIndex=1
 direction.selectedIndex=easing.selectedIndex=0;position.selectedIndex=2
 start.value='#3155ff';end.value='#a954ff';tint.value=0;switchSize.value=64;switchShape.selectedIndex=0
 update()
}
$('#live').onclick=()=>play(current,{...options(),overlay:effects.find(e=>e.id===layerChoice.value)?.mount,origin:composition().origin||positions[position.selectedIndex]})
$('#full').onclick=async()=>{
 try{await box.requestFullscreen()}catch{box.classList.add('expanded')}
 replay()
}
function leave(){box.classList.remove('expanded')}
window.addEventListener('message',e=>{if(e.source===preview.contentWindow&&e.data==='exit-preview')leave()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')leave()
 if(e.key==='/'&&!e.target.closest('input,textarea,select,dialog')&&!document.querySelector('dialog[open]')&&!$('#transitions').hidden&&document.activeElement!==search){e.preventDefault();showFilters(true);search.focus()}
})
$('#copy').onclick=e=>{code();copy($('#source').value,e.currentTarget)}
$('#save').onclick=()=>{code();save(filename(),$('#source').value)}
function studioHash(){return '#studio/'+current.id+'?'+new URLSearchParams({x:originX.value,y:originY.value,fine:readFine().join(","),detail:detailDensity.value,layer:layerChoice.value,mix:strength.value,c1:early.value,c2:late.value,from:revealPoint.selectedIndex,ms:duration.value,e:easing.selectedIndex,s:speed.selectedIndex,i:intensity.selectedIndex,d:direction.selectedIndex,p:position.selectedIndex,a:start.value.slice(1),b:end.value.slice(1),t:tint.value,z:switchSize.value,r:switchShape.selectedIndex,...(current.id==='symbiote'?{bloom:bloomValues().join('.')}: {})})}
$('#effectPresets').onclick=()=>presetDialog(current.name,studioHash(),hash=>{
 replaceRoute(hash);route()
})
$('#share').onclick=e=>copy(shareURL(studioHash()),e.currentTarget)
format.onchange=code
$('#original').onclick=()=>{tint.value=0;update(true)}
let pendingColor
for(const el of [start,end,tint]){
 el.oninput=()=>{
  if(el!==tint&&!+tint.value)tint.value=55
  syncSettings()
  clearTimeout(pendingColor)
  pendingColor=setTimeout(()=>{if(!$('#studio').hidden)replay()},180)
 }
}
let pendingCode
duration.oninput=()=>{
 syncSettings()
 clearTimeout(pendingCode)
 pendingCode=setTimeout(code,100)
}
for(const el of [duration,easing,speed,intensity,direction])el.onchange=replay
effect.onchange=()=>{
 const next=effects.find(item=>item.id===effect.value)
 if(!next||next===current)return
 if(+duration.value===current.ms)duration.value=next.ms
 current=next
 renderFine()
 if(layerChoice.value===next.id)layerChoice.value=""
 if(current.id==='symbiote'&&advancedMode)$('#bloomTab').click()
 bind(current)
 // Keep the live controls, focus and scroll position when comparing effects.
 replaceRoute(studioHash())
 replay()
}
// During a continuous edit, leave the form and undo history alone. Only
// update the isolated preview after the pointer briefly pauses.
let liveEditTimer
$('#studio aside').addEventListener('input',event=>{
 if(!event.target.matches('input[type=range]')||event.target===inspectFrame)return
 clearTimeout(liveEditTimer)
 liveEditTimer=setTimeout(()=>{
  if(!loadedPreview||$('#studio').hidden||reduced.matches||!$('#afterTheme').hidden)return
  preview.contentWindow.postMessage({kind:'tm-playback',id:++previewId,opts:options(),play:true,dark:direction.selectedIndex===1},'*')
 },140)
})
function restoreEdit(q){
  const params=new URLSearchParams(q)
  clearTimeout(pendingColor)
  restoreComposition(params)
  loadBloom(params.get('bloom')?.split('.').map(Number)||bloomDefaults)
  switchSize.value=+params.get('z')||64

  const hex=(key,fallback)=>/^[0-9a-f]{6}$/i.test(params.get(key))?'#'+params.get(key):fallback
  start.value=hex('a','#3155ff');end.value=hex('b','#a954ff')
  tint.value=+params.get('t')||0
  duration.value=+params.get('ms')||current.ms
  for(const [key,el,n] of [['e',easing,0],['s',speed,1],['i',intensity,1],['d',direction,0],['p',position,2],['r',switchShape,0]]){
   const index=Number(params.get(key)??n);el.selectedIndex=el.options[index]?index:n
  }
}
/*EDIT_TOOLS*/
let galleryReturn
history.scrollRestoration='manual'
document.addEventListener('click',event=>{
 const link=event.target.closest('.cordActions a,.card-buttons a')
 if(!link||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 const gallery=link.closest('#cordCards')?'cord':'transitions'
 galleryReturn={link,gallery,top:link.getBoundingClientRect().top}
})
function route(){
 if(/^#studio\/(?:smoke|firestorm|lightning-strike)(?:[/?]|$)/.test(routeKey()))replaceRoute('#library')
 endComparison();closePlacement();stopHover();leave();if(!routeKey().startsWith('#studio'))picture='';screenshotAction();$('#toast').hidden=true
 const [path,q]=routeKey().slice(1).split('?'),[page,id,target]=path.split('/')
 const view=page==='library'?'transitions':['studio','docs','cord'].includes(page)?page:'home'
 const onHome=view==='home'
 if(view==='cord')bind(chosen,{duration:0})
 else if(!$('#cord').hidden)bind(chosen)
 const holder=onHome?$('#dial'):$('.tools')
 if(theme.parentElement!==holder)holder.append(theme)
 updateThemeLabel(document.documentElement.classList.contains('dark'))
 for(const key of ['home','transitions','studio','docs','cord'])$('#'+key).hidden=key!==view
 all('nav a').forEach(a=>{
   const selected=a.hash===(view==='transitions'||view==='studio'?'#library':'#'+view)
   a.classList.toggle('active',selected)
   if(selected)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
 })
 positionBar()
 theme.hidden=view==='cord'
 showCord.header(view==='cord')
 if(view==='cord')showCord(id,target,q)
 if(onHome)showCord.home(new URLSearchParams(q).get('cord'))
 if(view==='studio'){
  editTabs[0].click()
  current=effects.find(e=>e.id===(id==='void-bloom'?'symbiote':id))||effects.find(e=>e.id===effect.value)||current
  effect.value=current.id
  if(current!==chosen)bind(current)
  restoreEdit(q)
  if(current.id==='symbiote'&&advancedMode)$('#bloomTab').click()
  editPast.length=editFuture.length=0
  editCheckpoint=studioHash()
  update()
 }else {loadedPreview='';loadingPreview++;preview.onload=null;replacePreview(preview)}
 // Restore the card before taking the incoming snapshot, even after reflow.
 const back=galleryReturn?.gallery===view&&!galleryReturn.link.closest('[hidden]')?galleryReturn:null
 const top=back?scrollY+back.link.getBoundingClientRect().top-back.top:0
 scrollTo({top,behavior:'instant'})
 if(view==='docs')showGuide(id)
 if(view==='transitions'&&id==='cinema')requestAnimationFrame(()=>$('#library .galleryOpen')?.click())
 if(onHome)$('#home').dispatchEvent(new Event('story-enter'))
 if(back)back.link.focus({preventScroll:true})
 if(view!=='studio'&&!(view==='cord'&&id))galleryReturn=null
 if(view==='studio'&&target==='code')openCode()
 else if(codeSheet.open)codeSheet.close()
 pageIdentity(view,id)
 const region=$('#'+view)
 region.tabIndex=-1
 if(document.activeElement?.closest('[hidden]'))region.focus({preventScroll:true})
}
const nav=$('nav'),bar=document.createElement('span')
bar.setAttribute('data-symbiote-ignore','');bar.className='nav-line';nav.append(bar)
function positionBar(link=$('nav a.active')){
 if(!link)return
 bar.style.width=link.offsetWidth+'px'
 bar.style.transform='translateX('+link.offsetLeft+'px)'
}
for(const a of all('nav a')){
 a.onpointerenter=e=>{if(e.pointerType==='mouse')positionBar(a)}
 a.onfocus=()=>{if(a.matches(':focus-visible'))positionBar(a)}
}
nav.onpointerleave=nav.onfocusout=()=>positionBar()
new ResizeObserver(()=>positionBar()).observe(nav)
document.fonts.ready.then(()=>positionBar())

// The hit area never follows the pointer. Ease only the artwork and glyphs.
function followPointer(el,layer,card=false){
 let u=0,v=0,x=0,y=0,frame=0,previous=0,bounds
 function draw(now){
  const dt=previous?Math.min(50,now-previous):16
  previous=now
  const a=1-Math.exp(-dt/(bounds?72:105))
  x+=(u-x)*a;y+=(v-y)*a
  const done=Math.abs(u-x)+Math.abs(v-y)<.008
  if(done){x=u;y=v}
  const node=layer||el.querySelector('i,svg')
  if(node)node.style.translate=x||y?x+'px '+y+'px':''
  if(!done)frame=requestAnimationFrame(draw)
  else frame=previous=0
 }
 function wake(){if(!frame)frame=requestAnimationFrame(draw)}
 function release(){
  bounds=null;u=v=0
  if(reduced.matches){cancelAnimationFrame(frame);x=y=0;draw(0)}
  else if(x||y)wake()
 }
 el.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse'||(card&&el.closest('.list')))return
  bounds??=el.getBoundingClientRect()
  const nx=Math.max(-.5,Math.min(.5,(e.clientX-bounds.left)/bounds.width-.5))
  const ny=Math.max(-.5,Math.min(.5,(e.clientY-bounds.top)/bounds.height-.5))
  u=nx*(card?-6:3.4);v=ny*(card?-4:2.6)
  wake()
 })
 for(const event of ['pointerleave','pointercancel','blur'])el.addEventListener(event,release)
 window.addEventListener('scroll',release,{passive:true})
 reduced.addEventListener('change',release)
}
for(const el of all('.btn:not(#exit),#theme'))followPointer(el)
const confirmations=new WeakMap()
function confirmCopy(el){
 const original=el.dataset.original ||= el.innerHTML
 clearTimeout(confirmations.get(el))
 el.style.minWidth=el.offsetWidth+'px'
 const label=el.getAttribute('aria-label')
 if(label&&!el.classList.contains('copied'))el.dataset.copyLabel=label
 el.setAttribute('aria-live','polite')
 el.setAttribute('aria-label','Copied')
 el.innerHTML='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 10l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Copied'
 el.classList.add('copied')
 confirmations.set(el,setTimeout(()=>{
  el.innerHTML=original;el.classList.remove('copied');el.style.minWidth='';el.removeAttribute('aria-live')
  if(el.dataset.copyLabel)el.setAttribute('aria-label',el.dataset.copyLabel)
  else el.removeAttribute('aria-label')
 },1600))
}

// Animate the grid from each card's last painted position, even during fast typing.
function arrange(change){
 stopHover()
 if(reduced.matches){change();return}
 const cards=galleryEffects.map(item=>item.el)
 const before=cards.map(el=>el.hidden?null:el.getBoundingClientRect())
 cards.forEach(el=>el.getAnimations().forEach(a=>a.cancel()))
 change()
 const after=cards.map(el=>el.hidden?null:el.getBoundingClientRect())
 let stagger=0
 cards.forEach((el,i)=>{
  const a=before[i],b=after[i]
  if(!b||b.bottom<0||b.top>innerHeight+80)return
  const dx=a?a.left-b.left:0,dy=a?a.top-b.top:12
  if(a&&Math.abs(dx)+Math.abs(dy)<1&&a.width===b.width)return
  const move=a&&a.width===b.width&&Math.abs(dy)<innerHeight
  el.animate([{transform:move?'translate('+dx+'px,'+dy+'px)':'translateY(5px)',opacity:move?1:0},
    {transform:'none',opacity:1}],{duration:260,delay:move?0:Math.min(40,stagger++*9),fill:'backwards',easing:'cubic-bezier(.22,.72,.25,1)'})
 })
}
let transition,arrival,revision=0
function navigate(){
 const ticket=++revision
 transition?.skipTransition()
 arrival?.cancel()
 const [page,id]=routeKey().slice(1).split('?')[0].split('/')
 const next=page==='library'?'transitions':['studio','docs','cord'].includes(page)?page:'home'
 const region=$('#'+next)
 const switchCord=next==='cord'&&Boolean(id)!==$('#cordGallery').hidden
 if(reduced.matches||(!region.hidden&&!switchCord)||document.querySelector('[data-symbiote]'))return route()
 if(!document.startViewTransition){
  route()
  arrival=region.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],
   {duration:220,easing:'cubic-bezier(.22,.72,.25,1)'})
  return
 }
 // Capture only the viewport, including the sticky story and scrolled galleries.
 const root=document.documentElement
 const order=['home','transitions','cord','docs']
 const previous=order.find(key=>!$('#'+key).hidden)
 root.dataset.navigating=previous&&order.includes(next)?(order.indexOf(next)>order.indexOf(previous)?'forward':'back'):'detail'
 const source=document.activeElement?.closest('article')?.querySelector('.art,.cordArt')
 const destination=next==='cord'&&id?$('#cordStage'):next==='studio'?$('#frameBox'):null
 const animateCard=source&&destination&&source.offsetWidth
 if(animateCard)source.style.viewTransitionName='tm-art'
 const currentTransition=transition=document.startViewTransition(()=>{
  if(animateCard)source.style.viewTransitionName=''
  if(ticket!==revision)return
  route()
  if(animateCard)destination.style.viewTransitionName='tm-art'
 })
 // A newer route can supersede this one before capture finishes.
 currentTransition.ready.catch(error=>{
  if(error.name!=='AbortError')console.error(error)
 })
 currentTransition.finished.finally(()=>{
  if(animateCard)destination.style.viewTransitionName=''
  if(transition===currentTransition){
   delete root.dataset.navigating
   transition=null
  }
 })
}
const showCord=setupCord()
// Give the value a small pulse at the midpoint and stops without snapping a drag.
document.addEventListener('input',event=>{
 const input=event.target
 if(reduced.matches||!input.matches('#studio input[type=range],#cordStudio .cordRange input[type=range]'))return
 const value=+input.value,min=+input.min,max=+input.max
 const atStop=value===min||value===max||Math.abs(value-(min+max)/2)<Number(input.step)/2
 const output=input.parentElement.querySelector('output')
 if(output&&atStop)output.animate([{scale:'1'},{scale:'1.09'},{scale:'1'}],{duration:200})
})
// Cancel the initial reveal on interaction so it never competes with a route,
 // a theme change or the scroll-driven story.
function endIntro(){
 document.documentElement.removeAttribute('data-intro')
 for(const type of introEvents)window.removeEventListener(type,endIntro,true)
}
const introEvents=['hashchange','pointerdown','keydown','scroll','pagehide']
if(reduced.matches)endIntro()
else{
 for(const type of introEvents)window.addEventListener(type,endIntro,{capture:true,passive:true})
 setTimeout(endIntro,1300)
}
setupGuide();setupShortcuts();compare();startNavigation()
requestAnimationFrame(()=>nav.classList.add('ready'))

// One moving surface per group. Re-measure after the hidden studio opens.
for(const group of all('.seg,.view')){
 const pill=document.createElement('span')
 pill.className='selection';pill.setAttribute('aria-hidden','true')
 group.append(pill)
 function align(){
  const selected=group.querySelector('[aria-pressed=true]')
  if(!selected?.offsetWidth){group.classList.remove('measured');return}
  pill.style.width=selected.offsetWidth+'px'
  pill.style.height=selected.offsetHeight+'px'
  pill.style.top=selected.offsetTop+'px'
  pill.style.transform='translateX('+selected.offsetLeft+'px)'
  group.classList.add('measured')
 }
 new ResizeObserver(align).observe(group)
 new MutationObserver(align).observe(group,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
 align()
}
const tip=document.createElement('div')
tip.id='hint';tip.setAttribute('aria-hidden','true')
document.body.append(tip)
let tipTimer
function dismissTip(){
 clearTimeout(tipTimer);tip.classList.remove('visible')
}
for(const el of all('button[aria-label]:not(.hit,.duplicate,#theme,.handle),.info a.icon')){
 el.removeAttribute('title')
 function show(delay){
  dismissTip()
  tipTimer=setTimeout(()=>{
   if(!el.matches(':hover,:focus-visible')||!el.offsetWidth)return
   const r=el.getBoundingClientRect()
   tip.textContent=el.getAttribute('aria-label')
   tip.style.top=(r.top>50?r.top-tip.offsetHeight-9:r.bottom+9)+'px'
   tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-16,r.left+(r.width-tip.offsetWidth)/2))+'px'
   tip.classList.add('visible')
  },delay)
 }
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(420)})
 el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))show(100)})
 for(const event of ['pointerleave','pointerdown','blur','click'])el.addEventListener(event,dismissTip)
}
for(const event of ['scroll','resize','hashchange'])window.addEventListener(event,dismissTip,{passive:true})
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissTip()})

// Keep keyboard activations and taps as responsive as mouse clicks.
document.addEventListener('click',e=>{
 if(reduced.matches)return
 const action=e.target.closest('#replay,#save,#surprise,#jump,#full')
 const glyph=action?.querySelector('svg')
 if(!glyph)return
 const frames={
  replay:['none','rotate(-360deg)'],
  download:['none','translateY(3px)','translateY(-2px)','none'],
  save:['none','translateY(3px)','translateY(-2px)','none'],
  surprise:['none','rotate(-15deg) scale(.8)','rotate(10deg) scale(1.2)','none'],
  jump:['none','scaleX(.68)','scaleX(1.14)','none'],
  full:['none','scale(1.22)','none']
 }
 glyph.animate({transform:frames[action.id]},{duration:440,easing:'cubic-bezier(.2,.7,.25,1)'})
},true)

if(window.tmLanding){
 window.tmLanding.toggle=()=>{
  const effect=chosen
  bind(effect,{duration:0});active.toggle();bind(effect)
 }
 if(window.tmLanding.scroll&&!$('#home').hidden)scrollTo({top:window.tmLanding.scroll,behavior:'instant'})
}
setupStory(window.tmLanding?.travel||setupLake())
setupGallery()
const compareMatches=setupPair()

setupGarden()
const metalItem=effects.find(e=>e.id==='liquid-metal')
function warmSurface(){
 if(reduced.matches||document.hidden||pool.metal||navigator.connection?.saveData)return
 metalItem.mount(theme,{pool,warm:true})
 retainSurface()
}
const metalTry=$('[data-try="liquid-metal"]')
const solarItem=effects.find(e=>e.id==='eclipse')
function warmSun(){
 if(reduced.matches||document.hidden||pool.solar||navigator.connection?.saveData)return
 solarItem.mount(theme,{pool,warm:true})
 retainSurface()
}
let metalDelay,solarDelay
function queueMetal(){
 clearTimeout(metalDelay);clearTimeout(solarDelay)
 solarDelay=setTimeout(()=>{if(metalTry.getBoundingClientRect().top<innerHeight&&metalTry.offsetWidth)warmSun()},760)
 metalDelay=setTimeout(()=>{if(metalTry.getBoundingClientRect().top<innerHeight&&metalTry.offsetWidth)warmSurface()},460)
}
window.addEventListener('scroll',queueMetal,{passive:true})
metalTry.addEventListener('focus',warmSurface)
metalTry.addEventListener('pointerenter',warmSurface)
metalItem.el.addEventListener('focusin',warmSurface)
metalItem.el.addEventListener('pointerenter',warmSurface)

$('#endSaved').onclick = () => $('#storySaved').click()
$('#endTop').onclick = () => {
  document.querySelector('header .brand').focus({preventScroll: true})
  window.scrollTo({top: 0, behavior: reduced.matches ? 'instant' : 'smooth'})
}
