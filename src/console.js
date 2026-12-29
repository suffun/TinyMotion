// The advanced comparison still needs a viewBox for its two plates.
function quietStage(){
 return '<svg class="deck" viewBox="0 0 792 464" aria-hidden="true"></svg>'
}
const switchCSS=`
button.tmSwitch,.dark button.tmSwitch{
 display:block;box-sizing:border-box;cursor:pointer;width:var(--switch-width,48px);height:44px;
 background:transparent;border:0;padding:0;outline-offset:3px;border-radius:8px;touch-action:manipulation
}
.tmSwitch::before,.tmSwitch::after{
 content:"";position:absolute;top:50%;transform:translateY(-50%);pointer-events:none
}
.tmSwitch::before{left:0;width:100%;aspect-ratio:2;border-radius:var(--track,99px);background:#666972}
.tmSwitch::after{left:6%;width:38%;aspect-ratio:1;border-radius:var(--knob,50%);background:white;box-shadow:0 1px 3px #0002}
.tmSwitch[aria-checked=true]::before{background:#8c9bff}
.tmSwitch[aria-checked=true]::after{transform:translate(131.58%,-50%);background:#11121a}
.tmSwitch:focus-visible{outline:2px solid #6675e5}
@media(prefers-reduced-motion:no-preference){
 .tmSwitch::before,.tmSwitch::after{transition:transform .32s cubic-bezier(.2,.75,.2,1),background-color .25s}
 .tmSwitch:active::before{transform:translateY(-50%) scale(.96)}
}`
const specimen=quietStage()
const moonPaper=['303c99','3c4cb4','5061d6','6274eb','7989fb','94a2ff','b2baff','d3d7ff'].map((hex,i)=>'--paper-'+i+':#'+hex).join(';')
const consoleStyle=`
.deck{width:100%;display:block;background:#fafaf8;color:#141414;--sky:#fafaf8;--signal:#2432a8}
.dark .deck,.deck.night{background:#0e0e10;color:#ededed;--sky:#0e0e10;--signal:#8c9bff;${moonPaper}}
.deck.day{background:#fafaf8;color:#141414;--sky:#fafaf8;--signal:#2432a8}`
function posterScene(width,pixels,advanced=false){
 const height=Math.max(360,1200*pixels/width)
 const compact=height>=1000
 const pad=advanced&&compact?Math.min(160,48*1200/width):0
 const center=(height-pad)/2
 const words=compact?[[300,Math.max(120,center*.26)],[900,height-pad-Math.max(112,center*.24)]]:[[206,center],[994,center]]
 return `<svg class="deck" viewBox="0 0 1200 ${height}" aria-hidden="true" font-family="Geist,sans-serif" fill="currentColor">
 <g class="object" data-symbiote-art="" data-space="${height-pad}"></g>
 ${words.map(([x,y],i)=>titleArt(i,x,y,compact?1.54:1)).join('')}
 </svg>`
}
function compare(){
 const surface=$('#compare'),slider=$('#split'),picker=$('#picker'),run=$('#run')
 const header=$('header')
 const hero=$('.hero'),advanced=$('#advanced'),close=$('#closePreview')
 slider.hidden=true
 function setAdvanced(open,focus=true){
  restore()
  $(open?'#transitions':'#home').prepend(hero)
  hero.classList.toggle('expanded-preview',open)
  advanced.setAttribute('aria-expanded',String(open))
  $('.advanced-head').hidden=$('#advancedControls').hidden=slider.hidden=!open
  $('.welcome').hidden=$('.first-actions').hidden=open
  if(!open&&interfaceView)$('#scene').click()
  if(!open&&focus&&selected()!==chosen)bind(selected())
  draw()
  if(focus){
   if(open){scrollTo(0,0);close.focus({preventScroll:true})}
   else {$('#library').scrollIntoView();advanced.focus({preventScroll:true})}
  }
 }
 advanced.onclick=()=>setAdvanced(slider.hidden)
 close.onclick=()=>setAdvanced(false)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!previewFrame&&!slider.hidden)setAdvanced(false)
 })
 window.addEventListener('hashchange',()=>{if(!slider.hidden)setAdvanced(false,false)})
 const fit=()=>document.documentElement.style.setProperty('--header-height',header.offsetHeight+'px')
 fit()
 new ResizeObserver(fit).observe(header)
 let interfaceView=false,scene,queued=0
 let plates=[],space=0,compact=false
 let yaw=0,pitch=0,targetYaw=0,targetPitch=0,lastTime=0
 const bend=()=>reduced.matches||slider.hidden?0:(Number(slider.value)-50)/50
 function draw(){
  restore()
  surface.querySelectorAll('.deck').forEach(el=>el.remove())
  scene=interfaceView?specimen:posterScene(surface.clientWidth||1200,surface.clientHeight||600,!slider.hidden)
  surface.insertAdjacentHTML('afterbegin',scene.replace('deck','deck night')+scene.replace('deck','deck day'))
  surface.querySelector('.night').style.cssText=moonPaper
  surface.setAttribute('aria-label',interfaceView?'Minimal canvas':'Light and dark poster')
  surface.classList.toggle('interface',interfaceView)
  plates=[]
  if(interfaceView)return
  const groups=surface.querySelectorAll('.object')
  space=Number(groups[0].dataset.space)
  compact=groups[0].ownerSVGElement.viewBox.baseVal.height>=1000
  const art=sculpture(1200,space,compact,bend(),yaw,pitch)
  for(const group of groups){
   group.innerHTML=art
   plates.push(group.querySelectorAll('path'))
  }
 }
 $('#scene').onclick=()=>{
  yaw=pitch=targetYaw=targetPitch=0
  interfaceView=!interfaceView
  $('#scene').innerHTML=icon(interfaceView?'grid':'desktop')+(interfaceView?'Poster':'Canvas')
  draw()
 }
 new ResizeObserver(()=>{
  if(surface.clientWidth&&surface.clientHeight)draw()
 }).observe(surface)
 const seek=$('#seek')
 let timer,reverse=document.documentElement.classList.contains('dark')
 let previewFrame,playhead=0,playing=false,tick=0,ready=false,finished=false
 const selected=()=>effects.find(e=>e.id===picker.value)
 function setPlaying(next){
  playing=next
  run.innerHTML=next?icon('pause')+'Pause':icon('play')+'Play'
 }
 function timing(){
  const ms=selected().ms
  $('#runtime').textContent=(ms/1000).toFixed(2)+' s'
  seek.setAttribute('aria-valuetext',Math.round(ms*playhead)+' milliseconds of '+ms)
  seek.value=Math.round(playhead*1000)
  seek.style.setProperty('--progress',playhead*100+'%')
  seek.disabled=reduced.matches
 }
 for(const item of effects)picker.add(new Option(item.name,item.id))
 picker.value='ink-bleed'
 function selectPageEffect(id){
  restore()
  picker.value=id
  reverse=document.documentElement.classList.contains('dark')
  timing()
 }
 selectPageEffect(picker.value)
 document.addEventListener('page-effect',event=>selectPageEffect(event.detail))
 function restore(){
  clearTimeout(timer)
  cancelAnimationFrame(tick)
  if(finished)reverse=!reverse
  finished=false
  previewFrame?.remove()
  if(previewFrame)centerPaper()
  previewFrame=null
  ready=false
  playhead=0
  if(playing)setPlaying(false)
  timing()
  surface.classList.remove('playing')
  slider.setAttribute('aria-valuetext',slider.value+'% light')
  surface.style.setProperty('--split',slider.value+'%')
 }

 // Keep the same path nodes for both themes and for preview capture.
 function projectFrame(now){
  queued=0
  if(!plates.length||previewFrame){lastTime=0;return}
  // The ink effect samples the silhouette once at the start of a reveal.
  if(document.querySelector('[data-symbiote]')){schedule();return}
  const dt=lastTime?Math.min(50,now-lastTime):16
  const ease=1-Math.exp(-dt/(targetYaw||targetPitch?98:175))
  const approach=(a,b)=>Math.abs(a-b)<.0006?b:a+(b-a)*ease
  yaw=approach(yaw,targetYaw)
  pitch=approach(pitch,targetPitch)
  const paths=sculpture(1200,space,compact,bend(),yaw,pitch,[])
  for(const plate of plates){
   paths.forEach((d,i)=>plate[i].setAttribute('d',d))
  }
  lastTime=0
  if(yaw!==targetYaw||pitch!==targetPitch){lastTime=now;schedule()}
 }
 function schedule(){
  if(!queued)queued=requestAnimationFrame(projectFrame)
 }
 function centerPaper(){
  targetYaw=targetPitch=0
  if(yaw||pitch)schedule()
 }
 hero.addEventListener('pointermove',event=>{
  if(interfaceView||previewFrame||event.pointerType!=='mouse'||reduced.matches)return
  const rect=surface.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  const axis=t=>Math.max(-1,Math.min(1,t*2-1))
  targetYaw=.34*axis((event.clientX-rect.left)/rect.width)
  targetPitch=.22*axis((event.clientY-rect.top)/rect.height)
  schedule()
 })
 hero.addEventListener('pointerleave',centerPaper)
 hero.addEventListener('pointercancel',centerPaper)
 window.addEventListener('blur',centerPaper)
 reduced.addEventListener('change',()=>{
  yaw=pitch=targetYaw=targetPitch=lastTime=0
  schedule()
 })
 slider.oninput=()=>{restore();schedule()}
 slider.onfocus=restore
 slider.addEventListener('pointerdown',()=>{if(previewFrame)restore()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)restore()})
 function showFrame(){
  timing()
  if(ready)previewFrame.contentWindow.seekFrame?.(playhead)
 }
 function resume(){
  clearTimeout(timer)
  cancelAnimationFrame(tick)
  if(reduced.matches)return
  setPlaying(true)
  if(!ready)return
  const ms=selected().ms
  const start=performance.now()-playhead*ms
  function next(now){
   playhead=Math.max(0,Math.min(1,(now-start)/ms))
   showFrame()
   if(playhead<1)tick=requestAnimationFrame(next)
   else{
    setPlaying(false)
    finished=true
    timer=setTimeout(restore,720)
   }
  }
  tick=requestAnimationFrame(next)
 }
 function openFrame(){
  previewFrame=document.createElement('iframe')
  previewFrame.tabIndex=-1
  previewFrame.setAttribute('aria-hidden','true')
  const plate=surface.querySelector('.night').cloneNode(true)
  plate.removeAttribute('style')
  plate.classList.remove('night')
  const liveScene=plate.outerHTML
  previewFrame.srcdoc=sample(selected(),reverse?'rewind':'timeline',false,liveScene)
  surface.append(previewFrame)
 }
 window.addEventListener('message',event=>{
  if(!previewFrame||event.source!==previewFrame.contentWindow||event.data!=='tm-ready')return
  ready=true
  surface.classList.add('playing')
  if(!previewFrame.contentWindow.seekFrame||reduced.matches){
   finished=true
   setPlaying(false)
   timer=setTimeout(restore,720)
  }else if(playing)resume()
  else showFrame()
 })
 function pause(){
  cancelAnimationFrame(tick)
  clearTimeout(timer)
  setPlaying(false)
 }
 seek.oninput=()=>{
  pause()
  playhead=+seek.value/1000
  finished=playhead===1
  if(!previewFrame)openFrame()
  showFrame()
 }
 picker.onchange=()=>{
  restore()
  reverse=document.documentElement.classList.contains('dark')
  openFrame()
  resume()
 }
 run.onclick=()=>{
  if(playing)return pause()
  if(finished||playhead>=1)restore()
  if(!previewFrame)openFrame()
  resume()
 }
 reduced.addEventListener('change',restore)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&previewFrame)restore()})
 window.addEventListener('hashchange',restore)
 $('#apply').onclick=()=>play(effects.find(e=>e.id===picker.value))
 $('#custom').onclick=()=>location.hash='studio/'+picker.value
 draw()
}

