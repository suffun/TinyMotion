// Enhance the existing cards without replacing their Try, pull, or export handlers.
function setupGallery(){
 const title=document.querySelector('#library .library-title')
 if(title.querySelector('.galleryOpen'))return
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
 const fine=matchMedia('(hover: hover) and (pointer: fine)')
 const items=new Map(effects.map(item=>[item.id,item]))
 let tilted,frame=0,x,y,bounds,queued=0,owner

 function reset(){
  cancelAnimationFrame(frame)
  frame=0
  if(!tilted)return
  tilted.classList.remove('galleryTilt')
  for(const key of ['--gx','--gy'])tilted.style.removeProperty(key)
  tilted=null
 }
 function paint(){
  frame=0
  const position=(value,start,length)=>Math.max(-1,Math.min(1,2*(value-start)/length-1))
  tilted.style.setProperty('--gx',position(x,bounds.left,bounds.width).toFixed(3))
  tilted.style.setProperty('--gy',position(y,bounds.top,bounds.height).toFixed(3))
  tilted.classList.add('galleryTilt')
 }
 function move(e){
  const art=e.currentTarget
  if(e.pointerType!=='mouse'||e.buttons||!fine.matches||reducedMotion.matches||art.closest('.list'))return
  if(tilted!==art){
   reset()
   tilted=art
   bounds=art.getBoundingClientRect()
  }
  x=e.clientX;y=e.clientY
  if(!frame)frame=requestAnimationFrame(paint)
 }
 function cancelPreview(){
  cancelAnimationFrame(queued)
  queued=0
  owner=null
  stopHover()
 }
 function clear(){
  reset()
  cancelPreview()
 }
 setupTransitionExhibition(title,clear,reducedMotion)
 for(const art of document.querySelectorAll('#cards .art,#cordCards .cordArt')){
  const card=art.closest('article')
  if(card.hasAttribute('data-gallery-ready'))continue
  card.dataset.galleryReady=''
  const item=items.get(art.querySelector('img[data-id]')?.dataset.id)
  // setupCord keeps each thumbnail private. Its enter handler auditions a pull.
  const audition=art.onpointerenter
  const actions=card.querySelector('.card-buttons,.cordActions')
  const replay=document.createElement('button')
  replay.type='button'
  replay.className='galleryReplay'
  replay.title='Preview in card'
  replay.setAttribute('aria-label','Preview '+card.querySelector('h2,h3').textContent+' in card')
  replay.innerHTML=icon('replay')
  actions.append(replay)

  function preview(event){
   if(reducedMotion.matches||document.hidden||document.querySelector('[data-symbiote]'))return
   // The single-play path starts immediately and releases its iframe after playback.
   if(item){
    // Crossing several cards in one paint should only create the final iframe.
    if(owner&&owner!==art)cancelPreview()
    cancelAnimationFrame(queued)
    owner=art
    queued=requestAnimationFrame(()=>{
     queued=0
     if(!document.hidden&&!card.hidden)startHover(art,item,true)
    })
   }
   else audition?.call(art,event?.type==='pointerenter'?event:{pointerType:'mouse'})
  }
  replay.onclick=preview
  art.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||!fine.matches||e.buttons)return
   preview(e)
   move(e)
  }
  art.onpointerleave=()=>{
   reset()
   if(owner===art)cancelPreview()
  }
  art.addEventListener('pointermove',move)
  art.addEventListener('pointercancel',clear)
  art.addEventListener('pointerdown',()=>{
   reset()
   if(owner===art)cancelPreview()
  })
  art.addEventListener('focusin',e=>{
   if(e.target.matches(':focus-visible'))preview()
  })
  if(item)card.addEventListener('focusout',e=>{
   if(owner===art&&!card.contains(e.relatedTarget))cancelPreview()
  })
 }
 window.addEventListener('scroll',reset,{passive:true})
 for(const event of ['resize','blur','hashchange'])window.addEventListener(event,clear)
 document.addEventListener('visibilitychange',clear)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')clear()})
 reducedMotion.addEventListener('change',clear)
 fine.addEventListener('change',clear)
}

