<script setup>
import {ref, onMounted, onBeforeUnmount} from 'vue'

const props=defineProps({
 side:{type:String,default:'right'},
 top:{type:Number,default:0},
 offset:{type:Number,default:16},
 width:{type:Number,default:144}
})
const emit=defineEmits(['theme-change'])
const host=ref(null)
let dispose
onMounted(()=>{dispose=install(host.value,value=>emit('theme-change',value))})
onBeforeUnmount(()=>dispose?.())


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
const sceneFactories={butterfly:function butterflyScene(){
  const {sin,cos,PI}=Math, tau=2*PI
  const paths=new Map()
  function paint(c,path,fill,stroke,width=1){
    if(typeof path==='string'){
      if(!paths.has(path)) paths.set(path,new Path2D(path))
      path=paths.get(path)
    }
    if(fill){ c.fillStyle=fill; c.fill(path) }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path) }
  }
  function oval(c,x,y,a,b,fill,stroke,width,tilt=0){
    const path=new Path2D()
    path.ellipse(x,y,a,b,tilt,0,tau)
    paint(c,path,fill,stroke,width)
  }
  function shade(c,x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function clamp(v){ return Math.max(0,Math.min(1,v)) }
  function noise(i){ const v=sin(83.17*i+4)*13875; return v-Math.floor(v) }

  // Interpolate the whole palette at once so both wings share the same light.
  function tint(day,night,k){
    if(k<=0)return day
    if(k>=1)return night
    const channel=i=>parseInt(day.slice(i,i+2),16)*(1-k)+parseInt(night.slice(i,i+2),16)*k
    return '#'+[1,3,5].map(i=>Math.round(channel(i)).toString(16).padStart(2,'0')).join('')
  }
  function wings(c,accent,fold,phase,detail,bank=0,material=0,dawn=0,grip=0,twilight=+!dawn){
    const brass=material===3,neon=material===5
    const ink=brass?'#331e17':'#081337',lining=brass?'#452817':tint('#0a1745','#0b1336',twilight)
    const vein=brass?'#683914':'#112264'
    const pearl=brass?'#ffedbd':tint('#e4f8ff','#fff1ce',twilight)
    const edge=brass?'#efc27c':tint('#94bfff','#efbf79',twilight)
    // Keep highlights narrow and reserve the brightest color for the wing edge.
    const tones=brass?['#703810','#ba7425',accent,'#ffdf9a','#c67e2f','#8b4b19']:
      neon?(dawn?['#171063','#3324c2',accent,'#9275ff','#4b54ff','#272198']:
        ['#14134e','#3331c8',accent,'#ac87ff','#6864ff','#312499']):
      ['#10256b','#2145bc',accent,'#acdfff','#426adc','#172f8b'].map((color,i)=>
        tint(color,['#101632','#283461',accent,'#ffe8b7','#d39852','#352747'][i],twilight))
    const lowerTones=[tones[0],tones[1],tones[2],tones[3],tones[4]]
    for(const side of [-1,1]){
      c.save(); c.scale(side*Math.max(.17,fold*(1-.24*side*bank+.045*side*sin(phase+.7))),1); c.rotate(.05*sin(phase+side*.32)+.12*bank*side)
      const lower='M3 2 Q31 -21 63 3 Q76 17 61 23 Q63 36 52 37 Q51 46 44 45 Q39 58 51 69 Q37 72 30 48 Q14 53 4 20Z'
      const upper='M3 4 C9 -28 42 -54 82 -61 Q94 -61 83 -33 L79 -22 Q85 -13 72 -7 Q75 2 63 5 Q61 14 47 12 Q26 18 3 8Z'
      // Hindwings trail the leading edge through the reversal of each stroke.
      c.save();c.translate(3,6);c.rotate(.12*cos(phase-.55)+.055*side*bank)
      c.scale(1+.12*cos(phase-.68)+.12*(1-fold),1-.09*sin(phase-.55));c.translate(-3,-6)
      paint(c,lower,lining,edge+(dawn?'66':'bc'),.95)
      paint(c,'M7 8 L58 5 Q63 18 53 20 Q57 32 42 31 Q37 45 29 38 Q12 43 7 8',shade(c,4,6,54,38,...lowerTones))
      paint(c,'M8 7 L51 22 M9 8 L41 32 M9 10 L28 39',null,vein,1.65)
      // The hindwing follows the same change in incidence as the forewing.
      const incidence=fold-.18*side*bank+.085*sin(phase+side*.38)
      paint(c,'M14 24 Q27 43 39 31 Q53 31 56 13 Q56 35 42 35 Q27 48 14 24Z',
        shade(c,9+14*incidence,24,45+14*incidence,32,...lowerTones.slice(1)))
      oval(c,35,31,9,8,brass?'#ffdc98':lowerTones[3],lining,2)
      oval(c,34,30,6,5,ink)
      oval(c,33,29,3,2,pearl)
      if(detail){
        paint(c,'M29 32 Q33 38 40 32 M41 42 Q39 55 46 64',null,edge,1.3)
        oval(c,32+1.4*bank*side,28+sin(phase),1.5,1.5,'white')
        c.clip(paths.get(lower))
        // The upper wing lifts away from the hindwing during the downstroke.
        const cast=5+8*(1-fold)+2*cos(phase)
        c.fillStyle=shade(c,0,cast-6,1,cast+14,'#25163370','#37265700')
        c.fill(paths.get(lower))
        const glint=18+26*incidence+6*sin(phase)
        c.fillStyle=shade(c,glint-24,6,glint+22,33,'#ffffff00',pearl+'24','#ffffff00')
        c.fill(paths.get(lower))
      }
      for(const [x,y] of [[60,15],[55,27],[46,37],[25,43],[43,60]])
        oval(c,x,y,1.45,2.4,edge,null,1,.48)
      c.restore()
      c.transform(1,.12*cos(phase-.38)+.1*(1-fold),.08*sin(phase-.35),1+.06*sin(phase-.68),0,0)
      paint(c,upper,lining,edge+(dawn?'66':'bc'),.95)
      // A translucent wash between veins gathers light at grazing angles.
      c.save()
      c.globalAlpha*=.91+.08*(1-fold)
      const g=shade(c,4,8,46+26*incidence,-30-18*incidence,...tones)
      if(detail){
        paint(c,'M43 -43 Q63 -55 83 -58 L74 -49 Q62 -49 43 -43 M68 -40 L81 -47 L74 -31Z M67 -27 L77 -31 L70 -19Z M66 -15 L75 -19 L67 -8Z',g)
      }
      paint(c,'M6 3 Q17 -29 72 -52 Q67 -40 61 -36 Q68 -29 62 -23 Q71 -16 61 -11 Q64 -3 54 -2 Q56 8 43 7 Q23 11 6 3Z',g)
      c.restore()
      paint(c,'M6 3 Q28 -18 40 -26 L61 -36 M40 -26 Q32 -26 28 -30 M39 -25 L41 -14 L62 -23 M41 -14 L40 -7 L61 -11 M40 -7 L35 0 L54 -2 M35 0 L44 7 M35 0 L7 4 M41 -14 L7 3',null,vein,1.75)
      paint(c,'M9 0 Q25 -28 62 -44 Q39 -32 9 0',pearl+'54')
      if(detail){
        // Narrow iridescent bands roll across the scales as the wings fold.
        c.save();c.clip(paths.get(upper))
        const x=17+44*fold+14*side*bank+9*sin(phase)
        const sheen=shade(c,x-18,-26,x+17,-9,edge+'00',edge+'20',pearl+'55',edge+'16',edge+'00')
        paint(c,'M17 -5 Q35 -21 50 -23 L63 -31 M32 -15 L51 -19 L59 -17 M26 -8 L46 -11 L54 -8 M18 2 L43 4 L49 1 M35 -27 L47 -35 L52 -34 M51 -39 L58 -38',null,vein+'99',.72)
        c.fillStyle=sheen;c.fillRect(0,-62,90,78)
        if(grip>.72){
          const pulse=shade(c,x-32,0,x+32,0,'#fff0',pearl+'a8','#fff0')
          paint(c,'M5 3 Q31 -25 61 -36 M5 3 Q30 -13 62 -23 M6 4 Q33 1 54 -2',null,pulse,1.6)
        }
        // Short rows of scales flash in sequence as their angle changes.
        const opacity=c.globalAlpha
        for(let j=0;j<9;j++){
          c.beginPath()
          for(let k=0;k<14;k++){
            const u=11+k*4.2+(j%2)*2,v=4-(u*.71+1)*j/9
            c.moveTo(u,v);c.quadraticCurveTo(u+1.3,v+1.8,u+3.7,v-.7-j*.15)
          }
          c.lineWidth=1.04
          c.strokeStyle=j%2?pearl:edge
          c.globalAlpha=opacity*(.065+.38*(.5+.5*cos(j*.92+phase+side*bank*2))**5)
          c.stroke()
        }
        c.restore()
        paint(c,'M12 1 Q27 -11 38 -14 M44 -16 L59 -22 M47 -28 L58 -34 M44 -8 L59 -11',null,pearl+'88',.9)
        for(const [x,y,r] of [[79,-53,2],[76,-44,3],[72,-35,2],[71,-26,3],[74,-16,2],[66,-4,2],[59,4,1.6]]){
          oval(c,x,y,r*.78,r*1.35,pearl,null,1,.48)
        }
        for(let i=0;i<28;i++){
          const u=noise(i), v=noise(i+25)
          oval(c,13+39*u,-(5+u*32)*v,.65,.65,pearl+'77')
        }
      }
      c.restore()
    }
    oval(c,0,6,4.4,24,shade(c,-5,0,5,0,ink,edge,ink),ink,1.6)
    oval(c,0,-8,6,11,ink)
    oval(c,0,-19,4,4,ink)
    c.save();c.translate(0,-20);c.rotate(.09*sin(phase-.7)-.16*bank);c.translate(0,20)
    for(const sign of [-1,1]){
      const tip=sign*(16+3*sin(phase*.57+sign*.86)-5*grip),y=-38+2*cos(phase*.38+sign)
      c.beginPath();c.moveTo(sign*2,-20);c.quadraticCurveTo(sign*5,-34,tip,y)
      c.strokeStyle=ink;c.lineWidth=1.45;c.stroke()
      oval(c,tip,y,1.6,2.6,edge,ink,1,sign*-.7)
    }
    c.restore()
    if(detail)for(const sign of [-1,1]){
      c.beginPath()
      for(let i=0;i<3;i++){
        const knee=sign*(8+i*2+1.4*sin(phase*.74+i+sign))
        c.moveTo(2*sign,-10+i*6);c.lineTo(knee,-14+i*9)
        c.lineTo(sign*(12-10*grip+i*2),-20+i*14+grip*(i*4-2))
      }
      c.strokeStyle=ink;c.lineWidth=1.3;c.stroke()
    }
    paint(c,'M-2 -14 Q-4 -8 -2 -5 M-3 7 L3 7 M-3 13 L3 13 M-2 19 L2 19',null,edge,1.3)
  }
  function draw({gaze=0,c,t,p,opt={},lag=0,dark,accent,density,pull,angle,force=.5}){
    const away=opt.reveal?0:presence(p)
    if(away>=1)return
    // Quick paired strokes separated by a glide with the wings spread.
    const flutter=(.5+.5*cos(t*1.65+.31*sin(.87*t)))**2*ease((.93+sin(1.17*t))/.84)
    const phase=4.95*t+1.25*sin(t*1.65)+.34*sin(2.17*t)+p*tau*4+(force-.5)*1.8*sin(tau*p)+pull*2
    const bank=Math.tanh(angle*3-.9*lag+gaze*.72)+.5*sin(p*tau*2)*sin(PI*p)
    c.save();c.globalAlpha*=1-away
    const opacity=c.globalAlpha
    c.rotate(angle*.48+gaze*.11+pull*lag*.22+.035*sin(t*2)); c.scale(1+.009*sin(t*2.1),1+.018*sin(t*2.1)); c.translate(0,2*sin(t)+2.8*flutter*sin(phase-.65)+sin(PI*p)*(4+7*force)*cos(phase))
    c.lineJoin=c.lineCap='round'
    // The downstroke pushes pollen outwards. A slower eddy trails each wing.
    const pulse=(.5+.5*cos(phase-.6))*(.4+flutter+pull)
    for(let i=0;i<16*density;i++){
      const q=(noise(i)+t*.18)%1
      const side=i%2?1:-1,eddy=sin(PI*q)*pulse
      c.globalAlpha=opacity*sin(PI*q)*.8
      oval(c,side*(45+41*noise(i+1)+7*sin(q*5)+12*eddy)-8*lag*q,53-116*q+9*eddy+pull*q*95,1,2,dark?(opt?.material===3?'#ffdfa5':'#bccfff'):accent,null,1,side*(eddy+q))
    }
    c.globalAlpha=opacity
    const idle=1-.68*pull-(1-pull)*(.035+.41*flutter)*(.5+.5*sin(phase))**1.5
    const catchWing=p>0&&!opt.reveal?ease((1-p)/.024):0
    const held=p<.5?.32:.77
    wings(c,accent,idle+(held-idle)*catchWing,phase,!opt?.quality,bank,opt?.material,!dark,.7+.3*pull)
    c.restore()
  }
  const ease=v=>clamp(v)**2*(3-2*clamp(v))
  const presence=p=>ease((p-.062)/.028)*ease((.986-p)/.032)
  // All phases scale with the selected duration. Keep wing phase continuous through the hover and the return.
  const launch=.09,arrive=.41,leave=.56,dock=.895
  function flightPose(p,seconds){
    const back=p>leave,u=clamp(back?(p-leave)/(dock-leave):(p-launch)/(arrive-launch))
    const beats=seconds<1.2?1:seconds<2?2:3
    const travel=.58*ease(u/.48)+.42*ease((u-.56)/.44)
    const hover=ease((p-arrive+.07)/.07)*ease((leave+.07-p)/.07)
    const breath=ease((p-arrive)/(leave-arrive))
    const phase=tau*(beats*(travel+Number(back))+(seconds>=2.5?2:1)*breath)
    const lift=sin(PI*u),glide=ease((u-.32)/.14)*ease((.71-u)/.13)
    const close=.5+.5*cos(phase+.32*sin(phase))
    const stroke=.67*close**1.4*(1-.91*glide)*(back?ease(u/.17):1)
    const fold=.98-stroke*(1-ease((u-.79)/.21))-hover*close*(.24+.21*sin(PI*breath)**2)-.21*ease((p-dock+.02)/.07)
    return {phase,lift,hover,fold,bob:lift*(3.6*sin(phase-.65)+1.6*cos(PI*u))}
  }
  let lastOrigin,flightPlan
  function burst({c,w,h,x,y,p,dark,accent,density,force=.5,opt,main,home,origin,scale}){
    const U=Math.min(w,h),side=x>w/2?-1:1
    // Choose once per pull. The butterfly, its trail and the reveal sample
    // this path at different times and must agree even on dropped frames.
    const seed=opt.variation??0
    if(!flightPlan||lastOrigin!==origin||flightPlan.seed!==seed){
      lastOrigin=origin
      const controls=main?.closest?.('#liveCord')?.closest('.hero')?.querySelector('.first-actions')
      const bottom=controls?.getBoundingClientRect().bottom||0
      const minY=bottom?Math.min(h*.71,Math.max(h*.44,bottom+Math.min(65,h*.085))):h*.34
      const maxY=h*(bottom ? .78 : .72)
      let lane=.18+.64*noise(seed+7)
      // Keep successive destinations visibly distinct without alternating sides.
      if(flightPlan&&Math.abs(lane-flightPlan.lane)<.17)
        lane+=lane<.5 ? .31 : -.31
      flightPlan={seed,lane,tx:w*lane,ty:minY+(maxY-minY)*noise(seed+17),
        outward:.055+.087*noise(seed+27),inward:.09+.15*noise(seed+41),
        dip:.04+.08*noise(seed+57),turn:noise(seed+77)<.5?-1:1}
    }
    const {tx:targetX,ty:hoverY,outward,inward,dip,turn}=flightPlan
    const ink=dark?['#a3eaff','#a997ff',accent]:['#ffca87','#ffe8bd','#fff8ed']
    const compact=opt.quality||U<480
    const endpoint=main?.getBoundingClientRect?.()||origin
    const hx=home?endpoint.left+home.x:x,hy=home?endpoint.top+home.y:y
    const base=Math.min(scale||1,U/200)
    const direction=side*turn
    // Share this route with the silk mask. Only the return tracks the live cord.
    function route(v){
      const back=v>leave,u=ease(back?(v-leave)/(dock-leave):(v-launch)/(arrive-launch))
      const f=back?1-u:u,arc=sin(PI*u)
      const ax=back?hx:x,ay=back?hy:y
      const drift=direction*U*(back?-inward*arc:outward*sin(tau*u))
      const float=ease((v-arrive)/(leave-arrive))*tau
      const tx=ax+(targetX-ax)*f+drift+direction*U*.022*sin(float)
      const ty=ay+(hoverY-ay)*f+U*(back?dip:-dip*.52)*arc+U*.009*(cos(float)-1)
      const margin=Math.min(w*.29,base*106)
      const safe=Math.max(margin,Math.min(w-margin,tx))
      return [tx+(safe-tx)*ease(f*3),ty]
    }
    // Blend from the recoiling silk, preventing a second, detached silhouette.
    const [px,py]=route(p),[past]=route(p-.017),[future]=route(p+.017)
    const free=ease((p-.071)/.1)
    const a=hx+(px-hx)*free,b=hy+(py-hy)*free
    const pose=flightPose(p,opt.duration)
    const velocity=(future-past)/U
    const bank=Math.tanh(velocity*10)*pose.lift
    const roll=bank*.77+direction*pose.hover*.135*sin(pose.phase)
      +.14*direction*sin(tau*clamp((p-dock)/.11))*ease((.987-p)/.085)
    const settle=p>dock?Math.exp(-35*(p-dock))*sin((p-dock)*90)*5:0
    const beat=p*tau*(opt.duration<1?3:7)+.8*sin(4*PI*p),lift=pose.lift
    c.save()
    // A fan of transmitted light opens with the wings. The transparent tips
    // die away before the page edge, leaving the live layout readable.
    const radiance=ease((p-.235)/.2)*ease((.82-p)/.27)*(opt.lightLevel??1)
    if(radiance>0&&!opt.reveal){
      c.save()
      c.translate(a,b)
      c.rotate(roll*.25)
      const length=Math.min(U*.68,540)
      const shafts=compact?4:7
      for(const sign of [-1,1]){
        for(let i=0;i<shafts;i++){
          const angle=sign*(.38+1.62*i/shafts+.11*sin(beat*.18+i))
          const reach=length*(.62+.38*noise(i+4))
          const width=reach*(.04+.19*noise(i+2))
          const hue=ink[i%2]
          c.save()
          c.rotate(angle)
          c.globalAlpha=Math.min(.18,radiance*(.044+.052*noise(i+3))*(.72+.28*pose.fold))
          c.fillStyle=shade(c,0,0,0,-reach,hue+'00',hue+'ff',hue+'42',hue+'00')
          c.beginPath();c.moveTo(0,0)
          c.quadraticCurveTo(-width*.33,-reach*.58,-width,-reach)
          c.lineTo(width,-reach);c.quadraticCurveTo(width*.18,-reach*.5,0,0)
          c.fill();c.restore()
        }
      }
      c.restore()
    }
    // A shared curved spine keeps the fine filaments coherent at any frame rate.
    const wake=ease((p-.07)/.07)*ease((.99-p)/.15)
    if(!opt.reveal&&wake>.001){
      const steps=compact?18:34,threads=compact?12:30
      const spine=Array.from({length:steps+1},(_,i)=>{
        const u=i/steps,v=Math.max(.065,p-u*.24),[tx,ty]=route(v)
        const twist=cos(6*u+beat*.19),span=base*(1-u)*(48-15*sin(v*tau*7))
        return [tx,ty,span*twist,base*sin(PI*u)*(20+13*sin(u*8+beat*.3)),u]
      })
      for(const sign of [-1,1]){
        for(let k=0;k<threads;k++){
          const seed=noise(k+31),offset=2*seed-1
          c.beginPath()
          for(const [tx,ty,span,width,u] of spine){
            const ripple=width*(offset+.24*sin(7*u+seed*4+beat*.22))
            const dx=tx+sign*(span+ripple),dy=ty-Math.abs(span)*.68+ripple*cos(6*u+sign)
            if(u===0)c.moveTo(dx,dy)
            else c.lineTo(dx,dy)
          }
          c.globalAlpha=wake*(.32+.68*lift)*(.08+.21*noise(k))*(compact?1.34:1)
          c.strokeStyle=ink[k%3];c.lineWidth=k%8===0?1.3:.58;c.stroke()
        }
      }
    }
    // Different depths, takeoff delays and wing frequencies keep the flock loose.
    const count=Math.round(density*(compact?4:7))
    for(let i=0;i<count;i++){
      const depth=noise(i+9),q=clamp((p-.16-.14*noise(i))/(.65-.16*depth))
      if(q<=0||q>=1)continue
      const speed=.45*q+.55*ease(q),f=dark?speed:1-speed
      const curl=1.1+.7*noise(i+12),arc=sin(PI*f)
      const theta=i*2.4+f*curl+.18*sin(opt.variation||0)
      const sway=.055*U*sin(7*f+i)*arc
      const rx=(.35+.53*noise(i+7))*w,ry=(.32+.52*noise(i+17))*h
      const [sx,sy]=route(dark?Math.max(launch,p-.05-.085*depth):Math.min(dock,p+.065))
      const u=sx+(w*.5-sx)*f+rx*f*cos(theta)+sway,v=sy+(h*.5-sy)*f+ry*f*sin(theta)-arc*U*.085
      if(u<-50||u>w+50||v<-50||v>h+50)continue
      const dx=w*.5-sx+rx*(cos(theta)-curl*f*sin(theta))+.055*U*(7*cos(7*f+i)*arc+PI*cos(PI*f)*sin(7*f+i))
      const dy=h*.5-sy+ry*(sin(theta)+curl*f*cos(theta))-.085*U*PI*cos(PI*f)
      const turn=Math.atan2(dy,dx)
      const phase=i+q*(21+11*noise(i+4))+.55*sin(12*q+i)
      const glide=(.5+.5*sin(q*10+i*2.3))**3
      const s=(.045+.115*depth**2)*(.72+f*.6)*Math.min(1,U/420)
      c.save();c.globalAlpha=.84*sin(PI*q)**.58
      c.translate(u,v);c.rotate(turn+(dark?1:-1)*PI/2);c.scale(s,s)
      wings(c,ink[i%3],.94-(1-.86*glide)*.72*(.5+.5*cos(phase))**1.45,phase,false,.36*cos(phase*.4),opt.material,!dark)
      c.restore()
    }
    // Scales fan out from the open wings, then drift down at dusk or up at dawn.
    const bloom=clamp((p-.405)/.28)
    if(bloom>0&&bloom<1){
      for(let i=0;i<Math.round((compact?22:54)*density);i++){
        const k=clamp((bloom-.19*noise(i))/.81)
        if(!k||k===1)continue
        const sign=i%2?1:-1,r=U*(.065+.15*noise(i+31))*(1-(1-k)**3)
        const angle=noise(i+4)*2.3-1.15+(dark?1:-1)*.72*sin(PI*k)
        const dx=sign*(base*40+r*cos(angle)),dy=r*sin(angle)+(dark?1:-1)*U*.11*k*k
        c.globalAlpha=sin(k*PI)*.88
        oval(c,targetX+dx,hoverY+dy,1+noise(i+5)*1.4,.79,ink[i%3],null,1,angle+k*5)
      }
    }
    // Sample earlier positions analytically so dropped frames never leave gaps.
    const n=Math.round((compact?52:126)*density)
    for(let i=0;i<n;i++){
      const born=.055+noise(i)*.82,age=(p-born)/(.14+.23*noise(i+7))
      if(age<=0||age>=1)continue
      const [u,v]=route(born),[prevX,prevY]=route(born-.012)
      // Integrate a drag-decayed launch velocity from the local flight tangent.
      const carry=2.8*(1-Math.exp(-age*4))*(.55+.45*noise(i+22))
      const s=.55+1.18*noise(i+33)
      const dx=(i%2?1:-1)*(13+noise(i+8)*40)*base+age*20*cos(i+age*3)
      const dy=(dark?1:-1)*age*(age*67-18*noise(i+3))+10*sin(i)
      c.globalAlpha=sin(age*PI)*ease((1-p)*9)*.86
      oval(c,u+dx+(u-prevX)*carry,v+dy+(v-prevY)*carry,s,s*.49,ink[i%3],null,1,age*5+i)
    }
    if(!opt.reveal){
      const phase=pose.phase
      const approach=ease((p-launch)/(arrive-launch))*ease((dock-p)/(dock-leave))
      const peak=Math.min(U/580,base*(1.24+.1*force))
      const size=base+(peak-base)*approach
      const fold=pose.fold
      if(!compact&&opt.lightLevel!==0){
        c.save()
        c.translate(a+lift*19,b+lift*26+7)
        c.rotate(roll);c.scale(size*fold,size*.74)
        c.globalAlpha=.15*presence(p)*(opt.lightLevel??1)
        c.filter='blur('+Math.round(3+lift*7)+'px)'
        for(const sign of [-1,1])oval(c,sign*37,-10,49,25,'#110e30',null,1,-sign*.64)
        c.restore()
      }
      c.translate(a,b+pose.bob+settle)
      c.rotate(roll)
      c.scale(size,size)
      c.globalAlpha=presence(p)*(opt.opacity??1)
      const aura=c.createRadialGradient(0,0,0,0,0,94)
      aura.addColorStop(0,ink[1]+'52');aura.addColorStop(1,ink[0]+'00')
      c.fillStyle=aura;c.fillRect(-94,-94,188,188)
      const light=ease((p-.31)/.38)
      wings(c,accent,fold,phase,!opt.quality,bank,opt.material,!dark,ease((p-dock+.025)/.06),dark?light:1-light)
    }
    c.restore()
    if(!opt.reveal)return route
  }
  return {draw,burst}
}}
function makeFinish(c,settings){
 // Material, latch, spring response, damping, lateral freedom and torsion.
 const designs={
  nimbu:['Brass','Release',.86,.84,1.18,.93],
  mirror:['Brass','Slide',1.14,1.15,.68,.4],
  portal:['Neon','Wrap',1.16,.85,1.12,1.45],
  storm:['Steel','Tug',1.75,.86,.75,.5],
  dragon:['Rope','Release',.84,.97,1.12,.81],
  water:['Elastic','Release',.68,.74,.88,.55],
  eye:['Brass','Tug',1.48,1.27,.51,.36],
  galaxy:['Silk','Wrap',.74,.92,1.24,1.3],
  spider:['Steel','Pull',1.24,.85,.61,.48],
  frost:['Steel','Tug',1.51,.81,.76,.8],
  magnetic:['Steel','Slide',1.8,.8,.96,.64],
  butterfly:['Silk','Release',.72,.92,1.32,.97],
  glitch:['Neon','Slide',2,.91,.9,.6],
  bubble:['Elastic','Tug',.64,.72,1.2,.75],
  gravity:['Brass','Pull',.76,.81,.76,.69],
  candle:['Brass','Release',1.15,1.26,.76,.42],
  dna:['Neon','Wrap',.84,.86,.85,1.22],
  whale:['Rope','Slide',.61,1.03,1.3,.92],
  ferrofluid:['Steel','Release',1.32,.9,.7,.4],
  eclipse:['Silk','Slide',.94,1.11,.95,.6],
  edison:['Brass','Tug',.94,.72,.87,.69],
  bioluminescence:['Neon','Release',.62,.84,1.13,.81],
  hourglass:['Brass','Wrap',1.15,.95,.95,1.42],
  feather:['Silk','Slide',.61,.8,1.48,1.2],
  lantern:['Rope','Pull',.81,.92,1.02,.72],
  saturn:['Silk','Wrap',.74,.91,1.19,1.12],
  mercury:['Elastic','Pull',.62,.71,.85,.71],
  ember:['Neon','Tug',1.56,1.02,.62,.78]
 }
 const id=settings.art||(settings.metal?'mercury':'ember')
 const [original,latch,stiffness,loss,sway,twist]=designs[id]
 // Time scale, starting curve, catch point, lateral reach, and backswing.
 // Values describe a gesture, independent of the user's spring and speed.
 const [tempo,lean,catchAt,reach,arc]={
  nimbu:[1.07,.87,.81,16,-.68],mirror:[1.08,1.25,.91,62,.46],portal:[.94,.84,.97,54,1],
  storm:[.88,.62,.8,9,-.38],dragon:[1.07,1.24,.82,22,.8],
  water:[.99,.84,.75,7,-.46],eye:[.82,1.34,.85,2,.12],
  galaxy:[1.12,.94,.97,60,.82],spider:[.94,1.41,.94,13,-1.2],
  frost:[1.03,1.62,.88,7,.59],magnetic:[.86,1.39,.76,73,-.36],
  butterfly:[1,.94,.78,13,1],glitch:[.74,1.38,.81,66,.25],
  bubble:[1.19,.77,.88,19,.87],gravity:[1.18,1.54,.95,5,.35],
  candle:[1.06,.91,.86,6,-.36],dna:[1,.99,.99,39,1.12],
  whale:[1.24,.87,.97,80,1.1],ferrofluid:[1.02,1.43,.84,4,.75],
  eclipse:[1.16,1.08,.96,69,.66],edison:[1.04,.85,.71,5,-.44],
  bioluminescence:[1.17,.8,.88,17,-.72],hourglass:[1.04,1.24,.92,48,.74],
  feather:[1.19,.75,.91,72,-.66],lantern:[1.11,1.34,.88,17,.72],
  saturn:[1.08,.91,.95,64,.48],
  mercury:[1.05,1.24,.83,8,.42],ember:[.92,.73,.82,14,1.27]
 }[id]
 function gesture(t,sign,steer){
  const u=Math.min(1,t/catchAt)**lean
  const k=u*u*u*(10+u*(6*u-15)),s=Math.sin(Math.PI*k)
  const drift=sign*reach*s*(1+arc*Math.cos(Math.PI*k))
  if(latch==='Wrap'){
   const theta=2*Math.PI*k
   steer(sign*reach*Math.sin(theta),.51*arc*(1-Math.cos(theta))+.23*k)
   return sign*k*.52*twist
  }
  if(latch==='Slide')steer(sign*reach*k+drift*.16,.6*k+(.34+arc*.2)*s)
  else if(latch==='Tug')steer(drift,Math.sqrt(k))
  else steer(drift,latch==='Release'?Math.min(1,k*1.18):k)
  return sign*.12*s*arc*twist
 }
 const material=[original,'Silk','Rope','Brass','Steel','Neon','Elastic'][settings.material]||original
 const weight={Steel:1.18,Brass:1.14,Elastic:.81,Silk:.9,Rope:1,Neon:.95}
 const gestures={
  ferrofluid:'Pull the spikes down and release',bioluminescence:'Stretch the bell down and release',
  mercury:'Draw the drop down',ember:'Tug the disk down',
  eclipse:'Slide the moon sideways',edison:'Give the bulb a short tug',
  hourglass:'Circle to flip the glass',feather:'Sweep the feather sideways',
  nimbu:'Pull the lemon down and release',lantern:'Pull the lantern down',saturn:'Trace a circle around Saturn'
 }
 const verb=gestures[id]||{Pull:'Pull down',Tug:'Give it a short tug',Slide:'Slide sideways',Wrap:'Drag in a circle',Release:'Stretch and release'}[latch]
 function strand(path,S,opt,dark,t,tension){
  c.save()
  const u=Math.max(.62,S),w=u*opt.width/Math.sqrt(1+tension*(material==="Elastic"?.48:.09))
  c.lineCap='round';c.lineJoin='round'
  const stroke=(width,color,dash=[])=>{
   c.strokeStyle=color;c.lineWidth=width*w;c.setLineDash(dash.map(n=>n*u));c.stroke(path)
  }
  // Leave the hand-drawn links, beads and braids visible under moving glints.
  if(id==='nimbu'&&['Brass','Steel','Silk','Rope'].includes(material)){
   const gold=material==='Brass'
   if(gold||material==='Steel'){
    const edge=gold?'#704018':'#435161',mid=gold?(settings.material?'#c99356':'#e4ae55'):'#adbfce'
    const shine=gold?'#fff1aa':'#f9ffff'
    stroke(1.4,edge)
    for(const phase of [0,5]){
     c.lineDashOffset=u*phase
     const width=phase?2.4:4.6
     stroke(width,edge,[3,7]);stroke(width-.95,mid,[3,7])
     if(!phase)stroke(1.25,dark?'#35211a':'#805126',[2,8])
     c.lineDashOffset+=.7*u
     stroke(1.2,shine,[.5,9.5])
    }
    c.lineDashOffset=-u*(t*9+24*tension)
    stroke(1.75,'#ffffffcc',[2,39])
   }else{
    const red=material==='Rope'
    stroke(4,red?'#860c10':'#947348')
    stroke(3,red?'#e6321e':'#f6e5be')
    stroke(2.3,red?'#ffae36':'#c6aa7e',[1,4])
    stroke(.85,red?'#ffd47e':'#fff8da',[2,3])
   }
  }else if(id==='butterfly'&&(material==='Silk'||material==='Neon')){
   const neon=material==='Neon'
   if(neon){
    c.shadowColor=opt.glow;c.shadowBlur=u*(2+3*tension)
    stroke(2.9,opt.glow);c.shadowBlur=0
   }
   stroke(neon?1.95:2.3,dark?'#909cb7':'#65738f')
   stroke(1.23,dark?'#e0e7fa':'#c7d2e5')
   c.lineDashOffset=-u*(t*14+38*tension)
   stroke(.86,'#ffffff',[8,27])
   stroke(.56,'#ffffffaa',[1,3])
  }else if(gestures[id]&&!opt.scene&&!opt.material){
   const reverse=id==='lantern'||id==='mercury'||id==='feather'
   const spacing=latch==='Tug'?28:latch==='Wrap'?43:58
   c.lineDashOffset=(reverse?1:-1)*(t*19*opt.orbit+tension*spacing*.84)*u
   c.globalAlpha=.38+.6*tension
   stroke(1.65,opt.glow,[5+6*tension,spacing-5-6*tension])
   stroke(.92,'#fffff5',[2,spacing-2])
  }else if(material==='Steel'||material==='Brass'){
   const brass=material==='Brass'
   stroke(1.25,brass?'#725034':'#535969')
   stroke(3.7,brass?'#714624':'#363a4b',[2.8,4.6])
   stroke(2.65,brass?'#dca66a':'#aab8cb',[2.3,5.1])
   stroke(1.35,brass?'#fff1bd':'#f3faff',[.8,6.6])
   c.lineDashOffset=(-4.9+.6*Math.sin(t))*u
   stroke(.95,brass?'#fce2a5':'#ddeafa',[1.3,6.1])
  }else if(material==='Neon'){
   c.shadowColor=opt.glow;c.shadowBlur=(4+tension*6)*u
   stroke(3.2,dark?opt.glow:opt.glow+'c0')
   c.shadowBlur=0;stroke(1.1,dark?'#f6ffff':'#36365299')
   c.lineDashOffset=-t*24*u;stroke(1.6,'#ffffffcc',[5,47])
  }else if(material==='Rope'){
   stroke(4.2,'#553824');stroke(3.3,'#bb8950')
   stroke(3.1,'#785136',[.7,3.8])
   c.lineDashOffset=-u*1.65
   stroke(2,'#ffdc98',[.58,3.92])
  }else if(material==='Elastic'){
   const width=4.7/Math.sqrt(1+tension*.88)
   stroke(width,dark?'#c7dcf7':'#30445f');stroke(width*.76,opt.glow)
   stroke(width*.32,'#ffffffad')
  }else{
   stroke(2.55,dark?'#b6adc9':'#545066');stroke(1.65,opt.glow)
   stroke(.83,'#fff9edcc')
  }
  c.restore()
 }
 const recipes={
  mercury:[1.22,.34,.08],ember:[.89,.19,.06],fluid:[1.22,.17,.07],jelly:[.78,.11,.03],
  metal:[1.22,.28,1],glass:[.93,.24,.6],mineral:[1.14,.31,.83],
  silk:[.73,.105,.15],vapor:[.78,.06,.04],light:[.89,.13,.33],enamel:[1,.17,.56]
 }
 const kinds={
  nimbu:'silk',storm:'vapor',dragon:'enamel',water:'glass',eye:'metal',galaxy:'glass',spider:'metal',frost:'mineral',magnetic:'metal',
  butterfly:'glass',glitch:'enamel',bubble:'glass',gravity:'metal',candle:'silk',dna:'glass',whale:'enamel',
  mirror:'metal',portal:'light',ferrofluid:'fluid',eclipse:'light',edison:'glass',bioluminescence:'jelly',ember:'ember',mercury:'mercury',
  hourglass:'glass',feather:'silk',lantern:'silk',saturn:'mineral'
 }
 const kind=kinds[id]||(settings.metal?'metal':'light')
 const [mass,strength,grain]=recipes[kind]
 let pattern
 function texture(){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=96
  const pen=sheet.getContext('2d'),im=pen.createImageData(96,96)
  let seed=19
  for(let j=0;j<96;j++)for(let i=0;i<96;i++){
   seed=seed*16807%2147483647
   const index=4*(j*96+i),v=seed/2147483647
   const fiber=kind==='metal'?Math.sin(j*3.14/2)*.38:kind==='silk'?Math.cos((i+j)*Math.PI/3)*.32:0
   im.data[index]=im.data[index+1]=im.data[index+2]=v+fiber>.5?255:0
   im.data[index+3]=grain*(settings.roughness??1)*24*Math.abs(v-.5)
  }
  pen.putImageData(im,0,0)
  return c.createPattern(sheet,'repeat')
 }
 function polish({x,y},scale,angle,t,pull,light){
  c.save()
  c.globalCompositeOperation='source-atop'
  c.translate(x,y);c.scale(scale,scale)
  const phase=angle*85+Math.sin(t*.81)*42+pull*21
  if(grain>.1){
   pattern ||= texture()
   c.fillStyle=pattern;c.fillRect(-112,-108,224,216)
  }
  const az=(settings.lightAngle??33)*Math.PI/180
  const dx=Math.cos(az),dy=Math.sin(az)
  const g=c.createLinearGradient((phase-126)*dx,(phase-126)*dy,(phase+126)*dx,(phase+126)*dy)
  if(id==='butterfly'){
   // A broad reflection follows the whole wing without a horizontal chrome stripe.
   const silk=c.createLinearGradient(-100*dx,-100*dy,100*dx,100*dy)
   const center=.5+phase*.002
   silk.addColorStop(0,'#ffffff00')
   silk.addColorStop(Math.max(.01,center-.28),'#fff5da00')
   silk.addColorStop(center,material==='Brass'?'#ffe7a8aa':'#e8eaff99')
   silk.addColorStop(Math.min(.99,center+.28),'#ffffff00')
   silk.addColorStop(1,'#ffffff00')
   c.globalAlpha=Math.min(.62,light*(.07+.12*(settings.metalness??0)))
   c.fillStyle=silk;c.fillRect(-128,-128,256,256)
   c.restore();return
  }
  if(kind==='mercury'||kind==='fluid'){
   // Narrow studio strip and a dark horizon on polished liquid.
   g.addColorStop(0,'#b9dfff00');g.addColorStop(.27,'#cfeaff28')
   g.addColorStop(.32,'#f8ffffed');g.addColorStop(.345,'#c0daff55')
   g.addColorStop(.44,'#17203400');g.addColorStop(.61,'#060919ad')
   g.addColorStop(.69,'#99caff50');g.addColorStop(1,'#aacfff00')
  }else if(kind==='ember'||kind==='jelly'){
   const fire=kind==='ember'
   g.addColorStop(0,'#ffffff00');g.addColorStop(.29,fire?'#ff723688':'#6961ff88')
   g.addColorStop(.39,fire?'#ffebb0cc':'#aeffffde')
   g.addColorStop(.48,'#ffffff00');g.addColorStop(.67,fire?'#ff471550':'#61eaff60')
   g.addColorStop(1,'#ffffff00')
  }else{
  g.addColorStop(0,'#fff9dc00');g.addColorStop(.22,'#fffded80')
  g.addColorStop(.27,'#ffffff08')
  g.addColorStop(.35,kind==='glass'?'#fffaffcc':'#ffffff38')
  g.addColorStop(.43,'#ffffff00');g.addColorStop(.84,'#13133499');g.addColorStop(1,'#13133400')
  }
  c.globalAlpha=Math.min(1,strength*light*(1.55-.55*(settings.roughness??1)));c.fillStyle=g;c.fillRect(-112,-108,224,216)
  if(settings.metalness){
   c.save()
   c.rotate(.26*Math.sin((settings.lightAngle??33)*Math.PI/180)+angle*.6)
   const y=phase*.31
   const band=c.createLinearGradient(0,y-60,0,y+60)
   for(const [at,color] of [[0,'#d9efff00'],[.32,'#b6ddff60'],[.465,'#ffffffdf'],[.5,'#25304eae'],[.64,'#08102755'],[1,'#e7c29300']])band.addColorStop(at,color)
   c.globalAlpha=Math.min(.86,settings.metalness*light*.72)
   c.fillStyle=band;c.fillRect(-130,-130,260,260);c.restore()
  }
  if(kind==='mineral'||kind==='glass'){
   // Cool grazing reflections sit on the lit edge, warm reflections on the reverse face.
   const rim=c.createRadialGradient(0,0,15,0,0,82)
   rim.addColorStop(0,'#acdfff00');rim.addColorStop(.72,'#acf2ff30')
   rim.addColorStop(.92,'#baf4ff92');rim.addColorStop(1,'#fffbed00')
   c.fillStyle=rim;c.fillRect(-85,-85,170,170)
  }
  c.restore()
 }
 // Lateral compliance, wave retention and release recoil, integrated at 120 Hz.
 const [flex,retention,rebound]={
  Silk:[1.45,.855,1.15],Steel:[.52,.73,2.4],Brass:[.62,.78,1.85],
  Rope:[.86,.765,1.6],Elastic:[1.18,.89,3.65],Neon:[1,.82,2.75]
 }[material]
 // Resting impulse follows each handle's gesture and suspension material.
 const idleBeat={
  nimbu:[3.4,.095,-.09],mirror:[5.8,.052,.01],portal:[4,.09,-.04],storm:[3.6,.08,.06],dragon:[3.1,.075,-.13],
  water:[3.7,.052,.16],eye:[4.4,.03,0],galaxy:[4.1,.085,-.04],spider:[5.2,.04,.12],
  frost:[5,.024,.03],magnetic:[4.7,.07,-.08],butterfly:[2.6,.135,-.18],glitch:[6,.03,.04],
  bubble:[2.9,.115,-.2],gravity:[5,.05,-.17],candle:[4.3,.066,.01],dna:[3.6,.077,-.06],
  whale:[3.2,.13,-.12],ferrofluid:[4.1,.045,-.09],eclipse:[6.8,.033,0],edison:[7,.03,.014],
  bioluminescence:[2.8,.075,-.16],hourglass:[6.5,.026,.03],feather:[2.5,.18,-.09],
  lantern:[4.2,.1,-.01],saturn:[5.4,.057,0],mercury:[4.8,.049,.12],ember:[3.8,.07,-.04]
 }[id]
 const label=id==='nimbu'?['Gold','Cotton','Sacred red thread','Brass','Silver'][settings.material]:null
 return {idleBeat,gesture,tempo,flex,retention,rebound,mass:mass*(weight[material]||1),polish,material:label||material,latch,stiffness,loss,sway,twist,verb,strand}
}
function mixPaint(c,t,opt,w,h,x,y,reverse){
 const {sin,cos,PI,hypot,min,max}=Math
 const unit=min(1.45,max(.58,min(w,h)/640)),d=hypot(w,h),tau=2*PI
 const rand=n=>{const v=sin(n*78.13+6.32+(opt.variation||0))*43758.54;return v-Math.floor(v)}
 const colors=[opt.glow,'#fafaff',reverse?'#8567ca':'#b3acff',reverse?'#408598':'#87f4ef']
 for(const key of ['a','b']){
  const mode=opt[key+'Fx']
  if(!mode)continue
  let u=(t*100-opt[key+'In'])/(opt[key+'Out']-opt[key+'In'])
  if(!(u>0&&u<1))continue
  const peak=opt[key+'Peak']/100
  const amp=sin(.5*PI*(u<peak?u/peak:(1-u)/(1-peak)))**2*opt[key+'Gain']/100
  if(!amp)continue
  if(opt[key+"Back"])u=1-u
  const sign=reverse?-1:1
  const seed=key==='a'?10:990
  c.save()
  c.lineJoin=c.lineCap='round'
  c.globalCompositeOperation=['source-over','screen','multiply','lighter'][opt[key+'Blend']]||'source-over'
  c.translate(x,y)
  c.globalAlpha=amp
  if(mode===1||mode===2||mode===6){
   const n=(mode===1?24:mode===2?125:58)*(opt.quality?.5:1)
   for(let i=0;i<n;i++){
    const z=seed+i,f=rand(z),depth=rand(z+80)
    let p=max(0,min(1,(u-f*.24)/.76))
    if(reverse)p=1-p
    const a=rand(z+51)*tau
    const dx=(rand(z+38)*1.36-.18)*w-x,dy=(rand(z+60)*1.28-.14)*h-y
    const drift=sin(p*PI),size=unit*(.4+depth*1.15)
    c.save()
    c.translate(dx*p+drift*56*size*cos(a+p*5),dy*p-drift*size*(mode===6?-95:60)*sin(a+p*4))
    c.rotate(.52*sin(p*6+a)+.32*sign)
    c.scale(size,size)
    c.globalAlpha=amp*(.38+.6*depth)*sin(p*PI)
    c.fillStyle=colors[i%4]
    if(mode===1){
     const wing=.14+.86*Math.abs(sin(p*22+f*tau))
     c.scale(wing,1)
     for(let side=0;side<2;side++){
      c.scale(-1,1)
      c.beginPath();c.moveTo(0,1)
      c.bezierCurveTo(13,-24,25,-14,10,1)
      c.bezierCurveTo(16,13,5,15,0,3);c.fill()
      c.strokeStyle=reverse?'#453561':'#fff';c.lineWidth=.65;c.stroke()
      c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(5,-5,14,-10);c.stroke()
     }
    }else if(mode===2){
     const r=.7+2.2*f
     c.beginPath();c.arc(0,0,r,0,tau);c.fill()
     c.globalAlpha*=.16;c.beginPath();c.arc(0,0,4*r,0,tau);c.fill()
    }else{
     c.rotate(a+sign*p*6)
     c.scale(.22+.78*Math.abs(cos(a+p*6)),1)
     c.beginPath();c.moveTo(-4,10);c.quadraticCurveTo(-14,-9,4,-14);c.quadraticCurveTo(11,5,-4,10);c.fill()
    }
    c.restore()
   }
  }else if(mode===3||mode===4){
   const count=mode===3?6:14
   for(let i=0;i<count;i++){
    const a=tau*(i+.4*rand(seed+i))/count
    const length=d*(.38+.53*rand(i+3))*min(1,u*3)
    c.save();c.rotate(a)
    c.beginPath();c.moveTo(0,0)
    const steps=mode===3?47:9
    for(let j=1;j<=steps;j++){
     const rx=j*length/steps,ry=(rand(seed+i*63+j)-.5)*unit*(mode===3?32:19)
     c.lineTo(rx,ry)
     if(j%6===2){c.lineTo(rx+26,ry+18);c.lineTo(rx+44,ry+15);c.moveTo(rx,ry)}
    }
    c.strokeStyle=opt.glow;c.lineWidth=mode===3?4:2;c.globalAlpha=amp*.28;c.stroke()
    c.strokeStyle=reverse?'#51477c':'#f8faff';c.lineWidth=mode===3?1.5:.82;c.globalAlpha=amp*.86;c.stroke()
    c.restore()
   }
  }else if(mode===5||mode===7){
   for(let i=0;i<7;i++){
    const k=max(0,(u-i*.053)/.69)
    if(k<=0||k>=1)continue
    c.save();c.rotate(sign*(i*.14+u*2))
    const radius=d*(reverse?1-k:k)*.86
    c.lineWidth=unit*(1+i*.34);c.strokeStyle=colors[i%4]
    c.globalAlpha=amp*(1-k)*.8
    c.beginPath();c.ellipse(0,0,radius,radius*(mode===7?.68:.98),0,0,mode===7?4.9:tau);c.stroke()
    c.restore()
   }
  }else if(mode===8){
   for(let i=0;i<(opt.quality?42:96);i++){
    const a=rand(seed+i)*tau,r=d*(.1+.75*rand(i+42))*u
    c.globalAlpha=amp*(1-u)*(.4+.6*rand(i+12))
    c.strokeStyle=i%2?'#ffa34f':'#ffdc95';c.lineWidth=unit*(.7+1.8*rand(i+13))
    c.beginPath();c.moveTo(cos(a)*r,sin(a)*r-u*u*h*.32);c.lineTo(cos(a)*(r+8),sin(a)*(r+8)-u*u*h*.32-6);c.stroke()
   }
  }else if(mode===9){
   // Folded curtains. Adjacent strips share a moving hem and fade toward the sky.
   const n=opt.quality?36:76
   for(let j=0;j<(opt.quality?2:3);j++){
    const phase=sign*u*5+j*2.3+rand(seed)
    const hem=q=>h*(.36+.13*j+.11*sin(q*6+phase)+.05*sin(17*q-phase)+.021*cos(43*q+phase))-y
    const tint=['#34f6bb','#55cfff','#be86ff'][j]
    const veil=c.createLinearGradient(0,h*(.13*j-.03)-y,0,h*(.13*j+.39)-y)
    veil.addColorStop(0,tint+'00');veil.addColorStop(.65,tint+'88');veil.addColorStop(1,tint)
    c.fillStyle=veil
    let left=hem(0)
    for(let i=1;i<=n;i++){
     const q=i/n,right=hem(q),X=q*w-x,H=h*(.21+.15*sin(phase+q*9)**2)
     c.globalAlpha=amp*(.42+.29*cos(phase+q*34)+.11*sin(q*83))
     c.beginPath();c.moveTo(X-w/n-.5,left);c.lineTo(X,right)
     c.lineTo(X+H*.32,right-H);c.lineTo(X-w/n+H*.32,left-H);c.fill()
     c.strokeStyle='#cffff3';c.lineWidth=unit*2
     c.beginPath();c.moveTo(X-w/n,left);c.lineTo(X,right);c.stroke()
     left=right
    }
   }
  }else if(mode===11){
   // Long specular bands slide across stretching chrome droplets.
   for(let i=0;i<(opt.quality?10:22);i++){
    const a=rand(seed+i)*tau,r=d*(.09+.58*rand(i+41))*(reverse?1-u:u)
    const size=unit*(6+25*rand(i+17)),L=size*(1.3+sin(PI*u)*1.45)
    c.save();c.translate(r*cos(a),r*sin(a)+h*.21*u*u);c.rotate(a+.33*sin(i+u*6))
    const chrome=c.createLinearGradient(-size*.24,-size,size*.24,size)
    const edge=.5+.14*sin(a+u*7)
    for(const [offset,color] of [[0,'#24344c'],[.18,'#e7faff'],[edge-.07,'#819bbd'],[edge,'#172033'],[edge+.16,opt.glow],[.9,'#fff'],[1,'#526177']])chrome.addColorStop(offset,color)
    c.fillStyle=chrome;c.beginPath();c.moveTo(-L,0)
    c.bezierCurveTo(0,-size*.6,L,-size*1.9,L,0)
    c.bezierCurveTo(L,size*1.9,0,size*.6,-L,0);c.fill()
    c.beginPath();c.ellipse(.55*L,-size*.5,size*.34,size*.09,-.2,0,tau);c.fillStyle='#fff';c.fill()
    c.restore()
   }
  }else if(mode===12){
   // A rotating corona sheds hot filaments along outward spirals.
   const n=opt.quality?32:72
   for(let i=0;i<n;i++){
    const a=tau*i/n+sign*u*1.7,z=rand(seed+i),r=d*(.035+.32*u)*(.65+.6*z)
    const L=d*(.045+.23*rand(seed+i+57))*(.65+.35*sin(i+u*9))
    c.save();c.rotate(a)
    for(let k=0;k<3;k++){
     const b=unit*(12+15*z)/(k+1),l=L*(1-.27*k)
     c.globalAlpha=amp*(k?.76:.34);c.fillStyle=['#fb3921','#ff8d20','#fff4a3'][k]
     c.beginPath();c.moveTo(r,-b)
     c.bezierCurveTo(r+l*.4,-b,r+l*.6,sign*l*.54-b,r+l,sign*l*.32)
     c.quadraticCurveTo(r+l*.48,sign*l*.54+b,r,b);c.fill()
    }
    c.restore()
   }
  }else if(mode===13){
   // Refracting shards tumble edge-on as the pane breaks apart.
   for(let i=0;i<(opt.quality?20:44);i++){
    const a=rand(seed+i)*tau,q=reverse?1-u:u,r=d*q*(.12+.68*rand(i+12))
    const L=unit*(14+65*rand(i+81)),face=cos(a+q*8)
    c.save();c.translate(r*cos(a),r*sin(a)+h*q*q*.24);c.rotate(a+q*4)
    c.scale(.08+.92*Math.abs(face),1)
    c.beginPath();c.moveTo(-L*.24,-L*.3);c.lineTo(L,0);c.lineTo(-L*.45,L*.38);c.closePath()
    c.fillStyle=face>0?'#caf3ff66':'#839bd866';c.fill()
    c.strokeStyle=reverse?'#41578c':'#efffff';c.lineWidth=1.2*unit;c.stroke()
    c.beginPath();c.moveTo(-L*.24,-L*.3);c.lineTo(L,0);c.lineTo(0,-L*.16)
    c.fillStyle='#ffffffa0';c.fill();c.restore()
   }
  }
  c.restore()
 }
}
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
let stretch=0,stretchV=0,wobble=0,wobbleV=0,horizontal=0,horizontalV=0,droplets=[];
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

