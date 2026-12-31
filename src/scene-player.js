// Shared by the gallery, editor and single-file exports. Each export includes one scene.
function sceneArt({finish,c,bg,points,main,schedule,reduce,scene}){
 const {draw,burst,dispose}=scene()
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 let dance=1
 let t=0,active=null,position,follow,gaze=0,target=0,attention=0,near=0
 function track(e){
  if(!position||reduce.matches)return
  if(!e){target=0;near=0}
  else{
   const b=main.getBoundingClientRect()
   const dx=e.clientX-b.left-position.x,dy=e.clientY-b.top-position.y
   const next=Math.tanh(dx/72)*Math.exp(-Math.hypot(dx,dy)/340)
   const focus=position.charm?Math.max(0,1-Math.hypot(dx,dy-38*position.scale)/160):0
   if(Math.abs(target-next)<.006&&Math.abs(near-focus)<.01)return
   near=focus
   target=next
  }
  schedule()
 }
 function paint({W,H,S,rest,opt,blend,angle,dt,dark,reduced,force=.5}){
  if(!reduced)t+=dt*opt.orbit
  if(dance<1)dance=reduced||active?1:Math.min(1,dance+dt/1.2)
  // Difference from a trailing angle gives soft parts inertia at any frame rate.
  if(reduced||follow===undefined)follow=angle
  else follow+=(angle-follow)*(1-Math.exp(-dt*8))
  if(['nimbu','butterfly','eye','galaxy','mirror','water','frost','dragon'].includes(opt.art)){
   paint.track=track
   attention=reduced?0:attention+(near-attention)*(1-Math.exp(-dt*9))
   gaze=reduced?0:gaze+(target-gaze)*(1-Math.exp(-dt*7))
  }
  const lag=Math.tanh((angle-follow)*6)
  const end=points[8],x=W/2+(end.x-120)*S,y=end.y*S
  const p=active?.progress||0,scale=S*opt.size
  const pull=Math.min(1,Math.max(0,(end.y-rest)/48))
  position={x,y,scale,charm:opt.art==='nimbu'}
  bg.fillStyle=opt.light
  bg.fillRect(0,0,W,H)
  bg.globalAlpha=active?+dark:blend
  bg.fillStyle=opt.night
  bg.fillRect(0,0,W,H)
  bg.globalAlpha=1
  // Soft bounce light behind the suspended object keeps dark silhouettes legible.
  const halo=bg.createRadialGradient(x,y,0,x,y,140*scale)
  halo.addColorStop(0,opt.glow+(dark?'45':'26'))
  halo.addColorStop(1,opt.glow+'00')
  bg.fillStyle=halo
  bg.fillRect(0,0,W,H)
  c.clearRect(0,0,W,H)
  c.save()
  c.beginPath()
  if(opt.art==='bubble'||opt.art==='galaxy'||opt.art==='mirror'){
   // The glass shell suspends from the line at the rim.
   const rim=opt.art==='bubble'?66:opt.art==='mirror'?69:82
   c.rect(0,0,W,H)
   c.moveTo(x+rim*scale,y)
   c.arc(x,y,rim*scale,0,Math.PI*2)
   c.clip('evenodd')
   c.beginPath()
  }
  const fittings={nimbu:71,storm:65,dragon:52,water:72,eye:54,galaxy:83,spider:68,frost:76,magnetic:21,butterfly:18,glitch:57,bubble:68,gravity:70,candle:79,dna:69,whale:28,portal:69}
  const height=fittings[opt.art]
  // End at the moving eyelet instead of running the line through transparent artwork.
  const tilt=angle*(opt.art==='candle'?.55:.48)
  const reach=height?(height+4)*scale:0
  const hookX=x+Math.sin(tilt)*reach,hookY=y-Math.cos(tilt)*reach
  const line=new Path2D()
  line.moveTo(W/2,0)
  for(let i=1;i<points.length;i++){
   const a=points[i],f=i/8
   const bow=(a.x-120-(end.x-120)*f)*S+gaze*scale*6*Math.sin(Math.PI*f)*(1-pull)
   const px=W/2+(hookX-W/2)*f+bow,py=hookY*f
   if(i===1)line.lineTo(px,py)
   else {
    const prev=points[i-1],u=f-.125
    const cx=W/2+(hookX-W/2)*u+(prev.x-120-(end.x-120)*u)*S
    line.quadraticCurveTo(cx,hookY*u,(cx+px)*.5,(u*hookY+py)*.5)
   }
  }
  line.lineTo(hookX,hookY)
  finish.strand(line,S,opt,dark,t,pull)
  c.restore()
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  // Small suspension fittings vary with the object and follow its tilt.
  if(height){
   c.save()
   c.rotate(tilt)
   c.translate(0,-height)
   const brass=opt.material!==4&&['nimbu','dragon','eye','gravity','candle','whale'].includes(opt.art)
   const finish=c.createLinearGradient(-5,0,5,0)
   const tones=brass?['#593421','#c18847','#fff4b5','#aa6a28','#553120']:['#2b3449','#94a7c6','#fbfdff','#6f839f','#232934']
   tones.forEach((v,i)=>finish.addColorStop(i/4,v))
   c.lineWidth=2.4;c.strokeStyle=finish
   c.beginPath();c.ellipse(0,-3,4.2,6,0,0,Math.PI*2);c.stroke()
   c.fillStyle=finish
   if(['whale','storm','glitch','spider','water','magnetic','bubble'].includes(opt.art)){
    c.fillRect(-1.5,2,3,12)
   }
   c.beginPath();c.roundRect(-5,0,10,5,1.5);c.fill()
   c.restore()
  }
  try{
   const stretch=({water:.14,bubble:.17,galaxy:.045,whale:.04,storm:.055,dna:.12}[opt.art]||0)*pull*(.65+force*.7)
   // Keep the suspension point fixed as the released shell recoils.
   const recoil=({water:.12,bubble:.22,magnetic:.13,galaxy:.08,portal:-.12,storm:-.07,eye:-.09,dna:.08,butterfly:-.1}[opt.art]||0)
   if(recoil&&p>0){
    const pulse=Math.sin(Math.PI*Math.min(1,p/.68))**2*recoil*(.55+force*.6)
    c.translate(0,-height);c.scale(1-pulse,1-pulse*.7);c.translate(0,height)
   }
   if(stretch){
    c.save();c.translate(0,-(height||0));c.scale(1/Math.sqrt(1+stretch),1+stretch);c.translate(0,height||0)
   }
   draw({dance,gaze,attention,launchX:active?.launchX||0,force,lag,c,t,p,x,y,scale,opt,main,schedule,dark,accent:opt.glow,density:opt.stars/(opt.quality?180:100),pull,angle})
   if(stretch)c.restore()
  }finally{c.restore()}
  return position
 }
 paint.celebrate=()=>{
  if(!reduce.matches&&!active){dance=0;schedule()}
 }
 paint.activate=(toggle,old,options)=>{
  if(active||document.querySelector('[data-cord-wave],[data-fluid-wave]'))return
  if(!position||reduce.matches)return toggle()
  const origin=main.getBoundingClientRect()
  const x=origin.left+position.x,y=origin.top+position.y
  const {duration,glow:accent,stars}=options
  const wave=document.createElement('canvas')
  wave.dataset.cordWave=options.art
  wave.setAttribute('aria-hidden','true')
  wave.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:none'
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,options.quality?1:2,Math.sqrt(3000000/(w*h)))
  wave.width=Math.ceil(w*d);wave.height=Math.ceil(h*d)
  const ink=wave.getContext('2d')
  if(!ink)return toggle()
  ink.scale(d,d)
  ;(document.fullscreenElement||document.body).append(wave)
  if(options.art==="nimbu")main.setAttribute("data-embroidering","")
  const bloom=options.art==="butterfly"&&!options.reveal
  const cleanup=[],begin=performance.now(),dark=!old
  let applied=false,frame,flight
  active={progress:0,launchX:options.launchX}
  function commit(){
   if(applied)return
   applied=true
   if(document.documentElement.classList.contains('dark')===old)toggle(flight)
  }
  function finish(){
   if(!active)return
   cancelAnimationFrame(frame)
   document.removeEventListener('visibilitychange',finish)
   window.removeEventListener('hashchange',finish)
   window.removeEventListener('resize',finish)
   reduce.removeEventListener('change',finish)
   main.removeAttribute("data-embroidering")
   active=null;paint.cancel=null
   wave.remove()
   for(const release of cleanup){try{release()}catch(error){console.error(error)}}
   commit()
   schedule()
  }
  paint.cancel=finish
  function animate(now){
   const p=active.progress=Math.max(0,Math.min(1,(now-begin)/(duration*1000)))
   if(p>=1)return finish()
   ink.clearRect(0,0,w,h)
   ink.save()
   try{
    // Keep text legible even when the artwork spans the entire viewport.
    const opacity={portal:.6,eye:.36,gravity:.68,galaxy:.69,glitch:.65,candle:.76}
    wave.style.opacity=bloom?1:(options.reveal?1-ease((p-.12)/.3):1)*(opacity[options.art]??.75)*(1-ease((p-.81)/.19))
    if(!options.reveal||p<.43)flight=burst({home:position,origin,force:options.force??.5,c:ink,w,h,x,y,p,scale:position.scale,main,opt:options,dark,accent,density:stars/(options.quality?180:100),cleanup})
    if(p>=.16)commit()
   }catch(error){
    finish()
    throw error
   }finally{ink.restore()}
   schedule()
   frame=requestAnimationFrame(animate)
  }
  document.addEventListener('visibilitychange',finish)
  window.addEventListener('hashchange',finish)
  window.addEventListener('resize',finish)
  reduce.addEventListener('change',finish)
  frame=requestAnimationFrame(animate)
 }

 paint.dispose=dispose
 return paint
}