// Keep the gallery's filters and scroll position intact behind a native modal.
function setupTransitionExhibition(title,clear,reducedMotion){
 const open=document.createElement('button')
 open.className='galleryOpen'
 open.type='button'
 open.innerHTML=icon('play')+'Exhibition'
 open.setAttribute('aria-haspopup','dialog')
 title.querySelector('h2').after(open)
 const empty=document.querySelector('#empty')
 const availability=()=>{open.disabled=!empty.hidden}
 new MutationObserver(availability).observe(empty,{attributes:true,attributeFilter:['hidden']})
 availability()

 const dialog=document.createElement('dialog')
 dialog.id='transitionExhibition'
 dialog.setAttribute('aria-label','Transition exhibition')
 dialog.innerHTML=`<div class="gxRoom">
  <div class="gxTop">
   <span>Exhibition</span><span class="gxIndex"></span>
   <button type="button" aria-label="Fullscreen" aria-pressed="false">${icon('full')}<span>Fullscreen</span></button>
   <button type="button" aria-label="Close exhibition" title="Close (Esc)">×</button>
  </div>
  <div class="gxStage"></div>
  <div class="gxTrack"><i></i></div>
  <div class="gxFoot">
   <div aria-live="polite" aria-atomic="true"><h2></h2><p></p></div>
   <div class="gxControls">
    <button type="button" aria-label="Previous transition" aria-keyshortcuts="ArrowLeft">←</button>
    <button type="button" autofocus aria-keyshortcuts="P">${icon('replay')}Preview</button>
    <button type="button" aria-label="Next transition" aria-keyshortcuts="ArrowRight">→</button>
    <a>${icon('sliders')}Customize</a>
   </div>
  </div>
 </div>`
 document.body.append(dialog)
 const room=dialog.firstElementChild,stage=room.querySelector('.gxStage')
 const [full,close,prev,play,next]=room.querySelectorAll('button')
 const edit=room.querySelector('a')
 let list=[],index=0,job=0,start
 function show(n){
  index=(n+list.length)%list.length
  const item=list[index]
  room.querySelector('.gxIndex').textContent=String(index+1).padStart(2,'0')+' / '+list.length
  room.querySelector('h2').textContent=item.name
  room.querySelector('p').textContent=item.group+' · '+item.ms/1000+'\u00a0s'
  room.querySelector('i').style.transform='scaleX('+((index+1)/list.length)+')'
  edit.href='#studio/'+item.id
  stage.replaceChildren()
  cancelAnimationFrame(job)
  job=requestAnimationFrame(()=>{
   const view=document.createElement('iframe')
   view.title=item.name+' transition preview'
   view.tabIndex=-1
   view.inert=true
   view.dataset.mode=reducedMotion.matches?'still':'hero'
   view.srcdoc=sample(item,view.dataset.mode)
   stage.append(view)
  })
 }
 function replay(){
  const view=stage.firstElementChild
  if(!view)return
  if(view.dataset.mode==='still'){
   // Switch to the live renderer only on request. It respects reduced motion.
   view.dataset.mode='hero'
   view.srcdoc=sample(list[index],'hero')
  }else view.contentDocument?.querySelector('button')?.click()
 }
 function expanded(value){
  room.classList.toggle('gxExpanded',value)
  full.setAttribute('aria-pressed',String(value))
  full.setAttribute('aria-label',value?'Exit fullscreen':'Fullscreen')
  full.querySelector('span').textContent=value?'Exit fullscreen':'Fullscreen'
 }
 function exitFull(){
  if(document.fullscreenElement===room)document.exitFullscreen().catch(()=>{})
  expanded(false)
 }
 full.onclick=async()=>{
  if(room.classList.contains('gxExpanded'))return exitFull()
  expanded(true)
  // The viewport layout also works on phones without element fullscreen.
  try{await room.requestFullscreen?.()}catch{}
 }
 document.addEventListener('fullscreenchange',()=>{
  if(dialog.open)expanded(document.fullscreenElement===room)
 })
 function exit(){
  if(!dialog.open)return
  cancelAnimationFrame(job)
  stage.replaceChildren()
  start=null
  exitFull()
  dialog.close()
  open.focus({preventScroll:true})
 }
 open.onclick=()=>{
  list=effects.filter(item=>!item.el.hidden)
  if(!list.length)return
  clear()
  prev.disabled=next.disabled=list.length===1
  dialog.showModal()
  show(0)
 }
 prev.onclick=()=>show(index-1)
 next.onclick=()=>show(index+1)
 play.onclick=replay
 close.onclick=exit
 edit.onclick=e=>{if(!e.ctrlKey&&!e.metaKey)exit()}
 dialog.oncancel=e=>{
  e.preventDefault()
  if(room.classList.contains('gxExpanded'))exitFull()
  else exit()
 }
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowLeft')prev.click()
  else if(e.key==='ArrowRight')next.click()
  else if(e.key==='Home')show(0)
  else if(e.key==='End')show(list.length-1)
  else if(e.key.toLowerCase()==='p')replay()
  else return
  e.preventDefault()
 }
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  stage.setPointerCapture(e.pointerId)
  start=e
 }
 stage.onpointercancel=()=>{start=null}
 stage.onpointerup=e=>{
  if(start?.pointerId!==e.pointerId)return
  const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
  start=null
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)(dx<0?next:prev).click()
  else if(Math.hypot(dx,dy)<9)replay()
 }
 reducedMotion.addEventListener('change',()=>{if(dialog.open)show(index)})
 window.addEventListener('hashchange',exit)
}
