// The editor owns the animation clock. Only composite its live layers while recording.
function setupCapture({stage,studio,player,fields,current}){
 const orbit=stage.querySelector('.orbit'),sky=orbit.querySelector('.sky'),disk=orbit.querySelector('.disk')
 const meter=studio.querySelector('#cordRate')
 const panel=document.createElement('details')
 panel.className='cordCapture'
 panel.innerHTML=`<summary>Record &amp; performance</summary>
 <div class="ccActions">
  <button type="button">Record demo</button>
  <a hidden>Download WebM ↓</a>
  <span role="status"></span>
 </div>
 <dl>
  <div><dt>React component</dt><dd>—</dd></div>
  <div><dt>Last render</dt><dd>—</dd></div>
  <div><dt>Canvas pixels</dt><dd>—</dd></div>
 </dl>`
 const peers=stage.querySelectorAll('details')
 stage.append(panel)
 const button=panel.querySelector('button'),download=panel.querySelector('a'),status=panel.querySelector('span')
 const [size,rate,pixels]=panel.querySelectorAll('dd')
 const canvas=document.createElement('canvas')
 const mime=canvas.captureStream&&window.MediaRecorder&&
  ['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported?.(type))
 button.disabled=!mime
 status.textContent=mime?'5 s · Silent WebM · Local only':'WebM recording is unavailable in this browser.'

 // Read actual player samples, including its adaptive flag, even when the editor sleeps.
 function measure(){
  rate.textContent=meter?.textContent||'—'
  pixels.textContent=disk.width+' × '+disk.height
 }
 const samples=new MutationObserver(measure)
 let pending
 function updateSize(){
  if(!panel.open)return
  clearTimeout(pending)
  pending=setTimeout(()=>{
   const {options}=current()
   if(options)size.textContent=new Blob([cordPackage(options,'react')]).size.toLocaleString()+' B'
  },120)
 }
 fields.push(updateSize)
 studio.addEventListener('input',updateSize)
 for(const peer of peers)peer.addEventListener('toggle',()=>{if(peer.open)panel.open=false})
 panel.addEventListener('toggle',()=>{
  if(panel.open){
   for(const peer of peers)peer.open=false
   if(meter)samples.observe(meter,{childList:true,characterData:true,subtree:true})
   samples.observe(disk,{attributes:true,attributeFilter:['width','height']})
   measure();updateSize()
   player.nudge()
  }else{
   samples.disconnect()
   clearTimeout(pending)
   stop()
  }
 })

 // The page reveal is a browser pseudo-element. Recreate its moving
 // clipping path in recording coordinates and composite the live ink layers.
 const previous=document.createElement('canvas')
 function compose(ctx,surface){
  const box=surface.getBoundingClientRect(),cord=orbit.getBoundingClientRect()
  if(!box.width||!box.height||!disk.width||!disk.height)return false
  const {width,height}=canvas
  const scale=Math.min(width/box.width,height/box.height)
  const edge=document.querySelector('canvas[data-tm-edge]')
  const layers=document.querySelectorAll('canvas[data-cord-wave],canvas[data-fluid-wave]')
  const frames=edge?.revealFrames
  const offsetX=(width-box.width*scale)/2-box.left*scale,offsetY=(height-box.height*scale)/2-box.top*scale
  ctx.save()
  if(frames){
   ctx.drawImage(previous,0,0)
   const tick=Math.max(0,Math.min(frames.length-1.0001,(edge.revealProgress||0)*(frames.length-1)))
   const i=Math.floor(tick),f=tick-i
   ctx.beginPath()
   frames[i].forEach((row,k)=>{
    row.forEach(([x,y],j)=>{
     const [u,v]=frames[i+1][k][j]
     const a=offsetX+(x+(u-x)*f)*scale,b=offsetY+(y+(v-y)*f)*scale
     if(j)ctx.lineTo(a,b);else ctx.moveTo(a,b)
    })
    ctx.closePath()
   })
   ctx.clip()
  }
  const opt=current().options
  const dark=orbit.querySelector('.handle').getAttribute('aria-checked')==='true'
  ctx.fillStyle=dark?opt.night:opt.light
  ctx.fillRect(0,0,width,height)
  ctx.save()
  ctx.translate((width-box.width*scale)/2,(height-box.height*scale)/2)
  ctx.scale(scale,scale)
  if(surface===orbit)ctx.drawImage(sky,0,0,box.width,box.height)
  else{
   const img=surface.querySelector('img')
   if(img?.naturalWidth){
    const fit=Math.max(box.width/img.naturalWidth,box.height/img.naturalHeight)
    const w=box.width/fit,h=box.height/fit
    ctx.drawImage(img,(img.naturalWidth-w)/2,0,w,h,0,0,box.width,box.height)
   }
  }
  ctx.save()
  ctx.filter=disk.style.filter||'none'
  ctx.drawImage(disk,cord.left-box.left,cord.top-box.top,cord.width,cord.height)
  ctx.restore()
  if(surface===orbit){
   ctx.fillStyle=orbit.style.color
   ctx.textAlign='center'
   ctx.textBaseline='middle'
   for(const label of orbit.querySelectorAll('.phase,h1')){
    const bounds=label.getBoundingClientRect(),style=getComputedStyle(label)
    if(!bounds.height)continue
    ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
    ctx.letterSpacing=style.letterSpacing
    const text=label.matches('.phase')?label.textContent.toUpperCase():label.textContent
    ctx.fillText(text,box.width/2,bounds.top-box.top+bounds.height/2,box.width*.94)
   }
  }
  ctx.restore()
  ctx.restore()
  if(!edge)previous.getContext('2d').drawImage(canvas,0,0)
  ctx.save()
  ctx.beginPath();ctx.rect(offsetX+box.left*scale,offsetY+box.top*scale,box.width*scale,box.height*scale);ctx.clip()
  for(const layer of [edge,...layers]){
   if(!layer?.width||!layer.height)continue
   const r=layer.getBoundingClientRect()
   ctx.globalAlpha=Number(layer.style.opacity||1)
   ctx.drawImage(layer,offsetX+r.left*scale,offsetY+r.top*scale,r.width*scale,r.height*scale)
  }
  ctx.restore()
  return true
 }

 let session,url
 function discard(){
  if(url)URL.revokeObjectURL(url)
  url=null
  download.hidden=true
  download.removeAttribute('href')
 }
 function stop(failed=false){
  if(!session)return
  const {recorder,stream,frame,timer}=session
  session.failed ||= failed
  if(session.stopping)return
  session.stopping=true
  cancelAnimationFrame(frame)
  clearTimeout(timer)
  button.disabled=true
  button.textContent='Finishing…'
  if(recorder.state!=='inactive')recorder.stop()
  stream.getTracks().forEach(track=>track.stop())
 }
 function record(){
  const surface=orbit.closest('.cbPhoto')||orbit
  const {width,height}=surface.getBoundingClientRect()
  if(!width||!height)throw Error()
  const scale=Math.min(devicePixelRatio||1,2,1280/Math.max(width,height))
  canvas.width=Math.max(2,2*Math.round(width*scale/2))
  canvas.height=Math.max(2,2*Math.round(height*scale/2))
  previous.width=canvas.width;previous.height=canvas.height
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!compose(ctx,surface))throw Error()
  const stream=canvas.captureStream(30)
  const parts=[]
  const name=current().preset?.id||current().options.art||'cord'
  try{
   const recorder=new MediaRecorder(stream,{mimeType:mime})
   recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
   recorder.onerror=()=>stop(true)
   recorder.onstop=()=>{
    const {failed}=session
    stop()
    session=null
    button.disabled=false
    button.textContent='Record demo'
    if(failed||!parts.length){
     status.textContent='No video saved. Try recording again.'
     return
    }
    const video=new Blob(parts,{type:'video/webm'})
    discard()
    url=URL.createObjectURL(video)
    download.href=url
    download.download='TinyMotion-'+name+'.webm'
    download.hidden=false
    status.textContent=(video.size/1024/1024).toFixed(2)+' MB · Local only'
   }
   recorder.start()
   session={recorder,stream,timer:setTimeout(()=>stop(),5000)}
  }catch(error){
   stream.getTracks().forEach(track=>track.stop())
   throw error
  }
  discard()
  button.textContent='Stop'
  const start=performance.now()
  let last=-Infinity,seconds=-1
  function draw(now){
   if(!session||session.recorder.state!=='recording')return
   if(now-last>=32){
    try{if(!compose(ctx,surface))return stop()}catch{return stop(true)}
    last=now
    const elapsed=Math.floor((now-start)/1000)
    if(elapsed!==seconds){
     seconds=elapsed
     status.textContent='Recording · '+seconds+' / 5 s'
    }
   }
   session.frame=requestAnimationFrame(draw)
  }
  draw(start)
  player.test()
 }
 button.onclick=()=>{
  if(session)return stop()
  if(document.querySelector('[data-tm-edge],[data-cord-wave],[data-fluid-wave],style[data-tm-sheet]')){
   status.textContent='Let the current pull finish before recording.'
   return
  }
  try{record()}catch{
   stop(true)
   status.textContent='Could not record this preview. Try again.'
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('hashchange',()=>stop())
 window.addEventListener('pagehide',()=>{stop(true);discard()})
}