function install(host,onThemeChange){
 const shadow=host.shadowRoot||host.attachShadow({mode:'open'})
 shadow.innerHTML="<style>\n.orbit{position:relative;overflow:hidden;isolation:isolate;background:#f4f0e9;color:#242326;user-select:none;-webkit-user-select:none}\n.orbit canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.orbit .handle{display:block;position:absolute;top:0;left:0;transform-origin:center;border:0;background:transparent;padding:0;touch-action:none;cursor:grab;border-radius:50%;-webkit-tap-highlight-color:transparent}\n.orbit .handle:active{cursor:grabbing}\n.orbit[data-embroidering] .handle:focus-visible{outline:0;color:inherit}\n.orbit[data-embroidering] .handle:focus-visible::after{content:\"\";position:absolute;top:126%;left:32%;width:36%;height:2px;background:currentColor;border-radius:2px}\n.orbit .handle:focus-visible{outline:2px solid currentColor;outline-offset:6px}\n.orbitText{position:absolute;left:8px;right:8px;bottom:8%;text-align:center;pointer-events:none}\n.orbitText h1{font:500 clamp(34px,min(6vw,9vh),84px)/1.06 Geist,system-ui,sans-serif;letter-spacing:-.055em;margin:12px 0 16px}\n.orbitText p{font:400 clamp(14px,1.25vw,17px)/1.45 Geist,system-ui,sans-serif;margin:0}\n.orbitText .phase{font:500 12px/1.4 \"Geist Mono\",monospace;letter-spacing:.16em;text-transform:uppercase}\n@media(prefers-reduced-motion:no-preference){\n .orbitText .phase{transition:opacity .2s}\n body:has([data-cord-wave=\"butterfly\"]) .orbitText .phase{opacity:0}\n}\n.orbitText .phase:before{content:\"\";display:inline-block;width:7px;height:7px;background:var(--cord-accent,#bc6723);border-radius:50%;margin:0 10px 1px 0}\n.orbit .handle[aria-checked=true]+.orbitText .phase:before{background:var(--cord-accent,#ffbc71)}\n@media(max-height:680px){.orbitText{bottom:6%}.orbitText h1{font-size:clamp(32px,6vh,44px);margin:8px 0}}\n@media(max-width:480px){.orbitText h1{font-size:clamp(30px,9.5vw,46px)}}\n\n .orbit{width:100%;height:100%;background:none;pointer-events:none}\n .orbitText,.orbit .sky{display:none}\n .handle{pointer-events:auto;color:inherit}\n </style><div class=\"orbit\" data-hanging>\n <canvas class=\"sky\" aria-hidden=\"true\"></canvas><canvas class=\"disk\" aria-hidden=\"true\"></canvas>\n <button type=\"button\" class=\"handle\" aria-label=\"Dark mode\" role=\"switch\" aria-checked=\"false\" aria-describedby=\"cordHint\"></button>\n <div class=\"orbitText\"><span class=\"phase\" data-fx-item></span><h1 data-fx-item></h1>\n <p data-fx-item id=\"cordHint\">Pull down and release, or tap the black hole.</p></div>\n</div>"
 const root=document.documentElement
 function readTheme(){
  const theme=root.dataset.theme
  if(theme==='light'||theme==='dark')root.classList.toggle('dark',theme==='dark')
 }
 readTheme()
 const provider=new MutationObserver(readTheme)
 provider.observe(root,{attributes:true,attributeFilter:['data-theme']})
 const instance=mountCord(shadow.querySelector('.orbit'),()=>{
  const dark=root.classList.toggle('dark')
  root.dataset.theme=dark?'dark':'light'
  onThemeChange?.(root.dataset.theme)
 },{"scale":1,"speed":1,"travel":60,"spring":1,"damping":1,"swing":1,"duration":2.4,"orbit":1,"size":1,"length":1,"width":1,"glow":"#506df3","light":"#f1eaf7","night":"#17112b","stars":85,"lightLevel":1,"gravity":1,"elasticity":1,"lightAngle":33,"material":0,"reveal":4,"side":0,"offset":16,"top":0,"span":144,"anchorX":-1,"anchorY":-1,"quality":0,"metalness":0,"roughness":1,"opacity":1,"bendIn":0.33,"bendOut":0.67,"aBack":0,"bBack":0,"aBlend":0,"bBlend":0,"aFx":1,"aIn":0,"aPeak":35,"aOut":67,"aGain":88,"bFx":2,"bIn":32,"bPeak":54,"bOut":100,"bGain":80,"art":"butterfly","scene":true,"name":"Butterfly Effect","extent":99,"day":"Light mode","nightLabel":"Dark mode","lightTitle":"Butterfly Effect","darkTitle":"Butterfly Effect"},true)
 return ()=>{provider.disconnect();instance.destroy();shadow.replaceChildren()}
}
</script>

<template>
 <div ref="host" :style="{
  position:'fixed',top:props.top+'px',[props.side==='left'?'left':'right']:props.offset+'px',
  width:props.width+'px',height:props.width*1.55+'px',pointerEvents:'none',zIndex:1000
 }"></div>
</template>
