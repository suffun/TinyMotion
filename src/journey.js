// A small, short-lived canvas carries the same butterfly between live controls.
function setupJourney(hero,hanging,pages,frame){
 const sprite=document.createElement('canvas'),wings=butterflyScene()
 sprite.className='traveler'
 sprite.width=sprite.height=240
 sprite.setAttribute('aria-hidden','true')
 hero.append(sprite)
 const c=sprite.getContext('2d'),pause=$('#stillWater')
 const resting=()=>reduced.matches||pause.title.startsWith('Resume')||document.hidden||hero.inert
 const heading=pages[1].querySelector('h2')
 const perch=document.createElement('span')
 perch.className='perch'
 perch.textContent=heading.textContent
 heading.replaceChildren(perch)
 const handle=hanging.querySelector('.handle')
 const clamp=v=>Math.max(0,Math.min(1,v))
 const dust=Array.from({length:9},()=>{
  const dot=document.createElement('span')
  dot.className='wingDust'
  dot.setAttribute('aria-hidden','true')
  hero.append(dot)
  return dot
 })
 let tick,revision=0,animations=[],chapter=-1,last=null,fold=null
 let pointer=null,attention=0,phase=0
 hero.addEventListener('pointermove',e=>{
  if(chapter===1&&e.pointerType!=='touch')pointer={x:e.clientX,y:e.clientY}
 },{passive:true})
 hero.addEventListener('pointerleave',()=>{pointer=null})
 function clearTrail(){for(const dot of dust)dot.hidden=true}
 function stop(){
  revision++
  cancelAnimationFrame(tick)
  for(const a of animations)a.cancel()
  animations=[]
  fold?.remove()
  fold=null
  last=null
  clearTrail()
  sprite.hidden=true
  hero.classList.remove('landing')
  hanging.style.removeProperty('--catch-height')
 }
 function move(el,keys,ms,delay=0){
  const a=el.animate(keys,{duration:ms,delay,easing:'cubic-bezier(.2,.75,.26,1)',fill:'backwards'})
  animations.push(a)
 }
 function point(i){
  const rect=hero.getBoundingClientRect()
  const box=(i===1?perch:i===4?frame:handle).getBoundingClientRect()
  if(!box.width)return {x:rect.width*.86,y:30,r:26}
  let x=box.x-rect.x,y=box.y-rect.y
  if(i===1){
   const r=Math.min(30,Math.max(15,box.height*.36))
   return {x:Math.min(rect.width-r-5,x+box.width*.94),y:Math.max(r,y-r-3),r}
  }
  if(i===4){
   const width=Math.min(110,box.width*.30)
   return {x:x+box.width-width*.5-8,y:y+width*.53,r:width*.36}
  }
  return {x:x+box.width/2,y:y+box.height/2,r:Math.min(88,box.width*.59)}
 }
 function paint(x,y,r,angle,t,accent,flight,material=0){
  c.clearRect(0,0,240,240)
  c.save();c.translate(120,120);c.rotate(angle)
  wings.draw({c,t,opt:{material},p:0,accent,density:0,dark:false,pull:flight*.45,angle:angle*.2})
  c.restore()
  // Graze the upper scales with warm light, leaving transparent pixels untouched.
  c.globalCompositeOperation='source-atop'
  const light=c.createLinearGradient(68+angle*40,46,149,186)
  light.addColorStop(0,'#fff2c84a')
  light.addColorStop(.52,'#ffedc000')
  light.addColorStop(1,'#20124b35')
  c.fillStyle=light
  c.fillRect(0,0,240,240)
  c.globalCompositeOperation='source-over'
  last={x,y,r,angle}
  phase=t
  sprite.hidden=false
  sprite.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(r/88)+')'
 }
 function idle(){
  const anchor=point(1),rect=hero.getBoundingClientRect()
  let prev=performance.now()
  function breathe(now){
   if(resting())return stop()
   tick=requestAnimationFrame(breathe)
   if(now-prev<40||document.querySelector('body>canvas[data-symbiote]'))return
   const dt=Math.min(.09,(now-prev)/1000)
   prev=now
   const dx=pointer?pointer.x-rect.left-anchor.x:0
   const dy=pointer?pointer.y-rect.top-anchor.y:0
   const near=pointer?clamp(1-Math.hypot(dx,dy)/155):0
   const target=Math.max(near,pages[1].matches(':focus-within') ? .36 : 0)
   attention+=(target-attention)*(1-Math.exp(-dt*6))
   // Short double strokes break up long, almost still glides.
   const beat=(.5+.5*Math.sin(now*.00165))**7
   phase+=dt*(.18+beat*1.55+attention*2.6)
   const lean=attention*clamp(Math.abs(dx)/85)*Math.sign(dx)*near
   paint(anchor.x+lean*5,anchor.y-attention*4,anchor.r,-.22+lean*.64,phase,'#8eefff',.1+beat*.24+attention*.45)
  }
  tick=requestAnimationFrame(breathe)
 }
 function foldSite(){
  // Sample the live lake once, then turn that surface into the working iframe.
  fold=document.createElement('canvas')
  fold.className='lakeFold'
  fold.setAttribute('aria-hidden','true')
  fold.width=Math.min(540,frame.offsetWidth)
  fold.height=Math.max(1,frame.offsetHeight)
  const ctx=fold.getContext('2d')
  for(const layer of hero.querySelectorAll('.almanac canvas')){
   if(layer.width&&layer.height)ctx.drawImage(layer,0,0,fold.width,fold.height)
  }
  Object.assign(fold.style,{left:frame.offsetLeft+'px',top:frame.offsetTop+'px',width:frame.offsetWidth+'px',height:frame.offsetHeight+'px'})
  frame.after(fold)
  const turn=['perspective(950px) rotateX(58deg) scale(.84)','perspective(950px) rotateX(0deg) scale(1)']
  move(frame.previousElementSibling,[{transform:turn[0],opacity:0},{transform:turn[1],opacity:1}],770)
  move(frame,[{transform:turn[0],opacity:0},{transform:turn[1],opacity:1}],770)
  move(fold,[{transform:turn[0],opacity:.9},{transform:turn[1],opacity:0}],770)
  const sheet=fold
  setTimeout(()=>{sheet.remove();if(fold===sheet)fold=null},800)
 }
 function depart(i){
  const origin=last||point(i)
  stop()
  return origin
 }
 function arrive(i,from,origin,config){
  stop()
  chapter=i
  if(resting())return
  const rev=revision
  const title=pages[i].querySelector('h1,h2')
  if(i===0){
   move(title,[{clipPath:'inset(0 0 95% 0)',transform:'translateY(10px)',opacity:.15},{clipPath:'inset(0 -10% -12% -10%)',transform:'none',opacity:1}],780)
   return
  }
  if(i===5||i===2&&from!==1){
   move(hanging,[{transform:'translateY(-92%) rotate(-6deg)'},{transform:'translateY(5%) rotate(3deg)',offset:.55},{transform:'translateY(-2%) rotate(-1deg)',offset:.8},{transform:'none'}],970)
   return
  }
  if(i===4)foldSite()
  if(i===1)move(perch,[{clipPath:'inset(-15% 100% -20% -15%)'},{clipPath:'inset(-15% -10% -20% -15%)'}],740)
  if(i!==1&&!(i===2&&from===1)&&!(i===4&&from===3))return
  if(i===2){
   hero.classList.add('landing')
   move(hanging.querySelector('.disk'),[{opacity:0},{opacity:1}],155,935)
  }

  // Wait for the incoming cord to measure its anchor after the chapter swap.
  tick=requestAnimationFrame(()=>{tick=requestAnimationFrame(()=>{
   if(rev!==revision)return
   const start=performance.now(),duration=i===4?890:1080
   const initialPhase=phase,trail=[],width=hero.clientWidth
   const accent=i===4?config.glow:'#8eefff'
   const mobile=width<=800&&hero.clientHeight>450
   const range=document.createRange()
   const bounds=hero.getBoundingClientRect()
   const pageTop=pages[i].getBoundingClientRect().top
   const blockers=[]
   for(const el of pages[i].querySelectorAll('h2,p,small,a,button')){
    range.selectNodeContents(el)
    for(const box of range.getClientRects())blockers.push(box)
   }
   if(i===2){
    const catchY=point(2).y-hanging.getBoundingClientRect().top+bounds.top
    hanging.style.setProperty('--catch-height',Math.max(0,catchY-8)+'px')
   }
   function fly(now){
    if(rev!==revision||resting())return stop()
    const u=clamp((now-start)/duration),a=u*u*(3-2*u),arc=Math.sin(Math.PI*a)
    const end=point(i)
    const lift=Math.min(hero.clientHeight*.16,Math.min(origin.y,end.y)*.72)
    const r=origin.r+(end.r-origin.r)*a
    const sweep=mobile&&i===4?width*.33:width*.075*Math.sin(2*Math.PI*a)
    const x=Math.max(r,Math.min(width-r,origin.x+(end.x-origin.x)*a+arc*sweep))
    const y=Math.max(r,origin.y+(end.y-origin.y)*a-lift*arc+Math.sin(a*4*Math.PI)*arc*10)
    const bank=(origin.angle||0)*(1-a)+(end.x>origin.x?1:-1)*arc*.64-(i===1 ? .22 : 0)*a
    // Fade behind type where a narrow viewport leaves no open flight corridor.
    let visible=1
    const px=x+bounds.left,py=y+bounds.top+pageTop-pages[i].getBoundingClientRect().top
    for(const box of blockers){
     const gap=Math.max(box.left-px,px-box.right,box.top-py,py-box.bottom)
     visible=Math.min(visible,clamp((gap-r*.74)/8))
    }
    if(i===1)visible=Math.max(visible,clamp((u-.88)/.12))
    const alpha=visible*(i===1?1:clamp((1-u)*7))
    sprite.style.opacity=alpha
    paint(x,y,r,bank,initialPhase+u*5,accent,arc,i===4?config.material:0)
    if(!trail.length||now-trail[0].now>=22)trail.unshift({x,y,now,alpha:alpha*arc})
    trail.length=Math.min(trail.length,dust.length)
    trail.forEach((p,j)=>{
     const dot=dust[j],fade=1-j/dust.length
     dot.hidden=false
     dot.style.opacity=.4*p.alpha*fade*(1-u**6)
     dot.style.transform='translate3d('+p.x+'px,'+(p.y+j*.6)+'px,0) scale('+fade+')'
    })
    if(u<1)tick=requestAnimationFrame(fly)
    else{
     hero.classList.remove('landing')
     hanging.style.removeProperty('--catch-height')
     clearTrail()
     fold?.remove()
     fold=null
     if(i===1){sprite.style.opacity=1;idle()}
     else{sprite.hidden=true;last=null}
    }
   }
   fly(start)
  })})
 }
 function settle(i){
  stop()
  chapter=i
  if(i===1&&!resting()&&!hero.closest('[hidden]')){
   const {x,y,r}=point(i)
   sprite.style.opacity=1
   paint(x,y,r,-.22,phase,'#8eefff',0)
   idle()
  }
 }
 const resume=()=>settle(chapter)
 handle.addEventListener('focus',()=>{if(chapter===2)stop()})
 frame.addEventListener('focus',()=>{if(chapter===4)stop()})
 pause.addEventListener('click',resume)
 reduced.addEventListener('change',resume)
 document.addEventListener('visibilitychange',resume)
 new MutationObserver(resume).observe(hero,{attributes:true,attributeFilter:['inert']})
 window.addEventListener('hashchange',stop)
 stop()
 return {depart,arrive,settle}
}
