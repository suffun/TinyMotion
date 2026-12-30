// A pocket version of the landscape doubles as the real theme control.
function lakeDial(night){
 const palette=night?['#1f2c6f','#6372bc','#374895','#142356']:['#8bc4fa','#e6f4ff','#749ae3','#355ab3']
 return `<svg viewBox="0 0 160 80" preserveAspectRatio="none" aria-hidden="true">
 <path fill="${palette[0]}" d="M0 0H160V80H0z"/>
 ${night?'<path fill="#fff8da" d="M34 13l1.5 5L40 20l-4.5 1.5L34 27l-1.5-5.5L28 20l4.5-2zM68 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM52 28l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>':'<path fill="#fff" d="M91 29q3-6 10-5c3-12 20-12 22 0q8-2 11 5z"/>'}
 <path fill="${palette[1]}" d="M0 62L30 36l13 10 23-20 17 18 16-7 16 9 18-13 27 27V80H0Z"/>
 <path fill="${palette[2]}" d="M0 43q31 1 71 16t89-15v36H0Z"/>
 <path fill="${palette[3]}" d="M0 61q30-10 77 3t83-10v26H0Z"/>
 <g class="orb">${night?'<circle cx="120" cy="40" r="33" fill="#fffbe7"/><g fill="#e5dfce"><circle cx="109" cy="30" r="6"/><circle cx="129" cy="54" r="5"/><circle cx="112" cy="49" r="3"/></g>':'<circle cx="40" cy="40" r="34" fill="#fff4bb"/><circle cx="40" cy="40" r="28" fill="#ffbb38"/>'}
 </g></svg>`
}
function setupLake(commit){
 const section=$('.hero'),scene=$('.almanac'),panes=[...scene.children]
 const ripples=[]
 const skyCanvas=document.createElement('canvas')
 scene.prepend(skyCanvas)
 let distance=0,storyTime=null
 let phase=0,flight=0,drag=null,shots=[],lastSky=-Infinity,lastLife=-Infinity
 const terrain=Array.from({length:3},()=>document.createElement('canvas'))
 const ready=new Set()
 const lean=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4
 let crop=0,pixelRatio=0,delay=0,cost=lean?6:2,activeUntil=0
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const palettes=[
  ['#faf9f3','#d1e2f5','#fffdf2','#adc8eb','#729cd8','#426ab2','#20478b','#0e2358','#e6f0fa','#6e9fe0'],
  ['#f8d0b1','#ee9988','#ffe195','#c16b76','#8c506f','#593865','#3c2c59','#201c42','#ffb68a','#904f72'],
  ['#101838','#334d92','#7585be','#4b5f9b','#293e79','#192c5e','#0e1e44','#060e29','#6778ae','#111f53']
 ]
 function mix(a,b,t){
  const rgb=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t))
  return 'rgb('+rgb.join(',')+')'
 }
 function tone(a,b,d){return phase<.5?mix(a,b,2*phase):mix(b,d,2*phase-1)}

 let paused=false
 const pause=document.createElement('button')
 pause.id='stillWater';pause.type='button'
 scene.after(pause)
 pause.onclick=()=>{paused=!paused;resume()}
 let night,visible=false,tick=0,dx=0,dy=0,tx=0,ty=0,W,H,S,shore,seed,clock=0,last=0
 let c,ink,orbX,orbHeight
 // Reuse a single soft lantern sprite for both banks.
 const spark=document.createElement('canvas')
 spark.width=spark.height=40
 const light=spark.getContext('2d',{willReadFrequently:true}),halo=light.createRadialGradient(20,20,0,20,20,20)
 halo.addColorStop(0,'#fffde0');halo.addColorStop(.12,'#fff8aa')
 halo.addColorStop(.23,'#ffda605e');halo.addColorStop(1,'#ffc94000')
 light.fillStyle=halo;light.fillRect(0,0,40,40)
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function pen(i){
  c=panes[i].getContext('2d',{willReadFrequently:true})
  c.setTransform(panes[i].width/W,0,0,panes[i].height/H,0,0)
  const top=i===1?Math.max(0,shore-.4*S-4):0
  c.clearRect(0,top,W,H-top)
 }
 function poly(color,pts){
  c.fillStyle=color;c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.closePath();c.fill()
 }
 function dot(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function line(x,y,a,b,col,w=1){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 function pine(x,y,h,col,bend){
  const width=h*(.09+.07*rnd())
  c.save();c.translate(x,y);c.rotate(bend)
  poly(col,[[-h*.009,0],[0,-h],[h*.009,0]])
  c.beginPath()
  for(let j=0;j<35;j++){
   const f=(j+1)/40,side=j%2?1:-1
   const u=width*(.08+f)*(.55+rnd()*.7)*side,v=h*(f-1)
   c.moveTo(0,v-h*.04)
   for(let k=1;k<7;k++)c.lineTo(u*k/6,v+h*(.065*k/6-rnd()*.032))
   c.lineTo(u*1.17,v+h*.08)
   for(let k=6;k>=0;k--)c.lineTo(u*k/6,v+h*(.044+.026*k/6+rnd()*.053))
  }
  c.fillStyle=col;c.fill();c.restore()
 }
 function ridge(nodes,col,rough,snow,trees){
  const pts=[]
  function split(a,b){
   if(b[0]-a[0]<2){pts.push(a);return}
   const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2+(rnd()-.5)*rough*Math.pow(b[0]-a[0],.77)]
   split(a,mid);split(mid,b)
  }
  const anchors=nodes.map(([x,y])=>[x*W,shore-y*S])
  for(let i=1;i<anchors.length;i++)split(anchors[i-1],anchors[i])
  pts.push(anchors.at(-1))
  poly(col,[...pts,[W,shore+1],[0,shore+1]])
  if(snow){
   c.save();c.clip()
   for(let i=1;i<anchors.length-1;i++){
    const [x,y]=anchors[i]
    if(y>=anchors[i-1][1]||y>=anchors[i+1][1])continue
    for(let j=0;j<52;j++){
     const left=rnd(),a=x-left*W*.074,b=y+left*S*.071
     const d=S*(.022+rnd()*.105)
     poly(snow,[[x+2,y-4],[a,b-10],[a-d*(.35+rnd()),b+d],[a+4,b+3]])
    }
   }
   c.restore()
  }
  if(trees)for(const [x,y] of pts){
   const h=trees*S*(.25+.8*rnd())
   if(rnd()<.57)poly(col,[[x-h*.2,y+3],[x,y-h],[x+h*.2,y+4]])
  }
 }
 // Cache the detailed ink work separately so only the light and water
 // need to move while the visitor scrubs through dusk.
 function landscape(index){
  const layer=terrain[index]
  if(ready.has(index))return layer
  const d=layer.height/(H-crop)
  c=layer.getContext('2d',{willReadFrequently:true})
  c.setTransform(layer.width/W,0,0,d,0,-crop*d)
  c.clearRect(0,crop,W,H-crop)
  ink=palettes[index]
  seed=842
  ridge([[0,.36],[.12,.225],[.185,.272],[.24,.2],[.28,.228],[.375,.124],[.406,.17],[.46,.11],[.52,.19],[.57,.145],[.6,.159],[.68,.084],[.77,.14],[.83,.24],[.89,.204],[1,.37]],ink[1],.43,ink[2])
  ridge([[0,.21],[.094,.31],[.21,.153],[.26,.176],[.33,.108],[.39,.125],[.47,.043],[.59,.128],[.63,.095],[.7,.061],[.77,.12],[.8,.1],[.91,.29],[1,.19]],ink[3],.38,ink[1])
  ridge([[0,.335],[.15,.17],[.22,.134],[.33,.082],[.43,.067],[.55,.017],[.68,.055],[.77,.072],[.89,.145],[1,.26]],ink[4],.22,null,.009)
  ridge([[0,.16],[.14,.136],[.24,.073],[.39,.03],[.476,0],[.56,0],[.63,.024],[.725,.04],[.84,.108],[1,.183]],ink[5],.14,null,.014)
  const lake=c.createLinearGradient(0,shore,0,H)
  lake.addColorStop(0,ink[8]);lake.addColorStop(1,ink[9])
  c.fillStyle=lake;c.fillRect(0,shore,W,H-shore)
  // Snapshot the ridge once into the display pane before composing it.
  // Sampling the destination itself can force a full copy for every row.
  const mirror=panes[0],scratch=mirror.getContext('2d',{willReadFrequently:true})
  scratch.setTransform(1,0,0,1,0,0)
  scratch.clearRect(0,0,layer.width,layer.height)
  scratch.drawImage(layer,0,0)
  c.globalAlpha=.33
  for(let y=1;y<H-shore;y+=2){
   const z=(rnd()-.5)*(.8+y*.24)
   c.drawImage(mirror,0,(shore-y-crop)*d,layer.width,1.8*d,z,shore+y,W,2)
  }
  c.globalAlpha=1
  for(let i=0;i<W*1.4;i++){
   const x=rnd()*W,y=rnd()*(H-shore)
   line(x,shore+y,x+2+rnd()*(5+y*.16),shore+y,rnd()>.5?'#ffffff55':'#27417127',rnd()+.25)
  }
  ready.add(index)
  return layer
 }
 // Render the two other times of day away from the input thread. The first
 // frame and any cache miss still use the exact same synchronous drawing code.
 let terrainJob
 function warmTerrain(){
  terrainJob?.terminate()
  if(!window.Worker||!window.OffscreenCanvas||navigator.connection?.saveData)return
  const missing=[0,1,2].filter(i=>!ready.has(i))
  if(!missing.length)return
  const program=`
   onmessage=({data:{W,H,S,crop,shore,width,height,palettes,missing}})=>{
    let c,ink,seed
    const rnd=${rnd},ready=new Set(),terrain=[],panes=[new OffscreenCanvas(width,height)]
    ${poly}
    ${line}
    ${ridge}
    ${landscape}
    for(const index of missing){
     terrain[index]=new OffscreenCanvas(width,height)
     const bitmap=landscape(index).transferToImageBitmap()
     postMessage({index,bitmap},[bitmap])
    }
    close()
   }`
  const url=URL.createObjectURL(new Blob([program],{type:'text/javascript'}))
  try{
   const job=terrainJob=new Worker(url)
   job.onmessage=({data:{index,bitmap}})=>{
    if(job===terrainJob&&!ready.has(index)){
     terrain[index].getContext('2d',{willReadFrequently:true}).drawImage(bitmap,0,0)
     ready.add(index)
    }
    bitmap.close()
   }
   job.onerror=()=>job.terminate()
   job.postMessage({W,H,S,crop,shore,width:terrain[0].width,height:terrain[0].height,palettes,missing})
  }catch{terrainJob?.terminate()}finally{URL.revokeObjectURL(url)}
 }
 function size(layer,width,height){
  const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height))
  if(layer.width!==w)layer.width=w
  if(layer.height!==h)layer.height=h
 }
 function paint(){
  const w=panes[0].clientWidth,h=panes[0].clientHeight
  if(!w||!h)return
  const ratio=Math.min(devicePixelRatio||1,lean?1.3:1.75,Math.sqrt((lean?880000:1500000)/(w*h)))
  if(W===w&&H===h&&pixelRatio===ratio)return
  W=w;H=h;pixelRatio=ratio
  night=document.documentElement.classList.contains('dark')
  shore=.79*H;S=Math.min(H,W*.82)
  // Only resize backing stores on a real geometry change. Cached ridges
  // omit the empty sky and retain the same buffers across palette changes.
  crop=Math.max(0,Math.floor(shore-.52*S))
  const detail=Math.min(ratio,1.2),air=Math.min(ratio,1.25,1360/W)
  for(const layer of terrain)size(layer,W*detail,(H-crop)*detail)
  ready.clear()
  size(panes[0],W*detail,H*detail)
  size(panes[1],W*Math.min(1.35,ratio),H*Math.min(1.35,ratio))
  size(panes[2],W*ratio,H*ratio)
  size(skyCanvas,W*air,H*air)
  foreground()
  if(!paused&&!reduced.matches)parallax()
  present(drag||flight?phase:storyTime??+night)
  warmTerrain()
 }
 function foreground(){
  seed=745
  ink=palettes[0]
  panes[2].style.filter=night?"brightness(.56)":"none"
  pen(2)
  for(let side=0;side<2;side++){
   c.save()
   if(side){c.translate(W,0);c.scale(-1,1)}
   const span=W*(side?.315:.388)
   const y=shore+S*(side?.086:.051)
   const edge=[]
   for(let x=0;x<span;x+=2){
    const f=1-x/span,h=S*(.29*f*f+.01*f*Math.sin(22*f)+rnd()*.011)
    edge.push([x,y-h])
    if(rnd()<.44)pine(x,y-h+4,(.014+f*.094*rnd())*S,ink[6],(rnd()-.5)*.1)
   }
   poly(ink[6],[...edge,[span,y],[0,y+6]])
   for(let i=0;i<135;i++){
    const x=rnd()*span
    line(x,y+rnd()*S*.027,x+S*.032,y+rnd()*S*.02,ink[6]+'54',.55)
   }
   const bank=[]
   for(let x=0;x<W*.3;x+=3){
    const f=1-x/(W*.3),base=H-S*(.385*f*f-.028+.018*Math.sin(f*8))
    bank.push([x,base])
    if(rnd()<.23)pine(x,base+8,S*(.035+f*rnd()*.18),ink[7],(rnd()-.5)*.13)
   }
   poly(ink[7],[...bank,[W*.31,H],[0,H]])
   for(const [x,h] of [[.046,.54],[.082,.32],[.125,.41],[.173,.21]])pine(W*x,H-S*.03,S*h*(side?1:.93),ink[7],x-.075)
   c.restore()
  }
 }
 function syncTheme(){
  const dark=document.documentElement.classList.contains('dark')
  if(night===dark)return
  night=dark
  panes[2].style.filter=night?"brightness(.56)":"none"
  present(drag||flight?phase:storyTime??+night)
 }
 function present(value){
  phase=value
  if(!W||!H)return
  const start=performance.now()
  const idx=phase<.5?0:1,f=phase*2-idx
  const first=f<1?landscape(idx):null,second=f>0?landscape(idx+1):null
  pen(0)
  if(first)c.drawImage(first,0,crop,W,H-crop)
  if(second){
   c.globalAlpha=f
   c.drawImage(second,0,crop,W,H-crop)
   c.globalAlpha=1
  }
  ink=palettes[Math.round(phase*2)]
  if(phase!==Number(night)){
   section.dataset.evening=phase>.68?'late':'early'
   section.style.setProperty('--hero-ink',phase>.68?mix('#fff3db','#8c9bff',(phase-.68)/.32):mix('#2432a8','#451c38',clamp(phase*2)))
   const orb=theme.querySelector('.orb')
   if(orb)orb.setAttribute('transform','translate('+80*(phase-Number(night))+' 0)')
   const paths=theme.querySelectorAll('svg>path')
   if(paths.length===5){
    paths[0].style.fill=tone('#8bc4fa','#ffb484','#1f2c6f')
    paths[1].style.opacity=Math.abs(phase*2-1)
    paths[2].style.fill=tone('#e6f4ff','#ffdcc2','#6372bc')
    paths[3].style.fill=tone('#749ae3','#c97978','#374895')
    paths[4].style.fill=tone('#355ab3','#62375c','#142356')
   }
  }else{
   delete section.dataset.evening
   section.style.removeProperty('--hero-ink')
   theme.querySelector('.orb')?.removeAttribute('transform')
   theme.querySelectorAll('svg>path').forEach(path=>path.removeAttribute('style'))
  }
  if(theme.parentElement.id==='dial'){
   const disc=theme.querySelector('.orb')
   if(disc){
    const circles=disc.querySelectorAll('circle'),lum=smooth((phase-.4)/.32)
    circles[0].style.fill=mix('#fff4bb','#fffbe7',lum)
    if(night)disc.querySelector('g').style.opacity=lum
    else circles[1].style.opacity=1-lum
   }
  }
  panes[2].style.filter=phase>0?"brightness("+(1-.44*smooth(phase))+")":"none"
  sky();drawLife()
  measure(start)
 }
 function drawLife(){
  lastLife=clock
  pen(1)
  // The path of light follows the actual disc, thinning as it sets.
  const t=clock*.001,moon=phase>.57,water=H-shore
  const strength=smooth((orbHeight-.18)/.68)
  if(strength>0){
   const count=Math.min(88,Math.ceil(water*.68))
   c.save()
   c.strokeStyle=moon?'#fff8d9':'#fff3bc'
   c.lineCap='round'
   for(let i=0;i<count;i++){
    const u=(i+.5)/count,f=u*(.55+.45*u),y=shore+f*water
    const wave=.72*Math.sin(13*i+t*(1.2+f))+.28*Math.sin(i*.43-t*2.4+f*5),spread=S*(.028+.11*f)
    const x=orbX+spread*(.65*Math.sin(43*i)+.15*wave)
    const width=S*(.004+.019*(1-f)+.008*wave)
    c.globalAlpha=strength*(.48+.32*Math.cos(i*7+t*1.8))*(1-.55*f)
    c.lineWidth=.75+f*1.4
    c.beginPath();c.moveTo(x-width,y);c.lineTo(x+width,y);c.stroke()
   }
   c.restore()
  }
  const twilight=smooth((phase-.32)/.26)*(1-.55*smooth((phase-.76)/.24))
  if(twilight){
   const count=Math.min(36,Math.ceil(W/33))
   for(let i=0;i<count;i++){
    const u=(i*.618)%1,side=i%2
    const x=W*(side?.67+.19*u:.16+.21*u)+S*.017*Math.sin(i*7+t*.51)
    const y=shore+S*(.062-.19*((i*.371)%1)+.019*Math.sin(i*3+t*.83))
    const pulse=.5+.5*Math.sin(11*i+t*(1.15+(i%5)*.19))
    const r=(5+5*pulse)*Math.min(1.25,.7+S/1500)
    c.globalAlpha=twilight*(.09+.91*pulse*pulse)
    c.drawImage(spark,x-r,y-r,r*2,r*2)
   }
   c.globalAlpha=1
  }
  // A red lateen sail and its reflection.
  const x=W*(.524+.10*Math.sin(distance*1.8)+.033*Math.sin(t*.2)),y=shore+(H-shore)*.51
  c.save();c.translate(x,y);c.scale(S/730,S/730)
  for(let i=0;i<17;i++){
   const u=Math.sin(i*3+t*2)*3
   line(-20+i+u,5+i*1.65,17-i+u,5+i*1.65,i<3?ink[7]:'#ea674985',1)
  }
  c.rotate(Math.sin(t*1.4)*.034)
  line(-2,-66,-2,0,ink[7],1.2)
  poly('#fa5934',[[-4,-64],[-4,-7],[-33,-9],[-21,-21],[-10,-43]])
  poly('#b83030',[[-4,-64],[-4,-7],[-10,-8]])
  poly('#fff8da',[[0,-52],[21,-10],[0,-7]])
  poly(ink[7],[[-29,-4],[26,-5],[19,1],[-20,1]])
  dot(1,-5,2,night?'#ffce6a':ink[7])
  c.restore()
  for(let i=0;i<8;i++){
   const k=i-3,x=W*(.228+.016*k)+Math.sin(t*.17)*S*.032,y=shore-S*(.315-.014*Math.abs(k)+.008*Math.sin(5*i+t*.6))
   const s=S*.009*(1+.32*Math.cos(i*3)),a=s*(.39+.38*Math.sin(t*2.5+7*i))
   c.strokeStyle=night?'#cad9fb':ink[6];c.lineWidth=Math.max(.9,s*.19);c.beginPath();c.moveTo(x-s,y-a)
   c.quadraticCurveTo(x-s*.45,y-a,x,y);c.quadraticCurveTo(x+s*.55,y-a,x+s,y-a);c.stroke()
  }
  for(const ripple of ripples){
   const age=(clock-ripple.birth)/1800
   if(age>1)continue
   for(let j=0;j<3;j++){
    const r=(age-j*.095)*S*.15
    if(r<=0)continue
    c.beginPath();c.ellipse(ripple.x,ripple.y,r,r*.16,0,0,2*Math.PI)
    c.strokeStyle='rgba(255,255,255,'+(.8*(1-age)**2)+')';c.lineWidth=1.5;c.stroke()
   }
  }
  for(let i=0;i<36;i++){
   const x=W*(.3+.4*((i*.618)%1)),y=shore+(.03+(i*.317)%1*.17)*H
   line(x,y,x+6+4*Math.sin(t+i),y,'rgba(255,255,255,'+(.35+.32*Math.sin(t*1.5+i))+')',1)
  }
 }
 // Keep the disc and its reflection registered. The mountains and
 // foreground move at different depths within the canvas overscan.
 const zoom=[0,.055,.026,.105,.062,.014]
 const pan=[0,-.72,.52,-.32,.83,0]
 let push=0,drift=0
 panes[0].style.transformOrigin=panes[2].style.transformOrigin='50% 79%'
 function camera(progress){
  const i=Math.min(4,Math.floor(progress)),u=smooth(progress-i)
  push=zoom[i]+(zoom[i+1]-zoom[i])*u
  drift=pan[i]+(pan[i+1]-pan[i])*u
  scene.style.transform='scale('+(1+push)+')'
  if(W)parallax()
 }
 function parallax(){
  const depth=.58*dx+.42*drift
  panes[0].style.transform='translateX('+(depth*W*.007).toFixed(2)+'px) scale('+(1+push*.27)+')'
  panes[2].style.transform='translate('+(depth*W*.017).toFixed(2)+'px,'+Math.min(0,dy*4).toFixed(2)+'px) scale('+(1+push*.93)+')'
 }
 // Adjust cadence, never resolution, in response to measured paint cost.
 function measure(start){
  cost+=.15*(Math.min(40,performance.now()-start)-cost)
 }
 function wake(){
  if(tick||paused||reduced.matches||!visible||document.hidden)return
  clearTimeout(delay)
  tick=requestAnimationFrame(loop)
 }
 function loop(t){
  tick=0
  if(!visible||document.hidden||paused||reduced.matches)return
  if(!W||!H||section.closest('[inert]')||document.querySelector('body>canvas[data-symbiote]')||flight||drag?.moved){
   delay=setTimeout(wake,160)
   return
  }
  const start=performance.now(),dt=Math.min(250,t-last)
  last=t;clock+=dt
  const moving=dx!==tx||dy!==ty
  // Rock the near treetops about their roots without repainting the forest.
  const breeze=.11*Math.sin(clock*.00074)+.045*Math.sin(clock*.0018+.7)
  panes[2].style.rotate=breeze.toFixed(3)+'deg'
  if(moving){
   dx=Math.abs(tx-dx)<.002?tx:dx+(tx-dx)*.18
   dy=Math.abs(ty-dy)<.002?ty:dy+(ty-dy)*.18
   parallax()
  }
  const active=clock<activeUntil
  const interval=active?Math.min(66,Math.max(30,cost*4)):Math.min(180,Math.max(lean?96:72,cost*12))
  if(clock-lastLife>=interval-4){
   if(clock-lastSky>=(active?60:phase>.46?180:320))sky()
   drawLife()
   measure(start)
  }
  // Pointer tracking only updates compositor transforms between water frames.
  if(moving)wake()
  else delay=setTimeout(wake,Math.max(8,interval-(clock-lastLife)-12-(performance.now()-start)))
 }
 function resume(){
  clearTimeout(delay);cancelAnimationFrame(tick);tick=0
  if(reduced.matches)panes[2].style.rotate=""
  pause.hidden=reduced.matches
  pause.title=paused?'Resume landscape animation':'Pause landscape animation'
  pause.setAttribute('aria-label',pause.title)
  pause.innerHTML=icon(paused?'play':'pause')
  if(reduced.matches){
   tx=ty=dx=dy=distance=push=drift=0
   scene.style.transform=''
   panes.forEach(el=>el.style.transform='')
   ripples.length=shots.length=0
   if(W&&H){sky();drawLife()}
   return
  }
  wake()
 }
 function aim(e){
  tx=1-2*clamp(e.clientX/innerWidth)
  ty=clamp(e.clientY/innerHeight)-1
  wake()
 }
 function center(){tx=ty=0;wake()}
 section.addEventListener('pointerup',e=>{
  if(reduced.matches||paused||!visible||!W||!e.target.closest('#hanging'))return
  const rect=panes[1].getBoundingClientRect()
  ripples.push({x:W*clamp((e.clientX-rect.left)/rect.width),y:shore+.26*(H-shore),birth:clock})
  if(ripples.length>6)ripples.shift()
  activeUntil=clock+1800
  wake()
 },{passive:true})
 section.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||paused||reduced.matches||!visible||!W||e.target.closest('a,button,input,select,textarea'))return
  aim(e)
  const rect=panes[1].getBoundingClientRect()
  const x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height
  if(y>shore&&y<=H){
   activeUntil=clock+1800
   if(phase>.89)meteor(x)
   ripples.push({x,y,birth:clock})
   if(ripples.length>6)ripples.shift()
  }
 },{passive:true})
 section.addEventListener('pointermove',e=>{
  if(e.isPrimary&&!paused&&!reduced.matches&&!drag)aim(e)
 },{passive:true})
 section.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')center()})
 section.addEventListener('pointercancel',center)
 section.addEventListener('pointerleave',center)
 // CSS fills the viewport while the user is dragging. Rebuild the terrain
 // at the final pixel density without clearing the visible layers mid-drag.
 let terrainTimer
 new ResizeObserver(([{contentRect:{width,height}}])=>{
  clearTimeout(terrainTimer)
  if(!width||!height)return
  if(!W||!H)paint()
  else terrainTimer=setTimeout(paint,100)
 }).observe(scene)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(scene)
 new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 reduced.addEventListener('change',resume)
 document.addEventListener('visibilitychange',resume)
 function sky(){
  lastSky=clock
  c=skyCanvas.getContext('2d',{willReadFrequently:true})
  c.setTransform(skyCanvas.width/W,0,0,skyCanvas.height/H,0,0)
  const sky=c.createLinearGradient(0,0,0,shore)
  sky.addColorStop(0,tone('#faf9f3','#ffc8aa','#0b1132'))
  sky.addColorStop(.32,tone('#faf9f3','#ffbfa1','#111a43'))
  sky.addColorStop(.74,tone('#ebf2fa','#ff925d','#30488b'))
  sky.addColorStop(1,tone('#ffdfb4','#ffe88c','#cf96a2'))
  c.fillStyle=sky;c.fillRect(0,0,W,H)
  const dusk=smooth((phase-.46)/.54),t=clock*.001
  // Two banks of thin cirrus drift at different depths, clear of the headline.
  c.save()
  for(let layer=0;layer<2;layer++){
   const width=W*(layer?.22:.34)
   for(let i=0;i<4;i++){
    const u=((.17+i*.33+t*(layer?.003:.0012)+layer*.28)%1.6)-.3
    const x=u*W+dx*12*(1+layer),y=shore*(.31+.088*i+.11*layer)
    const edge=clamp((Math.abs(u-.5)-.16)*5)
    c.globalAlpha=edge*(1-.9*dusk)*(.28+.2*layer)
    const haze=c.createLinearGradient(x-width/2,y,x+width/2,y)
    haze.addColorStop(0,'#fff8ec00')
    haze.addColorStop(.55,tone('#ffffff','#ffe4bc','#bbc6eb'))
    haze.addColorStop(1,'#fff8ec00')
    c.fillStyle=haze
    c.beginPath();c.moveTo(x-width/2,y)
    c.bezierCurveTo(x-width*.1,y-2,x,y-12-layer*7,x+width/2,y-3)
    c.quadraticCurveTo(x+.07*width,y+3,x-width/2,y);c.fill()
   }
  }
  c.restore()
  seed=1024
  if(dusk>0){
   c.globalAlpha=dusk
   for(let i=0;i<Math.round(W*.17);i++){
    const x=W*rnd(),y=shore*rnd()
    dot(x,y,rnd()*.95,'#fffde3aa')
   }
   for(let i=0;i<13;i++){
    const x=W*rnd(),y=shore*rnd()
    c.globalAlpha=dusk*(.7+.3*Math.sin(i+t))
    line(x-2,y,x+2,y,'#fffce699');line(x,y-3,x,y+3,'#fffce699')
   }
   c.globalAlpha=1
   const pulse=shots.reduce((n,s)=>Math.max(n,Math.sin(Math.PI*clamp((clock-s.born)/3300))),0)
   c.save()
   c.globalCompositeOperation='screen'
   // Each filament follows a slowly folding magnetic curtain.
   const strands=Math.min(lean?172:280,Math.ceil(skyCanvas.width/4))
   for(let j=0;j<2;j++){
    const g=c.createLinearGradient(0,-S*.24,0,0)
    g.addColorStop(0,'#515fff00');g.addColorStop(.53,'#7675ff49')
    g.addColorStop(.93,j?'#748affad':'#3fffdcb8');g.addColorStop(1,'#53ffcb00')
    c.fillStyle=g
    for(let i=0;i<strands;i++){
     const u=i/strands,x=W*u
     const a=Math.sin(7*u+.16*t+j),b=Math.cos(15*u-.26*t+j)
     const fold=.047*a+.034*b+.009*Math.sin(u*34+a+t*.28)
     const h=.20+.085*j+fold+.025*(1-u)
     const density=.33+.36*(1+Math.sin(13*u+t*.17))+rnd()*.19
     const envelope=Math.pow(Math.abs(u*2-1),.85)
     c.globalAlpha=clamp((.38+pulse*.36)*density*dusk*(.15+envelope))
     c.save();c.translate(x,shore-S*h);c.transform(1,0,(u-.5)*.26,.75+rnd()*.23+.22*b,0,0)
     c.fillRect(0,-S*.24,W/strands+1, S*.24);c.restore()
    }
   }
   c.restore()
   for(const shot of shots){
    const u=clamp((clock-shot.born)/1350)
    if(u===0||u===1)continue
    const x=shot.x+shot.dir*S*(u-.5)*.44,y=shore-S*(.55-u*.28)
    const a=x-shot.dir*S*.15,b=y-S*.095
    const trail=c.createLinearGradient(a,b,x,y)
    trail.addColorStop(0,'#ddfeff00');trail.addColorStop(1,'#f3ffff')
    c.globalAlpha=Math.sin(u*Math.PI)*dusk
    line(a,b,x,y,trail,1.5);dot(x,y,1.8,'#ffffff')
    c.globalAlpha=1
   }
  }
  // Two winds carry thin banks of vapour. Wrap beyond both edges.
  seed=983
  c.fillStyle=tone('#ffffff','#fff1ce','#adbeff')
  for(let i=0;i<12;i++){
   const span=S*(.13+.20*rnd()),track=W+2*span
   const x=(rnd()*track+t*S*(i%2?.005:.009))%track-span
   const y=shore-S*(.135+.27*rnd())
   c.globalAlpha=(.24+.22*rnd())*(1-.81*dusk)
   c.beginPath()
   for(let k=0;k<5;k++){
    const a=x+span*(rnd()-.5),b=y+S*(rnd()-.5)*.023
    const w=span*(.18+rnd()*.31),h=S*(.002+rnd()*.007)
    c.moveTo(a-w,b)
    c.bezierCurveTo(a-w*.32,b-h,a,b-h*2,a+w,b)
    c.quadraticCurveTo(a,b+h*.6,a-w,b)
   }
   c.fill()
  }
  c.globalAlpha=1
  const rising=phase>.57
  const height=rising?smooth((phase-.57)/.43):1-smooth((phase-.32)/.25)
  const x=.746*W+(height-1)*.05*S,y=shore-S*(.033+height*.165)
  orbX=x;orbHeight=height
  const glow=c.createRadialGradient(x,y,0,x,y,.235*S)
  glow.addColorStop(0,rising?'#ffe7b65c':'#ffce7399')
  glow.addColorStop(1,'#ffbb5800')
  c.fillStyle=glow;c.globalAlpha=.28+.72*Math.sin(phase*Math.PI);c.fillRect(0,0,W,H);c.globalAlpha=1
  dot(x,y,.062*S,rising?'#fff8da':mix('#ffb43e','#fff6bc',clamp(phase*2.6)))
  if(rising)for(let i=0;i<16;i++)dot(x+(rnd()-.5)*S*.073,y+(rnd()-.5)*S*.076,S*rnd()*.007,'#eddfbe')
 }
 function meteor(x){
  shots.push({born:clock,x:x<W/2?W*.22:W*.78,dir:x<W/2?1:-1})
  if(shots.length>4)shots.shift()
 }
 // Only commit the actual site theme on release. Scrubbing never writes
 // partial states to storage or changes other open tabs.
 const blocked=()=>theme.parentElement.id!=='dial'||section.classList.contains('expanded-preview')||
  document.querySelector('[data-symbiote],[data-cord-wave],[data-tm-edge]')
 function settle(goal){
  cancelAnimationFrame(flight)
  const from=phase,begin=performance.now()
  const duration=paused||reduced.matches||!visible?0:Math.abs(from-goal)*1920
  let painted=begin
  function step(now){
   const u=duration?clamp((now-begin)/duration):1
   if(u<1&&visible&&!paused&&!document.hidden&&!reduced.matches){
    if(now-painted>=Math.min(60,Math.max(lean?31:22,cost*2.4))){
     painted=now
     present(from+(goal-from)*smooth(u))
    }
    flight=requestAnimationFrame(step);return
   }
   flight=0
   if(goal!==+night&&!blocked()){
    if(commit)commit()
    else{
     const effect=chosen
     bind(effect,{duration:0});active.toggle();bind(effect)
    }
    storyTime=null;syncTheme()
    if(phase!==+night)present(+night)
    return
   }
   present(+night)
  }
  step(begin)
 }
 let skipClick=false
 theme.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||blocked())return
  skipClick=false
  const box=theme.getBoundingClientRect()
  if(drag?.frame)cancelAnimationFrame(drag.frame)
  drag={id:e.pointerId,x:e.clientX,start:phase,travel:box.width*.50,moved:false}
  theme.setPointerCapture(e.pointerId)
 })
 theme.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x
  if(!drag.moved&&Math.abs(dx)<4)return
  cancelAnimationFrame(flight);flight=0
  drag.moved=true
  drag.value=clamp(drag.start+dx/drag.travel)
  if(!drag.frame)drag.frame=requestAnimationFrame(()=>{
   drag.frame=0
   if(drag.value!==phase)present(drag.value)
  })
 })
 function release(e){
  if(!drag||e.pointerId!==drag.id)return
  const {moved,frame,value}=drag
  if(frame)cancelAnimationFrame(frame)
  drag=null
  if(!moved)return
  skipClick=true
  settle(e.type==='pointerup'?Number(value>=.5):+night)
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])theme.addEventListener(type,release)
 theme.addEventListener('click',e=>{
  if(theme.parentElement.id!=='dial')return
  e.preventDefault();e.stopImmediatePropagation()
  if(skipClick&&e.detail){skipClick=false;return}
  if(!blocked())settle(Number(phase<.5))
 },true)
 function reset(){
  if(drag?.frame)cancelAnimationFrame(drag.frame)
  cancelAnimationFrame(flight);flight=0;drag=null
  if(W&&H)present(+night)
 }
 window.addEventListener('hashchange',()=>{if(drag||flight)reset()})
 window.addEventListener('blur',()=>{if(drag)reset()})
 theme.addEventListener('keydown',e=>{
  if(theme.parentElement.id!=='dial'||blocked()||e.repeat)return
  if(e.key==='Escape'){skipClick=!!drag;reset();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();settle(Number(e.key==='ArrowRight'))
  }
 })

 const travel=(progress,override)=>{
  if(!paused&&!reduced.matches&&distance!==progress){
   distance=progress
   camera(progress)
  }
  const p=paused||reduced.matches?Math.round(progress):progress
  const times=[+night,.19,.5,.91,.97,1,1]
  const i=Math.floor(p),blend=smooth(p-i)
  storyTime=p===0?null:Math.round(120*(override??(times[i]*(1-blend)+times[i+1]*blend)))/120
  const next=storyTime??+night
  if(!flight&&!drag&&next!==phase)present(next)
 }

 // Composite the destination under the exact field contour. Capture the four
 // panorama layers once, using their current parallax offsets in CSS pixels.
 travel.reveal=toDark=>{
  if(!W||!H||section.closest('[hidden]')||section.closest('#home')?.dataset.chapter!=='1')return
  const rect=section.getBoundingClientRect(),start=phase
  const plate=document.createElement('canvas'),mask=document.createElement('canvas')
  const d=Math.min(pixelRatio,1.25,Math.sqrt((lean?600000:1100000)/(rect.width*rect.height)))
  plate.width=mask.width=Math.round(rect.width*d)
  plate.height=mask.height=Math.round(rect.height*d)
  const source=plate.getContext('2d',{willReadFrequently:true}),paint=mask.getContext('2d',{willReadFrequently:true})
  if(!source||!paint)return
  const layers=[skyCanvas,...panes].map(layer=>[layer,layer.getBoundingClientRect()])
  source.scale(plate.width/rect.width,plate.height/rect.height)
  try{
   present(+toDark)
   for(const [layer,r] of layers){
    source.filter=layer===panes[2]&&toDark?'brightness(.56)':'none'
    source.drawImage(layer,r.left-rect.left,r.top-rect.top,r.width,r.height)
   }
  }finally{present(start)}
  mask.setAttribute('aria-hidden','true')
  mask.className='lakeReveal'
  scene.after(mask)
  section.classList.add('revealing')
  const clean=()=>{
   if(section.closest('#home')?.dataset.chapter==='1'&&section.offsetWidth){
    storyTime=Number(document.documentElement.classList.contains('dark'))
    present(storyTime)
   }
   mask.remove();section.classList.remove('revealing')
   plate.width=mask.width=0
  }
  document.addEventListener('page-effect',clean,{once:true})
  const sx=mask.width/rect.width,sy=mask.height/rect.height
  paint.setTransform(sx,0,0,sy,-sx*rect.left,-sy*rect.top)
  return edge=>{
   paint.clearRect(rect.left,rect.top,rect.width,rect.height)
   paint.save()
   if(!toDark){
    edge=new Path2D(edge)
    edge.rect(rect.left,rect.top,rect.width,rect.height)
   }
   paint.clip(edge,'evenodd')
   paint.drawImage(plate,rect.left,rect.top,rect.width,rect.height)
   paint.restore()
  }
 }
 return travel
}
