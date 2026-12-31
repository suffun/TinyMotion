// A contracting bell pushes the animal forward. The trailing arms inherit
// progressively older phases of its stroke.
const [rim,body,sea]=[
 ['#94f6ff','#8580ff','#082256'],['#ffcea9','#f675af','#492150'],['#beffda','#39bbc0','#073847']
][look]
const dancers=Array.from({length:max(1,Math.round((compact?6:9)*b*particleScale))},(_,i)=>({
 u:(i*.618+.36)%1,lag:i===0?0:random()*.48-.24,
 scale:i===0?1:.27+.52*random(),beat:random()*tau
})).sort((p,q)=>p.scale-q.scale)
// A translucent, ribbed bell seen from slightly below.
const dome=new Path2D('M-1 0 C-1 -1.46 1 -1.46 1 0 C.68 .22 -.68 .22 -1 0')
const flutes=new Path2D()
for(let j=-8;j<=8;j++){
 flutes.moveTo(0,-1.09)
 flutes.bezierCurveTo(j*.067,-1.01,j*.148,-.32,j*.123,.12)
}
const plankton=Array.from({length:60},()=>[random(),random(),random()])
function draw(t){
 t+=.046*sin(t*tau)
 const leading=dancers[dancers.length-1]
 const contraction=smooth((t-.32)/.16)*(1-smooth((t-.48)/.15))
 const surge=smooth((t-.44)/.31)
 const tide=spreading?1:-1
 const level=h*(1-t)+unit*(.30*cos(PI*t)+.10*(.5-surge))
 const leadX=w*(.07+.86*leading.u)+unit*(tide*.065*sin(t*5+leading.beat)+.04*px)
 const edge=u=>level+unit*(.11*sin(7*u/w+5*t)+.034*cos(15*u/w-7*t)+.014*cos(38*u/w+t*9+phase)-.108*contraction*Math.exp(-12*((u-leadX)/unit)**2))
 softReveal(u=>h-edge(u),false,true)
 const mist=ramp(c.createLinearGradient(0,level-unit*.43,0,level+unit*.46),
  [rim+'00',body+'44',sea+'77',rim+'00'])
 c.fillStyle=mist;c.fillRect(0,0,w,h)
 c.save()
 c.fillStyle=ramp(c.createLinearGradient(0,level-unit*.08,0,level+unit*.85),
  [rim+'00',body+'68',sea+'a1',sea+'00'])
 c.fillRect(0,0,w,h)
 for(let j=0;j<7;j++){
  const u=w*(j/6+.04*sin(3*t+j))
  const ray=new Path2D()
  ray.moveTo(u,level-unit*.1);ray.lineTo(u-unit*.3,h);ray.lineTo(u+unit*.03,h)
  c.fillStyle=rim+'0a';c.fill(ray)
 }
 c.restore()
 for(const [q,v,r] of plankton){
  const u=w*q+unit*.027*sin(v*31+t*6)
  const y1=h*(v+.26-.61*t)
  if(y1>edge(u))dot(c,u,y1,.4+r*1.4,'#daf9ff83')
 }
 for(let j=0;j<3;j++){
  const age=clamp((t-.40-j*.035)/.42)
  if(age===0||age===1)continue
  c.save();c.globalAlpha*=sin(PI*age)*.6
  c.beginPath();c.ellipse(leadX,h*.52,w*.84*age,unit*.3*age,-.12,0,tau)
  c.strokeStyle=rim;c.lineWidth=2-j*.5;c.stroke();c.restore()
 }
 for(const jelly of dancers){
  const beat=(jelly===leading?PI: jelly.beat)+(t-.46)*14*d
  const signal=clamp((t-.415-.32*Math.abs(jelly.u-leading.u))/.185)
  const light=sin(PI*signal)**2
  const pulse=.5+.5*cos(beat)
  const size=min(120,unit*.15)*a*jelly.scale
  const u=w*(.07+.86*jelly.u)+unit*(tide*.065*sin(t*5+jelly.beat)+.04*px)
  const v=level+unit*(jelly.lag+.045-.026*sin(beat)+.04*py+.045*sin(jelly.beat+5*t))
  if(v>h+size*2||v< -size*6)continue
  c.save();c.translate(u,v);c.rotate(.18*cos(t*5+jelly.beat))
  c.scale(size,size);c.globalAlpha*=.28+.72*jelly.scale
  const halo=c.createRadialGradient(0,0,0,0,0,1.65)
  halo.addColorStop(0,body+'ad');halo.addColorStop(1,body+'00')
  c.save();c.globalAlpha*=min(1,f*(.5+.5*light));c.fillStyle=halo;c.fillRect(-2,-2,4,4);c.restore()
  const tail=ramp(c.createLinearGradient(0,0,0,4.5*e),[rim,body+'ba',rim+'55',rim+'00'])
  const strands=lean||jelly.scale<.55?4:8
  for(let j=-strands;j<=strands;j++){
   const tendril=new Path2D()
   const len=e*(4.25-1.72*Math.abs(j/strands)+.34*cos(j*4))
   const steps=strands===4?16:30
   const wave=4.5*(((spreading?t:1-t)*2.15+j*.018+1-.28*Math.abs(jelly.u-leading.u))%1)
   for(let k=0;k<=steps;k++){
    const z=k/steps*len
    const tx=j*.68/strands+z*(.11*sin(z*2.4-beat*.64+j*.38)+.09*cos(z+beat*.31))+.044*sin(11*z+j-beat)
    tendril.lineTo(tx,z)
    if(Math.abs(z-wave)<.28&&j%2===0)dot(c,tx,z,.031*min(f,1.3)*(1-smooth(Math.abs(z-wave)/.28)),rim)
   }
   line(c,tendril,tail,j%4===0?.065:.013)
  }
  for(let i=-2;i<=2;i++){
   const ribbon=new Path2D()
   for(let k=0;k<=40;k++){
    const z=k*.055*e
    ribbon.lineTo(i*.135+.12*sin(6*z+i-beat)+.068*sin(16*z+beat),z)
   }
   line(c,ribbon,body+'66',.09)
   line(c,ribbon,rim+'a8',.022)
  }
  c.scale(.79+.21*pulse,1.07-.21*pulse)
  c.fillStyle=ramp(c.createRadialGradient(-.23,-.43,.02,0,-.17,1.08),
   [body+'53',sea+'8f',body+'95',rim+'df','#fff9ff'])
  c.fill(dome)
  c.save();c.clip(dome)
  line(c,flutes,'#e4faff63',.011)
  const gloss=c.createRadialGradient(-.37,-.86,.01,-.37,-.86,.63)
  gloss.addColorStop(0,'#ffffffaf');gloss.addColorStop(1,rim+'00')
  c.fillStyle=gloss;c.fillRect(-1,-1.2,2,1.5)
  for(let j=0;j<36;j++){
   const v=j*.97
   dot(c,.87*sin(v),-.16-.77*(.5+.5*cos(v*1.32)),.011+.006*sin(beat+v),'#ffffffad')
  }
  c.restore()
  line(c,dome,rim,.016+.013*light)
  c.beginPath();c.ellipse(0,0,.986,.176,0,0,tau)
  c.fillStyle=body+'65';c.fill();c.strokeStyle=rim;c.lineWidth=.023;c.stroke()
  for(let j=0;j<22;j++){
   const u=j/11-1,v=.164*Math.sqrt(max(0,1-u*u))
   const frill=new Path2D()
   frill.moveTo(u,v);frill.quadraticCurveTo(u+.044,v+.106+.032*sin(beat+j),u+.09,v)
   line(c,frill,'#f8ffffc4',.018)
  }
  c.save();c.globalAlpha*=light*.38;c.fillStyle=rim;c.fill(dome);c.restore()
  for(let j=0;j<4;j++){
   c.beginPath();c.ellipse(.21*cos(j*PI/2),-.45+.13*sin(j*PI/2),.14,.095,j*PI/2,0,tau)
   c.strokeStyle='#ffffffad';c.lineWidth=.028;c.stroke()
  }
  c.restore()
 }
}