// Use the effect's wash as an alpha mask for the opposite specimen.
// The customer's exported renderer stays independent of these preview assets.
function deckRenderer(plain=false){
 // No image decode, font load, or per-frame layout reads on a blank stage.
 if(plain)return `
function paintDeck(wash,night){
 const ctx=wash.getContext('2d')
 wash.style.mixBlendMode='normal'
 ctx.save()
 ctx.resetTransform()
 ctx.globalCompositeOperation='source-atop'
 ctx.fillStyle=night?'#0e0e10':'#fafaf8'
 ctx.fillRect(0,0,wash.width,wash.height)
 ctx.restore()
}`
 return `
const deck=document.querySelector('.deck')
const plates=await Promise.all([false,true].map(async night=>{
 const image=new Image()
 const clone=deck.cloneNode(true)
 clone.setAttribute('width',deck.viewBox.baseVal.width*2)
 clone.setAttribute('height',deck.viewBox.baseVal.height*2)
 clone.style.cssText=night?'color:#ededed;--sky:#0e0e10;--signal:#8c9bff;background:#0e0e10;${moonPaper}':'color:#141414;--sky:#fafaf8;--signal:#2432a8;background:#fafaf8'
 const fonts=document.querySelector('style').textContent.match(/@font-face\\s*\\{[^}]*\\}/g)
 const css=document.createElementNS(deck.namespaceURI,'style')
 css.textContent=fonts.join('')
 clone.prepend(css)
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone))
 try{await image.decode();return image}catch{return null}
}))
function paintDeck(wash,night){
 const plate=plates[+night]
 if(!plate)return
 const ctx=wash.getContext('2d')
 const r=deck.getBoundingClientRect()
 wash.style.mixBlendMode='normal'
 ctx.save()
 ctx.setTransform(wash.width/innerWidth,0,0,wash.height/innerHeight,0,0)
 ctx.globalCompositeOperation='source-atop'
 ctx.fillStyle=night?'#0e0e10':'#fafaf8'
 ctx.fillRect(0,0,innerWidth,innerHeight)
 const ratio=deck.viewBox.baseVal.width/deck.viewBox.baseVal.height
 const w=Math.min(r.width,r.height*ratio),h=w/ratio
 ctx.drawImage(plate,r.left+(r.width-w)/2,r.top+(r.height-h)/2,w,h)
 ctx.restore()
}`
}
