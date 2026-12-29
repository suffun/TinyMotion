const offline='<!doctype html>\n'+document.documentElement.outerHTML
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
const filename=()=>['index.html','ThemeToggle.jsx','motion.js',current.id+'.txt'][format.selectedIndex]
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
$('#download').onclick=()=>save('TinyMotion.html',offline)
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
function updateThemeLabel(dark){
 const home=theme.parentElement.id==='dial'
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
const pool={}
let expiry
function retainSurface(){
 clearTimeout(expiry)
 expiry=setTimeout(()=>{
  pool.metal?.gl.getExtension('WEBGL_lose_context')?.loseContext()
  pool.metal=null;pool.solar=null
 },45000)
}
function bind(item,opts={}){
 if(item.id==='liquid-metal'||item.id==='eclipse')retainSurface()
 active?.destroy();chosen=item
 let installing=true
 const budget=theme.parentElement.id==="dial"?(navigator.hardwareConcurrency<=4?460000:820000):0
 active=item.mount(theme,{pool,budget,...opts,storageKey:'tinymotion-theme',onChange(dark){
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
 bind(item,opts);active.toggle();notice(item.name,item,opts?.duration??item.ms)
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
function startHover(el,item,tap=false){
 stopHover()
 if(!tap&&(reduced.matches||!matchMedia('(hover:hover)').matches))return
 hoverTimer=setTimeout(()=>{
 if(!tap&&!el.matches(':hover')||document.querySelector('[data-symbiote]'))return
 const frame=hover=document.createElement('iframe')
 frame.tabIndex=-1;frame.setAttribute('aria-hidden','true')
 frame.onload=()=>{if(hover===frame)frame.classList.add('running')}
 frame.srcdoc=sample(item,tap?'hero':'hover');el.append(frame)
 if(tap)hoverTimer=setTimeout(stopHover,(reduced.matches?0:item.ms)+800)
 },tap?0:220)
}
reduced.addEventListener('change',stopHover)
document.addEventListener('visibilitychange',stopHover)
new IntersectionObserver(entries=>{
 for(const entry of entries)if(!entry.isIntersecting&&entry.target.contains(hover))stopHover()
}).observe($('#cards'))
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
for(const item of effects){
 effect.add(new Option(item.name,item.id))
 const el=document.createElement('article')
 el.innerHTML=`<div class="art"><img data-id="${item.id}" src="${posters[item.id]}" alt="" draggable="false" decoding="async"><button class="hit" aria-label="Try on page — ${item.name}"><span class="play">${icon('play')}<span>Try on page</span></span></button></div>
 <div class="info"><h3>${item.name}</h3><time datetime="PT${item.ms/1000}S">${item.ms/1000}s</time><div class="card-buttons"><a href="#studio/${item.id}" aria-label="Customize ${item.name}">${icon('sliders')}Customize</a><button class="duplicate" aria-label="Copy HTML for ${item.name}">${icon('copy')}Copy HTML</button></div></div>`
 el.querySelector('.info').append(favoriteButton("transition:"+item.id,item.name,()=>filter()))
 const art=el.querySelector('.art')
 art.querySelector('button').onclick=()=>play(item)
 art.onpointerenter=e=>{if(e.pointerType==='mouse')startHover(art,item)}
 art.onpointerleave=e=>{if(e.pointerType==='mouse')stopHover()}
 el.querySelector('.duplicate').onclick=e=>copy(sample(item,'copy'),e.currentTarget)
 $('#cards').append(el);item.el=el

}
// Decode the first rows outside the click path, one per idle slot.
const firstRowImages=all('#cards img[data-id]').slice(0,6)
function prepareGallery(){
 const img=firstRowImages.shift()
 if(!img)return
 const next=()=>window.requestIdleCallback?requestIdleCallback(prepareGallery):setTimeout(prepareGallery,60)
 img.decode().then(next,next)
}
if(window.requestIdleCallback)requestIdleCallback(prepareGallery)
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
 return {bloom:current.id==='symbiote'?bloomValues():undefined,buttonSize:+switchSize.value,radius:['99px','10px','3px'][switchShape.selectedIndex],easing:easing.value,duration:Math.round(+duration.value*[1.5,1,.68][speed.selectedIndex]),intensity:intensity.value,tint:tint.value/100,startColor:start.value,endColor:end.value}
}
function moduleCode(item,opts){
 return '/* '+license+'*/\n'+item.mount.toString().replace('bloom=[]','bloom='+JSON.stringify(opts.bloom||[])).replace('duration='+item.ms,'duration='+opts.duration).replace("intensity='Medium'","intensity='"+opts.intensity+"'")
  .replace("easing='linear'","easing='"+(opts.easing||'linear')+"'").replace('tint=0,','tint='+(opts.tint||0)+',').replace('#3155ff',opts.startColor||'#3155ff').replace('#a954ff',opts.endColor||'#a954ff')
}
const [uiFont,monoFont]=Array.from(document.querySelector('style').textContent.matchAll(/base64,([\w+/=]+)/g),m=>m[1])
function sample(item,mode,playNow=false,scene=specimen){
 const demo=mode==='demo',mini=!['demo','export','copy'].includes(mode),still=mode==='still'
 const defaults=mini||mode==='copy'
 const opts=defaults?{duration:item.ms,intensity:'Medium'}:options()
 const dark=defaults?(mode==='reverse'||mode==='rewind'):direction.selectedIndex===1
 const where=defaults?'top:16px;right:16px':places[position.selectedIndex]
 const content=mini?scene:demo?'':`<h1>${item.name}</h1><p>Switch themes to see the effect.</p>`
 let src=moduleCode(item,opts)
 const useDeck=mini||demo&&!picture
 const plain=useDeck&&scene===specimen&&!["timeline","rewind"].includes(mode)
 if(useDeck){
  src=src.replace('render(dark?eased:1-eased)','render(dark?eased:1-eased);paintDeck(wash,dark)')
 }
 if(mode==='timeline'||mode==='rewind'){
  // The parent drives only the hero. Exports keep the independent playback loop.
  src=src.replace(/let previous = performance.now\(\)[\s\S]*?resetTimeout\(\)\s*frame = requestAnimationFrame\(paint\)/,`
   window.seekFrame=t=>{
    if(running!==state)return
    try{
     render(dark?t:1-t)
     paintDeck(wash,dark)
    }catch{lost()}
   }`)
 }
 if(still){
  // Stable compositions across viewport changes, without changing live randomness.
  if(item.id==='black-hole'){
   src=src.replace("target.style.filter=refracting?'url(#gravity-lens)':saved;", '').replace("sky.addColorStop(1,'#19142800')","sky.addColorStop(1,'#100f1b')").replace("sky.addColorStop(.52,'#11092183')","sky.addColorStop(.52,'#110921f8')").replace('const depth=base*6.4;', 'const depth=base*18;').replace('const r=base*onset','const r=1.6*base*onset')
  }
  // Preserve the existing gallery framing when a transition is retired.
  const slot=effects.indexOf(item)
  const seed=137+(slot>=8?slot+1:slot)*7919
  src=`let seed=${seed}
function stillRandom(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return seed/4294967296
}
`+src.replaceAll('Math.random()', 'stillRandom()')
  // Freeze the effect at its gallery frame for poster generation.
  src=src.replace('reduced.matches ||','').replace('const settle = () => finish()', 'const settle = () => {}')
  const progress=({
   'neural-network':.5,eclipse:.51,'liquid-metal':.53,firestorm:.57,
   'pixel-dissolve':.425,'black-hole':.405,'glass-shatter':.49,'lightning-strike':.36,
   'ink-bleed':.48,'butterfly-aurora':.49,symbiote:.405
  })[item.id]??.5
  src=src.replace(/let previous = performance.now\(\)[\s\S]*?resetTimeout\(\)\s*frame = requestAnimationFrame\(paint\)/,'render('+progress+');paintDeck(wash,dark)')
 }
 return `<!doctype html><html lang="en" class="${dark?'dark':''}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${item.name} · TinyMotion</title>
<style>
body{margin:0;background:#fff;color:#111;font:16px system-ui}
${still&&item.id==='black-hole'?'html body{background:#090812!important}':''}
.dark body{background:#0a0a0a;color:#eee}
main{min-height:100svh;display:grid;place-content:center;text-align:center;padding:0 12px}
small{display:flex;align-items:center;justify-content:center;gap:5px;letter-spacing:-.055em;font-weight:750;font-size:17px}small svg{width:26px;height:24px}
h1{font-size:clamp(34px,8vw,100px);letter-spacing:-.065em;margin:12px 0}
p{opacity:.62;margin:0;font-size:14px}
${demo&&picture?'main{background:url('+picture+') center top / cover no-repeat}html'+(dark?':not(.dark)': '.dark')+' main{filter:invert(1) hue-rotate(180deg)}button{background:#7776!important}':''}
button{position:fixed;${where};border:1px solid #8887;border-radius:50%;background:transparent;color:inherit;width:44px;height:44px;font-size:24px;cursor:pointer}
${where.startsWith('top:50%')?'main{padding-bottom:135px;box-sizing:border-box}':''}
${mini||demo&&!picture?`${plain?'':`@font-face{font-family:Geist;src:url(data:font/woff2;base64,${uiFont});font-weight:100 900}@font-face{font-family:Mono;src:url(data:font/woff2;base64,${monoFont});font-weight:100 900}`}
${consoleStyle}

body{background:#fafaf8}.dark body{background:#0e0e10}
main{padding:0;display:flex;align-items:center;overflow:hidden;height:100svh}
.deck{max-height:100%}
button{background:#fafaf8;color:#141414;border-radius:8px;font:500 14px Geist;width:auto;min-width:44px;padding:0 12px}button:focus-visible{outline:3px solid #657afb}.dark button{background:#0e0e10;color:#ededed}
${mini?'button{visibility:hidden}':'main{box-sizing:border-box;justify-content:center;cursor:pointer}.deck{max-width:960px}'}
`:''}
${!mini?`
${switchCSS}
button.tmSwitch{--switch-width:${opts.buttonSize||56}px;--track:${opts.radius||'99px'};--knob:${opts.radius==='99px'?'50%':opts.radius||'50%'}}
${demo?'main{padding:0;cursor:pointer}body:has([data-symbiote]) button:not(:focus-visible){opacity:0}':''}
`:''}
</style></head>
<body class="${demo?'demo':''}"><main>${content}</main><button class="${mini?'':'tmSwitch'}" role="switch" aria-label="Dark mode" aria-checked="${dark}"></button>
<script type="module">
${useDeck?deckRenderer(plain):''}
${src}
const button=document.querySelector('button')
function labelTheme(dark){
 button.removeAttribute('aria-pressed')
 button.setAttribute('aria-checked',String(dark))
}
let motion=mount(button,{${mode==='still'||mode==='hover'?'origin:[.82,.21],':''}storageKey:${mini||demo?'null':"'tiny-theme'"},onChange:labelTheme})
${mode==='timeline'||mode==='rewind'?'motion.toggle();parent.postMessage("tm-ready","*")':mini&&mode!=='hover'?'motion.toggle()':mini?'motion.toggle();setInterval(motion.toggle,'+(item.ms+500)+')':demo?`
document.querySelector('main').onclick=()=>button.click()
document.onkeydown=e=>{if(e.key==="Escape")parent.postMessage("exit-preview","*")}
let generation=${previewId}
function styleSwitch(width,radius){
 button.style.setProperty('--switch-width',width+'px')
 button.style.setProperty('--track',radius)
 button.style.setProperty('--knob',radius==='99px'?'50%':radius)
}
function run(id){
 let first=0,count=0
 function measure(now){
  if(id!==generation)return
  if(!first)first=now
  if(document.querySelector('[data-symbiote]')){
    count++;requestAnimationFrame(measure)
  }else parent.postMessage({preview:id,fps:count>1?Math.round(1000*count/(now-first)):0},"*")
 }
 requestAnimationFrame(()=>{if(id===generation){motion.toggle();requestAnimationFrame(measure)}})
}
if(${playNow})run(generation)
window.addEventListener('message',event=>{
 if(event.source!==parent)return
 if(event.data?.kind==='tm-button'){
  styleSwitch(event.data.size,event.data.radius)
  return
 }
 if(event.data?.kind!=='tm-playback')return
 const {id,opts,play,dark}=event.data
 generation=id
 styleSwitch(opts.buttonSize,opts.radius)
 motion.destroy()
 const html=document.documentElement
 html.classList.toggle('dark',dark)
 html.dataset.theme=dark?'dark':'light'
 motion=mount(button,{...opts,storageKey:null,onChange:labelTheme})
 if(play)run(id)
})
`:''}
</script></body></html>`
}
const usageExamples={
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
 const data=[()=>sample(current,'export'),()=>react,()=>src+'\nexport default mount',()=>'Integrate this TinyMotion '+current.name+' theme transition into my website. Mount it on the existing theme button at '+position.value+'. Use my current theme system, preserve content and respect reduced motion. Clean up with destroy() on unmount. Here is the complete module:\n'+src][format.selectedIndex]()
 editor(data,filename())
 const example=usageExamples[format.value]||''
 $('#usage').hidden=!example
 $('#usageCode').textContent=example
 $('#help').textContent=['Save as index.html and open in a browser. No dependencies.','Save as ThemeToggle.jsx and render <ThemeToggle />. Requires React. Style your dark theme with html.dark.','Save as motion.js beside your HTML file. Use html.dark for dark colors. Serve both files over HTTP.','Paste into your coding assistant with your website project open.'][format.selectedIndex]+' · '+(new Blob([data]).size/1024).toFixed(1)+' KB'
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
 saveEdit()
 clearTimeout(pendingCode)
 clearTimeout(pendingColor)
 refreshSegments.forEach(fn=>fn())
 syncSettings()
 code()
 previewId++
 $('#fps').textContent=reduced.matches?'Reduced motion':playNow?'Playing…':'Local preview'
 $('#replay').setAttribute('aria-label','Play '+current.name)
 preview.title=current.name+' theme transition preview'
 const track=$('.stage .controls')
 track.classList.remove('playing')
 const key=[current.id,position.selectedIndex].join(':')
 const startTrack=()=>{
  if(playNow&&!reduced.matches){
   void track.offsetWidth
   track.style.setProperty('--run',playbackMs()+'ms')
   track.classList.add('playing')
  }
 }
 if(loadedPreview===key&&!picture){
  preview.contentWindow.postMessage({kind:'tm-playback',id:previewId,opts:options(),play:playNow,dark:direction.selectedIndex===1},'*')
  startTrack()
  return
 }
 loadedPreview=''
 const token=++loadingPreview
 preview.onload=()=>{
  if(token!==loadingPreview)return
  if(!picture)loadedPreview=key
  startTrack()
 }
 replacePreview(preview,sample(current,'demo',playNow))
}
function replay(){update(true)}
$('#exit').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();leave()}
function screenshotAction(){
 const local=$('#local')
 local.setAttribute('aria-label',picture?'Remove screenshot':'Use a screenshot')
 local.innerHTML=icon(picture?'remove':'picture')
}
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
  bitmap.close();picture=surface.toDataURL('image/jpeg',.92)
  screenshotAction();update()
 }catch{notice('Could not open this image')}
}
window.addEventListener('message',e=>{
 if(e.source===preview.contentWindow&&e.data?.preview===previewId){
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
 notice('Settings reset')
 loadBloom(bloomDefaults)
 duration.value=current.ms
 speed.selectedIndex=intensity.selectedIndex=1
 direction.selectedIndex=easing.selectedIndex=0;position.selectedIndex=2
 start.value='#3155ff';end.value='#a954ff';tint.value=0;switchSize.value=64;switchShape.selectedIndex=0
 update()
}
$('#live').onclick=()=>play(current,{...options(),origin:positions[position.selectedIndex]})
$('#full').onclick=async()=>{
 try{await box.requestFullscreen()}catch{box.classList.add('expanded')}
 replay()
}
function leave(){box.classList.remove('expanded')}
window.addEventListener('message',e=>{if(e.source===preview.contentWindow&&e.data==='exit-preview')leave()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')leave()
 if(e.key==='/'&&!$('#transitions').hidden&&document.activeElement!==search){e.preventDefault();showFilters(true);search.focus()}
})
$('#copy').onclick=e=>{code();copy($('#source').value,e.currentTarget)}
$('#save').onclick=()=>{code();save(filename(),$('#source').value)}
function studioHash(){return '#studio/'+current.id+'?'+new URLSearchParams({ms:duration.value,e:easing.selectedIndex,s:speed.selectedIndex,i:intensity.selectedIndex,d:direction.selectedIndex,p:position.selectedIndex,a:start.value.slice(1),b:end.value.slice(1),t:tint.value,z:switchSize.value,r:switchShape.selectedIndex,...(current.id==='symbiote'?{bloom:bloomValues().join('.')}: {})})}
$('#effectPresets').onclick=()=>presetDialog(current.name,studioHash(),hash=>{
 history.replaceState(null,'',hash);route()
})
$('#share').onclick=e=>copy(location.href.split('#')[0]+studioHash(),e.currentTarget)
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
 if(current.id==='symbiote')$('#bloomTab').click()
 bind(current)
 // Keep the live controls, focus and scroll position when comparing effects.
 history.replaceState(null,'',studioHash())
 replay()
}
function restoreEdit(q){
  const params=new URLSearchParams(q)
  clearTimeout(pendingColor)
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
 if(/^#studio\/smoke(?:[/?]|$)/.test(location.hash))history.replaceState(null,'','#library')
 stopHover();leave();if(['#home','#library'].includes(location.hash))picture='';screenshotAction();$('#toast').hidden=true
 const [path,q]=location.hash.slice(1).split('?'),[page,id,target]=path.split('/')
 const view=page==='library'?'transitions':['studio','docs','cord'].includes(page)?page:'home'
 const onHome=view==='home'
 if(view==='cord')bind(chosen,{duration:0})
 else if(!$('#cord').hidden)bind(chosen)
 const holder=onHome?$('#dial'):$('.tools')
 if(theme.parentElement!==holder)holder.prepend(theme)
 updateThemeLabel(document.documentElement.classList.contains('dark'))
 for(const key of ['home','transitions','studio','docs','cord'])$('#'+key).hidden=key!==view
 all('nav a').forEach(a=>{
   const selected=a.hash===(view==='transitions'||view==='studio'?'#library':'#'+view)
   a.classList.toggle('active',selected)
   if(selected)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
 })
 positionBar()
 if(view==='cord')showCord(id,target,q)
 if(onHome)showCord.home(new URLSearchParams(q).get('cord'))
 if(view==='studio'){
  editTabs[0].click()
  current=effects.find(e=>e.id===(id==='void-bloom'?'symbiote':id))||effects.find(e=>e.id===effect.value)||current
  effect.value=current.id
  if(current!==chosen)bind(current)
  restoreEdit(q)
  if(current.id==='symbiote')$('#bloomTab').click()
  editPast.length=editFuture.length=0
  editCheckpoint=studioHash()
  update()
 }else {loadedPreview='';loadingPreview++;preview.onload=null;replacePreview(preview)}
 // Restore the card before taking the incoming snapshot, even after reflow.
 const back=galleryReturn?.gallery===view&&!galleryReturn.link.closest('[hidden]')?galleryReturn:null
 const top=back?scrollY+back.link.getBoundingClientRect().top-back.top:0
 scrollTo({top,behavior:'instant'})
 if(onHome)$('#home').dispatchEvent(new Event('story-enter'))
 if(back)back.link.focus({preventScroll:true})
 if(view!=='studio'&&!(view==='cord'&&id))galleryReturn=null
 if(view==='studio'&&target==='code')openCode()
 else if(codeSheet.open)codeSheet.close()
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
 el.setAttribute('aria-live','polite')
 el.innerHTML='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 10l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Copied!'
 el.classList.add('copied')
 confirmations.set(el,setTimeout(()=>{
  el.innerHTML=original;el.classList.remove('copied');el.style.minWidth='';el.removeAttribute('aria-live')
 },1600))
}

// Animate the grid from each card's last painted position, even during fast typing.
function arrange(change){
 stopHover()
 if(reduced.matches){change();return}
 const cards=effects.map(item=>item.el)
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
 const [page,id]=location.hash.slice(1).split('?')[0].split('/')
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
compare();window.onhashchange=navigate;route()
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
 const action=e.target.closest('#replay,#download,#save,#surprise,#jump,#full')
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

setupStory(setupLake())
setupGallery()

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
 solarDelay=setTimeout(()=>{if(metalTry.offsetWidth)warmSun()},760)
 metalDelay=setTimeout(()=>{if(metalTry.offsetWidth)warmSurface()},460)
}
window.addEventListener('scroll',queueMetal,{passive:true})
metalTry.addEventListener('focus',warmSurface)
metalTry.addEventListener('pointerenter',warmSurface)
metalItem.el.addEventListener('focusin',warmSurface)
metalItem.el.addEventListener('pointerenter',warmSurface)
