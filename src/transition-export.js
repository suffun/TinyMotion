function moduleCode(item,opts){
 const secondary=effects.find(e=>e.id===opts.layer && e!==item)

 // Keep downloads independent of the gallery and free of runtime evaluation.
 function standalone(entry){
  const source=entry.mount.toString()
  if(!source.includes('=transitionRuntime('))return source
  const runtime=transitionRuntime.toString()
  const engine=runtime.slice(runtime.indexOf('{')+1,runtime.lastIndexOf('return {symbiote'))
  return source.replace(/^const .*?=transitionRuntime\(.*\)$/m,()=>engine)
 }
 return '/* '+license+'*/\n'+standalone(item)
   .replace('tuning=[]','tuning='+JSON.stringify(opts.tuning||[]))
  .replace('particleScale=1,overlay=', 'particleScale='+(opts.particleScale??1)+',overlay=')
  .replace('origin=null','origin='+JSON.stringify(opts.origin||null))
  .replace('curve=[0,1]','curve='+JSON.stringify(opts.curve||[0,1]))
  .replace('blend=0.5','blend='+(opts.blend??0.5))
  .replace('bloom=[]','bloom='+JSON.stringify(opts.bloom||[])).replace('duration='+item.ms,'duration='+opts.duration).replace("intensity='Medium'","intensity='"+opts.intensity+"'")
  .replace("easing='linear'","easing='"+(opts.easing||'linear')+"'").replace('tint=0,','tint='+(opts.tint||0)+',').replace('#3155ff',opts.startColor||'#3155ff').replace('#a954ff',opts.endColor||'#a954ff')
  .replace('overlay=null',()=>secondary?'overlay='+standalone(secondary):'overlay=null')
}
const [uiFont,monoFont]=Array.from(document.querySelector('style').textContent.matchAll(/base64,([\w+/=]+)/g),m=>m[1])
function sample(item,mode,playNow=false,scene=specimen,point,match=null,level=null){
 const demo=mode==='demo',mini=!['demo','export','copy'].includes(mode),still=mode==='still'
 const defaults=mini||mode==='copy'
 const opts=defaults?{duration:item.ms,intensity:'Medium',origin:point}:options()
 if(mini&&mode!=='still'&&typeof navigator!=='undefined'&&navigator.hardwareConcurrency<=4)opts.particleScale=.72
 if(match)Object.assign(opts,{intensity:match.intensity,tint:.45,startColor:match.pair[0],endColor:match.pair[1]})
 if(level)opts.intensity=level
 const dark=defaults?(mode==='reverse'||mode==='rewind'):direction.selectedIndex===1
 const where=defaults?'top:16px;right:16px':places[position.selectedIndex]
 const content=match?"":mini?scene:demo?'':`<h1>${item.name}</h1><p>Switch themes to see the effect.</p>`
 let src=moduleCode(item,opts)
 const useDeck=!match&&(mini||demo&&!picture)
 const plain=useDeck&&scene===specimen&&!["timeline","rewind"].includes(mode)
 if(demo){
  // The preview can hold a frame without changing the exported playback loop.
  src=src.replaceAll('const elapsed = now - previous', 'const elapsed = manualFrame==null ? now-previous : 1')
    .replaceAll('progress = clamp(progress +', 'progress = manualFrame!=null ? (dark?manualFrame:1-manualFrame) : clamp(progress +')
    .replaceAll('frame = requestAnimationFrame(paint)', 'if(manualFrame==null) frame=requestAnimationFrame(paint); else {clearTimeout(timeout);seekPaint=paint}')
 }
 if(useDeck){
  src=src.replaceAll('render(dark?eased:1-eased)','render(dark?eased:1-eased);paintDeck(wash,dark)')
 }
 if(mode==='timeline'||mode==='rewind'){
  // The parent drives only the hero. Exports keep the independent playback loop.
  src=src.replace(/let previous = performance.now\(\)[\s\S]*?resetTimeout\(\)\s*frame = requestAnimationFrame\(paint\)/,`
   window.seekFrame=t=>{
    if(running!==state)return
    try{
     render(dark?t:1-t)
     ${match?`const ctx=ink.getContext('2d')
     ctx.save();ctx.resetTransform();ctx.globalCompositeOperation='source-atop'
     ctx.globalAlpha=tint
     const g=ctx.createLinearGradient(0,ink.height,ink.width,0)
     g.addColorStop(0,startColor);g.addColorStop(1,endColor)
     ctx.fillStyle=g;ctx.fillRect(0,0,ink.width,ink.height);ctx.restore()`:'paintDeck(wash,dark)'}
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
  const seed=137+(slot>=6?slot+3:slot>=3?slot+1:slot)*7919
  src=`let seed=${seed}
function stillRandom(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return seed/4294967296
}
`+src.replaceAll('Math.random()', 'stillRandom()')
  // Freeze the effect at its gallery frame for poster generation.
  src=src.replace('reduced.matches ||','').replace('const settle = () => finish()', 'const settle = () => {}')
  const progress=({
   'neural-network':.5,eclipse:.51,'liquid-metal':.53,
   'pixel-dissolve':.425,'black-hole':.405,'glass-shatter':.49,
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
${(demo||match)&&picture?'main{background:url('+picture+') center top / cover no-repeat}html'+((match?match.dark:dark)?':not(.dark)': '.dark')+' main{filter:invert(1) hue-rotate(180deg)}button{background:#7776!important}':''}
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
button.addEventListener('click',()=>{
 if(manualFrame!=null){
   manualFrame=null;seekPaint=null
   motion.destroy()
   motion=mount(button,{...latestOptions,storageKey:null,onChange:labelTheme})
 }
},true)
document.onkeydown=e=>{if(e.key==="Escape")parent.postMessage("exit-preview","*")}
let latestOptions={},initialDark=${dark}
let generation=${previewId},manualFrame=null,seekPaint=null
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
 if(event.data?.kind==='tm-inspect'){
  const t=event.data.fraction
  if(manualFrame==null||!seekPaint||!document.querySelector('[data-symbiote]')){
    generation++
    motion.destroy()
    document.documentElement.classList.toggle('dark',initialDark)
    document.documentElement.dataset.theme=initialDark?'dark':'light'
    manualFrame=.5
    motion=mount(button,{...latestOptions,storageKey:null,onChange:labelTheme})
    motion.toggle()
  }
  manualFrame=t
  seekPaint?.(performance.now())
  return
 }
 if(event.data?.kind!=='tm-playback')return
 manualFrame=null;seekPaint=null
 latestOptions=event.data.opts;initialDark=event.data.dark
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
