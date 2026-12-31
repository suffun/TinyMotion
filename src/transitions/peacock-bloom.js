// Paint individual barbs once. Their shafts pivot independently in overlapping sprays.
const plume=surface(224,760)
plume.translate(112,752)
for(let i=0;i<510;i++){
 const v=i/510,z=-v*594,width=(18+76*v)*(.85+.15*random())
 for(const side of [-1,1]){
  const path=new Path2D()
  path.moveTo(0,z)
  path.bezierCurveTo(side*width*.54,z-20,side*width*1.4,z-75,side*width*(1-.74*v**9),z-116-random()*33)
  const hue=[158+28*v,204+17*v,237-19*v][look]+random()*12
  const light=[13,62,14][look]+random()*26
  line(plume,path,'hsl('+hue+' '+[76,30,54][look]+'% '+light+'%)',1.9)
 }
}
line(plume,new Path2D('M0 0 Q-6 -300 0 -608'),'#dfbd67',3)
for(const [rx,ry,z,color] of [[77,105,-627,'#064848'],[70,98,-627,'#30a58d'],[64,89,-629,'#b07a29'],[58,83,-632,'#f5cd73'],[50,69,-625,'#00a8bf'],[42,51,-614,'#184fb8'],[30,35,-610,'#050d31']]){
 // The eyes taper into the shaft, with a small notch in the dark centre.
 plume.beginPath();plume.moveTo(0,z-ry)
 for(let i=1;i<=80;i++){
  const angle=tau*i/80
  const notch=rx===30?ry*.47*Math.exp(-19*(1+cos(angle))):0
  plume.lineTo(rx*sin(angle)*(1+.16*cos(angle)),z-ry*cos(angle)-notch)
 }
 plume.closePath()
 const index=[77,70,64,58,50,42,30].indexOf(rx)
 const eye=look===1?['#a1aebb','#fdfcf3','#9baabf','#fffffb','#bcd6e6','#99a7bf','#566575'][index]:
  look===2?['#12204e','#ffce66','#9a511a','#ffeca3','#5364a2','#202552','#080e29'][index]:color
 const rim=['#042e38','#a2aebb','#141735'][look]
 plume.fillStyle=ramp(plume.createLinearGradient(-rx,z,rx,z),[rim,eye,eye,eye,rim])
 plume.fill()
 const light=plume.createRadialGradient(-rx*.27,z-ry*.45,0,0,z,rx)
 light.addColorStop(0,'#d0fff951');light.addColorStop(1,'#12313300')
 plume.fillStyle=light;plume.fill()
 plume.save();plume.clip()
 for(let i=0;i<105;i++){
  const f=random()*tau
  const ray=new Path2D()
  ray.moveTo(.8*rx*cos(f),z+.8*ry*sin(f));ray.lineTo(rx*cos(f),z+ry*sin(f))
  line(plume,ray,'#ffefa642',1)
 }
 plume.restore()
}
// A few split barbs follow the curve of each feather beyond the dense vane.
for(const side of [-1,1]){
 for(let i=0;i<14;i++){
  const tip=new Path2D(),rise=i*8
  tip.moveTo(0,-458-rise)
  tip.bezierCurveTo(side*(85+i),-491-rise,side*121,-634-rise*.42,side*(39+i*3),-722-i)
  line(plume,tip,['#78ebc6aa','#f6ffffcb','#fceabfbb'][look],.8)
 }
}
// Paint the curled gold thread and a separate iridescent pass once per toggle.
const gilt=['#f5cd78','#eefaff','#ffda87'][look]
const curl=new Path2D('M-58 -547 C-96 -587 -102 -698 -31 -731 C18 -755 58 -737 52 -710 C48 -693 25 -699 35 -710')
line(plume,curl,gilt,3.6)
for(let i=0;i<8;i++)dot(plume,66+i*2,-555-i*12,3.5-i*.18,gilt)
// Fine paired veins and a curled paisley at the base of the eye.
for(let i=0;i<13;i++){
 const z=-510+i*14
 for(const side of [-1,1]){
  const hair=new Path2D()
  hair.moveTo(0,z)
  hair.quadraticCurveTo(side*73,z-47,side*(80-i),z-110)
  line(plume,hair,i%4===0?gilt:'#a7fff5a8',i%4===0?1.9:1.1)
 }
}
line(plume,new Path2D('M0 -522 C-65 -469 -21 -399 15 -459 C31 -492 -12 -500 -9 -475 Q-7 -465 2 -470'),gilt,3)
dot(plume,-12,-628,6,'#fffde8')
const sheen=surface(224,760)
sheen.drawImage(plume.canvas,0,0)
sheen.globalCompositeOperation='source-in'
sheen.fillStyle=ramp(sheen.createLinearGradient(0,0,153,355),
 [gilt,'#fffbe1',spreading?'#44e3d8':'#ffe6aa','#fff0'])
