const [spark,sky,grass]=[
 ['#ffd65b','#252149','#0b1632'],['#8cffe4','#103552','#071e32'],['#ffad86','#58284c','#281333']
][look]
const lamp=surface(96,96)
lamp.fillStyle=ramp(lamp.createRadialGradient(48,48,0,48,48,48),['#fffedf',spark+'75',spark+'23',spark+'09',spark+'00'])
lamp.fillRect(0,0,96,96)
const insects=Array.from({length:Math.round((compact?82:153)*a*particleScale)},()=>({
 q:random(),altitude:random()-.5,scale:.22+random()*.78,beat:random()*tau,speed:random()+.6
}))
const blades=Array.from({length:Math.round(w/4)},()=>[random()*w,random(),random()*tau])
function draw(t){
 t+=.069*sin(tau*t)
 const level=h*(1-t)+unit*.32*cos(t*PI)
 const edge=u=>level+unit*(.066*sin(6*u/w+3*t)+.034*cos(10*u/w-2*t)+.019*sin(17*u/w+phase+3*t))
 softReveal(u=>h-edge(u),false,true)
 const haze=ramp(c.createLinearGradient(0,level-unit*.45,0,level+unit*.86),
  [spark+'00',sky+'72',sky+'e6',grass+'da',grass+'00'])
 c.fillStyle=haze;c.fillRect(0,0,w,h)
 const moonX=w*(x>w/2?.26:.74),moonY=h*.245
 const moon=ramp(c.createRadialGradient(moonX,moonY,0,moonX,moonY,unit*.49),['#fff6cc45',sky+'28',sky+'00'])
 c.fillStyle=moon;c.fillRect(0,0,w,h)
 // Long veils of mist just above the distant grass.
 for(let j=0;j<3;j++){
  const fog=new Path2D()
  for(let k=0;k<=48;k++){
   const q=k/48
   fog.lineTo(q*w,level+unit*(.1*j+.048*sin(q*8+j+t*4)))
  }
  fog.lineTo(w,h);fog.lineTo(0,h)
  c.fillStyle=ramp(c.createLinearGradient(0,level,0,level+unit*.52),[sky+'04','#bdbbe624',sky+'00'])
  c.fill(fog)
 }
 const meadow=new Path2D()
 const distant=new Path2D()
 const grow=sin(PI*t)**2
 for(const [u,size,beat] of blades){
  const height=unit*.29*size*grow*f
  const wind=height*(.16+.2*sin(t*6+u*.02)+.08*sin(beat))
  distant.moveTo(u,h)
  distant.quadraticCurveTo(u-wind*.6,h-height,u+wind*.5,h-height*1.48)
  distant.lineTo(u+8,h)
  meadow.moveTo(u,h)
  if(beat>5.2){
   meadow.lineTo(u+wind-2,h-height)
   meadow.quadraticCurveTo(u+wind-4,h-height-14,u+wind*1.2,h-height-22)
   meadow.lineTo(u+wind+2,h-height)
   meadow.lineTo(u+5,h)
   continue
  }
  meadow.quadraticCurveTo(u,h-height*.61,u+wind,h-height)
  meadow.quadraticCurveTo(u+4,h-height*.53,u+5,h)
 }
 c.fillStyle=grass+'66';c.fill(distant)
 c.fillStyle=grass+'d9';c.fill(meadow)
 const gather=smooth((t-.19)/.23)*(1-smooth((t-.53)/.31))
 for(const insect of insects){
  const z=insect.beat+t*insect.speed*7*d
  let u=insect.q*w+unit*(.078*sin(z)+.145*(spreading?1:-1)*sin((t-.5)*4)*gather)
  const river=.145*sin(7*u/w-6*t+phase*.26)+.045*sin(u/w*14-5*t)
  const depth=.96-gather*(.68+insect.scale*.19)
  let v=edge(u)+unit*(.073+gather*river+depth*(.17*cos(z*.73)+insect.altitude*e))
  const dx=u-(px+1)*w*.5,dy=v-(py+1)*h*.5
  const near=tracking?Math.exp(-22*(dx*dx+dy*dy)/(unit*unit)):0
  u+=near*(.45*dx-.5*dy)
  v+=near*(.45*dy+.5*dx)
  const size=(.6+insect.scale**2*2.2)*min(1.3,unit/510+.31)
  const pulse=.5+.33*sin(z*.85)+.17*cos(insect.beat+4*t)
  const radius=size*(7+6*pulse)*b
  c.save();c.globalAlpha*=min(1,.29+.66*pulse+.28*near)
  c.drawImage(lamp.canvas,u-radius,v-radius,radius*2,radius*2)
  if(!lean&&insect.scale>.77){
   const streak=new Path2D()
   streak.moveTo(u,v)
   streak.quadraticCurveTo(u-6*cos(z),v+5*sin(z),u-10*cos(z-.2),v+8*sin(z-.2))
   line(c,streak,spark+'66',1.15)
  }
  dot(c,u,v,size,spark);dot(c,u,v,size*.62,'#fffde3')
  if(insect.scale>.86){
   c.fillStyle='#ffefcba0'
   for(const side of [-1,1]){
    c.beginPath();c.ellipse(u+side*size,v-size,size*.96,size*.41,side*.68,0,tau);c.fill()
   }
  }
  c.restore()
 }
}
