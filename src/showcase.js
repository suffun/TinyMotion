function setupShowcase() {
  for (const scene of document.querySelectorAll('.pairings .creation')) {
    const button = scene.querySelector('button')
    if (!button || !button.hidden) continue

    const label = button.getAttribute('aria-label')
    function preview(active) {
      scene.classList.toggle('is-preview', active)
      button.setAttribute('aria-label', active ? 'Reset ' + label.toLowerCase() : label)
      button.textContent = active ? 'Reset' : 'Preview'
    }

    button.addEventListener('click', () => preview(!scene.classList.contains('is-preview')))
    scene.addEventListener('keydown', event => {
      if (event.key === 'Escape') preview(false)
    })
    button.hidden = false
  }
}

// One mounted player per exhibition. Reveal canvases need to sit above the
// artwork, so keep this in the same stacking context as the page effects.
function setupExhibition(presets){
 const film=document.createElement('section')
 film.id='exhibition';film.hidden=true
 film.setAttribute('role','dialog');film.setAttribute('aria-modal','true');film.setAttribute('aria-label','Pull cord showcase')
 film.innerHTML=`<div class="screen"></div>
 <div class="filmTop"><span aria-live="polite"></span><button aria-label="Close showcase">Close ×</button></div>
 <div class="filmBar"><button aria-label="Previous cord">←</button><button>Try pull</button><button aria-pressed="false">Auto tour</button><a href="#cord">Customize ↗</a><button aria-label="Next cord">→</button></div>`
 document.body.append(film)
 const screen=film.querySelector('.screen'),count=film.querySelector('.filmTop span')
 const [close,prev,play,tour,next]=film.querySelectorAll('button'),edit=film.querySelector('a')
 const order=['butterfly','bioluminescence','mirror','water','dragon','galaxy','ferrofluid','candle']
 const items=[...order.map(id=>presets.find(p=>p.id===id)),...presets.filter(p=>!order.includes(p.id))]
 let player,index=0,opener,timer,locked=[],automatic=false,start,previousOverflow
 const busy=()=>document.querySelector('[data-cord-wave],[data-fluid-wave],[data-tm-edge],style[data-tm-sheet]')
 const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(fn,ms)}
 function pause(){
  clearTimeout(timer);automatic=false;tour.setAttribute('aria-pressed','false');tour.textContent='Auto tour'
 }
 function advance(){
  if(!automatic)return
  if(busy())return later(advance,300)
  show(index+1);later(demo,1250)
 }
 function demo(){
  if(!automatic)return
  if(busy())return later(demo,300)
  player.test();later(advance,items[index].settings.duration*1000+2450)
 }
 function show(i){
  index=(i+items.length)%items.length
  const item=items[index],config={...item.settings,scale:2}
  count.textContent=String(index+1).padStart(2,'0')+' / '+items.length+'  ·  '+makeFinish(null,config).material
  edit.href='#cord/'+item.id
  if(!player){
   screen.innerHTML=cordMarkup.replaceAll('cordHint','filmHint')
   player=mountCord(screen.firstChild,()=>active.toggle(),config)
  }else player.change(config)
  if(!reduced.matches){
   screen.getAnimations().forEach(a=>a.cancel())
   screen.animate([{opacity:.5,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:390,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
 }
 function open(e){
  if(busy())return
  opener=e.currentTarget
  locked=Array.from(document.body.children).filter(el=>el!==film&&!el.inert&&!el.matches('script,style'))
  for(const el of locked)el.inert=true
  previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden'
  film.hidden=false
  if($('#cord').hidden)bind(chosen,{duration:0})
  show(0);close.focus({preventScroll:true})
 }
 function exit(){
  if(film.hidden)return
  pause();player.destroy();player=null;screen.replaceChildren();film.hidden=true
  document.body.style.overflow=previousOverflow
  for(const el of locked)el.inert=false
  window.dispatchEvent(new Event('tm-exhibition-close'))
  if($('#cord').hidden)bind(chosen)
  opener.focus({preventScroll:true})
 }
 function move(d){pause();if(!busy())show(index+d)}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1)
 play.onclick=()=>{pause();player.test()}
 close.onclick=exit;edit.onclick=exit
 tour.onclick=()=>{
  if(automatic)return pause()
  automatic=true;tour.setAttribute('aria-pressed','true');tour.textContent='Pause';demo()
 }
 screen.onpointerdown=e=>{
  pause();start=e.target.closest('button')?null:e
 }
 screen.addEventListener('keydown',pause)
 screen.onpointercancel=()=>start=null
 screen.onpointerup=e=>{
  if(!start||e.pointerId!==start.pointerId)return
  const dx=e.clientX-start.clientX
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.clientY-start.clientY)*1.5)move(dx<0?1:-1)
  start=null
 }
 film.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape')exit()
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
  if(e.key==='Tab'){
   const first=screen.querySelector('button')
   if(e.shiftKey&&e.target===first){e.preventDefault();next.focus()}
   else if(!e.shiftKey&&e.target===next){e.preventDefault();first.focus()}
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 window.addEventListener('hashchange',exit)
 for(const link of document.querySelectorAll('.openFilm')){link.innerHTML=icon('play')+(link.closest('.first-actions')?'Watch showcase':'Showcase');link.onclick=open}
}
