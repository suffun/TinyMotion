// Shared by the library and the dependency-free HTML download.
const cordMarkup=`<div class="orbit">
 <canvas class="sky" aria-hidden="true"></canvas><canvas class="disk" aria-hidden="true"></canvas>
 <button type="button" class="handle" aria-label="Dark mode" role="switch" aria-checked="false" aria-describedby="cordHint"></button>
 <div class="orbitText"><span class="phase" data-fx-item></span><h1 data-fx-item></h1>
 <p data-fx-item id="cordHint">Pull down and release, or tap the black hole.</p></div>
</div>`
const cordStyles=`
.orbit{position:relative;overflow:hidden;isolation:isolate;background:#f4f0e9;color:#242326;user-select:none;-webkit-user-select:none}
.orbit canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.orbit .handle{display:block;position:absolute;top:0;left:0;transform-origin:center;border:0;background:transparent;padding:0;touch-action:none;cursor:grab;border-radius:50%;-webkit-tap-highlight-color:transparent}
.orbit .handle:active{cursor:grabbing}
.orbit[data-embroidering] .handle:focus-visible{outline:0;color:inherit}
.orbit[data-embroidering] .handle:focus-visible::after{content:"";position:absolute;top:126%;left:32%;width:36%;height:2px;background:currentColor;border-radius:2px}
.orbit .handle:focus-visible{outline:2px solid currentColor;outline-offset:6px}
.orbitText{position:absolute;left:8px;right:8px;bottom:8%;text-align:center;pointer-events:none}
.orbitText h1{font:500 clamp(34px,min(6vw,9vh),84px)/1.06 Geist,system-ui,sans-serif;letter-spacing:-.055em;margin:12px 0 16px}
.orbitText p{font:400 clamp(14px,1.25vw,17px)/1.45 Geist,system-ui,sans-serif;margin:0}
.orbitText .phase{font:500 12px/1.4 "Geist Mono",monospace;letter-spacing:.16em;text-transform:uppercase}
@media(prefers-reduced-motion:no-preference){
 .orbitText .phase{transition:opacity .2s}
 body:has([data-cord-wave="butterfly"]) .orbitText .phase{opacity:0}
}
.orbitText .phase:before{content:"";display:inline-block;width:7px;height:7px;background:var(--cord-accent,#bc6723);border-radius:50%;margin:0 10px 1px 0}
.orbit .handle[aria-checked=true]+.orbitText .phase:before{background:var(--cord-accent,#ffbc71)}
@media(max-height:680px){.orbitText{bottom:6%}.orbitText h1{font-size:clamp(32px,6vh,44px);margin:8px 0}}
@media(max-width:480px){.orbitText h1{font-size:clamp(30px,9.5vw,46px)}}
`
const cordDefaults={scale:1,speed:1,travel:60,spring:1,damping:1,swing:1,duration:1.28,orbit:1,size:1,length:1,width:1,glow:'#ff953d',light:'#f4f0e9',night:'#100e19',stars:65,lightLevel:1,gravity:1,elasticity:1,lightAngle:33,material:0,reveal:0,side:0,offset:16,top:0,span:144,anchorX:-1,anchorY:-1,quality:0,metalness:0,roughness:1,opacity:1,bendIn:.33,bendOut:.67,aBack:0,bBack:0,aBlend:0,bBlend:0,aFx:0,aIn:0,aPeak:35,aOut:65,aGain:80,bFx:0,bIn:35,bPeak:55,bOut:100,bGain:80}
const mercuryDefaults={...cordDefaults,metal:true,glow:'#91bbff',light:'#f0f1f4',night:'#121721',duration:1.5,damping:.83,spring:1.12,stars:45}
const newCords=[
 ['ferrofluid','Living Ferrofluid','Magnetic','Light mode','Dark mode','Living Ferrofluid','Living Ferrofluid','#f6f6f3','#101114','#acb6c3',102],
 ['eclipse','Solar Eclipse','Totality','Daylight','Totality','Follow the sun.','Into the night.','#f6f3ed','#0c0e19','#ffab35',98],
 ['edison','Vintage Edison','Filament','Light on','Light off','A little warmth.','Quiet hours.','#e9c69c','#101116','#ffb34a',150],
 ['bioluminescence','Bioluminescence','Jellyfish','Shallows','Abyss','Beneath the surface.','A living light.','#d8ecec','#06182b','#48e9ff',172],
 ['hourglass','Hourglass','Golden sand','Daylight','Midnight','Time stands still.','Every second counts.','#f6f2ea','#13151e','#e7b954',130],
 ['feather','Golden Feather','Fine gold','Ivory','Obsidian','Light as a feather.','Dusted in gold.','#f6f2e9','#15130f','#eab456',151],
 ['lantern','Japanese Lantern','Paper & silk','Afternoon','Moonlight','A moment of stillness.','The night awakens.','#f7ead5','#18283c','#ffb258',170],
 ['saturn','Saturn','Ringed planet','Solar day','Deep space','In perfect orbit.','Beyond the stars.','#f4efe7','#0d1121','#efbd87',110],
].map(([art,name,feel,day,nightLabel,lightTitle,darkTitle,light,night,glow,extent])=>({
 id:art,name,feel,settings:{...cordDefaults,duration:art==="ferrofluid"?2.1:art==="bioluminescence"?2.8:({eclipse:2.05,lantern:1.82,edison:1.45,feather:1.92,saturn:2.15,hourglass:2.28})[art]||cordDefaults.duration,art,name,day,nightLabel,lightTitle,darkTitle,light,night,glow,extent,stars:85}
}))
// Every contour is drawn in viewport coordinates. The page clip and the
// material pass share the same geometry, including for a hanging embed.
function choreography(id,w,h,x,y,reverse,opt){
 // Stable numeric IDs are part of the preset and share-link format.
 // Keep slot 26 vacant to preserve saved reveal IDs.
 const names=['','butterfly','water','mirror','bioluminescence','ferrofluid','dragon','portal','storm','eye','galaxy','spider','frost','magnetic','glitch','bubble','gravity','candle','dna','whale','eclipse','edison','hourglass','feather','lantern','saturn',null,'mercury','ember','nimbu']
 if(!id)return names
 id=names[opt.reveal]||id
 const {sin,cos,abs,max,min,hypot,PI,round,pow}=Math,T=2*PI
 const U=min(w,h),D=hypot(w,h),R=hypot(max(x,w-x),max(y,h-y))+6
 const side=(x>w/2?-1:1)*(reverse?-1:1),dir=reverse?-1:1
 const rand=i=>{const f=sin(i*71.712+9+(opt.variation||0))*43758.54;return f-Math.floor(f)}
 const sat=v=>max(0,min(1,v)),smooth=v=>sat(v)**2*(3-2*sat(v))
 // Each flower keeps the same angular samples throughout its expansion.
 const lobes=id==='nimbu'?[6,8,12][Math.floor(rand(7)*3)]:0
 const tilt=lobes ? .45*sin(opt.variation||0):0
 const profiles={
  nimbu:[.25,1],mirror:[.22,1],portal:[.18,1],storm:[.04,.82],dragon:[.14,1],water:[.32,1],
  eye:[.1,1],galaxy:[.16,1],spider:[.22,1],frost:[.12,1],magnetic:[.2,.95],
  butterfly:[.2,1],glitch:[.08,.87],bubble:[.18,.95],gravity:[.24,1],candle:[.14,1],
  dna:[.2,1],whale:[.24,1],ferrofluid:[.32,1],eclipse:[.18,1],edison:[.09,.85],
  bioluminescence:[.21,1],hourglass:[.14,1],feather:[.2,1],lantern:[.16,.95],
  saturn:[.18,1],mercury:[.18,1],ember:[.2,1]
 }
 function geometry(t){
  const [linear,end]=profiles[id],v=sat(t/end),q=linear*v+(1-linear)*smooth(v)
  const beat=sin(PI*q),phase=q*T*dir,shapes=[]
  const poly=pts=>shapes.push(pts)
  const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
  const rect=(a,b,c,d)=>poly([[a,b],[c,b],[c,d],[a,d]])
  function oval(cx,cy,rx,ry,n=48){poly(seq(n,u=>[cx+rx*cos(u*T),cy+ry*sin(u*T)]))}
  // The return gesture can run against the current without reversing time.
  function front(vertical,flip,fn,n=96){
   const a=vertical?w:h,b=vertical?h:w
   const point=(s,f)=>vertical?[s,flip?b-f:f]:[flip?b-f:f,s]
   poly([point(-4,-6),...seq(n,(u,i)=>point(u*(a+8)-4,(b+12)*q-6+beat*fn(u,i))),point(a+4,-6)])
  }
  function spokes(n,offset,delay,twist){
   for(let i=0;i<n;i++){
    const a=i*T/n+offset,k=T/n
    const f=smooth((q-delay(i))/(1-delay(i)))
    const r=R*f*1.10
    const path=[[x,y]]
    for(let j=1;j<=12;j++){
     const b=a+twist*j*f/12
     path.push([x+r*j/12*cos(b),y+r*j/12*sin(b)])
    }
    for(let j=12;j>0;j--){
     const b=a+k+.003+twist*j*f/12
     path.push([x+r*j/12*cos(b),y+r*j/12*sin(b)])
    }
    poly(path)
   }
  }
  switch(id){
   case 'nimbu':{
    poly(seq(192,u=>{
     const a=T*u+tilt,phase=lobes*T*u
     const fold=(1-cos(phase))*.5
     const valley=fold*(.19+.023*cos(3*a)+.026*dir*sin(phase))
     const radius=R*q*(1-beat*valley)
     return [x+radius*cos(a),y+radius*sin(a)]
    }))
    break
   }
   case 'mirror':{
    // Hinged facets spread from the impact point in a fractured fan.
    for(let j=0;j<16;j++){
     const edge=i=>T*(i+rand(i%16)*.63)/16
     const a=edge(j),b=edge(j+1),delay=.32*rand(j+1)
     const r=R*1.16*smooth((q-delay)/(.94-delay))
     poly([[x,y],[x+r*cos(a-.002),y+r*sin(a-.002)],[x+r*cos(b+.002),y+r*sin(b+.002)]])
    }
    break
   }
   case 'portal':{
    // A rotating aperture with an inner throat and six outer arcs.
    oval(x,y,R*q*q,R*q*q,100)
    for(let j=0;j<6;j++){
     const a=T*j/6+phase*.55
     const arc=seq(16,u=>{
      const r=R*(q*q+.15*beat*sin(PI*u))
      return [x+r*cos(a+u*T/6),y+r*sin(a+u*T/6)]
     })
     poly([[x,y],...arc])
    }
    break
   }
   case 'storm':{
    const split=seq(85,(u,i)=>[x+beat*U*(.057*sin(12*u)+.02*sin(33*u)+.034*(rand(i)-.5)),u*(h+8)-4])
    poly([...split.map(([a,b])=>[a-(x+5)*q,b]),...split.reverse().map(([a,b])=>[a+(w-x+5)*q,b])])
    break
   }
   case 'dragon':
    front(false,side>0,u=>U*(.17*cos(9*u+phase)+.08*sin(27*u-phase)+.15*pow(.5+.5*cos(67*u+phase),4)),170);break
   case 'water':
    front(true,!reverse,u=>U*(.07*sin(T*u+phase*1.3)+.028*sin(15*u-phase)+.012*cos(25*u+phase)));break
   case 'eye':{
    const mid=y+(h*.5-y)*q
    const lid=u=>h*(.51*q+.21*beat*sin(PI*u)-.14*beat)
    poly([...seq(50,u=>[u*(w+8)-4,mid-lid(u)]),...seq(50,u=>[(1-u)*(w+8)-4,mid+lid(u)])])
    break
   }
   case 'galaxy':spokes(12,phase*.3,i=>.18*(1+cos(i*PI*.5)),dir*2.55);break
   case 'spider':{
    const n=14
    poly(seq(n*8,(u,i)=>{
     const r=R*1.06*(q+.1*beat*sin(u*T*4+phase)-.11*beat*sin((i%8)*PI/8))
     return [x+r*cos(u*T),y+r*sin(u*T)]
    }))
    break
   }
   case 'frost':{
    const n=8
    for(let j=0;j<n;j++){
     const s=(j+.5)/n,k=.34*rand(j),p=smooth((q-k)/(1-k)),a=w/n
     const b=h-(h+a+10)*p
     poly([[s*w-a*.51,h+5],[s*w-a*.51,b+a*.47],[s*w,b],[s*w+a*.51,b+a*.47],[s*w+a*.51,h+5]])
    }
    break
   }
   case 'magnetic':{
    for(let i=0;i<16;i++){
     const k=.26*(1+cos(i*.94+1))*.5
     const p=smooth((q-k)/(1-k)),z=w*p*.505
     rect(-2,i*h/16,z,h*(i+1)/16+1);rect(w-z,i*h/16,w+2,h*(i+1)/16+1)
    }
    break
   }
   case 'butterfly':{
    // Enchanted Flight reveals the new theme along the outgoing flight path.
    const track=opt.flight||((v)=>{
     const k=smooth((v-.08)/.42)
     return [x+(.51*w-x)*k+side*U*.24*sin(PI*k),y+(.68*h-y)*k-U*.14*sin(PI*k)]
    })
    const tip=min(.5,.16+t*.84)
    for(const sign of [-1,1]){
     const at=v=>{
      const [a,b]=track(v),roll=sign*U*.046*sin(14*v+dir*.52)
      return [a+roll,b-roll*.48]
     }
     const width=v=>U*(.006+.045*smooth((.16+t*.84-v)*3.2))*smooth(t*14)
     let [ax,ay]=at(.08),last=.08
     for(let i=1;i<=16;i++){
      const v=min(tip,.08+.42*i/16),[bx,by]=at(v)
      const theta=Math.atan2(by-ay,bx-ax)
      const cap=(cx,cy,r,angle)=>seq(8,u=>[cx+r*cos(angle+PI*u),cy+r*sin(angle+PI*u)])
      poly(cap(bx,by,width(v),theta-PI/2).concat(cap(ax,ay,width(last),theta+PI/2)))
      last=v;ax=bx;ay=by
     }
    }
    for(const v of [.14,.28,.46]){
     const [a,b]=track(v),s=smooth((t-(v-.1)/.84)/(1-(v-.1)/.84))
     const r=(D*1.03+12)*s**1.55
     poly(seq(90,u=>{
      const angle=T*u,fold=sin(angle*3+phase+v*8)*.12+sin(5*angle-phase)*.047
      return [a+r*cos(angle)*(1+fold*(1-s)),b+r*sin(angle)*(1-fold*(1-s))]
     }))
    }
    break
   }
   case 'glitch':{
    for(let i=0;i<24;i++){
     const f=sat(q+beat*(rand(i)*.39-.16+.041*sin(i+round(t*17))))
     const right=(i%3===0)!==reverse
     rect(right?w*(1-f):0,i*h/24,right?w:w*f,(i+1)*h/24+.55)
    }
    break
   }
   case 'bubble':{
    const nx=w>h?5:3,ny=w>h?3:5
    for(let i=0;i<nx*ny;i++){
     const a=(i%nx+.5)*w/nx,b=(Math.floor(i/nx)+.5)*h/ny
     const k=.49*hypot(x-a,y-b)/R
     const r=hypot(w/nx,h/ny)*.53*smooth((q-k)/(1-k))
     oval(a,b,r,r,24)
    }
    break
   }
   case 'gravity':{
    for(let i=0;i<9;i++){
     const v=sat(q*1.36-.36*rand(i)),z=(h+4)*(reverse?1-(1-v)**2:v*v)
     rect(i*w/9,reverse?0:h-z,(i+1)*w/9+1,reverse?z:h)
    }
    break
   }
   case 'candle':front(true,!reverse,u=>U*(.26*Math.exp(-((u-x/w)**2)*20)+.075*sin(12*u+phase)+.03*cos(27*u+phase)));break
   case 'dna':{
    for(let j=0;j<20;j++){
     const f=smooth(1.46*q-.46*(reverse?1-j/20:j/20))
     const a=w*(.5+.29*sin(j*.64+phase))
     rect(a*(1-f),j*h/20,a+(w-a)*f,(j+1)*h/20+.65)
    }break
   }
   case 'whale':front(true,reverse,u=>U*(.15*sin(u*5.5+phase)-.21*Math.exp(-((u-(reverse?1-q:q))**2)*52)));break
   case 'ferrofluid':{
    poly(seq(216,u=>{
     const a=T*u,wind=a+dir*q*.34
     const r=R*q*(1+beat*(.095*sin(5*wind+3*q)+.06*cos(8*wind-q*2)+.15*max(0,cos(17*wind+q))**8))
     return [x+r*cos(a),y+r*sin(a)]
    }));break
   }
   case 'eclipse':{
    const r=max(h,w)*.84
    oval(side>0?-r+q*(r+w*.5):w+r-q*(r+w*.5),h*.5,r,r,128);break
   }
   case 'edison':{
    const spread=R*q*(1+.26*beat)
    poly([ [x-spread*1.06,y-spread],[x+spread*1.06,y-spread],[x+spread*1.4,y+spread],[x-spread*1.4,y+spread] ])
    break
   }
   case 'bioluminescence':front(true,!reverse,u=>U*(.108*sin(u*6.1+phase*.78)+.053*cos(12*u-phase*.55)+.08*(u-.5)));break
   case 'hourglass':front(true,!reverse,(u,i)=>U*(.23*(1-2*abs(u-x/w))+.012*(rand(i)-.5)),120);break
   case 'feather':front(false,side<0,(u,i)=>U*(.21*sin(u*3.3+phase*.31)+.015*pow(abs(sin(i*.47)),5)+.22*(u-.5)),148);break
   case 'lantern':{
    // The paper shade unfurls around its hanging point. The narrow
    // indentations catch each rib without drawing bars through the page.
    const cx=x+(.5*w-x)*q,cy=y+(.5*h-y)*q
    const width=(.52*w+4)*q,height=(.54*h+4)*q
    const rib=u=>1-beat*(.36*(2*u-1)**4+.025*cos(u*24*PI))
    poly([...seq(144,u=>[cx+width*rib(u),cy+(2*u-1)*height]),
          ...seq(144,u=>[cx-width*rib(1-u),cy+(1-2*u)*height])])
    break
   }
   case 'saturn':{
    const m=dir*-.28,z=(max(y,h-y)+w*.28+3)*q
    const a=y-x*m,b=a+w*m
    poly([[-2,a-z],[w+2,b-z],[w+2,b+z],[-2,a+z]])
    break
   }
   case 'mercury':{
    front(true,reverse,u=>{
     let z=.084*sin(6*u+phase*.8)+.034*sin(16*u-phase)
     for(let i=0;i<5;i++){
      const center=(i+.14+.7*rand(i+8))/5+.043*sin(phase+i*2)
      const spread=125+655*rand(i+18)
      z+=(.122+.206*rand(i+39))*(.81+.19*cos(phase+i))*Math.exp(-((u-center)**2)*spread)
     }
     return U*z
    },160);break
   }
   case 'ember':spokes(9,-phase*.63,i=>.13*(1+sin(i*2.09)),dir*-3.5);break
  }
  return shapes
 }
 // Generate matching SVG paths with constant topology so the browser can
 // interpolate the clip independently of the canvas refresh rate.
 function outline(shapes){
  let path=''
  for(const points of shapes){
   path+='M'
   for(const [a,b] of points)path+=round(a*10)/10+' '+round(b*10)/10+' '
   path+='Z'
  }
  return path
 }
 const count=id==='glitch'?32:24
 const frames=Array.from({length:count+1},(_,i)=>{
  const t=i/count,u=1-t
  const timing=3*u*u*t*(opt.bendIn??.33)+3*u*t*t*(opt.bendOut??.67)+t*t*t
  return geometry(timing)
 })
 const css=frames.map((shapes,i)=>100*i/count+'%{clip-path:path("'+outline(shapes)+'")}').join('')
 const hot=opt.glow
 const palette={
  nimbu:['#ffb22d',hot,'#fff2ad','#fa7035'],
  butterfly:reverse?['#f3af77','#fff5d9','#ffe2bc','#bca7fa']:['#4c5ce2','#aa93ff',hot,'#655bdf'],mercury:['#333e51','#f6ffff','#758198','#e8edf4'],
  bioluminescence:['#587dff',hot,'#a6ffe6','#796eff'],ember:['#a72919','#ffb551','#fff3c0','#c44525'],
  feather:['#9f5d28','#f9db91','#fff2c6','#a36921'],dragon:['#9f2618','#ff782d','#fff6ab','#ff9344'],
  saturn:['#906748','#f0c88d','#ffebca','#a47149'],eclipse:['#c25619','#ffc366','#fffde3','#d46b21'],
  lantern:['#e4371d','#ffbc68','#fff2a8','#e44716'],hourglass:['#ab6d29','#ffd378','#fff0b0','#9e602b'],
  galaxy:['#613db4','#bca2ff','#c5faff','#cb7aff']
 }
 const tones=palette[id]||[hot,'#fff',hot]
 const bands=['water','bioluminescence','butterfly','whale','feather','saturn','eclipse','candle'].includes(id)
 const liquid=id==='mercury'||id==='ferrofluid'
 const scale=max(.62,min(1.4,U/670))
 function paint(c,t){
  c.clearRect(0,0,w,h)
  // Cast a moving pool of reflected light across the actual page.
  const envelope=Math.sin(Math.PI*t),az=(opt.lightAngle??33)*Math.PI/180
  if(envelope>0&&opt.glow){
   const radius=Math.hypot(w,h)*.49
   const px=x+(w-x*2)*t+Math.cos(az)*radius*.26*envelope
   const py=y+(h-y*2)*t+Math.sin(az)*radius*.26*envelope
   const light=c.createRadialGradient(px,py,0,px,py,radius)
   light.addColorStop(0,opt.glow);light.addColorStop(1,opt.glow+'00')
   const heat=({dragon:'#ff762b',candle:'#ffad62',storm:'#778dff',edison:'#ffbe58',lantern:'#ff7444'})[id]
   if(heat){
    const r=radius*(.42+.5*t),flicker=.85+.1*sin(14*t)+.05*sin(31*t)
    const spill=c.createRadialGradient(x,y,0,x,y,r)
    spill.addColorStop(0,heat);spill.addColorStop(1,heat+'00')
    c.save();c.globalAlpha=envelope*.19*flicker*(opt.lightLevel??1)
    c.fillStyle=spill;c.fillRect(0,0,w,h);c.restore()
   }
   c.save();c.globalAlpha=envelope*(.065+.075*(opt.force??.5))*(opt.lightLevel??1)
   c.fillStyle=light;c.fillRect(0,0,w,h);c.restore()
  }
  const tick=min(count-.0001,max(0,t*count)),index=Math.floor(tick),f=tick-index
  const shapes=frames[index].map((row,i)=>row.map(([a,b],j)=>{
   const next=frames[index+1][i][j]
   return [a+(next[0]-a)*f,b+(next[1]-b)*f]
  }))
  const path=new Path2D()
  // Only the travelling lip gets a highlight. Hidden closing lines would
  // otherwise leave a rectangular frame around the viewport.
  const lip=['water','hourglass','feather','bioluminescence','mercury','candle','whale','dragon'].includes(id)
  for(const row of shapes){
   const start=lip?1:0,end=lip?row.length-1:row.length
   path.moveTo(...row[start])
   for(let i=start+1;i<end;i++)path.lineTo(...row[i])
   if(!lip)path.closePath()
  }
  const strength=smooth(t*8)*smooth((1-t)*6)
  c.save()
  c.lineCap=c.lineJoin='round'
  const sheen=c.createLinearGradient(0,0,w,h)
  tones.forEach((col,i)=>sheen.addColorStop(i/(tones.length-1),col))
  function stroke(line,width,color,alpha){
   c.strokeStyle=color;c.globalAlpha=strength*alpha;c.lineWidth=width*scale;c.stroke(line)
  }
  if(id==='nimbu'){
   const detail=opt.rangoli??2
   const thread=reverse?'#ab4917':'#ffdb90'
   const highlight=reverse?'#de7714':'#fff2c6'
   const silk=reverse?'#eb932a':'#61c7a2'
   const edge=shapes[0],bloom=smooth(t*5)*smooth((1-t)*3)
   stroke(path,1.1,thread,.6)
   if(detail){
    // Weave two strands across the advancing petals. Sample the actual
    // interpolated edge so neither strand slips when easing is edited.
    for(const sign of [-1,1]){
     const cord=new Path2D()
     for(let i=0;i<edge.length;i++){
      const [a,b]=edge[i],r=max(1,hypot(a-x,b-y))
      const wave=sin(T*i/12+dir*t*7)
      const inset=min(.18*r,scale*(8+sign*7*wave))*bloom
      const u=a-(a-x)*inset/r,v=b-(b-y)*inset/r
      if(!i)cord.moveTo(u,v)
      else cord.lineTo(u,v)
     }
     c.setLineDash([5*scale,3*scale])
     c.lineDashOffset=-dir*t*64*scale
     stroke(cord,sign>0?1.25:.95,sign>0?highlight:silk,.93)
     c.setLineDash([])
    }
    // Stagger the stitches around the flower, following the contour samples.
    for(let i=0;i<192;i+=96/lobes){
     const [a,b]=edge[i],r=hypot(a-x,b-y)
     if(r<12||a<-130||b<-130||a>w+130||b>h+130)continue
     const major=i%(192/lobes)===0
     const open=smooth((t-.03-.11*(.5+.5*cos(i*PI/48)))*4.8)
     const size=min(1.22*scale,r/(lobes*31))*bloom*open
     if(size<.015)continue
     c.save();c.translate(a,b);c.rotate(Math.atan2(b-y,a-x));c.scale(size,size)
     const leaves=major?detail*2-1:1
     c.translate(-16,0)
     for(let j=leaves-1;j>=0;j--){
      const pair=Math.ceil(j/2),len=(major?65:25)*(1-.15*pair)
      c.save()
      c.rotate((j%2?1:-1)*pair*(detail===3 ? .43 : .64)*open)
      c.scale(1,major?1:.55)
      c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(-len*.26,-16,-len*.74,-11,-len,0)
      c.bezierCurveTo(-len*.74,11,-len*.26,16,0,0)
      c.fillStyle=pair%2?silk:opt.glow
      const sewn=smooth((t-.065-.095*(1+sin(T*i/192+tilt))-.045*pair)*3.8)
      c.globalAlpha=.16*bloom*sewn;c.fill()
      c.setLineDash([sewn*(len*2+23),220])
      c.strokeStyle=j?thread:highlight;c.lineWidth=1.05
      c.globalAlpha=.9*bloom;c.stroke()
      c.setLineDash([])
      c.globalAlpha=bloom*sewn
      if(major&&!j&&detail>=2){
       // Peacock eye inlaid inside the largest leaf.
       for(const [offset,rx,ry,dye] of [[0,13,8,thread],[0,11,7,'#087d69'],[-2,7,5,'#42b3ae'],[-3,4,4,'#142855'],[-5,1.5,1.5,highlight]]){
        c.fillStyle=dye;c.beginPath();c.ellipse(-34+offset,0,rx,ry,0,0,T);c.fill()
       }
      }else if(major){
       c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(-len*.48,-4,-len+7,0)
       c.globalAlpha=.55*bloom*sewn;c.stroke()
      }
      c.fillStyle=highlight;c.globalAlpha=.9*bloom*sewn
      c.beginPath();c.arc(-len-5,0,1.8,0,T);c.fill()
      c.restore()
     }
     c.fillStyle=thread;c.globalAlpha=bloom
     c.beginPath();c.arc(0,0,2.4,0,T);c.fill()
     if(major&&detail===3&&!opt.quality){
      for(let j=-6;j<=6;j++){
       c.beginPath();c.arc(-83*cos(j*.125),83*sin(j*.125),j%2?1:1.7,0,T);c.fill()
      }
     }
     c.restore()
    }
   }
   c.restore();return
  }
  if(id==='butterfly'){
   stroke(path,16,sheen,.12);stroke(path,6,sheen,.26);stroke(path,2,sheen,.84)
   c.globalCompositeOperation='destination-out';c.globalAlpha=1;c.fillStyle='#000';c.fill(path)
   c.restore()
   return
  }
  if(liquid){
   // A curved, moving reflection in the meniscus with a thin contact shadow.
   const chrome=c.createLinearGradient(0,0,w*.5,h)
   for(let j=0;j<=20;j++){
    const k=sin(j*1.36+t*6)
    chrome.addColorStop(j/20,k>.65?'#fbffff':k>.2?'#aebcd2':k>-.56?'#475467':'#141821')
   }
   stroke(path,23,'#0b1428',.18)
   stroke(path,15,'#141827',.96)
   stroke(path,12,chrome,1)
   stroke(path,5,'#20283b',.94)
   stroke(path,2,'#f4fcff',.92)
   // Narrow softbox highlights travel with local curvature.
   const rim=shapes[0]
   for(let j=1;j<rim.length-2;j++){
    const [a,b]=rim[j],[u,v]=rim[j+1]
    const normal=Math.atan2(v-b,u-a)
    const spec=pow(max(0,cos(4*normal-t*5+.012*a)),5)
    if(spec<.03)continue
    c.globalAlpha=spec*strength;c.strokeStyle='#ffffff';c.lineWidth=scale*(1+spec*3)
    c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()
   }
  }else if(bands){
   for(let j=1;j<=9;j++){
    const ghost=geometry(sat(t-j*.006))
    stroke(new Path2D(outline(ghost)),1,tones[j%tones.length],.41*(1-j/10))
   }
   stroke(path,29,sheen,.08);stroke(path,10,sheen,.23)
   stroke(path,3,sheen,.86);stroke(path,1,'#ffffff',.88)
  }else{
   const cut=['gravity','dna','magnetic','glitch','frost'].includes(id)
   stroke(path,cut?4:12,sheen,cut ? .06 : .12)
   stroke(path,cut?1:2.1,sheen,cut ? .28 : .78);stroke(path,.8,'#fff',cut ? .22 : .76)
  }
  // Most of the light belongs close to the seam. Different materials
  // throw off different kinds of fragments, all sampled on the same paths.
  const grains=id==='hourglass',metal=id==='mercury'
  const orbiting=['ember','saturn','galaxy','portal','eye','eclipse','magnetic'].includes(id)
  const buoyant=['bubble','water','whale','bioluminescence'].includes(id)
  const hot=['storm','edison','dragon','candle','lantern'].includes(id)
  const facets=['mirror','frost'].includes(id)
  const amount=id==='butterfly'?0:round((grains?620:metal?38:bands?148:64)*opt.stars/100*scale*(opt.quality?.52:1))
  for(let i=0;i<amount;i++){
   const row=shapes[i%shapes.length],n=lip?1+rand(i*7)*(row.length-3):rand(i*7)*(row.length-1),j=Math.floor(n)
   const [x0,y0]=row[j],[x1,y1]=row[j+1]
   const a=i*2.39996,r=rand(i+21),age=(t*(1.1+1.2*r)+r)%1,life=reverse?1-age:age
   const reach=(grains?55:metal?80:38)*scale*(.65+.65*(opt.force??.5))
   const px=x0+(x1-x0)*(n-j),py=y0+(y1-y0)*(n-j)
   let dx=cos(a+life)*life,dy=-(life**1.5)
   if(orbiting){
    const theta=Math.atan2(py-y,px-x)+dir*life*1.5
    dx=life*cos(theta);dy=life*sin(theta)*(id==='saturn'?.36:1)
   }else if(metal||grains||facets||id==='gravity'){
    dx=sin(a)*life*(grains?.09:.74)
    dy=life*(life*1.65-(grains?.18:1.3*r))
   }else if(buoyant){
    dx=.32*sin(6*life+a)*life;dy=-life*(.5+r)
   }else if(hot){
    dx=life*(.42*sin(5*life+a)+side*.38);dy=-life*(1.6-r)
   }else if(id==='ferrofluid'||id==='spider'){
    const theta=Math.atan2(y-py,x-px)
    dx=cos(theta)*life;dy=sin(theta)*life
   }else if(id==='dna'){
    dx=sin(8*life+a)*life;dy=life*cos(a)
   }else if(id==='glitch'){dx=Math.round(dx*6)/3;dy=0}
   const X=px+reach*dx,Y=py+reach*dy
   if(X<-12||X>w+12||Y<-12||Y>h+12)continue
   const size=scale*(.48+rand(i+73)**3*(metal?7:1.78))
   c.globalAlpha=strength*sin(PI*life)*.94
   c.fillStyle=tones[i%tones.length]
   if(metal){
    const g=c.createRadialGradient(X-size*.32,Y-size*.55,0,X,Y,size)
    ;['#fff','#a0b7cc','#161925','#354156','#f7fbff'].forEach((col,k)=>g.addColorStop(k/4,col))
    c.fillStyle=g
   }
   if(facets){
    c.save();c.translate(X,Y);c.rotate(a+dir*life*4)
    c.beginPath();c.moveTo(-size,0);c.lineTo(size,-size*3);c.lineTo(size*.4,size);c.closePath();c.fill();c.restore()
   }else if(id==='glitch'||id==='gravity'){
    c.fillRect(X,Y,size*(id==='glitch'?7:2),size)
   }else if(id==='bubble'){
    c.strokeStyle=c.fillStyle;c.lineWidth=.8;c.beginPath();c.arc(X,Y,size*2,0,T);c.stroke()
   }else if(hot&&id!=='lantern'||orbiting){
    c.strokeStyle=c.fillStyle;c.lineWidth=size*.85;c.beginPath();c.moveTo(X,Y)
    c.lineTo(X-dir*dx*size*4,Y-dir*dy*size*4);c.stroke()
   }else if(id==='lantern'||id==='feather'){
    c.save();c.translate(X,Y);c.rotate(a+life*3)
    c.beginPath();c.ellipse(0,0,size*2.2,size*.66,0,0,T);c.fill();c.restore()
   }else{
    c.beginPath();c.arc(X,Y,size,0,T);c.fill()
   }
  }
  if(id==='lantern'){
   // A procession of backlit paper lamps at three different depths.
   for(let i=0;i<round(3+opt.stars*.072);i++){
    const f=sat((t-rand(i)*.31)*1.4),s=scale*(.34+.61*rand(i+51))
    const a=w*((i+.5)/10)+U*.056*sin(i+f*3),b=h*(reverse?f:1-f)*(1.06+.13*rand(i+8))
    c.save();c.translate(a,b);c.scale(s,s);c.rotate(.16*sin(f*6+i))
    c.globalAlpha=strength*sin(f*PI)*.89
    const light=c.createRadialGradient(0,4,1,0,4,44)
    light.addColorStop(0,'#ffac4299');light.addColorStop(1,'#ffc84700')
    c.fillStyle=light;c.fillRect(-45,-45,90,90)
    const paper=c.createLinearGradient(0,-18,0,15)
    paper.addColorStop(0,'#bb3923');paper.addColorStop(.52,'#ff8740');paper.addColorStop(1,'#fff3af')
    c.fillStyle=paper;c.beginPath();c.roundRect(-12,-17,24,31,[5,5,9,9]);c.fill()
    c.fillStyle='#722913';c.fillRect(-7,13,14,2)
    c.fillStyle='#fffdd1';c.fillRect(-3,10,6,3)
    c.restore()
   }
  }
  if(id==='saturn'||id==='ember'){
   c.save();c.translate(x,y);c.rotate(id==='saturn'?-dir*.273:-.18)
   const orbit=R*(.05+.96*smooth(t))
   for(let i=0;i<Math.round(opt.stars*4.4);i++){
    const angle=i*2.4+dir*t*(1.6+rand(i+6))
    const radial=orbit*(.76+.31*rand(i))
    const depth=sin(angle)
    const a=radial*cos(angle),b=radial*depth*(id==='saturn'?.29:.44)
    const len=(.006+rand(i+3)*.054)*orbit
    c.globalAlpha=strength*(.45+.28*depth+.22*rand(i+9))
    c.beginPath();c.moveTo(a,b);c.lineTo(a-depth*len,b+.30*cos(angle)*len)
    c.lineWidth=scale*(.46+1.2*rand(i));c.strokeStyle=tones[i%4];c.stroke()
   }
   c.restore()
  }
  if(id==='edison'){
   const reach=R*(.23+t),a=t*T
   const light=c.createRadialGradient(x,y,1,x,y,reach)
   light.addColorStop(0,'#fffbd4');light.addColorStop(.09,'#ffd892aa')
   light.addColorStop(.55,'#ffb75422');light.addColorStop(1,'#ffa85800')
   c.globalAlpha=strength*(.63+.11*cos(a));c.fillStyle=light;c.fillRect(0,0,w,h)
   for(let i=0;i<32;i++){
    const theta=rand(i)*T+.08*sin(t*4+i)
    const r=reach*rand(12+i),len=reach*.076*rand(i+6)
    c.globalAlpha=strength*.5*rand(i+52);c.strokeStyle='#ffcc77'
    c.lineWidth=scale;c.beginPath();c.moveTo(x+r*cos(theta),y+r*sin(theta))
    c.lineTo(x+(r+len)*cos(theta),y+(r+len)*sin(theta));c.stroke()
   }
  }
  if(id==='feather'){
   for(let i=0;i<round(2+opt.stars*.06);i++){
    const u=sat(1.38*t-.36*rand(i+41)),s=scale*(.45+rand(i))
    c.save();c.globalAlpha=strength*sin(PI*u)
    c.translate(x+((rand(i+7)*1.3-.15)*w-x)*u+35*sin(i+6*u),y+(h*rand(i+9)-y)*u+60*u*u)
    c.rotate(3*sin(i+u*2));c.scale(s*(.45+.55*cos(i+6*u)**2),s)
    c.fillStyle=sheen;c.beginPath();c.moveTo(0,-23)
    c.bezierCurveTo(-11,-9,-4,8,2,13);c.quadraticCurveTo(12,0,0,-23);c.fill()
    c.strokeStyle='#9e742d';c.lineWidth=.65;c.beginPath();c.moveTo(5,19);c.quadraticCurveTo(-1,5,0,-22);c.stroke()
    for(let j=0;j<8;j++){c.beginPath();c.moveTo(.5,10-2.5*j);c.lineTo(5,4-j*2.5);c.stroke()}
    c.restore()
   }
  }
  if(id==='eclipse'){
   const row=shapes[0]
   const index=side>0?0:64
   const rim=row[(index+round(6*sin(PI*t*2))+128)%128]
   const flare=c.createRadialGradient(rim[0],rim[1],0,rim[0],rim[1],U*.23)
   flare.addColorStop(0,'#fffcea');flare.addColorStop(.08,'#ffefa9b0')
   flare.addColorStop(.42,'#fb9a4644');flare.addColorStop(1,'#ff981200')
   c.globalAlpha=strength*.86;c.fillStyle=flare;c.fillRect(0,0,w,h)
  }
  if(id==='bioluminescence'){
   const crest=shapes[0],n=round((opt.stars??65)*(opt.quality?.65:1.8))
   for(let i=0;i<n;i++){
    const a=rand(i+5),depth=rand(i+111),age=(rand(i+233)+t*.72)%1
    const px=a*w+U*.022*sin(9*t+71*a),py=crest[1+round(a*(crest.length-3))][1]+(reverse?-1:1)*U*(depth*.46-age*.23)
    const radius=(.5+2.6*depth)*scale
    c.globalAlpha=strength*sin(PI*age)**2*(.45+.4*depth)
    c.fillStyle=tones[i%4];c.beginPath();c.arc(px,py,radius,0,T);c.fill()
    if(depth>.68){
     c.globalAlpha*=.16;c.beginPath();c.arc(px,py,4*radius,0,T);c.fill()
    }
   }
  }
  if(grains){
   // The sand stream follows the crest of the growing pile.
   const row=shapes[0],bank=row[1+round(x/w*120)][1]
   for(let i=0;i<175;i++){
    const z=(rand(i)+t*2.8)%1
    c.globalAlpha=strength*(1-z*.4);c.fillStyle=tones[i%4]
    c.fillRect(x+sin(i*8)*z*z*13,y+(bank-y)*z*z,1.6,2.6)
   }
  }
  c.restore()
 }
 if(opt.aFx||opt.bFx)return {css,frames,id,paint(c,t){
  paint(c,t)
  mixPaint(c,t,opt,w,h,x,y,reverse)
 }}
 return {css,paint,frames,id}
}
function mountCord(main,onSwitch,config,mini=false){
 let opt={...config},testStart=null,destroyed=false,audition=false
 let hanging=main.hasAttribute("data-hanging")
 const rgb=hex=>parseInt(hex.slice(1),16)
 let colorFilter='',economy=false,slowSamples=0,lastShadow='',variation=0
 function applyPalette(){
  const n=rgb(opt.glow),r=n>>16,g=n>>8&255,b=n&255
  const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min
  const hue=delta?60*(max===r?(g-b)/delta:max===g?2+(b-r)/delta:4+(r-g)/delta):0
  colorFilter=opt.metal||opt.art?'':'hue-rotate('+(hue-27)+'deg) saturate('+delta/193+') brightness('+(.45+.55*max/255)+')'
  main.style.setProperty('--cord-accent',opt.glow)
 }
 const canvas=main.querySelector('.disk'),space=main.querySelector('.sky')
 const c=canvas.getContext('2d'),bg=space.getContext('2d')
 const handle=main.querySelector('.handle'),hint=main.querySelector('p')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const root=document.documentElement
 const PI=Math.PI,TAU=2*PI
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 const lerp=(a,b,t)=>a+(b-a)*t
 let W=0,H=0,D,S,time=0,dark=root.classList.contains('dark'),blend=+dark
 let from=blend,to=blend,energy=0,elapsed=1,orbitTime=0,pull=0
 let angularV=0,angle=0,diskTilt=-.16,tiltVelocity=0
 const points=Array.from({length:9},(_,i)=>({x:120,y:lerp(8,152*opt.length,i/8)}))
 const mouse={down:false,x:120,y:152,progress:0,ready:false}
 const end=points[8],threshold=48
 let rest=152*opt.length
 let vx=0,vy=0,activeId=null,dx=0,dy=0,distance=0
 let visible=false,frame=0,last=0,accumulator=0,idle=0
/* built-in handles */
let seed=9302;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function mix(a,b,t=blend){
 return 'rgb('+[16,8,0].map(k=>Math.round(lerp(a>>k&255,b>>k&255,t))).join(',')+')';
}
let stars,diskParticles,lensParticles,infall,dust,grain
function prepareBuiltins(){
 if(grain)return
stars=Array.from({length:850},()=>({
 x:random(),y:random(),r:random()**4*1.45+.15,
 p:random()*TAU,speed:random()*.8+.2,
 tone:random()
}));
diskParticles=Array.from({length:1650},()=>({
 r:31+Math.pow(random(),1.3)*55,
 a:random()*TAU,
 speed:random()*.18+.84,
 size:random()**2*.7+.14,
 brightness:random()*.65+.35,
 height:(random()-.5)*5,
 tone:random()
}));
for(const a of diskParticles)a.speed*=Math.pow(42/a.r,1.45);
lensParticles=Array.from({length:350},()=>({
 a:random()*PI,
 r:29+random()**2*12,
 speed:random()*.4+.7,
 size:random()*.6+.15,
 p:random()*TAU
}));
infall=Array.from({length:125},()=>({
 a:random()*TAU,
 r:random(),
 speed:.35+random()*.55,
 p:random(),
 size:random()*1.15+.25
}));
dust=Array.from({length:65},()=>({
 x:random(),y:random(),p:random()*TAU,r:random()*.9+.25
}));
grain=document.createElement('canvas');
grain.width=grain.height=180;
const gc=grain.getContext('2d');
for(let i=0;i<15000;i++){
 gc.fillStyle=random()>.5?'#ffffff08':'#101b2907';
 gc.fillRect(random()*180,random()*180,1,1);
}
}
function pos(p){return{x:W/2+(p.x-120)*S,y:p.y*S}}
function center(){
 const e=pos(points[8]);
 const drop=opt.metal?(62+stretch*32)*opt.size:40
 const offset=opt.metal?horizontal*opt.size:0
 return{x:e.x+(Math.cos(angle)*offset-Math.sin(angle)*drop)*S,y:e.y+(Math.cos(angle)*drop+Math.sin(angle)*offset)*S};
}
function circle(ctx,x,y,r,col){
 ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,TAU);
 ctx.fillStyle=col;ctx.fill();
}
function glow(ctx,x,y,r,col){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,opt.metal?opt.glow+'00':'rgba(255,118,32,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function star(ctx,x,y,r,col){
 ctx.beginPath();ctx.moveTo(x,y-r);
 ctx.quadraticCurveTo(x+r*.07,y-r*.07,x+r,y);
 ctx.quadraticCurveTo(x+r*.07,y+r*.07,x,y+r);
 ctx.quadraticCurveTo(x-r*.07,y+r*.07,x-r,y);
 ctx.quadraticCurveTo(x-r*.07,y-r*.07,x,y-r);
 ctx.fillStyle=col;ctx.fill();
}
function background(now){
 const p=center();
 bg.fillStyle=dark?opt.night:opt.light;bg.fillRect(0,0,W,H);

 bg.save();
 bg.globalAlpha=blend;
 const nebula=bg.createRadialGradient(W*.73,H*.25,0,W*.73,H*.25,W*.55);
 nebula.addColorStop(0,'#4530644a');
 nebula.addColorStop(1,'#45306400');
 bg.fillStyle=nebula;bg.fillRect(0,0,W,H);
 bg.restore();

 if(blend>0)for(let i=0;i<stars.length*opt.stars/100;i++){
  const a=stars[i];
  let x=a.x*W,y=a.y*H;
  let dx=x-p.x,dy=y-p.y;
  let r=Math.hypot(dx,dy)||1;
  let theta=Math.atan2(dy,dx);
  const gravity=clamp(115*S/r,0,1);
  const lens=500*S*S/(r+12*S);
  const attraction=energy*Math.pow(gravity,.55);
  theta+=attraction*2.2+gravity*.045*Math.sin(time*.4);
  r=r+lens;
  r*=1-attraction*.65;
  if(r<27*S)continue;
  x=p.x+Math.cos(theta)*r;
  y=p.y+Math.sin(theta)*r;
  const col=a.tone>.8?'#ffe1b5':a.tone>.55?'#b7ccfa':'#f7f3eb';
  bg.globalAlpha=blend*(.32+.61*Math.sin(time*a.speed+a.p)**2);
  if(attraction>.08){
   bg.beginPath();
   bg.arc(p.x,p.y,r,theta-attraction*.25,theta);
   bg.lineWidth=a.r*.8;
   bg.strokeStyle=col;bg.stroke();
  }else{
   circle(bg,x,y,a.r,col);
   if(a.r>1.46)star(bg,x,y,a.r*2.1,col);
  }
 }
 bg.globalAlpha=1;

 if(blend<1)for(const a of dust){
  const x=a.x*W+Math.sin(time*.3+a.p)*12;
  const y=a.y*H+Math.cos(time*.28+a.p)*8;
  bg.globalAlpha=(1-blend)*.23;
  circle(bg,x,y,a.r,'#967c5c');
 }
 bg.globalAlpha=1;

 bg.save();
 bg.translate(p.x,p.y);
 bg.rotate(diskTilt);
 for(let i=0;i<4;i++){
  const r=(105+i*33)*S;
  bg.beginPath();
  bg.ellipse(0,0,r,r*.42,0,0,TAU);
  bg.strokeStyle=blend>.5?'#f6c68710':'#997c5814';
  bg.lineWidth=.7;bg.stroke();
 }
 bg.restore();

 glow(bg,p.x,p.y,175*S,'rgba(224,99,26,'+(.055+blend*.21+energy*.18)+')');
 bg.fillStyle=bg.createPattern(grain,'repeat');
 bg.fillRect(0,0,W,H);
}
function drawCord(){
 c.lineCap='round';c.lineJoin='round';
 const path=new Path2D();path.moveTo(W/2,0);
 for(let i=0;i<8;i++){
  const a=pos(points[i]),b=pos(points[i+1]);
  path.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)
 }
 const tip=pos(end);path.lineTo(tip.x,tip.y);
 c.save();
 c.shadowColor='#fa922d';
 c.shadowBlur=blend*9;
 c.lineWidth=1.5*S*opt.width;c.strokeStyle=mix(0x7c6148,0xf4ac60);c.stroke(path);
 c.lineWidth=.56*S*opt.width;c.strokeStyle=mix(0xe6c69c,0xffeac0);c.stroke(path);
 c.restore();

 for(let i=0;i<7;i++){
  const u=(time*.34+i/7)%1;
  const k=Math.min(7,Math.floor(u*8));
  const f=u*8-k;
  const a=pos(points[k]),b=pos(points[k+1]);
  const x=lerp(a.x,b.x,f),y=lerp(a.y,b.y,f);
  c.globalAlpha=.26+blend*.68;
  glow(c,x,y,5*S,'#ffb965bb');
  circle(c,x,y,.8*S,'#fff1cc');
 }
 c.globalAlpha=1;
 c.save();c.translate(W/2,0);c.scale(S,S);
 const metal=c.createLinearGradient(-17,0,17,0);
 ['#3c3025','#8c6b44','#e4b87c','#654621','#33241a','#b68c55','#694722'].forEach((v,i)=>metal.addColorStop(i/6,v));
 c.fillStyle=metal;c.beginPath();c.roundRect(-17,-5,34,12,3);c.fill();
 c.beginPath();c.ellipse(0,7,16,3,0,0,TAU);
 c.fillStyle='#50341d';c.fill();
 circle(c,0,8,3,'#d0a163');
 c.restore();

 const e=pos(end),p=center();
 const dx=p.x-e.x,dy=p.y-e.y;
 const d=Math.hypot(dx,dy)||1;
 c.beginPath();c.moveTo(e.x,e.y);
 c.lineTo(p.x-dx/d*27*S*opt.size,p.y-dy/d*27*S*opt.size);
 c.strokeStyle=mix(0xa5763c,0xffcb79);c.lineWidth=1.7*S*opt.width;c.stroke();
}
function disk(front){
 const flatten=.205+.022*Math.sin(time*.32)+pull*.105-energy*.055;
 c.save();
 c.rotate(diskTilt+angle*pull*.32);
 const start=front?0:PI,end=front?PI:TAU;
 for(let i=0;i<80;i++){
  const f=i/79,r=31+f*56;
  const temp=Math.pow(1-f,1.5);
  const alpha=(.21+.66*temp)*(1-f*.8);
  c.beginPath();c.ellipse(0,0,r,r*flatten,0,start,end);
  c.strokeStyle=mix(0xb96126,0xffe1a2,temp);
  c.globalAlpha=alpha*(.63+.37*blend);
  c.lineWidth=1.3;c.stroke();
 }
 c.globalAlpha=1;
 c.save();
 c.globalCompositeOperation=blend>.3?'lighter':'source-over';
 for(const a of diskParticles){
  const speed=a.speed;
  const theta=a.a+(orbitTime+pull*.86)*speed;
  const sine=Math.sin(theta);
  if((sine>0)!==front)continue;
  const x=Math.cos(theta)*a.r;
  const y=sine*a.r*flatten+a.height*.52;
  const heat=1-(a.r-31)/55;
  const doppler=.55+.45*(1-Math.cos(theta))*.5;
  const alpha=a.brightness*(.21+.7*heat)*doppler;
  c.globalAlpha=clamp(alpha*(.9+energy*.8),0,1);
  const col=a.tone>.84?'#fff0bb':a.tone>.49?'#ff9c3c':'#e75314';
  const trail=.025+(.06*energy+.055*pull)*speed;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(Math.cos(theta-trail)*a.r,Math.sin(theta-trail)*a.r*flatten+a.height*.52);
  c.strokeStyle=col;c.lineWidth=a.size;c.stroke();
 }
 c.restore();
 c.globalAlpha=1;
 for(let i=0;i<6;i++){
  const r=32+i*2.1;
  c.beginPath();c.ellipse(0,0,r,r*flatten,0,start,end);
  c.strokeStyle=i<2?'#ffdfa078':'#ff8f3444';
  c.lineWidth=.6;c.stroke();
 }
 c.restore();
}
function drawLens(){
 c.save();c.rotate(diskTilt);
 c.shadowColor='#fb741c';c.shadowBlur=12;
 for(let i=0;i<22;i++){
  const f=i/21;
  const r=28+f*12;
  const ry=28+f*9;
  c.beginPath();
  c.ellipse(0,0,r,ry,0,PI,TAU);
  c.strokeStyle=i<4?'#fff0c0':'#ff9638';
  c.globalAlpha=(1-f)*(.27+.36*blend);
  c.lineWidth=.85;c.stroke();
 }
 c.shadowBlur=0;
 for(const a of lensParticles){
  const theta=PI+((a.a+orbitTime*a.speed*.55)%PI);
  const x=Math.cos(theta)*a.r;
  const y=Math.sin(theta)*(a.r*.9);
  c.globalAlpha=.15+.75*Math.sin(a.p+time*1.8)**2;
  circle(c,x,y,a.size,a.r<32?'#ffe6ae':'#fd8a2b');
 }
 c.globalAlpha=1;
 c.beginPath();c.ellipse(0,0,31,28.8,0,0,PI);
 c.strokeStyle='#f8a65777';c.lineWidth=1.8;c.stroke();
 c.restore();
}
function drawInfall(){
 c.save();
 c.rotate(diskTilt);
 for(const a of infall){
  const u=(a.p+orbitTime*a.speed*.075)%1;
  const radius=31+(1-u)**1.6*(74+a.r*50);
  const theta=a.a+u*5.2+orbitTime*.15+pull*u*2.8;
  const x=Math.cos(theta)*radius;
  const y=Math.sin(theta)*radius*.7;
  if(Math.hypot(x,y)<31)continue;
  c.globalAlpha=Math.sin(u*PI)*(.08+.22*blend+.6*energy);
  const col=a.r>.5?'#ffb060':'#e67738';
  circle(c,x,y,a.size,col);
 }
 c.restore();
}
function drawBlackHole(){
 const p=center();
 c.save();c.translate(p.x,p.y);c.scale(S,S);
 // A collapsed rim on the inward pass opens into a rotating corona on return.
 const expansion=opt.size*(1+pull*.07+energy*(dark?-.085:.145));
 if(energy>.01){
  c.save();c.rotate(diskTilt);c.scale(opt.size,opt.size*.63)
  for(let i=0;i<16;i++){
   const phase=(elapsed*(dark?-1:1)+i*.618+1)%1
   const a=i*2.4+phase*1.7,r=37+phase*55
   c.globalAlpha=energy*Math.sin(phase*PI)*.8
   c.strokeStyle=i%3?opt.glow:'#fff4dc';c.lineWidth=.7+phase
   c.beginPath();c.arc(0,0,r,a,a+.14+phase*.22);c.stroke()
  }
  c.restore()
 }
 c.scale(expansion,expansion);

 glow(c,0,0,98,'rgba(246,106,22,'+(.13+.24*blend+energy*.18)+')');
 glow(c,0,0,52,'rgba(255,167,49,'+(.3+.2*blend)+')');
 drawInfall();
 // A second, counter-rotating photon ring winds up during a tug.
 c.save();c.rotate(diskTilt)
 c.scale(1,.68+.18*pull)
 for(let i=0;i<11;i++){
  const start=i*2.4-orbitTime*(1+i*.06)-pull*.72
  c.beginPath();c.arc(0,0,44+i*1.75,start,start+.17+i*.025)
  c.strokeStyle=i%2?'#ff932b':'#ffe5ac'
  c.globalAlpha=(.23+.37*energy+.32*pull)*(1-i/13)
  c.lineWidth=.48+i*.073;c.stroke()
 }
 c.restore()
 // Paired streams spiral in from opposite sides as the tug tightens.
 const accretion=clamp(pull*1.6+energy,0,1)
 if(accretion>.01){
  c.save();c.rotate(diskTilt)
  for(let arm=0;arm<2;arm++){
   c.beginPath()
   for(let j=0;j<=48;j++){
    const u=j/48,r=91-61*u
    const a=arm*PI+orbitTime*2+u*(2.4+accretion*2.1)+angle
    c.lineTo(r*Math.cos(a),r*Math.sin(a)*(.38+.21*u))
   }
   c.globalAlpha=.26*accretion;c.lineWidth=3.6;c.strokeStyle='#ff7823';c.stroke()
   c.globalAlpha=.85*accretion;c.lineWidth=.85;c.strokeStyle='#ffecae';c.stroke()
  }
  c.restore()
 }
 // Opposed arcs bend over the event horizon as the disk inclines.
 const pressure=Math.min(1,pull+energy)
 if(pressure>.01){
  c.save();c.rotate(diskTilt)
  const direction=dark?1:-1
  for(const sign of [-1,1]){
   c.save();c.scale(sign,sign)
   const lens=c.createLinearGradient(-65,0,65,0)
   lens.addColorStop(0,'#ff742000');lens.addColorStop(.37,'#ff9229')
   lens.addColorStop(.56,'#fff5d5');lens.addColorStop(1,'#ff852500')
   c.strokeStyle=lens
   for(let i=0;i<6;i++){
    const phase=(i/6+elapsed*direction+1)%1
    const height=35+phase*19*pressure
    c.globalAlpha=pressure*Math.sin(phase*PI)*.73
    c.lineWidth=.65+phase*1.55
    c.beginPath();c.moveTo(-72,0)
    c.bezierCurveTo(-34,-2,-46,-height,0,-height)
    c.bezierCurveTo(38,-height,31,-6,71,0);c.stroke()
   }
   c.restore()
  }
  c.restore()
 }
 disk(false);
 drawLens();

 c.save();
 c.shadowColor='#ff7b20';c.shadowBlur=23;
 circle(c,0,0,28.8,'#ffb359');
 c.shadowBlur=9;
 circle(c,0,0,28.1,'#fff1c8');
 c.restore();

 const core=c.createRadialGradient(-5,-6,0,0,0,27.4);
 core.addColorStop(0,'#010103');
 core.addColorStop(.82,'#030305');
 core.addColorStop(.96,'#0d0807');
 core.addColorStop(1,'#3c180a');
 circle(c,0,0,27.7,core);

 c.beginPath();c.arc(0,0,27.9,0,TAU);
 c.strokeStyle='#ffd697';c.lineWidth=.62;c.stroke();

 disk(true);

 c.save();c.rotate(diskTilt);
 c.globalCompositeOperation=blend>.3?'lighter':'source-over';
 const beam=c.createLinearGradient(-103,0,103,0);
 beam.addColorStop(0,'#ff8c1f00');
 beam.addColorStop(.18,'#ff99345a');
 beam.addColorStop(.41,'#ffd18baa');
 beam.addColorStop(.53,'#fff0be88');
 beam.addColorStop(.76,'#ff9c4366');
 beam.addColorStop(1,'#ff6e1400');
 c.strokeStyle=beam;
 c.shadowColor='#ff8a30';c.shadowBlur=9;
 c.beginPath();c.moveTo(-103,1);
 c.bezierCurveTo(-38,1,-32,9,0,8);
 c.bezierCurveTo(32,7,49,0,103,0);
 c.lineWidth=1.25;c.stroke();
 c.restore();

 const t=time*.34;
 const gx=Math.cos(t)*28;
 const gy=Math.sin(t)*28;
 c.globalAlpha=.52+.36*Math.sin(time*1.2)**2;
 glow(c,gx,gy,9,'#ffb768aa');
 star(c,gx,gy,2.9,'#ffe4a3');
 c.restore();


}
// Liquid-metal renderer. Elastic shape and free droplets follow the cord clock.
let stretch=0,stretchV=0,wobble=0,wobbleV=0,horizontal=0,horizontalV=0
let rippleOrigin={x:0,y:0},droplets=[]
function splash(){
 rippleOrigin=center()
 wobbleV=-.018-.021*force;stretchV=-.021-.027*force
 droplets=Array.from({length:13},(_,i)=>({
  angle:i*TAU/13+random()*.28,r:1.6+random()*3.2,
  range:(48+random()*58)*(.76+force*.48),delay:random()*.12
 }))
}
function drawBeads(){
 const target=center()
 for(const bead of droplets){
  const u=(elapsed-bead.delay)/.82
  if(u<=0||u>=1)continue
  const arc=Math.sin(PI*u),scale=S*opt.size,travel=arc*bead.range*scale
  const a=bead.angle+(dark?1:-1)*u*(.45+.32*force)
  const x=lerp(rippleOrigin.x,target.x,u)+Math.cos(a)*travel
  const y=lerp(rippleOrigin.y,target.y,u)+(Math.sin(a)*.75-.48+.6*u)*travel
  const gap=Math.hypot(x-target.x,y-target.y)/scale
  if(gap<=27)continue
  // A liquid bridge pinches off under tension and reconnects on contact.
  const neck=clamp((gap-27)/22,0,1),elongation=1+.88*(1-neck)
  if(neck<1&&gap>31){
   const length=gap-28,half=bead.r*Math.sqrt(arc),throat=half*(1-neck)
   c.save();c.translate(target.x,target.y);c.rotate(Math.atan2(y-target.y,x-target.x));c.scale(scale,scale)
   const bridge=new Path2D()
   bridge.moveTo(28,-half*1.7)
   bridge.bezierCurveTo(31,-throat,28+length*.72,-throat,gap,-half*.65)
   bridge.lineTo(gap,half*.65)
   bridge.bezierCurveTo(28+length*.72,throat,31,throat,28,half*1.7)
   bridge.closePath();c.globalAlpha=Math.min(1,(1-neck)*4)
   c.fillStyle=grad(0,-half,0,half,'#445573','#f5fbff','#26334a','#bccdea')
   c.fill(bridge);c.restore()
  }
  c.save();c.translate(x,y);c.rotate(Math.atan2(y-target.y,x-target.x))
  c.scale(elongation,1/Math.sqrt(elongation))
  mercurySphere(c,0,0,bead.r*scale*Math.sqrt(arc*neck))
  c.restore()
 }
}
function grad(x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function stroke(p,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.stroke(p);
}
function chrome(a,b){
 return grad(a,0,b,0,'#343942','#777f8e','#f9fcff','#b6bfcc','#525a68','#171b24','#8892a3','#f8fcff','#5b6471');
}
function drawBackground(now){
 const p=center();
 bg.fillStyle=dark?opt.night:opt.light
 bg.fillRect(0,0,W,H)
 bg.save();
 bg.translate(W/2,(rest+62*opt.size)*S);
 for(let i=0;i<4;i++){
  bg.beginPath();
  bg.ellipse(0,40*S,(68+i*34)*S,(13+i*9)*S,0,0,TAU);
  bg.strokeStyle=blend>.5?'#bdc8e111':'#75829518';
  bg.lineWidth=.7;bg.stroke();
 }
 bg.restore();

 const age=elapsed;
 if(age>=0&&age<1){
  for(let i=0;i<3;i++){
   const u=clamp(age-i*.085,0,1);
   if(u===0)continue;
   const r=Math.hypot(W,H)*.68*(1-Math.pow(1-u,2.4));
   bg.beginPath();bg.arc(rippleOrigin.x,rippleOrigin.y,r,0,TAU);
   bg.strokeStyle='rgba(175,197,225,'+(.36*(1-u))+')';
   bg.lineWidth=1.3-i*.25;bg.stroke();
   bg.beginPath();bg.arc(rippleOrigin.x,rippleOrigin.y,r+4,0,TAU);
   bg.strokeStyle='rgba(255,255,255,'+(.18*(1-u))+')';
   bg.lineWidth=3;bg.stroke();
  }
 }

 for(let i=0;i<Math.round(dust.length*opt.stars/100);i++){
  const a=dust[i];
  const x=a.x*W+Math.sin(time*opt.orbit+a.p)*12;
  const y=a.y*H+Math.cos(time*opt.orbit+a.p)*9;
  bg.globalAlpha=(.13+.24*blend)*(.3+.7*Math.sin(time*opt.orbit+a.p)**2);
  circle(bg,x,y,a.r,mix(0x8693a6,0xe1eafa));
 }
 bg.globalAlpha=1;
 bg.globalAlpha=.13+.25*blend+.24*energy; glow(bg,p.x,p.y,135*S,opt.glow);bg.globalAlpha=1;

 bg.save();
 bg.translate(p.x,(rest+110*opt.size)*S);
 bg.scale(1,.14);
 const shadow=bg.createRadialGradient(0,0,0,0,0,49*S);
 shadow.addColorStop(0,'rgba(19,27,44,'+(.13+.16*blend)+')');
 shadow.addColorStop(1,'rgba(24,32,51,0)');
 circle(bg,0,0,49*S,shadow);
 bg.restore();

 bg.fillStyle=bg.createPattern(grain,'repeat');bg.fillRect(0,0,W,H);
}
function drawChain(){
 c.lineCap='round';c.lineJoin='round';
 for(let i=0;i<points.length-1;i++){
  const a=pos(points[i]),b=pos(points[i+1]);
  const dx=b.x-a.x,dy=b.y-a.y;
  const length=Math.hypot(dx,dy);
  c.save();
  c.translate(a.x,a.y);
  c.rotate(Math.atan2(dy,dx)-PI/2);
  const width=(1.55+Math.pow(i/7,5)*1.1)*S*opt.width;
  c.fillStyle=chrome(-width,width);
  c.beginPath();c.roundRect(-width,-1,width*2,length+2,width*.7);c.fill();
  c.restore();
 }
 c.save();c.translate(W/2,0);c.scale(S,S);
 c.fillStyle=chrome(-19,19);
 c.beginPath();c.roundRect(-19,-6,38,13,4);c.fill();
 c.beginPath();c.ellipse(0,7,18,3.8,0,0,TAU);
 c.fillStyle=grad(-18,0,18,0,'#3d444f','#a5aeba','#e3e9f0','#636c7b','#292e39');
 c.fill();
 circle(c,0,8,3.8,chrome(-4,4));
 c.restore();
}

function mercurySphere(ctx,x,y,r){
 const g=ctx.createRadialGradient(x-r*.38,y-r*.48,r*.04,x,y,r);
 g.addColorStop(0,'#ffffff');
 g.addColorStop(.22,'#c6ced9');
 g.addColorStop(.45,'#646f80');
 g.addColorStop(.6,'#202734');
 g.addColorStop(.8,'#9ba8ba');
 g.addColorStop(.94,'#edf4ff');
 g.addColorStop(1,'#59616d');
 circle(ctx,x,y,r,g);
 circle(ctx,x-r*.32,y-r*.35,r*.19,'#ffffffcc');
}
function drawDrop(){
 const e=pos(points[8]);
 c.save();
 c.translate(e.x,e.y);c.rotate(angle);c.scale(S*opt.size,S*opt.size);

 const extension=stretch*32;
 const sy=clamp(1+stretch*.32+wobble,.76,1.38);
 const sx=1/Math.sqrt(sy);
 const r=34*sx;
 const cy=62+extension;
 const bottom=cy+34*sy;
 const h=horizontal;
 const body=new Path2D();

 const throat=2.4/(1+stretch*1.65);
 body.moveTo(-2.3,-3);
 body.bezierCurveTo(-throat,15,-throat*2+h*.15,cy-39*sy,-r*.57+h*.28,cy-29*sy);
 body.bezierCurveTo(-r*.96+h*.43,cy-17*sy,-r*1.08+h*.72,cy-4*sy,-r*.96+h,cy+9*sy);
 body.bezierCurveTo(-r*.84+h,cy+26*sy,-r*.45+h,bottom,h,bottom);
 body.bezierCurveTo(r*.49+h,bottom,r*.87+h,cy+23*sy,r*.96+h,cy+8*sy);
 body.bezierCurveTo(r*1.06+h*.66,cy-7*sy,r*.92+h*.43,cy-20*sy,r*.54+h*.25,cy-30*sy);
 body.bezierCurveTo(throat*2+h*.14,cy-40*sy,throat,15,2.3,-3);
 body.closePath();

 glow(c,h,cy,62,'rgba(152,184,238,'+(.05+blend*.23)+')');

 c.save();c.clip(body);
 const base=c.createLinearGradient(-r,0,r,0);
 const palette=[
  [0,'#343d4c'],[.09,'#a0adbf'],[.17,'#f4f8ff'],
  [.25,'#d7e0ed'],[.39,'#737e91'],[.53,'#343c4b'],
  [.69,'#111722'],[.81,'#5a6476'],[.93,'#dfe9f8'],[1,'#626f83']
 ];
 palette.forEach(a=>base.addColorStop(a[0],a[1]));
 c.fillStyle=base;c.fillRect(-70,-10,140,180);

 c.save();c.translate(h,cy);
 c.scale(sx,sy);

 const sphere=c.createRadialGradient(-12,-17,1,1,0,40);
 sphere.addColorStop(0,'#f9fcff');
 sphere.addColorStop(.17,'#d9e2ef');
 sphere.addColorStop(.38,'#8491a3');
 sphere.addColorStop(.58,'#242c39');
 sphere.addColorStop(.72,'#111723');
 sphere.addColorStop(.87,'#8b98aa');
 sphere.addColorStop(1,'#ebeef5');
 c.fillStyle=sphere;c.fillRect(-45,-42,90,89);

 const sweep=(dark?elapsed:1-elapsed)
 const shift=Math.sin(time*.55*opt.orbit)*2.2+h*.08+angle*9+wobble*14-stretch*6+energy*7*Math.sin(sweep*TAU);
 if(energy>.01){
  const band=46*(2*sweep-1)
  const caustic=c.createLinearGradient(-36,band-9,-30,band+9)
  caustic.addColorStop(0,'#ffffff00');caustic.addColorStop(.54,'#ffffffcb');caustic.addColorStop(1,'#ffffff00')
  c.save();c.globalAlpha=energy;c.fillStyle=caustic;c.fillRect(-42,-42,84,84);c.restore()
 }
 // Bent window reflections move against the weight of the mercury.
 c.save();c.rotate(-angle*.8+wobble*.42)
 for(let j=0;j<3;j++){
  const x=4+j*6+shift*.58
  c.beginPath();c.moveTo(x,-30+j*2);c.quadraticCurveTo(x+9,-25,x+11,-13)
  c.lineTo(x+8,-11);c.quadraticCurveTo(x+6,-22,x-3,-29+j*2)
  c.fillStyle='rgba(241,251,255,'+(.68-.15*j)+')';c.fill()
 }
 c.restore()
 const horizon=new Path2D();
 horizon.moveTo(-40,-13+shift);
 horizon.bezierCurveTo(-24,-5+shift,-13,1+shift,0,2+shift);
 horizon.bezierCurveTo(15,3+shift,26,-2+shift,40,-16+shift);
 horizon.lineTo(42,14);horizon.lineTo(-42,14);horizon.closePath();
 c.fillStyle=grad(0,-11,0,14,'#222936','#0c111a','#343c4a','#7b8697');
 c.fill(horizon);
 // A reflected ripple crosses the horizon as the neck recoils.
 const ripple=clamp(Math.abs(wobble)*6+Math.abs(stretchV)*12,0,1);
 if(ripple>.01){
  c.save();c.globalAlpha=ripple*.72;
  for(let i=0;i<3;i++){
   const y=shift+4+i*2.9;
   c.beginPath();c.moveTo(-32,y-8);
   c.bezierCurveTo(-9,y+6+wobble*42,12,y-wobble*36,32,y-6);
   c.strokeStyle=i===1?'#c3e6ff':'#718caa';c.lineWidth=.9-i*.2;c.stroke();
  }
  c.restore();
 }

 const lower=new Path2D();
 lower.moveTo(-39,3+shift);
 lower.bezierCurveTo(-26,21+shift,14,19+shift,37,-2+shift);
 lower.lineTo(40,44);lower.lineTo(-40,44);lower.closePath();
 c.fillStyle=grad(0,4,0,37,'#586475','#d5deeb','#f1f5fa','#6c788b','#1a2331');
 c.fill(lower);

 const reflection=new Path2D();
 reflection.moveTo(-31,-5);
 reflection.bezierCurveTo(-31,-25,-17,-36,-4,-35);
 reflection.bezierCurveTo(-15,-27,-20,-14,-22,1);
 reflection.bezierCurveTo(-23,8,-20,15,-15,22);
 reflection.bezierCurveTo(-28,17,-31,8,-31,-5);
 const soft=grad(-32,-14,-10,4,'#ffffff17','#ffffffd9','#f5f9ff88','#ffffff00');
 c.fillStyle=soft;c.fill(reflection);

 const panel=new Path2D();
 panel.moveTo(-18,-29);
 panel.bezierCurveTo(-9,-38,6,-36,14,-29);
 panel.lineTo(5,-17);
 panel.bezierCurveTo(-4,-21,-9,-20,-15,-16);
 panel.closePath();
 c.fillStyle=grad(-16,-32,8,-17,'#ffffffb8','#ffffff70','#f4f8ff0d');
 c.fill(panel);

 const side=new Path2D();
 side.moveTo(19,-24);
 side.bezierCurveTo(32,-10,32,11,18,25);
 side.bezierCurveTo(26,9,25,-9,19,-24);
 c.fillStyle='#f4f8ffad';c.fill(side);

 const rim=new Path2D();
 rim.moveTo(-25,18);
 rim.bezierCurveTo(-9,37,14,33,25,13);
 rim.bezierCurveTo(15,27,-9,28,-25,18);
 c.fillStyle='#ffffffa0';c.fill(rim);

 c.globalAlpha=.22+blend*.38;
 const blue=c.createRadialGradient(15,14,0,15,14,22);
 blue.addColorStop(0,opt.glow);
 blue.addColorStop(1,opt.glow+'00');
 c.fillStyle=blue;c.fillRect(-40,-40,80,80);
 c.globalAlpha=1;

 c.beginPath();c.ellipse(-16+shift*.2,-22,4.3,1.6,-.61,0,TAU);
 c.fillStyle='#ffffffed';c.fill();
 circle(c,-21,-17,1.3,'#ffffffcc');

 c.restore();

 const neck=new Path2D();
 neck.moveTo(-.8,-2);
 neck.bezierCurveTo(-1,16,-3,cy-41,-14+h*.35,cy-26);
 stroke(neck,'#f2f7ffbd',1.15);
 const neck2=new Path2D();
 neck2.moveTo(1.3,-1);
 neck2.bezierCurveTo(1,18,3.5,cy-41,13+h*.35,cy-28);
 stroke(neck2,'#262e3b9c',1.05);
 c.restore();

 stroke(body,mix(0x707b8b,0xbac9df),.63);

 const leftEdge=new Path2D();
 leftEdge.moveTo(-2,1);
 leftEdge.bezierCurveTo(-2,20,-6+h*.2,cy-38,-r*.6+h*.3,cy-28);
 leftEdge.bezierCurveTo(-r+h*.55,cy-11,-r+h,cy+9,-r*.7+h,cy+22);
 stroke(leftEdge,'#ffffffa8',.52);
 c.restore();


}

// Fixed steps keep the spring response identical across refresh rates.
/* shared dynamics */
let finish=makeFinish(c,opt)
let interrupt=null,force=.5,sample,velocity=0,throwX=0,throwY=0,framesSeen=0,sampleTime=0
// Preserve the grab offset when catching a moving pendant. As the user
// pulls, tension gradually transfers control from the pendulum to the hand.
let catchX=0,catchY=0
function step(){
 const oldX=end.x,oldY=end.y
 if(mouse.down){
  const give=clamp(Math.sqrt(finish.mass*opt.elasticity),.75,1.75)
  const response=clamp(Math.sqrt(finish.stiffness)/give,.45,1.7)
  const grip=1-mouse.progress
  end.x+=(mouse.x+catchX*grip-end.x)*(1-Math.pow(.58,response))
  end.y+=(mouse.y+catchY*grip-end.y)*(1-Math.pow(.48,response))
  vx=.75*vx+.25*(end.x-oldX);vy=.75*vy+.25*(end.y-oldY)
 }else{
  // The hanging mass traces an arc. Stretch and sideways swing settle at different rates.
  const radius=Math.max(24,Math.hypot(end.x-120,end.y))
  // Resolve velocity along and across the line. Recoil dies away before the swing.
  const nx=(end.x-120)/radius,ny=end.y/radius
  const mass=finish.mass*Math.sqrt(opt.size)
  const extension=clamp((radius-rest)/Math.max(1,threshold),0,1.2)
  const stiffening=finish.material==='Elastic'?.38:finish.material==='Silk'?.09:.18
  const spring=.014*opt.spring*finish.stiffness*(1+stiffening*extension**2)/(mass*(opt.elasticity||1))
  const radial=vx*nx+vy*ny
  const gravity=.46*(opt.gravity||1)
  // Keep enough radial energy for a soft overshoot without changing lateral drag.
  const loss=Math.min(finish.loss,.78)
  const force=Math.max(0,gravity+(radius-rest)*spring+radial*(1.15-.16*(opt.elasticity||1))*Math.sqrt(spring)*opt.damping*loss)
  const air=.0014*Math.abs(vx*ny-vy*nx)*opt.size
  const drag=Math.exp(-(.022*finish.loss*opt.damping+air)/Math.sqrt(mass))
  vx=(vx-nx*force)*drag
  vy=(vy+gravity-ny*force)*drag
  end.x+=clamp(vx,-6,6);end.y+=clamp(vy,-7,7)
 }
 // A transverse wave travels up the strand and inverts at its fixed end.
 waveAge+=1/120
 const crossing=.072+.054*finish.flex*Math.sqrt(finish.mass*opt.elasticity)
 const taut=clamp((end.y-rest)/threshold,0,1)
 const bend=finish.flex,radiusNow=Math.hypot(end.x-120,end.y)
 let previous=120
 for(let i=1;i<8;i++){
  const p=points[i],t=i/8
  const curve=previous+points[i+1].x-2*p.x
  previous=p.x
  const lag=vx*(1.1+t*.5)+angularV*48
  let residual=0
  if(waveAge<crossing*2.5){
   const phase=waveAge/crossing
   const up=phase-1+t,down=phase-1-t
   residual=waveKick*(Math.exp(-28*up*up)-.58*Math.exp(-28*down*down))
  }
  const target=120+(end.x-120)*t+Math.sin(t*PI)*(residual-lag*bend*(1-taut))
  const tension=.15+.12*taut+.065/bend
  p.v=clamp(((p.v||0)+curve*tension+(target-p.x)*.105)*finish.retention,-8,8)
  p.x+=p.v
  p.y=lerp(8,end.y,t)+Math.min(5,Math.max(0,rest-radiusNow)*.18)*Math.sin(PI*t)*bend
 }
 const inclination=clamp(-Math.atan2(end.x-points[7].x,Math.max(10,end.y-points[7].y))*.44*opt.swing*finish.twist+windup,-.68,.68)
 angularV=(angularV+(inclination-angle)*.026/finish.mass)*.84
 angle+=angularV
 if(!mouse.down)windup*=.938
 tiltVelocity=(tiltVelocity+(-.16+angle*.5-diskTilt)*.022)*.9
 diskTilt+=tiltVelocity
 pull+=(clamp((end.y-rest)/threshold,0,1)-pull)*.12
 if(opt.metal){
  const speedY=end.y-oldY
  stretchV=(stretchV+(.41*pull-stretch)*.033+speedY*.001)*(1-.105*opt.damping)
  stretch=clamp(stretch+stretchV,-.18,.55)
  wobbleV=(wobbleV-wobble*.042+speedY*.001)*.91
  wobble=clamp(wobble+wobbleV,-.16,.16)
  horizontalV=(horizontalV-horizontal*.035+(end.x-oldX)*.01)*.92
  horizontal=clamp(horizontal+horizontalV,-8,8)
 }
}
let paintArt=null,switched=false,swung=false
function prepareArt(){
 paintArt?.dispose?.()
 const env={finish,main,schedule,reduce:reduced,c,bg,points,mouse,threshold,clamp,lerp,PI,TAU,rgb,mini}
 paintArt=opt.scene?sceneArt({...env,scene:sceneFactories[opt.art]}):opt.art?cordArt[opt.art](env):null
 switched=false
}
if(!mini)prepareArt()
main.addEventListener('pointermove',e=>{if(paintArt?.track){idle=0;paintArt.track(e)}})
main.addEventListener('pointerleave',()=>paintArt?.track?.(null))
 // The homepage handle is small. Let the wings bank before the cursor reaches it.
 const meadow=main.closest('#liveCord')?.closest('.hero')
 function followPointer(e){
  if(!visible||mouse.down||reduced.matches||opt.art!=='butterfly'||e.pointerType!=='mouse')return
  idle=0
  paintArt?.track?.(e.type==='pointerleave'?null:e)
 }
 meadow?.addEventListener('pointermove',followPointer)
 meadow?.addEventListener('pointerleave',followPointer)
let waveAge=1,waveKick=0,windup=0,previousTurn=0,turn=0,latched=false
function instruction(){return finish.verb+' or tap to switch themes.'}
function steer(x,amount){
 const room=Math.max(9,W/(2*S)-(opt.scene?96:74)*opt.size)
 const side=Math.min(74*finish.sway,room)
 mouse.x=120+clamp(side*Math.tanh(x/side)*opt.swing,-room,room)
 const range=finish.latch==='Tug'?29:finish.latch==='Slide'?20:finish.latch==='Wrap'?36:finish.material==='Elastic'?60:49
 const space=opt.scene?Math.max(12,H/S-rest-95*opt.size):62
 mouse.y=rest+Math.min(space,range*amount)
}
function labels(){
 handle.setAttribute('aria-label',(opt.name||(opt.metal?'Mercury':'Ember'))+' dark mode')
 hint.textContent=instruction()
 handle.setAttribute('aria-checked',String(dark))
 main.dataset.latch=finish.latch
 main.querySelector('.phase').textContent=opt.art?(dark?opt.nightLabel:opt.day):opt.metal?(dark?'Graphite':'Silver'):dark?'Event horizon':'Visible light'
 main.querySelector('h1').textContent=opt.name||(opt.metal?'Mercury':'Ember')
}
let wake=0,resizeTimer=0,measureNextFrame=false
function schedule(){
 clearTimeout(wake)
 if(!destroyed&&!frame&&visible&&!document.hidden&&W)frame=requestAnimationFrame(render)
}
function sync(){
 const next=root.classList.contains('dark')
 if(next===dark)return
 idle=0
 dark=next;from=blend;to=+dark;elapsed=reduced.matches||!visible||document.querySelector('[data-cord-wave]')?1:0
 switched=!elapsed;swung=switched
 if(opt.metal&&!elapsed)splash()
 labels();schedule()
}
function render(now){
 // Resizing clears both canvases. Measure inside the paint frame so a
 // browser never presents the cleared backing stores during a drag.
 if(measureNextFrame){
  measureNextFrame=false
  resize()
 }
 frame=0
 if(destroyed||!visible||!W||document.hidden||main.closest("[inert]"))return
 const dt=Math.min(.05,(now-last)/1000||.016)
 // Reserve full refresh for input, releases and active reveals.
 if(!reduced.matches&&idle>1.5&&!mouse.down&&testStart===null&&elapsed===1&&now-last<31){
  schedule();return
 }
 if((!mini||hanging)&&!reduced.matches&&idle<1.5){
  if(!sampleTime||now-last>350){sampleTime=now;framesSeen=0}
  else if(++framesSeen&&now-sampleTime>=450){
   const meter=main.closest('#cordStudio')?.querySelector('#cordRate')
   const fps=Math.round(framesSeen*1000/(now-sampleTime))
   slowSamples=fps<39?Math.max(0,slowSamples)+1:fps>55?Math.min(0,slowSamples)-1:0
   if(!opt.quality&&((!economy&&slowSamples>=2)||(economy&&slowSamples<=-6))){
    economy=!economy;slowSamples=0;resize()
   }
   if(meter)meter.textContent=fps+' fps'+(economy&&!opt.quality?' · adaptive':'')
   sampleTime=now;framesSeen=0
  }
 }
 last=now
 if(!reduced.matches){
  if(testStart!==null){
   const mode=finish.latch
   const span={Tug:.54,Wrap:1.36,Slide:.92,Release:1.17,Pull:1}[mode]
   const t=clamp((now-testStart)*opt.speed/((340+opt.travel*3.7)*span*finish.tempo),0,1)
   mouse.down=t<1
   windup=finish.gesture(t,dark?-1:1,steer)*opt.swing
   if(t===1){testStart=null;if(!audition)activate();audition=false}
  }
  time+=dt
  accumulator+=dt*opt.speed
  while(accumulator>=1/120){step();accumulator-=1/120}
  elapsed=Math.min(1,elapsed+dt/opt.duration)
  orbitTime+=dt*.52*opt.orbit*(1+energy*4+pull*1.7)
 }else{
  if(testStart!==null){mouse.down=false;testStart=null;audition=false}
  stretch=stretchV=wobble=wobbleV=horizontal=horizontalV=0
  elapsed=1;windup=angularV=angle=0;diskTilt=-.16;pull=0;vx=vy=0
  points.forEach((p,i)=>{p.x=120;p.y=lerp(8,rest,i/8);p.v=0})
 }
 blend=lerp(from,to,elapsed*elapsed*(3-2*elapsed))
 energy=Math.sin(elapsed*PI)**2
 const color=[16,8,0].map(k=>lerp(rgb(opt.light)>>k&255,rgb(opt.night)>>k&255,+dark))
 const luminance=color.reduce((sum,v,i)=>sum+[.2126,.7152,.0722][i]*((v/255+.055)/1.055)**2.4,0)
 main.style.color=luminance>.18?'#111116':'#fff'
 let p
 if(opt.art&&!paintArt)prepareArt()
 if(paintArt){
  p=paintArt({force,W,H,S,rest,opt:economy?{...opt,quality:1}:opt,blend,angle,time,now,dt,dark,energy,switched,reduced:reduced.matches})
  switched=false
 }else{
 prepareBuiltins()
 c.clearRect(0,0,W,H)
 if(opt.metal){drawBackground(now);drawChain();drawDrop();drawBeads()}
 else{background(now);drawCord();drawBlackHole()}
 p=center()
 }
 if(!opt.scene&&(opt.art!=='ferrofluid'||opt.material)){
  const line=new Path2D()
  line.moveTo(W/2,8*S)
  for(let i=1;i<=8;i++){
   const q=points[i]
   line.lineTo(W/2+(q.x-120)*S,q.y*S-(opt.art==='ferrofluid'?i*6*S*opt.size:0))
  }
  finish.strand(line,S,opt,dark,time,pull)
 }
 if(opt.opacity<1){
  c.save();c.globalCompositeOperation='destination-in';c.fillStyle='rgba(0,0,0,'+opt.opacity+')';c.fillRect(0,0,W,H);c.restore()
 }
 finish.polish(p,S*opt.size,angle,time,pull,(opt.lightLevel??1)*(1+pull*force*.32))
 // Cast the actual silhouette away from the chosen light, with depth from the swing.
 const depth=clamp(S*(4.4+pull*2+Math.abs(angle)*3),2,11)
 const azimuth=(opt.lightAngle??33)*PI/180
 const sx=Math.round(depth*Math.cos(azimuth)*.7+angle*depth*1.4+clamp(vx,-4,4)*.32)
 const sy=Math.round(depth*(.6+Math.sin(azimuth)*.65)+vy*.18)
 const shadow=opt.quality||economy||!opt.lightLevel?colorFilter||'none':
   colorFilter+' drop-shadow('+sx+'px '+sy+'px '+Math.ceil(depth*.84)+'px rgba(12,10,30,'+(opt.art==='butterfly'?(dark?.125:.072):(dark?.24:.125))*Math.min(1.4,opt.lightLevel)+'))'
 if(shadow!==lastShadow){canvas.style.filter=lastShadow=shadow}
 handle.style.transform='translate('+(p.x-handleSize/2)+'px,'+(p.y-handleSize/2)+'px)'
 idle=mouse.down||elapsed<1?0:idle+dt
 const settling=!mini&&(Math.abs(vx)+Math.abs(vy)>.09||Math.abs(angularV)>.001)
 if(!reduced.matches&&idle<(settling?7:opt.art==='hourglass'&&elapsed===1&&swung?9:mini&&!hanging?1.4:4.5))schedule()
 else if(!reduced.matches&&(!mini||hanging)&&!opt.quality&&!economy){
  // Let the renderer sleep between small movements of the hanging weight.
  const [pause,sway,lift]=finish.idleBeat
  wake=setTimeout(()=>{
   if(destroyed||!visible||document.hidden||reduced.matches||mouse.down)return
   vx=sway*Math.cos(time*1.4)*opt.swing/Math.sqrt(finish.mass)
   vy=lift
   idle=3;sampleTime=0;schedule()
  },pause*1000)
 }
}
function reveal(toggle,flight){
 if(reduced.matches||!document.head||document.hidden)return toggle()
 const canReveal=document.startViewTransition&&window.CSS?.supports('clip-path','path("M0 0L1 0L0 1Z")')
 // Without snapshot support keep the live DOM visible under the moving edge.
 const box=handle.getBoundingClientRect(),w=innerWidth,h=innerHeight
 const x=clamp(box.left+box.width/2,0,w),y=clamp(box.top+box.height/2,0,h)
 const id=opt.art||(opt.metal?'mercury':'ember')
 const ms=Math.round(opt.duration*(opt.art==='ferrofluid' ? .86 : paintArt?.activate ? .84 : 1)*1000)
 const returning=dark
 const art=choreography(id,w,h,x,y,returning,{...opt,flight,force,variation,quality:opt.quality||economy})
 const canvas=document.createElement('canvas'),ink=canvas.getContext('2d')
 if(!ink)return toggle()
 const d=Math.min(opt.quality||economy?1:1.75,devicePixelRatio||1,Math.sqrt(1900000/(w*h)))
 canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d);ink.scale(d,d)
 canvas.setAttribute('aria-hidden','true');canvas.dataset.tmEdge=''
 canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483646'
 if(!canReveal){
  // Keep the accents on the same page even in browsers without view transitions.
  const begin=performance.now()
  let committed=false,raf
  const finish=()=>{
   cancelAnimationFrame(raf);canvas.remove()
   window.removeEventListener('hashchange',finish)
   document.removeEventListener('visibilitychange',finish)
   reduced.removeEventListener('change',finish)
   if(!committed&&!destroyed)toggle()
  }
  function tick(now){
   const p=clamp((now-begin)/ms,0,1)
   if(p>=1||destroyed)return finish()
   if(p>=.42&&!committed){committed=true;toggle()}
   art.paint(ink,p);raf=requestAnimationFrame(tick)
  }
  ;(document.fullscreenElement||document.body).append(canvas)
  window.addEventListener('hashchange',finish)
  document.addEventListener('visibilitychange',finish)
  reduced.addEventListener('change',finish)
  raf=requestAnimationFrame(tick);return
 }
 const style=document.createElement('style')
 style.dataset.tmSheet=''
 style.textContent=`
 html[data-tm-reveal] *{view-transition-name:none!important}
 html[data-tm-reveal] :is([data-cord-wave],[data-fluid-wave]){view-transition-name:tm-current!important}
 html[data-tm-reveal] [data-tm-edge]{view-transition-name:tm-edge!important}
 html[data-tm-reveal]::view-transition{pointer-events:none}
 html[data-tm-reveal]::view-transition-group(root),
 html[data-tm-reveal]::view-transition-group(tm-edge),
 html[data-tm-reveal]::view-transition-group(tm-current){animation:none!important}
 html[data-tm-reveal]::view-transition-group(tm-edge){z-index:2}
 html[data-tm-reveal]::view-transition-group(tm-current){z-index:3}
 html[data-tm-reveal]::view-transition-old(tm-edge),
 html[data-tm-reveal]::view-transition-old(tm-current){display:none}
 html[data-tm-reveal]::view-transition-new(tm-edge),
 html[data-tm-reveal]::view-transition-new(tm-current),
 html[data-tm-reveal]::view-transition-old(root){animation:none!important;opacity:1;mix-blend-mode:normal}
 html[data-tm-reveal]::view-transition-new(root){
   mix-blend-mode:normal;opacity:1;z-index:1;
   animation:tm-page-in ${ms}ms linear both!important
 }
 @keyframes tm-page-in{${art.css}}`
 // Refract the actual incoming page, keeping the original snapshot underneath.
 const refract=!economy&&!opt.quality&&['water','bubble','mirror','bioluminescence'].includes(art.id)
 let lens,displace
 if(refract){
  lens=document.createElementNS('http://www.w3.org/2000/svg','svg')
  lens.style.cssText='position:fixed;width:0;height:0;pointer-events:none'
  lens.setAttribute('aria-hidden','true')
  lens.innerHTML='<defs><filter id="tm-water-lens" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".008 .017" numOctaves="1" result="wave"/><feDisplacementMap in="SourceGraphic" in2="wave" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs>'
  displace=lens.querySelector('feDisplacementMap')
  document.body.append(lens)
  style.textContent+='html[data-tm-reveal]::view-transition-new(root){filter:url(#tm-water-lens)}'
 }
 // Keep the released cord live over both theme snapshots, below the effect layers.
 const foreground=main.querySelector('.disk')
 foreground.dataset.tmCord=''
 style.textContent+=`
 html[data-tm-reveal] [data-tm-cord]{view-transition-name:tm-cord!important}
 html[data-tm-reveal]::view-transition-group(tm-cord){animation:none!important;z-index:1}
 html[data-tm-reveal]::view-transition-old(tm-cord){display:none}
 html[data-tm-reveal]::view-transition-new(tm-cord){animation:none!important;opacity:1;mix-blend-mode:normal}`
 const reactions=[]
 let transition,frame
 function stop(){transition?.skipTransition()}
 function clear(){
  foreground.removeAttribute("data-tm-cord")
  lens?.remove()
  interrupt=null
  reactions.forEach(a=>a.cancel())
  cancelAnimationFrame(frame);canvas.remove();style.remove()
  root.removeAttribute('data-tm-reveal')
  reduced.removeEventListener('change',stop)
  window.removeEventListener('resize',stop)
  window.removeEventListener('hashchange',stop)
 }
 document.head.append(style);root.setAttribute('data-tm-reveal','')
 ;(document.fullscreenElement||document.body).append(canvas)
 try{transition=document.startViewTransition(toggle)}catch{clear();return toggle()}
 reduced.addEventListener('change',stop)
 window.addEventListener('resize',stop)
 window.addEventListener('hashchange',stop)
 transition.ready.then(()=>{
  const motion=document.getAnimations().find(a=>a.animationName==='tm-page-in')
  if(!motion)return
  interrupt=()=>{
   if(motion.playState!=='running')return
   motion.reverse()
   if(motion.playbackRate<0)paintArt?.cancel?.()
  }
  motion.finished.then(()=>{
   if(motion.playbackRate<0&&!destroyed)toggle()
  },()=>{})
  if(!['gravity','glitch'].includes(id)&&!reduced.matches){
   for(const el of document.querySelectorAll('[data-fx-item],main h1,main h2')){
    if(reactions.length>=18)break
    const b=el.getBoundingClientRect()
    if(!b.width||b.top>h||b.bottom<0||el.contains(main)||el.closest('[data-fx-item]')!==el&&el.parentElement.closest('[data-fx-item]'))continue
    const d=Math.hypot(b.x+b.width/2-x,b.y+b.height/2-y)/Math.hypot(w,h)
    const dx=b.x+b.width/2-x,dy=b.y+b.height/2-y,n=Math.max(1,Math.hypot(dx,dy))
    const spin=['portal','galaxy','saturn','ember'].includes(art.id)
    const tug=['magnetic','ferrofluid','spider','eye'].includes(art.id)
    const amp=(returning?-1:1)*(1+force*4)*(1-d)*Math.min(1.25,opt.lightLevel??1)
    const tx=amp*(spin?-dy/n:tug?-dx/n:dx/n*.28),ty=amp*(spin?dx/n:tug?-dy/n:-1)
    const at=v=>({translate:tx*v+'px '+ty*v+'px'})
    if(art.id==='butterfly'){
     reactions.push(el.animate([at(0),at(.68),at(-.22),at(.34),at(0)],{delay:ms*d*.27,duration:ms*.67,easing:'ease-in-out'}))
    }else reactions.push(el.animate([at(0),{...at(1),offset:.34},{...at(-.18),offset:.72},at(0)],{delay:ms*(returning?1-d:d)*.32,duration:ms*.56,easing:'ease-in-out'}))
   }
  }
  canvas.revealFrames=art.frames
  function draw(){
   if(!canvas.isConnected||motion.playState==='finished')return
   const progress=clamp(motion.currentTime/ms,0,1)
   canvas.revealProgress=progress
   if(displace)displace.setAttribute('scale',(7+10*force)*Math.sin(PI*progress)**2)
   art.paint(ink,progress)
   frame=requestAnimationFrame(draw)
  }
  draw()
 }).catch(()=>{})
 transition.finished.then(clear,clear)
}
function activate(){
 if(interrupt)return interrupt()
 if(document.querySelector('[data-cord-wave],[data-fluid-wave],style[data-tm-sheet],[data-tm-edge]'))return
 variation=Math.random()*6.28
 if(!reduced.matches){
  waveAge=0
  const direction=Math.abs(vx)>.3?Math.sign(vx):dark?-1:1
  waveKick=direction*(4+force*11)*finish.flex*opt.swing
  if(end.y>rest+2)vy=Math.min(vy,-finish.rebound*(.45+.65*force))
 }
 if(!reduced.matches&&end.y<rest+2)vy=2+4*force
 const toggle=()=>{
  if(destroyed)return
  onSwitch();sync()
  if(opt.scene||opt.art==='ferrofluid')elapsed=1
  schedule()
 }
 if(paintArt?.activate)paintArt.activate(flight=>reveal(toggle,flight),dark,{...opt,force,variation,launchX:Math.tanh(vx*.4+(end.x-120)/45),quality:opt.quality||economy})
 else reveal(toggle)
}
let swingSide=0,swingCount=0
function move(e){
 if(e.pointerId!==activeId)return
 const x=e.clientX-dx,y=e.clientY-dy,mode=finish.latch
 const delta=Math.hypot(x-sample.x,y-sample.y)
 if(delta>.2){
  // Signed velocity in CSS pixels/ms. Use event time so a fast flick
  // and a slow drag to the same position release differently.
  const ms=Math.max(5,e.timeStamp-sample.t),speed=delta/ms
  const weight=1-Math.exp(-ms/24)
  throwX=lerp(throwX,clamp((x-sample.x)/ms,-2.6,2.6),weight)
  throwY=lerp(throwY,clamp((y-sample.y)/ms,-2.6,2.6),weight)
  velocity=.35*velocity+.65*Math.min(2.5,speed)
  sample={x,y,t:e.timeStamp}
  force=clamp(.09+.55*velocity+.15*Math.hypot(x,y)/opt.travel,0,1)
 }
 distance=Math.max(distance,Math.hypot(x,y))
 // A dance requires three intentional side-to-side swings in one shallow drag.
 if(opt.art==='nimbu'){
  if(Math.abs(y)>opt.travel*.45) swingCount=-1
  else if(swingCount>=0&&Math.abs(x)>=12&&Math.sign(x)!==swingSide){
   swingSide=Math.sign(x)
   swingCount++
  }
 }
 const down=Math.max(0,y)/opt.travel
 let progress=down
 if(mode==='Slide')progress=Math.max(down,Math.abs(x)/Math.min(opt.travel,W*.24))
 if(mode==='Tug')progress=down/.45
 if(mode==='Wrap'){
  // Track signed arc around a point below the grab, rejecting tiny loops and reversals.
  const radius=Math.min(32,opt.travel*.52)
  const theta=Math.atan2(x,radius-y)
  const delta=theta-previousTurn
  const arc=Math.atan2(Math.sin(delta),Math.cos(delta))
  if(Math.abs(arc)<2&&Math.hypot(x,radius-y)>radius*.45)turn+=arc
  previousTurn=theta
  windup=clamp(turn*.14,-.58,.58)
  progress=Math.max(down,Math.abs(turn)/PI)
 }
 mouse.progress=clamp(progress,0,1)
 if(progress>=1&&mode!=='Release')latched=true
 mouse.ready=latched||progress>=1
 if(mouse.ready)mouse.progress=1
 steer(x/S,Math.min(1.2,mode==='Wrap'?down:progress))
 main.toggleAttribute('data-ready',mouse.ready)
 const text=mouse.ready?'Release to switch themes':finish.verb
 if(hint.textContent!==text)hint.textContent=text
 schedule()
}
function release(e){
 if(activeId===null||(e.pointerId!=null&&e.pointerId!==activeId))return
 const accepted=e.type==='pointerup'&&(distance<6||mouse.ready)
 main.removeAttribute('data-ready');main.removeAttribute('data-pulling')
 activeId=null;mouse.down=false;idle=0
 hint.textContent=instruction()
 if(distance>=6&&!reduced.matches){
  const freshness=Math.exp(-Math.max(0,(e.timeStamp||sample.t)-sample.t)/85)
  const impulse=(e.type==='pointerup'?freshness:0)/Math.sqrt(finish.mass*Math.max(.65,S))
  force=.12+(force-.12)*freshness
  vx=clamp(vx*.51+throwX*impulse*2.2*finish.sway,-5,5)
  vy=clamp(vy*.37+throwY*impulse*1.55-force*finish.rebound,-6,4)
  const spin=finish.latch==='Wrap'?windup*.085:throwX*impulse*.03
  angularV+=clamp(spin,-.055,.055)*opt.swing
  // A transverse kick travels up through the suspension after the hand lets go.
  for(let i=1;i<8;i++)points[i].v=(points[i].v||0)+vx*Math.sin(i*PI/8)*finish.flex*.55
 }
 // Even a sub-threshold pull should start returning on the first released frame.
 if(distance>=6&&!reduced.matches&&end.y>rest+2){
  const kick=Math.min((end.y-rest)*.12,finish.rebound*(.45+.65*force))
  vy=Math.min(vy,-kick)
 }
 if(!accepted&&e.type==='pointerup'&&swingCount>=6)paintArt?.celebrate?.()
 if(accepted){
  if(distance<6&&!reduced.matches)test()
  else activate()
 }
 schedule()
}
handle.onpointerdown=e=>{
 if(e.button!==0||activeId!==null||!e.isPrimary)return
 swingSide=swingCount=0
 throwX=throwY=velocity=0;sample={x:0,y:0,t:e.timeStamp};force=.12
 main.setAttribute('data-pulling','')
 testStart=null;handle.setPointerCapture(e.pointerId)
 activeId=e.pointerId;mouse.down=true;mouse.progress=0;mouse.ready=false;vx=vy=distance=0
 waveAge=1;latched=false;turn=previousTurn=windup=0;audition=false
 catchX=end.x-120;catchY=end.y-rest
 dx=e.clientX;dy=e.clientY;mouse.x=120;mouse.y=rest
 schedule()
}
handle.onpointermove=move
handle.onpointerup=e=>{move(e);release(e)}
handle.onlostpointercapture=handle.onpointercancel=release
handle.onclick=e=>{if(!e.detail)test()}
handle.onkeydown=e=>{
 if(e.key==='Escape'){testStart=null;audition=false;mouse.down=false;release(e);schedule()}
 if(e.key==='Enter'||e.key===' '){
  e.preventDefault()
  if(!e.repeat&&!mouse.down)test()
 }
}
let handleSize
function resize(){
 hanging=main.hasAttribute("data-hanging")
 if(mini&&!visible)return
 W=main.clientWidth;H=main.clientHeight
 if(!W||!H)return
 D=Math.min(devicePixelRatio||1,opt.quality||economy?1:2,Math.sqrt((mini?650000:navigator.hardwareConcurrency<=4?1600000:3500000)/(W*H)))
 const caption=main.querySelector('.orbitText')
 const extent=opt.art?opt.extent*opt.size:opt.metal?130*opt.size:95*opt.size
 S=hanging?Math.min(W/(opt.scene?246:280),H/(rest+extent+66)):mini?Math.min(H/(rest+extent+66),W/250):Math.min(Math.max(120,caption.offsetTop-12)/(Math.max(rest,152)+extent+threshold+12),W/265,1.95)
 if(!mini||hanging){
  const fit=Math.min(S,W/((opt.scene?218:196)*opt.size))
  S=fit*[.60,.82,1][opt.scale??1]
 }
 handleSize=Math.max(54,(opt.art==="ferrofluid"||opt.scene?146:96)*S*opt.size)
 handle.style.width=handle.style.height=handleSize+'px'
 for(const cv of [canvas,space]){
  const width=Math.round(W*D),height=Math.round(H*D)
  if(cv.width!==width||cv.height!==height)idle=0
  if(cv.width!==width)cv.width=width
  if(cv.height!==height)cv.height=height
  cv.getContext('2d').setTransform(D,0,0,D,0,0)
 }
 schedule()
}
function resume(){
 if(!visible||document.hidden){
  clearTimeout(wake)
  paintArt?.dispose?.()
  testStart=null
  cancelAnimationFrame(frame);frame=0;release({});elapsed=1
  if(mini&&!visible){canvas.width=space.width=1;W=0;idle=0}
 }else{last=0;idle=0;resize()}
}
function queueMeasure(){
 measureNextFrame=true
 schedule()
}
const observer=new ResizeObserver(()=>{
 clearTimeout(resizeTimer)
 if(!visible)return
 if(!W||!H)return resize()
 if(mini&&!hanging&&!mouse.down)resizeTimer=setTimeout(queueMeasure,110)
 else queueMeasure()
})
observer.observe(main)
observer.observe(main.querySelector('.orbitText'))
const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()})
intersection.observe(main)
const mutation=new MutationObserver(sync)
mutation.observe(root,{attributes:true,attributeFilter:['class']})
document.addEventListener('visibilitychange',resume)
window.addEventListener('blur',release)
reduced.addEventListener('change',schedule)
applyPalette()
labels()
function test(){
 if(interrupt)return interrupt()
 if(audition){mouse.down=false;testStart=null}
 force=.5
 audition=false
 if(mouse.down||activeId!==null)return
 if(!visible){
  const box=main.getBoundingClientRect()
  if(!box.width||!box.height||box.top>=innerHeight||box.bottom<=0)return
  visible=true;resume()
 }
 if(reduced.matches){activate();return}
 catchX=catchY=0;idle=0;testStart=performance.now();schedule()
}
return {resize,test,preview(){
 if(reduced.matches||!visible||activeId!==null||document.querySelector('[data-cord-wave],[data-fluid-wave]'))return
 audition=true;catchX=catchY=0;idle=0;testStart=performance.now();schedule()
},destroy(){

 meadow?.removeEventListener('pointermove',followPointer)
 meadow?.removeEventListener('pointerleave',followPointer)
 destroyed=true;visible=false;clearTimeout(wake)
 clearTimeout(resizeTimer)
 observer.disconnect();intersection.disconnect();mutation.disconnect()
 document.removeEventListener('visibilitychange',resume)
 window.removeEventListener('blur',release)
 reduced.removeEventListener('change',schedule)
 cancelAnimationFrame(frame)
 paintArt?.cancel?.();paintArt?.dispose?.()
},nudge(){
 if(!reduced.matches&&!mouse.down){idle=0;vy=2.4;vx=1.2;schedule()}
},change(next){
 const changed=opt.art!==next.art||opt.metal!==next.metal
 const resized=changed||opt.quality!==next.quality||opt.scale!==next.scale||opt.size!==next.size||opt.length!==next.length
 if(!changed&&(opt.material!==next.material||opt.lightAngle!==next.lightAngle||opt.roughness!==next.roughness||opt.metalness!==next.metalness))Object.assign(finish,makeFinish(c,next))
 opt={...next};idle=0;applyPalette()
 rest=152*opt.length
 if(changed){
  economy=false;slowSamples=0;sampleTime=0
  finish=makeFinish(c,opt)
  prepareArt()
  testStart=null;mouse.down=false;activeId=null;droplets=[]
  stretch=stretchV=wobble=wobbleV=horizontal=horizontalV=0
  labels()
 }
 if(!mouse.down&&resized){end.y=rest;vy=0}
 if(changed){
  waveAge=1;waveKick=windup=vx=vy=angularV=angle=pull=0
  points.forEach((pt,i)=>{pt.x=120;pt.y=lerp(8,rest,i/8);pt.v=0})
 }
 if(resized)resize()
 schedule()
}}
}
function cordHTML(config=cordDefaults){
  // Fixed art exports cannot switch to the editor's built-in black hole or mercury.
  let playerSource=mountCord.toString()
  if(config.art){
   const start=playerSource.indexOf('/* built-in handles */'),end=playerSource.indexOf('/* shared dynamics */')
   if(start>0&&end>start)playerSource=playerSource.slice(0,start)+
    'let stretch=0,stretchV=0,wobble=0,wobbleV=0,horizontal=0,horizontalV=0,droplets=[];\n'+playerSource.slice(end)
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pull Cord · TinyMotion</title>
<style>html{background:${config.light};color:#141414}html.dark{background:${config.night};color:#ededed;color-scheme:dark}body{margin:0}.orbit{height:100svh;min-height:440px}${cordStyles}</style></head>
<body>${cordMarkup}<script>
${config.scene?sceneArt.toString()+'\nconst sceneFactories={'+config.art+':'+sceneFactories[config.art].toString()+'}':config.art?'const cordArt={'+config.art+':'+cordArt[config.art].toString()+'}':''}
${makeFinish.toString()}
${config.aFx||config.bFx?mixPaint.toString():''}
${choreography.toString()}
${playerSource}
const root=document.documentElement
try{root.classList.toggle('dark',localStorage.getItem('tiny-theme')==='dark')}catch{}
root.dataset.theme=root.classList.contains('dark')?'dark':'light'
mountCord(document.querySelector('.orbit'),()=>{
 const dark=root.classList.toggle('dark')
 root.dataset.theme=dark?'dark':'light'
 try{localStorage.setItem('tiny-theme',dark?'dark':'light')}catch{}
},${JSON.stringify(config)})
</script></body></html>`
 }
function setupCord(){
 setupShowcase()
 const presets=[
  ...scenes,
  ...newCords,
  {name:'Mercury',feel:'Liquid metal',settings:{...mercuryDefaults}},
  {name:'Ember',feel:'Black hole',settings:{...cordDefaults}},
 ]
 // Share the curated order with the showcase. Keep Atelier's preset order intact.
 const order=[
  'butterfly','portal','water','nimbu','bioluminescence','mirror','galaxy',
  'dragon','eclipse','ferrofluid','eye','storm','lantern',
  'whale','edison','spider','ember','bubble','hourglass',
  'saturn','frost','candle','gravity','mercury',
  'dna','feather','magnetic','glitch'
 ]
 const rank=new Map(order.map((id,i)=>[id,i]))
 const priority=item=>rank.get(item.id||item.name.toLowerCase())??order.length
 const galleryPresets=[...presets].sort((a,b)=>priority(a)-priority(b))
 const gallery=$('#cordGallery'),studio=$('#cordStudio'),stage=$('#cordStage')
 const drafts=new Map(),thumbs=new Map()
 // Keep dormant cards as markup until they approach the scroll window.
 const pendingThumbs=new WeakMap()
 // Spread initial canvas setup across frames. Direct interaction can
 // still mount any card immediately, ahead of the offscreen buffer.
 const waitingCards=new Set()
 let thumbFrame=0
 function mountNext(){
  thumbFrame=0
  if($('#cord').hidden||gallery.hidden){waitingCards.clear();return}
  for(const card of waitingCards){
   waitingCards.delete(card)
   const mount=pendingThumbs.get(card)
   if(!mount||card.hidden)continue
   mount()
   break
  }
  if(waitingCards.size)thumbFrame=requestAnimationFrame(mountNext)
 }
 const nearCards=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting)waitingCards.add(target)
   else waitingCards.delete(target)
  }
  if(waitingCards.size&&!thumbFrame)thumbFrame=requestAnimationFrame(mountNext)
 },{rootMargin:'144px'})
 const live=$('#liveCord')
 live.innerHTML=cordMarkup.replaceAll('cordHint','liveHint')
 const handle=live.querySelector('.orbit')
 handle.dataset.hanging=''
 const defaultCord=presets.find(item=>item.id==='butterfly')
 const hanging=mountCord(handle,()=>{
  if($('#home').dataset.chapter==='5'){location.hash='cord';return}
  // The cord already paints its own reveal. Commit without playing a second effect.
  const previous=chosen
  bind(previous,{duration:0});active.toggle()
  if(!$('#home').hidden)bind(previous)
 },defaultCord.settings,true)
 $('#pullHint').onclick=hanging.test
 handle.querySelector('button').addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hanging.nudge()})
 
 let preset,options
 stage.insertAdjacentHTML('afterbegin',cordMarkup)
 const player=mountCord(stage.querySelector('.orbit'),()=>active.toggle(),cordDefaults)
 const backdrop=setupBackdrop(stage,player,{
  get:()=>options||cordDefaults,
  preview:patch=>{if(options)Object.assign(options,patch)},
  change:patch=>{if(options){Object.assign(options,patch);refresh()}}
 })
 setupTimeline(stage,player,()=>options||cordDefaults,()=>preset?.settings||cordDefaults)
 const panels=stage.querySelectorAll('details')
 for(const panel of panels)panel.addEventListener('toggle',()=>{
  if(panel.open)for(const other of panels)if(panel!==other)other.open=false
 })
 const collections={
  Aether:'galaxy whale saturn eclipse portal gravity',
  Obsidian:'ferrofluid mercury ember spider magnetic',
  Bloom:'butterfly bioluminescence dna dragon',
  Reflections:'mirror bubble water eye',
  Tempest:'storm frost glitch',
  Stillness:'nimbu lantern feather candle hourglass edison'
 }
 const search=$('#cordSearch')
 const filterToggle=$('#filterToggle'),browse=gallery.querySelector('.cordBrowse')
 filterToggle.onclick=()=>{
  const open=browse.classList.toggle('expandedFilters')
  filterToggle.setAttribute('aria-expanded',String(open))
 }
 const collection=document.createElement('select')
 collection.id='collectionFilter';collection.setAttribute('aria-label','Artistic collection')
 collection.add(new Option('All collections',''))
 for(const name of Object.keys(collections))collection.add(new Option(name,name))
 search.before(collection)
 collection.onchange=()=>search.oninput()
 search.oninput=()=>filters.querySelector('[aria-pressed=true]').click()
 const groups={ferrofluid:'Machines',eclipse:'Cosmos',edison:'Objects',bioluminescence:'Creatures',hourglass:'Objects',feather:'Nature',lantern:'Objects',saturn:'Cosmos',mercury:'Machines',ember:'Cosmos'}
 const filters=$('#cordFilters')
 const clearCords=document.createElement('button')
 clearCords.className='btn'
 clearCords.textContent='Clear filters'
 clearCords.onclick=()=>{
  search.value=collection.value=''
  filters.firstElementChild.click()
  filters.firstElementChild.focus()
 }
 $('#cordEmpty').append(clearCords)
 for(const group of ['All','Favorites','Nature','Creatures','Cosmos','Machines','Objects']){
  const button=document.createElement('button')
  button.textContent=group
  button.setAttribute('aria-pressed',group==='All')
  button.onclick=()=>{
   for(const btn of filters.children)btn.setAttribute('aria-pressed',btn===button)
   let count=0
   for(const card of $('#cordCards').children){
    const wasHidden=card.hidden
    card.hidden=group==='Favorites'?!favorites.has('cord:'+card.dataset.cord):group!=='All'&&card.dataset.group!==group
    if(collection.value&&!collections[collection.value].split(' ').includes(card.dataset.cord))card.hidden=true
    if(search.value.trim()&&!card.dataset.keywords.includes(search.value.trim().toLowerCase()))card.hidden=true
    if(!card.hidden){
     count++
     if(wasHidden&&!reduced.matches&&!document.documentElement.hasAttribute('data-navigating')){
      card.animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})
     }
    }
   }
   $('#cordEmpty').textContent=(collection.value||search.value.trim())?'No matches. Try another name, material or gesture.':'Tap the heart on a cord to save it here.'
   $('#cordEmpty').append(clearCords)
   $('#cordEmpty').hidden=count>0
   filterToggle.textContent=(group==='All'?'Filters':group)+' · '+count
   $('#cordCount').textContent=count+(count===1?' cord':' cords')
  }
  filters.append(button)
 }
 $('#cordCount').textContent=presets.length+' cords'
 for(const item of galleryPresets){
  const id=item.id||item.name.toLowerCase(),card=document.createElement('article')
  item.id=id;card.dataset.cord=id
  card.dataset.group=item.group||groups[id]
  const style=makeFinish(null,item.settings)
  card.dataset.keywords=[item.name,item.feel,style.material,style.latch,card.dataset.group].join(' ').toLowerCase()
  card.dataset.fxItem=''
  card.innerHTML=`<div class="cordArt"><div>${cordMarkup.replaceAll('cordHint',id+'Hint')}</div>
  <button aria-label="Try ${item.name} cord"><span>${icon('play')}Try cord</span></button></div>
  <div class="cordMeta"><h2>${item.name}</h2><span>${style.material} · ${style.latch}</span></div>
  <div class="cordActions"><a href="#cord/${id}" aria-label="Customize ${item.name}">${icon('sliders')}Customize</a>
  <button aria-label="Copy code for ${item.name}">${icon('copy')}Copy code</button></div>`
  $('#cordCards').append(card)
  card.querySelector('.cordMeta').append(favoriteButton("cord:"+id,item.name,()=>{
   if(filters.children[1].getAttribute('aria-pressed')==='true')filters.children[1].click()
  }))
  function thumbnail(){
   if(!thumbs.has(id)){
    const settings=drafts.get(id)||item.settings
    thumbs.set(id,mountCord(card.querySelector('.orbit'),()=>active.toggle(),{...settings,size:settings.size*1.28},true))
    nearCards.unobserve(card)
    pendingThumbs.delete(card)
   }
   return thumbs.get(id)
  }
  pendingThumbs.set(card,thumbnail)
  nearCards.observe(card)
  card.addEventListener('focusin',thumbnail,{once:true})
  const art=card.querySelector('.cordArt')
  art.onpointerenter=e=>{if(e.pointerType==='mouse'&&!reduced.matches)thumbnail().preview()}
  art.querySelector('.cordArt > button').onclick=()=>thumbnail().test()
  card.querySelector('.cordActions button').onclick=e=>copy(cordHTML(drafts.get(id)||item.settings),e.currentTarget)
 }
 setupExhibition(galleryPresets)
 window.addEventListener('tm-exhibition-close',()=>{
  if(!$('#home').hidden)hanging.resize()
  if(!gallery.hidden)for(const thumb of thumbs.values())thumb.resize()
 })
 const fields=[],limits=new Map()
 const charmKeys=new Set(['expression','lemon','upperChilli','lowerChilli','wind','rangoli'])
 const feels=[
  {spring:.65,damping:.9,swing:1.15,speed:.8},
  {spring:1,damping:1,swing:1,speed:1},
  {spring:1.65,damping:1.2,swing:.65,speed:1.35}
 ]
 for(const key of ['anchorX','anchorY'])limits.set(key,{min:-1,max:100,step:.01})
 fields.push(()=>backdrop.sync())
 limits.set('scale',{min:0,max:2,step:1})
 const undo=$('#cordUndo'),redo=$('#cordRedo')
 const histories=new Map()
 let past=[],future=[],checkpoint=''
 function buttons(){undo.disabled=!past.length;redo.disabled=!future.length}
 function commit(){
  const next=hash()
  if(checkpoint&&checkpoint!==next){
   past.push(checkpoint)
   future.length=0
  }
  checkpoint=next;buttons()
 }
 function rewind(from,to){
  if(!from.length)return
  to.push(checkpoint);checkpoint=from.pop()
  restore(checkpoint.split('?')[1]);refresh();player.nudge()
 }
 undo.onclick=()=>rewind(past,future)
 redo.onclick=()=>rewind(future,past)
 studio.querySelector('aside').addEventListener('change',commit)
 undo.title='Undo · Ctrl or ⌘ Z';redo.title='Redo · Ctrl or ⌘ Shift Z'
 document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.altKey||$('#cord').hidden||studio.hidden||document.querySelector('dialog[open]'))return
  if(event.target.matches('textarea,input:not([type=range]),select,[contenteditable]'))return
  const key=event.key.toLowerCase()
  const action=event.ctrlKey||event.metaKey?(key==='z'?event.shiftKey?redo:undo:key==='y'?redo:null):
   key===' '&&event.target===document.body?$('#cordTest'):null
  if(action){event.preventDefault();if(!event.repeat)action.click()}
 })
 const sizes=all('#cordScale button')
 sizes.forEach((button,i)=>button.onclick=()=>{
  if(options.scale===i)return
  options.scale=i;refresh();player.nudge()
 })
 // Store ordinary control values so undo, share links and exports need no preset runtime.
 const styles=all('#pace button')
 function motionStyle(i){
  const base=preset.settings
  const weight=Math.max(0,Math.min(1,(base.duration-1.1)/1.7))
  return {
   duration:preset.id==='butterfly'&&i===2?3.2:+([.62,1.2,2][i]+weight*[.36,.6,1][i]).toFixed(2),
   spring:+Math.min(2,base.spring*[1.24,1,.81][i]).toFixed(2),
   damping:Math.min(36,Math.round(base.damping*[26,20,17][i]))/20,
   speed:[1.25,1,.8][i],swing:+Math.min(1.5,base.swing*[.45,.95,1.22][i]).toFixed(2),
   stars:Math.min(100,Math.round(base.stars*[.35,1,1.38][i])),
   orbit:[.75,1,1.15][i],lightLevel:[.5,1,1.2][i]
  }
 }
 styles.forEach((button,i)=>button.onclick=()=>{
  Object.assign(options,motionStyle(i));refresh();player.preview()
 })
 function markFeel(){
  styles.forEach((button,i)=>{
   const values=motionStyle(i)
   button.querySelector('small').textContent=values.duration.toFixed(2)+' s'
   button.setAttribute('aria-pressed',Object.entries(values).every(([k,v])=>options[k]===v))
  })
  sizes.forEach((button,i)=>button.setAttribute('aria-pressed',i===options.scale))
  all('#feel button').forEach((btn,i)=>btn.setAttribute('aria-pressed',Object.entries(feels[i]).every(([key,v])=>options[key]===v)))
 }
 all('#feel button').forEach((btn,i)=>btn.onclick=()=>{
  Object.assign(options,feels[i]);refresh();player.preview()
 })
 function hash(){
  const data=new URLSearchParams()
  for(const key of limits.keys()){
   if(preset.id!=='nimbu'&&charmKeys.has(key))continue
   if(/^[ab](Fx|In|Peak|Out|Gain|Blend|Back)$/.test(key)&&options[key]===cordDefaults[key])continue
   data.set(key,String(options[key]).replace('#',''))
  }
  return '#cord/'+preset.id+'?'+data
 }
 function restore(query){
  const params=new URLSearchParams(query)
  const profile=dnaProfiles.find(p=>p.name.toLowerCase()===params.get('style'))
  const style=['subtle','signature','cinematic'].indexOf(params.get('motion'))
  const next={...preset.settings,...profile?.values,...(style>=0?motionStyle(style):{})}
  for(const [key,{color,min,max,step}] of limits){
   if(preset.id!=='nimbu'&&charmKeys.has(key))continue
   const value=params.get(key)
   if(!value)continue
   if(color){
    if(/^[a-f0-9]{6}$/i.test(value))next[key]='#'+value
   }else if(Number.isFinite(+value)&&+value>=min&&+value<=max){
    next[key]=+(min+step*Math.round((+value-min)/step)).toFixed(3)
   }
  }
  for(const key of ['a','b'])if(next[key+'Fx']===10)next[key+'Fx']=0
  for(const key of ['a','b'])next[key+'Out']=Math.max(next[key+'Out'],next[key+'In']+10)
  Object.assign(options,next)
 }
 $('#cordShare').onclick=e=>copy(shareURL(hash()),e.currentTarget)
 $('#cordPresets').onclick=()=>presetDialog(preset.name,hash(),value=>{
  restore(value.split('?')[1]);refresh();player.preview()
 })

 function control(parent,key,label,min,max,step,unit){
  const color=min===undefined,row=document.createElement(color?'div':'label')
  limits.set(key,{min,max,step,color})
  row.dataset.key=key
  row.dataset.fxItem=''
  row.className=color?'cordSwatch':'cordRange'
  row.innerHTML=`<span>${label}</span><output></output><input aria-label="${label}" type="${color?'color':'range'}">`
  const input=row.querySelector('input'),value=row.querySelector('output')
  if(!color)Object.assign(input,{min,max,step})
  function fill(){
   if(options[key]===undefined)return
   input.value=options[key]
   value.textContent=color?input.value.toUpperCase():Number(input.value)+unit
   if(!color){
    input.setAttribute('aria-valuetext',value.textContent)
    input.style.setProperty('--level',100*(options[key]-min)/(max-min)+'%')
   }
  }
  input.oninput=()=>{
   options[key]=color?input.value:Number(input.value)
   fill();markFeel();player.change(options)
  }
  if(color){
   const hex=document.createElement('input')
   hex.type='text';hex.className='hexValue';hex.maxLength=7
   hex.spellcheck=false;hex.autocomplete='off'
   hex.setAttribute('aria-label',label+' hex')
   value.replaceWith(hex)
   hex.oninput=()=>{
    if(/^#?[a-f0-9]{6}$/i.test(hex.value)){
     input.value='#'+hex.value.replace('#','')
     input.oninput()
    }
   }
   hex.onkeydown=e=>{if(e.key==='Enter')hex.blur()}
   hex.onblur=()=>{hex.value=input.value.toUpperCase()}
   fields.push(()=>{hex.value=options[key]?.toUpperCase()||''})
   input.oninput=()=>{options[key]=input.value;hex.value=input.value.toUpperCase();player.change(options)}
  }
  if(parent===motion)input.onchange=()=>{
   if(key!=='duration')player.preview()
   else if(!reduced.matches){
    const thumb=$('#timingLine')
    thumb.getAnimations().forEach(a=>a.cancel())
    thumb.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:1000*options.duration,easing:'ease-in-out'})
   }
  }
  parent.append(row)
  fields.push(fill)
 }
 const motion=$('#cordMotion'),appearance=$('#cordColor')
 control(motion,'speed','Pull speed',.5,2,.05,'×')
 control(motion,'travel','Pull distance',30,120,5,' px')
 control(motion,'duration','Theme duration',.3,3.2,.01,' s')
 stage.insertAdjacentHTML('beforeend','<i id="timingLine" aria-hidden="true"></i>')
 motion.insertAdjacentHTML('beforeend','<h3>Physics</h3>')
 control(motion,'spring','Spring stiffness',.4,2,.01,'×')
 control(motion,'damping','Damping',.35,1.8,.05,'×')
 control(motion,'gravity','Gravity',.4,2,.05,'×')
 control(motion,'elasticity','Elasticity',.5,2,.05,'×')
 control(motion,'swing','Side swing',0,1.5,.01,'×')
 motion.insertAdjacentHTML('beforeend','<p>Lower damping gives the cord more bounce.</p>')
 motion.insertAdjacentHTML('beforeend','<div class="cordSetting">Last preview <span id="cordRate" title="Recent rendering speed in the editor">—</span></div>')
 appearance.insertAdjacentHTML('afterbegin','<label class="cordSetting">Strand<select id="strand">'+['Original','Silk','Rope','Brass','Steel','Neon','Elastic'].map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label>')
 const strand=$('#strand')
 limits.set('material',{min:0,max:6,step:1})
 fields.push(()=>{strand.value=options.material})
 strand.onchange=()=>{options.material=Number(strand.value);refresh();player.nudge()}
 const charm=document.createElement('div')
 charm.className='charmOptions'
 appearance.prepend(charm)
 // Presets only touch appearance, so a saved pull gesture or timing survives.
 const looks={
  Traditional:{expression:3,material:2,lemon:'#efc733',upperChilli:'#07582f',lowerChilli:'#409027',glow:'#df882e',rangoli:1},
  Kawaii:{expression:2,material:1,lemon:'#ffda42',upperChilli:'#128455',lowerChilli:'#e33329',glow:'#f89a70',rangoli:2},
  Royal:{expression:0,material:3,lemon:'#f6ba24',upperChilli:'#005d46',lowerChilli:'#ae141d',glow:'#d5a545',rangoli:3}
 }
 const lookGroup=document.createElement('div')
 lookGroup.className='charmLooks'
 lookGroup.setAttribute('role','group')
 lookGroup.setAttribute('aria-label','Charm style')
 charm.append(lookGroup)
 for(const [name,values] of Object.entries(looks)){
  const button=document.createElement('button')
  button.type='button';button.textContent=name
  button.style.setProperty('--thread',values.glow)
  button.style.setProperty('--fruit',values.lemon)
  button.style.setProperty('--top',values.upperChilli)
  button.style.setProperty('--bottom',values.lowerChilli)
  button.onclick=()=>{Object.assign(options,values);refresh();player.nudge()}
  lookGroup.append(button)
  const sync=()=>button.setAttribute('aria-pressed',String(Object.entries(values).every(([k,v])=>options[k]===v)))
  fields.push(sync)
  appearance.addEventListener('input',sync)
 }
 function charmMenu(key,label,choices){
  const row=document.createElement('label')
  row.className='cordSetting'
  row.textContent=label
  const select=document.createElement('select')
  for(const choice of choices)select.add(new Option(choice,select.length))
  row.append(select);charm.append(row)
  limits.set(key,{min:0,max:choices.length-1,step:1})
  select.onchange=()=>{options[key]=Number(select.value);refresh();player.nudge()}
  fields.push(()=>{select.value=options[key]??0})
 }
 fields.push(()=>{charm.hidden=preset.id!=='nimbu'})
 charmMenu('expression','Expression',['Happy','Sleepy','Playful','Faceless'])
 control(charm,'lemon','Lemon')
 control(charm,'upperChilli','Top chilli')
 control(charm,'lowerChilli','Bottom chilli')
 control(charm,'wind','Wind strength',0,2,.1,'×')
 charmMenu('rangoli','Rangoli',['Off','Simple','Detailed','Ornate'])
 control(appearance,'glow','Glow color')
 control(appearance,'light','Light background')
 control(appearance,'night','Dark background')
 appearance.insertAdjacentHTML('beforeend','<h3>Size &amp; detail</h3>')
 control(appearance,'length','Cord length',.6,1.35,.05,'×')
 control(appearance,'width','Cord thickness',.5,3,.1,'×')
 control(appearance,'size','Black hole size',.65,1.25,.05,'×')
 control(appearance,'lightLevel','Reflections',0,2,.05,'×')
 control(appearance,'lightAngle','Light direction',-180,180,1,'°')
 control(appearance,'orbit','Orbit speed',0,2,.05,'×')
 control(appearance,'stars','Star density',0,100,1,'%')
 setupAtelier({studio,stage,presets,limits,fields,control,player,refresh,hash,current:()=>({options,preset})})
 setupDNA({studio,player,refresh,fields,current:()=>({options,preset}),historyState:()=>({past,future,checkpoint}),restore:entry=>{checkpoint=entry;restore(entry.split('?')[1])}})
 setupMixer({studio,stage,fields,limits,refresh,get:()=>options})
 setupModes({studio,stage,fields,refresh,player,hash,restore,current:()=>({options,preset})})
 setupCapture({studio,stage,fields,player,current:()=>({options,preset})})
 const placement=$('#placement')
 const returnToInsets=()=>{options.anchorX=options.anchorY=-1}
 placement.addEventListener('input',e=>{
  if(e.target.closest('[data-key=offset],[data-key=top],#mixSide'))returnToInsets()
  backdrop.sync()
 })
 placement.addEventListener('change',e=>{
  if(e.target.id==='mixSide')returnToInsets()
  backdrop.sync()
 },true)
 const anchorInfo=document.createElement('button')
 anchorInfo.className='anchorReset';anchorInfo.type='button'
 anchorInfo.onclick=()=>{returnToInsets();refresh()}
 placement.prepend(anchorInfo)
 function showAnchor(){
  anchorInfo.hidden=options.anchorX<0
  anchorInfo.textContent='Positioned on screenshot · Use insets'
  const pin=placement.querySelector('i')
  if(options.anchorX>=0&&pin){
   pin.style.left=(100-options.span/3.6)*options.anchorX/100+'%'
   pin.style.top=(100-options.span*1.55/3.6)*options.anchorY/100+'%'
  }
 }
 placement.addEventListener('input',showAnchor)
 fields.push(showAnchor)
 for(const btn of all('#cordStudio aside .cordTabs button'))btn.onclick=()=>{
  for(const tab of all('#cordStudio aside .cordTabs button')){
   tab.setAttribute('aria-pressed',tab===btn)
   document.getElementById(tab.getAttribute('aria-controls')).hidden=tab!==btn
  }
 }
 function refresh(){
  commit();markFeel();fields.forEach(fill=>fill())
  player.change(options)
 }
 $('#cordReset').onclick=()=>{
  Object.assign(options,preset.settings);refresh();notice(preset.name+' restored')
 }
 $('#cordTest').onclick=player.test
 $('#cordFull').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen()
  if(stage.classList.contains('large'))return stage.classList.remove('large')
  try{await stage.requestFullscreen()}catch{stage.classList.add('large')}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')stage.classList.remove('large')})
 window.addEventListener('hashchange',()=>stage.classList.remove('large'))
 setupCordExport(()=>options)
 $('#cordSave').onclick=()=>save('Pull-Cord-'+preset.name+'.html',cordHTML(options))
 function show(id,play,query){
  preset=presets.find(item=>item.id===id)
  gallery.hidden=!!preset;studio.hidden=!preset
  if(!preset){
   for(const [key,settings] of drafts){
    thumbs.get(key)?.change({...settings,size:settings.size*1.28})
    const card=gallery.querySelector('[data-cord="'+key+'"]')
    const finish=makeFinish(null,settings)
    card.querySelector('.cordMeta span').textContent=finish.material+' · '+finish.latch
    card.dataset.keywords=[card.querySelector('h2').textContent,presets.find(p=>p.id===key).feel,finish.material,finish.latch,card.dataset.group].join(' ').toLowerCase()
   }
   search.oninput()
   return
  }
  if(!drafts.has(id))drafts.set(id,{...preset.settings})
  options=drafts.get(id)
  if(!histories.has(id))histories.set(id,{past:[],future:[]})
  ;({past,future}=histories.get(id))
  checkpoint=hash();$('#cordRate').textContent='—'
  if(query)restore(query)
  $('#cordName').textContent=preset.name
  $('#cordSite').href='#home?cord='+preset.id
  for(const [key,label] of Object.entries({glow:options.art==='mirror'?'Frame color':options.art==='portal'?'Ring color':options.scene?'Accent color':options.art==='ferrofluid'?'Droplet reflection':'Glow color',size:options.art?'Handle size':options.metal?'Drop size':'Black hole size',orbit:options.art?'Detail speed':options.metal?'Reflection speed':'Orbit speed',stars:options.art==='nimbu'?'Petal density':options.art?'Particle density':options.metal?'Dust density':'Star density'})){
   const row=appearance.querySelector('[data-key="'+key+'"]')
   row.querySelector('span').textContent=label
   row.querySelector('input:not(.hexValue)').setAttribute('aria-label',label)
   row.querySelector('.hexValue')?.setAttribute('aria-label',label+' hex')
  }
  refresh()
  if(play==='play'){
   replaceRoute('#cord/'+id)
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(preset?.id===id&&!$('#cord').hidden)player.test()}))
  }
 }

 show.dress=config=>{hanging.change(config);requestAnimationFrame(()=>hanging.resize())}
 // Reuse the gallery renderer and its native pull, tap and keyboard gestures.
 let headerCord
 show.header=visible=>{
  if(visible&&!headerCord){
   headerCord=document.createElement('div')
   headerCord.id='headerCord'
   headerCord.innerHTML=cordMarkup.replaceAll('cordHint','headerCordHint')
   $('.tools').append(headerCord)
   const orbit=headerCord.querySelector('.orbit')
   orbit.dataset.hanging=''
   const solar=presets.find(item=>item.id==='eclipse')
   const control=mountCord(orbit,()=>active.toggle(),{...solar.settings,scale:2,length:.84,size:1.3,travel:24},true)
   const button=orbit.querySelector('.handle')
   button.title='Pull or tap Solar Eclipse to switch themes'
   button.onpointerenter=e=>{if(e.pointerType==='mouse')control.nudge()}
  }
  if(headerCord)headerCord.hidden=!visible
 }
 show.home=id=>{
  const item=presets.find(v=>v.id===id)||defaultCord
  const settings=drafts.get(item.id)||item.settings
  hanging.change(settings)
  const style=makeFinish(null,settings)
  $('#pullHint span').textContent=({Wrap:'Circle me',Slide:'Slide me',Tug:'Tug me'})[style.latch]||'Pull me'
  if(id)requestAnimationFrame(()=>hanging.nudge())
  const link=$('#browseCords')
  link.href=id?'#cord/'+item.id:'#cord'
  link.innerHTML=id?'Edit cord ↗':'Pull cords <span>'+presets.length+'</span>'
 }
 return show
}
