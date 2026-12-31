// Paint each vane from the rachis outwards. The narrow leading edge stays
// close-knit, while the trailing edge splits into small, irregular locks.
const [pearl,silk,barb,dusk,shaft]=[
 ['#fffcf1','#e8decd','#8999b3','#38465f','#cba371'],
 ['#fff4dc','#f3c7b0','#bd7979','#58334b','#dda571'],
 ['#f8faff','#d4d4f6','#8d90c8','#323466','#bbadf7']
][look]
const tw=336,th=800
function plumage(kind){
 const sheet=surface(tw,th)
 const bow=kind?43:78
 const axis=q=>122+bow*sin(PI*q)+24*q
 const height=q=>22+q*732
 const breakpoints=kind?[.29,.36,.67,.75]:[.21,.43,.49,.71]
 for(const side of [-1,1]){
  const pigment=ramp(sheet.createLinearGradient(0,18,0,692),
   side<0?[pearl,silk,pearl,barb,silk]:[pearl,barb,silk,pearl,silk])
  for(let k=0;k<586;k++){
   const q=.004+.834*k/586
   const u=axis(q),v=height(q)
   const envelope=sin(PI*q/.854)**.74
   let gap=0
   for(const split of breakpoints){
    const delta=q-split-(side>0?.087:0)
    if(delta>0&&delta<.045)gap+=9*(1-delta/.045)**2
   }
   const width=(side<0?142:99)*(kind ? .9 : 1)*envelope*(.97+.017*sin(q*31)+.031*random())
   const tip=u+side*width-18*envelope
   const end=v-(side<0?119:96)*envelope+gap+envelope*(2*sin(q*52)+random()*5)
   const hair=new Path2D()
   hair.moveTo(u,v)
   hair.bezierCurveTo(u+side*width*.15,v-envelope*49,tip-side*width*.28,end+envelope*19,tip,end)
   sheet.globalAlpha=.72+.27*random()
   line(sheet,hair,pigment,2.25)
   sheet.globalAlpha=.26+.39*random()
   line(sheet,hair,k%5===0?barb:pearl,.85)
  }
 }
 // Down at the base has no interlocking hooks. Loose fibers branch and curl.
 for(let k=0;k<175;k++){
  const side=k%2?1:-1,q=.715+.166*random()
  const v=height(q),u=axis(q)
  const reach=side*(20+random()*88),rise=42+126*random()
  const curl=new Path2D()
  curl.moveTo(u,v)
  curl.bezierCurveTo(u+reach*.81,v-rise*.12,u+reach*.34,v-rise*.73,u+reach,v-rise)
  sheet.globalAlpha=.32+.55*random()
  line(sheet,curl,k%4?pearl:silk,.6+random()*1.4)
 }
 sheet.globalAlpha=1
 const glint=surface(tw,th)
 glint.drawImage(sheet.canvas,0,0)
 glint.globalCompositeOperation='source-in'
 glint.fillStyle=ramp(glint.createLinearGradient(36,0,300,68),[silk+'32',pearl,pearl+'32',shaft+'7d',pearl])
 glint.fillRect(0,0,tw,th)
 for(let j=0;j<95;j++){
  const q=j/95,r=(j+1)/95
  const quill=new Path2D()
  quill.moveTo(axis(q),height(q));quill.lineTo(axis(r),height(r)+1)
  line(sheet,quill,barb,1+8*q)
  line(sheet,quill,q>.77?shaft:pearl,.8+5.4*q)
 }
 const silhouette=surface(14,33)
 silhouette.drawImage(sheet.canvas,0,0,14,33)
 silhouette.globalCompositeOperation='source-in'
 silhouette.fillStyle=dusk+'50';silhouette.fillRect(0,0,14,33)
 return {sheet:sheet.canvas,sheen:glint.canvas,shadow:silhouette.canvas}
}
const pair=[plumage(0),plumage(1)]
const count=Math.round((compact?11:19)*b*particleScale)
const flock=Array.from({length:count},(_,i)=>({
 q:(i+.5)/count,seed:random()*tau,depth:random(),lag:random()-.5,kind:i%2
})).sort((l,r)=>l.depth-r.depth)
frame.limitFrameGap=48
function floatFeather(kind,u,v,size,roll,tilt,opacity,lead=false){
 if(u< -size||u>w+size||v< -size||v>h+size||opacity<=0)return
 const sprite=pair[kind]
 const breadth=.16+.84*Math.abs(cos(roll))
 const high=smooth(.5+.5*cos(roll*2+tilt-.7))
 const flex=.155*sin(tilt+roll*.74)
 c.save();c.globalAlpha*=opacity
 if(lead||!lean){
  c.save()
  const gap=size*(.017+.019*high)
  c.translate(u+gap*.58,v+gap);c.rotate(tilt)
  c.scale(breadth,1);c.globalAlpha*=.44+.16*high
  c.drawImage(sprite.shadow,-size*.224,-size*.51,size*.448,size*1.02)
  c.restore()
 }
 c.translate(u,v);c.rotate(tilt)
 // Adjacent bands share their endpoints, so the quill flexes continuously
 // while the finer tip twists slightly later than the heavy base.
 const strips=lead?(lean?9:16):1
 for(let j=0;j<strips;j++){
  const lo=j/strips,hi=(j+1)/strips
  const dx=strips===1?0:flex*(lo-.64)**2
  const twist=lead?.18*(lo-.5)*sin(roll):0
  const width=size*.42*(.16+.84*Math.abs(cos(roll+twist)))
  c.save()
  c.translate(size*dx,size*(lo-.5))
  c.transform(1,0,strips===1?0:flex*(lo+hi-1.28),1,0,0)
  const height=size/strips+.45
  c.drawImage(sprite.sheet,0,lo*th,tw,th/strips,-width/2,0,width,height)
  if(lead){
   c.globalAlpha*=.51*high*(1-smooth(Math.abs(lo-.48-.44*sin(roll))/.45))
   c.drawImage(sprite.sheen,0,lo*th,tw,th/strips,-width/2,0,width,height)
  }
  c.restore()
 }
 c.restore()
}
function draw(t){
 const left=(x<w/2)===spreading
 // Wind eases as the pair meets, then picks up as they separate.
 const air=t+.087*sin(tau*t)
 const sway=sin(PI*t)
 const front=w*air-unit*.36*cos(PI*air)
 const edge=v=>front+unit*(.177*sin(6*v/h+4*air)+.11*(v/h-.5)+.018*cos(v/h*14-t*5))
 softReveal(edge,true,!left)
 if(!left){c.translate(w,0);c.scale(-1,1)}
 const mist=ramp(c.createLinearGradient(front-unit*.67,0,front+unit*.87,unit*.12),
  [dusk+'00',dusk+'c0',barb+'b8',silk+'57',pearl+'00'])
 c.fillStyle=mist;c.fillRect(0,0,w,h)
 const light=c.createRadialGradient(front-unit*.23,h*.22,0,front-unit*.23,h*.22,unit*.61)
 light.addColorStop(0,shaft+'41');light.addColorStop(1,shaft+'00')
 c.fillStyle=light;c.fillRect(0,0,w,h)
 for(const plume of flock){
  const beat=plume.seed+(4.7+plume.depth*3)*t
  const v=plume.q*h+unit*((t-.5)*.51+.095*sin(beat)+py*.04)
  const u=edge(v)+unit*(plume.lag*1.15*f+.117*cos(beat)*d+.055*px)
  const size=min(128,unit*.173)*a*(.36+.64*plume.depth)
  const quiet=1-.64*smooth((.38*unit-hypot(u-front,v-h*.33))/(unit*.23))
  floatFeather(plume.kind,u,v,size,beat*.88*e,-.86+.96*sin(beat)*d,(.28+.56*plume.depth)*quiet)
 }
 // The quills come close without being locked together. Their tips respond
 // to gusts at different rates and fall behind the roots on the way out.
 for(const side of [-1,1]){
  const z=(air-.5)*8.6
  const size=min(278,unit*.382)*a*(side===1 ? .92 : 1)
  const u=front+side*(size*.402*cos(z)+unit*.39*(air-.5))+.052*unit*px
  const v=h*(.48-.187*sway**4)+unit*(side*.175*sin(z)+.026*sin(phase+5*t)+.035*py+.24*(air-.5))
  const tilt=side*.96+.67*sin(z)*d+.095*sin(9*t+side)
  const roll=e*(z*.68+side*.22+.18*sin(phase+t*8+side))
  floatFeather(side===1?0:1,u,v,size,roll,tilt,1,true)
 }
 for(let j=0;j<9;j++){
  const age=clamp((t-.39-j*.018)/.38)
  if(age<=0||age>=1)continue
  c.save();c.globalAlpha*=.68*sin(PI*age)
  c.translate(front-unit*age*.44,unit*age*.25*sin(phase+j*2)+h*(.36+.2*age))
  c.rotate(j+3*age);c.scale(unit*.019,unit*.019)
  line(c,new Path2D('M-1 0 Q0 -.45 1 .1'),pearl,.09)
  c.restore()
 }
}
