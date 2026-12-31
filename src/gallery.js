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
  // Move the highlight layer only. The theme mask stays aligned with the page.
  const ink=tilted.querySelector('iframe')?.contentDocument?.querySelector('[data-symbiote="ink"]')
  if(ink){
    const depth={'liquid-metal':5,'black-hole':3,'butterfly-aurora':6,'neural-network':2}
    const amplitude=depth[tilted.querySelector('img')?.dataset.id]||0
    if(amplitude){
      ink.style.transition='translate 180ms ease-out'
      ink.style.translate=amplitude*position(x,bounds.left,bounds.width)+'px '+amplitude*position(y,bounds.top,bounds.height)+'px'
    }
  }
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
    const rect=art.getBoundingClientRect()
    const point=event?.type==='pointerenter'
      ? [Math.min(.87,Math.max(.13,(event.clientX-rect.left)/rect.width)),Math.min(.85,Math.max(.15,(event.clientY-rect.top)/rect.height))]
      : [.72,.28]
    queued=requestAnimationFrame(()=>{
     queued=0
     if(!document.hidden&&!card.hidden)startHover(art,item,true,point)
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
 open.innerHTML=icon('play')+'Motion Cinema'
 open.setAttribute('aria-haspopup','dialog')
 title.querySelector('h2').after(open)
 const empty=document.querySelector('#empty')
 const availability=()=>{open.disabled=!empty.hidden}
 new MutationObserver(availability).observe(empty,{attributes:true,attributeFilter:['hidden']})
 availability()

 const dialog=document.createElement('dialog')
 dialog.id='transitionExhibition'
 dialog.setAttribute('aria-label','Motion Cinema')
 dialog.innerHTML=`<div class="gxRoom">
  <div class="gxTop">
   <span>Motion Cinema</span><span class="gxIndex"></span>
   <button type="button" aria-label="Fullscreen" aria-pressed="false">${icon('full')}<span>Fullscreen</span></button>
   <button type="button" aria-label="Close Motion Cinema" title="Close (Esc)">×</button>
  </div>
  <div class="gxStage"></div>
  <div class="gxTrack"><i></i></div>
  <div class="gxFoot">
   <div aria-live="polite" aria-atomic="true"><h2></h2><p></p></div>
   <div class="gxControls">
    <button type="button" aria-label="Previous transition" aria-keyshortcuts="ArrowLeft">←</button>
    <button type="button" autofocus aria-keyshortcuts="P">${icon('replay')}Preview</button>
    <button type="button" aria-label="Next transition" aria-keyshortcuts="ArrowRight">→</button>
    <a href="#studio">${icon('sliders')}Customize</a>
   </div>
  </div>
 </div>`
 document.body.append(dialog)
 const room=dialog.firstElementChild,stage=room.querySelector('.gxStage')
 const [full,close,prev,play,next]=room.querySelectorAll('button')
 const edit=room.querySelector('a')
 const auto=document.createElement('button'),heart=document.createElement('button'),take=document.createElement('button')
 const top=room.querySelector('.gxTop')
 top.insertBefore(auto,full)
 top.insertBefore(heart,full)
 edit.before(take)
 take.textContent='Copy code'
 let list=[],index=0,job=0,start,timer,playing=false
 function advance(){
  clearTimeout(timer)
  if(playing&&dialog.open&&!document.hidden&&list.length>1){
   timer=setTimeout(()=>show(index+1),list[index].ms+1850)
  }
 }
 function autoplay(value){
  playing=value&&!reducedMotion.matches&&list.length>1
  auto.disabled=reducedMotion.matches||list.length<2
  auto.textContent=playing?'Pause':'Auto'
  auto.setAttribute('aria-pressed',String(playing))
  advance()
 }
 auto.onclick=()=>autoplay(!playing)
 document.addEventListener('visibilitychange',advance)
 function syncHeart(){
  const item=list[index],saved=favorites.has('transition:'+item.id)
  heart.textContent=saved?'♥':'♡'
  heart.setAttribute('aria-label','Favorite '+item.name)
  heart.setAttribute('aria-pressed',String(saved))
 }
 heart.onclick=()=>{list[index].el.querySelector('.favorite').click();syncHeart()}
 take.onclick=()=>{autoplay(false);copy(sample(list[index],'copy'),take)}
 function show(n){
  index=(n+list.length)%list.length
  const item=list[index]
  room.querySelector('.gxIndex').textContent=String(index+1).padStart(2,'0')+' / '+list.length
  room.querySelector('h2').textContent=item.name
  room.querySelector('p').textContent=item.group+' · '+item.ms/1000+'\u00a0s'
  room.querySelector('i').style.transform='scaleX('+((index+1)/list.length)+')'
  syncHeart()
  advance()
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
  autoplay(false)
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
  autoplay(false)
  exitFull()
  dialog.close()
  open.focus({preventScroll:true})
 }
 open.onclick=()=>{
  list=galleryEffects.filter(item=>!item.el.hidden)
  if(!list.length)return
  clear()
  prev.disabled=next.disabled=list.length===1
  dialog.showModal()
  show(0)
  autoplay(true)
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
 reducedMotion.addEventListener('change',()=>{if(dialog.open){autoplay(false);show(index)}})
 window.addEventListener('hashchange',exit)
}

function setupPair(){
  const dialog=document.createElement('dialog')
  dialog.id='pairView'
  dialog.setAttribute('aria-labelledby','pairTitle')
  dialog.innerHTML=`
    <div class="pairBar"><h2 id="pairTitle">Compare transitions</h2><button class="btn" data-close>Close ×</button></div>
    <div class="pairGrid"></div>
    <div class="pairBar"><button class="btn black" data-play>Play both</button>
    <input aria-label="Shared playback position" type="range" min="0" max="1000" value="450">
    <button class="btn" data-reverse>Light → Dark</button></div>
    <p role="status"></p>`
  document.body.append(dialog)
  const play=dialog.querySelector('[data-play]')
  const reverse=dialog.querySelector('[data-reverse]')
  const seek=dialog.querySelector('input')
  const status=dialog.querySelector('p')
  let reverseMode=false, frame=0, revision=0,match=null
  const sides=[1,2].map((initial,index)=>{
    const side=document.createElement('div')
    side.innerHTML='<select aria-label="Transition '+(index+1)+'"></select><div class="pairScreen"></div><a>Customize →</a>'
    dialog.querySelector('.pairGrid').append(side)
    const select=side.querySelector('select')
    for(const item of effects)select.add(new Option(item.name,item.id))
    select.selectedIndex=initial
    const strength=document.createElement('select')
    strength.setAttribute('aria-label','Intensity for transition '+(index+1))
    for(const level of ['Subtle','Medium','Extreme'])strength.add(new Option(level,level))
    side.querySelector('a').before(strength)
    select.onchange=strength.onchange=loadPair
    return {select,strength,screen:side.querySelector('.pairScreen'),link:side.querySelector('a')}
  })
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    play.textContent='Play both'
  }
  function draw(){
    for(const side of sides)side.screen.querySelector('iframe')?.contentWindow.seekFrame?.(+seek.value/1000)
  }
  function loadPair(){
    stop()
    const token=++revision
    play.disabled=seek.disabled=reverse.disabled=true
    status.textContent=reduced.matches?'Reduced motion · Still previews':'Preparing previews…'
    let ready=0
    for(const side of sides){
      const item=effects.find(e=>e.id===side.select.value)
      side.link.href='#studio/'+item.id+(match?'?'+new URLSearchParams({
        ms:match.ms,d:Number(reverseMode),i:side.strength.selectedIndex,
        a:match.pair[0].slice(1),b:match.pair[1].slice(1),t:45
      }):'?i='+side.strength.selectedIndex+'&d='+Number(reverseMode))
      side.link.textContent='Customize '+item.name+' →'
      side.link.onclick=()=>dialog.close()
      for(const option of side.select.options)option.disabled=option.value===sides.find(s=>s!==side).select.value
      const image=new Image()
      image.src=posters[item.id]
      image.alt=item.name
      side.screen.replaceChildren(image)
      if(reduced.matches)continue
      const view=document.createElement('iframe')
      view.title=item.name+' comparison'
      view.tabIndex=-1
      view.onload=()=>{
        if(token!==revision)return
        if(!view.contentWindow.seekFrame){
          view.remove()
          status.textContent='Live comparison unavailable · Showing poster'
          return
        }
        image.remove()
        if(++ready===2){
          play.disabled=seek.disabled=reverse.disabled=false
          status.textContent='Shared duration · '+(match?.ms||2400)/1000+' seconds'
          draw()
        }
      }
      view.srcdoc=sample(item,reverseMode?'rewind':'timeline',false,specimen,null,match,side.strength.value)
      side.screen.append(view)
    }
  }
  play.onclick=()=>{
    if(frame){stop();play.textContent='Resume';return}
    const resume=play.textContent==='Resume'
    const start=performance.now()-(resume?Number(seek.value)*(match?.ms||2400)/1000:0)
    play.textContent='Pause'
    function tick(now){
      seek.value=Math.min(1000,(now-start)*1000/(match?.ms||2400))
      draw()
      if(+seek.value>=1000)return stop()
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  seek.oninput=()=>{stop();draw()}
  reverse.onclick=()=>{
    reverseMode=!reverseMode
    reverse.textContent=reverseMode?'Dark → Light':'Light → Dark'
    loadPair()
  }
  function openComparison(result){
    match=result
    reverseMode=Boolean(match?.dark)
    reverse.textContent=reverseMode?'Dark → Light':'Light → Dark'
    const choices=match?match.choices.map(id=>effects.find(e=>e.id===id)):effects
    sides.forEach(({select,strength},i)=>{
      strength.value=match?.intensity||'Medium'
      strength.disabled=reduced.matches
      select.replaceChildren(...choices.map(item=>new Option(item.name,item.id)))
      select.selectedIndex=i
    })
    stopHover()
    dialog.showModal()
    loadPair()
  }
  $('#comparePair').onclick=()=>openComparison(null)
  dialog.querySelector('[data-close]').onclick=()=>dialog.close()
  let resizeTimer
  window.addEventListener('resize',()=>{
    if(!dialog.open)return
    stop()
    clearTimeout(resizeTimer)
    resizeTimer=setTimeout(()=>{if(dialog.open)loadPair()},180)
  })
  dialog.onclose=()=>{
    clearTimeout(resizeTimer)
    revision++
    match=null
    stop()
    for(const side of sides)side.screen.replaceChildren()
  }
  reduced.addEventListener('change',()=>{
    for(const side of sides)side.strength.disabled=reduced.matches
    if(dialog.open)loadPair()
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('hashchange',()=>dialog.close())
  return openComparison
}