sheen.fillRect(0,0,224,760)
plume.globalCompositeOperation='destination-out'
plume.fillStyle=ramp(plume.createLinearGradient(0,-565,0,-130),['#0000','#0006','#000e','#000'])
plume.fillRect(-112,-565,224,565)
// Work in coordinates measured from the corner nearest the switch.
const left=x<w/2,top=y<h/2
const span=min(186,unit*.255)
const count=Math.round(min(64,max(10,w/(span*.36)))*a)
const spacing=w/count
const layers=5
const sprays=Array.from({length:layers},(_,row)=>
 Array.from({length:count+8},(_,i)=>({
  u:(i-3.5+.52*(row%2)+.32*(random()-.5))*spacing,
  offset:random()-.5,scale:.84+.21*random(),beat:random()*tau,rate:8+random()*4
 })))
const thread=['#e6bc70','#9aaec9','#f3c774'][look]
function draw(t){
 const time=.75*t+.25*settle(t)
 // Slow the crossing while the eyes align, then let the tail slip away.
 const progress=time+.026*sin(tau*time)
 const align=smooth((time-.22)/.21)*(1-smooth((time-.54)/.20))
 const wind=sin(PI*progress)
 const travel=h+span*2.3
 const rise=travel*progress-span*1.15
 // Every plume and the actual page boundary ride the same long S curve.
 function edge(u){
  const q=u/w
  const curl=.155*sin(tau*q+(.5-time)*2.6)
  const breeze=.042*cos(q*11+time*5)*(1-align)
  return rise+wind*unit*(.32*(.5-q)+curl+breeze+.05*py)
 }
 const mask=new Path2D()
 mask.moveTo(left?0:w,top?0:h)
 for(let j=0;j<=120;j++){
  const u=w*j/120,v=edge(u)
  mask.lineTo(left?u:w-u,top?v:h-v)
 }
 mask.lineTo(left?w:0,top?0:h)
 mask.closePath()
 reveal(mask)
 c.translate(left?0:w,top?0:h)
 c.scale(left?1:-1,top?1:-1)
 const light=(time-.295)*2.96-.10
 const open=smooth(time/.32)
 const alpha=smooth(time/.22)*(1-smooth((time-.74)/.22))
 // A translucent woven backing connects the eyes across the crest.
 const dyes=[['#04433f','#04696c','#149f96'],['#758ba7','#b4ccdb','#e8f6ff'],['#141536','#292c62','#55548a']][look]
 c.save()
 c.globalAlpha*=alpha*(1-smooth((time-.60)/.23))
 const samples=Array.from({length:97},(_,i)=>edge(i*w/96))
 function strand(level){
  const line=new Path2D()
  for(let i=0;i<=96;i++){
   const offset=level+.09*sin(9*i/96-7*time+level*2)+.035*cos(i*.18+level*3)
   line.lineTo(w*i/96,samples[i]+span*offset)
  }
  return line
 }
 const bands=lean?14:24
 for(let j=0;j<bands;j++){
  const q=j/(bands-1)
  c.save()
  c.globalAlpha*=.69*sin(PI*q)**.94
  line(c,strand(q*1.26-.66),dyes[Math.floor(q*2.99)],span*2.8/bands)
  c.restore()
 }
 for(let j=0;j<22;j+=lean?2:1){
  c.save();c.globalAlpha*=j%5===0 ? .64 : .18
  line(c,strand(j*.067-.73),j%5===0?thread:'#e7fffa',.85)
  c.restore()
 }
 c.restore()
 // Fine gold strands curl ahead of the leading feathers.
 for(let j=0;j<4;j++){
  const path=new Path2D()
  for(let k=0;k<=120;k++){
   const u=w*k/120
   path.lineTo(u,edge(u)+span*(.73+.08*j+.13*sin(8*u/w-6*time+j*.65)))
  }
  c.save();c.globalAlpha*=alpha*(.74-.13*j)
  line(c,path,thread,j===0?1.55:1);c.restore()
 }
 // A short glint traces the leading embroidered hem in step with the eyes.
 if(light>-.18&&light<1.18){
  const shine=c.createLinearGradient(w*(light-.18),0,w*(light+.18),0)
  shine.addColorStop(0,'#ffd98a00')
  shine.addColorStop(.5,look===1?'#fffdf5':'#ffdf91')
  shine.addColorStop(1,'#ffd98a00')
  c.save()
  c.globalAlpha*=min(1,d)*align
  line(c,strand(.72),shine,2.1)
  c.restore()
 }
 // Draw the distant layers first. The near eyes form a continuous line
 // while the shafts flex away from it and return at different speeds.
 for(let row=layers-1;row>=0;row--){
  const depth=1-row/(layers-1)
  for(const feather of sprays[row]){
   const q=feather.u/w
   const delay=f*(.012*row+.048*q+.023*feather.offset)
   const local=time-delay
   const bloom=smooth(local/.22)
   const release=smooth((local-.53+.014*row+.066*feather.offset)/.29)
   const wave=sin(8*q-7*local+row*.75)
   const drift=sin(phase+feather.beat+local*feather.rate)
   const flutter=cos(feather.beat+local*19)
   const free=1-.82*align
   const sway=free*(.13*drift+.32*feather.offset+.12*wave)
   const u=feather.u+span*((.2+.24*depth)*sin(5*local+row*.24)+.1*px+
     sway*.55+release*(.7*drift+feather.offset))
   const v=edge(u)+span*(.61-.235*row+sway+.075*wave+
     release*(.32*drift+.88*depth-.56))
   const size=span*feather.scale*(.68+.32*depth)*(.76+.24*bloom)
   if(v< -size||v>h+size||u< -size||u>w+size||release>=1)continue
   const tilt=b*(.48+.28*cos(6*q-4*local)+.08*row)+e*(sway+.45*release*drift)
   const width=size*.34*(.94+.06*flutter)
   const distance=Math.abs(u/w-light+row*.038)
   const glint=1-smooth(distance/.145)
   const sheenLevel=.09*(1+drift)+.64*(1-smooth(distance/.23))
   c.save()
   c.globalAlpha*=alpha*bloom*(1-release)*(.57+.43*depth)
   c.translate(u,v)
   c.rotate(-tilt);c.scale(1,-1)
   c.translate(0,-size*.17)
   // The eye stays intact. Two connected strips below it bend at the shaft.
   const bend=e*(.12*drift+.07*wave+.04*flutter)
   if(lean||row>1){
    c.transform(1,0,bend,1,0,0)
    c.drawImage(plume.canvas,-width/2,0,width,size)
   }else{
    c.drawImage(plume.canvas,0,0,224,304,-width/2,0,width,size*.4)
    c.save()
    c.translate(0,size*.4)
    c.transform(1,0,bend,1,0,0)
    c.drawImage(plume.canvas,0,304,224,228,-width/2,0,width,size*.3+.45)
    c.translate(0,size*.3)
    c.transform(1,0,bend,1,0,0)
    c.drawImage(plume.canvas,0,532,224,228,-width/2,0,width,size*.3)
    c.restore()
   }
   c.save()
   c.globalAlpha*=min(.58,sheenLevel*d*.7)
   c.drawImage(sheen.canvas,-width/2,0,width,size)
   c.restore()
   if(glint>.01){
    c.globalAlpha*=min(1,glint*d)
    c.beginPath();c.ellipse(0,size*.16,width*.255,size*.105,0,PI,PI*1.89)
    c.strokeStyle=look===1?'#fffdf5':'#ffda86';c.lineWidth=1.8;c.stroke()
    c.beginPath()
    c.moveTo(-width*.21,size*.12)
    c.quadraticCurveTo(-width*.46,size*.26,-width*.07,size*.49)
    c.lineWidth=1;c.stroke()
    dot(c,-width*.065,size*.15,width*.055,'#fffbea')
   }
   c.restore()
  }
 }
 if(time<.35){
  const size=span*.85*smooth(time/.15)
  c.save()
  c.globalAlpha*=1-smooth((time-.15)/.2)
  const origin=left?x:w-x
  const start=top?y:h-y
  const join=smooth((time-.09)/.22)
  c.translate(origin,start+(edge(origin)-start)*join)
  c.rotate(-1.34+.96*open)
  c.scale(1,-1)
  c.drawImage(plume.canvas,-size*.15,-size,size*.3,size)
  c.restore()
 }
}
