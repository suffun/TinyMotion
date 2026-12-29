// Inspect only the page reveal. The live player's test() commits a theme change.
function setupTimeline(stage,player,getOptions,getDefaults){
 const orbit=stage.querySelector('.orbit'),foot=stage.querySelector('.cordFoot')
 const handle=orbit.querySelector('.handle'),test=foot.querySelector('#cordTest')
 const studio=stage.closest('#cordStudio')||stage
 const bar=document.createElement('details')
 bar.className='cordTimeline'
 bar.innerHTML=`<summary>Inspect reveal</summary>
 <div class="ctControls">
  <button type="button" class="ctPlay">Play</button>
  <input type="range" min="0" max="1000" value="0" aria-label="Reveal progress">
  <span class="ctTime"></span>
  <div class="ctModes">
   <button type="button" aria-pressed="false">Slow motion · ¼×</button>
   <button type="button" aria-pressed="false">Compare to default</button>
  </div>
 </div>`
 foot.after(bar)
 const [play,slow,compare]=bar.querySelectorAll('button')
 const slider=bar.querySelector('input'),time=bar.querySelector('.ctTime')
 const canvas=document.createElement('canvas'),edge=document.createElement('canvas')
 canvas.className='ctPreview'
 canvas.setAttribute('aria-hidden','true')
 const ctx=canvas.getContext('2d'),ink=edge.getContext('2d')
 const pressed=button=>button.getAttribute('aria-pressed')==='true'
 const toggle=button=>button.setAttribute('aria-pressed',String(!pressed(button)))
 let lens,photoBox
 let surface=orbit
 let panels=[],elapsed=0,total=1,frame=null,last=0,reverse=false
 let width,height,ratio,locked=[]
 function panel(opt){
  const id=opt.art||(opt.metal?'mercury':'ember')
  const delayed=opt.scene||id==='ferrofluid'||id==='bioluminescence'
  const duration=Math.max(1,Math.round(opt.duration*(id==='ferrofluid'?.86:delayed?.84:1)*1000))
  const art=choreography(id,width,height,photoBox?.x??width/2,photoBox?.y??height*.36,reverse,opt)
  return {art,opt,duration}
 }
 function refresh(){
  if(!bar.open||!canvas.isConnected)return
  const current=getOptions()
  if(!current||!surface.clientWidth||!surface.clientHeight)return
  const split=pressed(compare)
  width=surface.clientWidth/(split?2:1)
  height=surface.clientHeight
  ratio=Math.min(devicePixelRatio||1,2)
  canvas.width=Math.round(surface.clientWidth*ratio)
  canvas.height=edge.height=Math.round(height*ratio)
  edge.width=Math.ceil(width*ratio)
  ctx.scale(ratio,ratio)
  ink.scale(ratio,ratio)
  photoBox=null
  if(surface!==orbit){
   const picture=surface.querySelector('.cbPhoto').getBoundingClientRect(),pos=handle.getBoundingClientRect()
   const fit=Math.min(width/picture.width,height/picture.height)
   const w=picture.width*fit,h=picture.height*fit,left=(width-w)/2,top=(height-h)/2
   photoBox={w,h,left,top,x:left+(pos.left+pos.width/2-picture.left)*fit,y:top+(pos.top+pos.height/2-picture.top)*fit}
  }
  panels=[panel(current)]
  if(split)panels.push(panel(getDefaults()))
  total=Math.max(...panels.map(p=>p.duration))
  elapsed=Math.min(total,elapsed)
  draw()
 }
 function page(opt,dark,t=0,id){
  ctx.fillStyle=dark?opt.night:opt.light
  ctx.fillRect(0,0,width,height)
  const photo=surface.imageForTheme?.(dark)||stage.querySelector('.cbPhoto img')
  if(photo&&photoBox){
   const {w,h,left,top,x,y}=photoBox
   const scale=Math.max(w/photo.naturalWidth,h/photo.naturalHeight)
   let image=null
   if(t>0&&!opt.quality&&['water','bubble','mirror','prism','bioluminescence'].includes(id)){
    try{
     if(lens===undefined)lens=glassPreview()
     image=lens?.sample(photo,Math.ceil(w*ratio),Math.ceil(h*ratio),(x-left)/w,(y-top)/h,t,['bubble','mirror','prism'].includes(id))
    }catch{lens?.dispose();lens=null}
   }
   if(image)ctx.drawImage(image,left,top,w,h)
   else ctx.drawImage(photo,(photo.naturalWidth-w/scale)/2,0,w/scale,h/scale,left,top,w,h)
   if(!surface.imageForTheme(false)||!surface.imageForTheme(true)){
    ctx.fillStyle=dark?'#08091099':'#ffffff42';ctx.fillRect(left,top,w,h)
   }
   const disk=orbit.querySelector('.disk'),box=orbit.getBoundingClientRect(),picture=orbit.parentElement.getBoundingClientRect()
   ctx.drawImage(disk,left+(box.x-picture.x)*w/picture.width,top+(box.y-picture.y)*h/picture.height,box.width*w/picture.width,box.height*h/picture.height)
   return
  }
  ctx.fillStyle=dark?'#fff':'#181820'
  if(dark){
   for(let i=1;i<=opt.stars;i++){
    ctx.globalAlpha=.25+i%6*.1
    ctx.fillRect(i*137.57%width,i*i*17.37%height,1.5,1.5)
   }
   ctx.globalAlpha=1
  }
  // Keep the actual handle fixed while comparing just the page reveal.
  const disk=orbit.querySelector('.disk')
  const k=Math.min(height/disk.height,width*1.45/disk.width)
  if(disk.width>1)ctx.drawImage(disk,(width-disk.width*k)/2,0,disk.width*k,disk.height*k)
  const x=width/2
  ctx.textAlign='center'
  ctx.font='500 '+Math.min(40,width*.118)+'px Geist, sans-serif'
  ctx.fillText(dark?'Dark mode':'Light mode',x,height*.79)
 }
 function draw(){
  panels.forEach(({art,opt,duration},i)=>{
   const t=Math.min(1,elapsed/duration)
   ctx.save()
   ctx.translate(i*width,0)
   ctx.beginPath()
   ctx.rect(0,0,width,height)
   ctx.clip()
   page(opt,t===1?!reverse:reverse)
   if(t>0&&t<1){
    // Match the linear interpolation between the reveal's clip-path keyframes.
    const tick=t*(art.frames.length-1),k=Math.floor(tick),f=tick-k
    ctx.save()
    ctx.beginPath()
    art.frames[k].forEach((row,n)=>{
     row.forEach(([x,y],j)=>{
      const [a,b]=art.frames[k+1][n][j]
      ctx[j?'lineTo':'moveTo'](x+(a-x)*f,y+(b-y)*f)
     })
     ctx.closePath()
    })
    ctx.clip()
    page(opt,!reverse,t,art.id)
    ctx.restore()
    ink.save()
    art.paint(ink,t)
    ink.restore()
    ctx.drawImage(edge,0,0,edge.width/ratio,edge.height/ratio)
   }
   if(panels.length===2){
    ctx.fillStyle='#17171ce6'
    ctx.fillRect(0,0,width,30)
    ctx.fillStyle='#fff'
    ctx.font='500 12px Geist, sans-serif'
    ctx.fillText((i?'Default':'Current')+' · '+(duration/1000).toFixed(2)+'s',width/2,20)
   }
   ctx.restore()
  })
  studio.style.setProperty('--mixTime',(elapsed/total*100)+'%')
  slider.value=Math.round(elapsed/total*1000)
  slider.style.setProperty('--level',slider.value/10+'%')
  time.textContent=(elapsed/1000).toFixed(2)+' / '+(total/1000).toFixed(2)+'s'
  slider.setAttribute('aria-valuetext',time.textContent)
 }
 function pause(){
  cancelAnimationFrame(frame)
  frame=null
  play.textContent='Play'
 }
 function advance(now){
  elapsed=Math.min(total,elapsed+Math.max(0,now-last)*(pressed(slow) ? .25 : 1))
  last=now
  draw()
  if(elapsed>=total){
   pause()
   if(bar.dataset.autoplay)bar.open=false
  }
  else frame=requestAnimationFrame(advance)
 }
 play.onclick=()=>{
  if(frame!==null)return pause()
  refresh()
  if(elapsed>=total)elapsed=0
  play.textContent='Pause'
  last=performance.now()
  frame=requestAnimationFrame(advance)
 }
 slider.oninput=()=>{
  pause()
  elapsed=total*slider.value/1000
  draw()
 }
 slow.onclick=()=>toggle(slow)
 compare.onclick=()=>{toggle(compare);refresh()}
 const resize=new ResizeObserver(refresh)
 function close(){
  delete bar.dataset.autoplay
  pause()
  resize.disconnect()
  lens?.dispose();lens=undefined
  canvas.remove()
  canvas.width=edge.width=0
  panels=[]
  for(const node of locked)node.inert=false
  locked=[]
  bar.open=false
 }
 for(const type of ["pointerdown","keydown"])bar.addEventListener(type,()=>delete bar.dataset.autoplay)
 bar.ontoggle=()=>{
  if(!bar.open)return close()
  reverse=handle.getAttribute('aria-checked')==='true'
  elapsed=0
  locked=[handle,test,stage.querySelector('.cbGrip')].filter(node=>node&&!node.inert)
  for(const node of locked)node.inert=true
  surface=stage.querySelector('.cbFrame')||orbit
  surface.append(canvas)
  resize.observe(surface)
  requestAnimationFrame(()=>requestAnimationFrame(refresh))
 }
 let redraw=0
 function edited(event){
  if(bar.open&&!stage.contains(event.target)&&!redraw)redraw=requestAnimationFrame(()=>{redraw=0;refresh()})
 }
 const events=['input','change','click']
 for(const type of events)studio.addEventListener(type,edited)
 window.addEventListener('hashchange',close)
 return ()=>{
  bar.ontoggle=null
  close()
  bar.remove()
  for(const type of events)studio.removeEventListener(type,edited)
  window.removeEventListener('hashchange',close)
 }
}
