// Paint two carp from above. The tail and pectoral fins articulate separately.
const [ivory,red,ink,gold,pond]=[
 ['#fff5df','#e43d1a','#142645','#edb85b','#147782'],
 ['#fff4f0','#e15c85','#482945','#ffbcab','#634f81'],
 ['#ffe9a4','#ca5716','#183b34','#f9dc74','#196655']
][look]
const fish=[ivory,ink].map((color,i)=>{
 const skin=surface(380,180)
 const body=new Path2D('M20 90 C56 79 95 73 137 54 C202 26 324 21 357 75 Q365 90 357 105 C324 159 202 154 137 126 C95 107 56 101 20 90')
 skin.save();skin.clip(body)
 skin.fillStyle=color;skin.fillRect(0,0,380,180)
 // Broken edges and small islands of pigment follow the shoulders and spine.
 for(const [u,v,r] of [[103,85,17],[160,68,29],[202,114,30],[245,72,26],[307,87,23]]){
  const mark=new Path2D()
  for(let k=0;k<48;k++){
   const z=k*tau/48
   const reach=r*(.92+.16*cos(3*z+u)+.13*sin(5*z)+.10*random())*(i?.72:1)
   mark.lineTo(u+reach*cos(z),v+1.26*reach*sin(z))
  }
  mark.closePath()
  skin.fillStyle=ramp(skin.createLinearGradient(u-r,v,u+r,v),i?[gold,'#915120',gold]:[red,'#ab2b21',red])
  skin.fill(mark)
  for(let k=0;k<12;k++){
   const z=random()*tau
   dot(skin,u+cos(z)*r,v+sin(z)*r,random()*4,i?gold:red)
  }
 }
 for(let j=0;j<21;j++)for(let k=0;k<11;k++){
  const u=60+j*10,v=33+k*11+5.5*(j%2)
  skin.beginPath();skin.arc(u,v,7.6,PI*.66,PI*1.34)
  skin.strokeStyle=i?'#ffe99868':'#83351c50';skin.lineWidth=1;skin.stroke()
  skin.beginPath();skin.arc(u+1,v,7,PI*.80,PI*1.28)
  skin.strokeStyle='#fff9d17d';skin.stroke()
 }
 skin.fillStyle=ramp(skin.createLinearGradient(0,30,0,150),['#05162eaa','#fff1','#fff6','#fff0','#05162eb0'])
 skin.fillRect(0,0,380,180)
 skin.restore()
 for(const v of [59,121]){
  dot(skin,320,v,8,gold);dot(skin,320,v,6,'#111321');dot(skin,322,v-2,2,'white')
  const side=v<90?-1:1
  skin.save();skin.translate(292,90);skin.scale(1,side)
  line(skin,new Path2D('M-16 6 Q-37 24 -7 48'),i?'#eedaa399':'#852d2980',2)
  line(skin,new Path2D('M61 6 Q76 15 57 34'),color,2)
  skin.restore()
 }
 line(skin,new Path2D('M124 90 Q200 70 269 90 Q210 82 124 90'),'#fff4c1aa',4)
 return skin.canvas
})
const fin=new Path2D('M0 0 C-21 -51 -62 -35 -98 -63 Q-90 -31 -78 -21 L-84 -24 C-53 3 -26 16 -9 12 Z')
const rays=new Path2D()
for(let j=0;j<8;j++){
 rays.moveTo(-4,0);rays.quadraticCurveTo(-40,-4-j*3,-77,-19-j*4)
}
const petals=Array.from({length:15},(_,i)=>[i<5?.26+random()*.48:random(),random(),random()*tau])
const petal=new Path2D('M-1 0 C-.65 -1 1.2 -.87 .84 -.15 Q1 .94 -1 0')
const shadow=surface(380,180)
shadow.filter="blur(7px)"
shadow.drawImage(fish[0],0,0)
shadow.globalCompositeOperation='source-in'
shadow.fillStyle='#001c332f';shadow.fillRect(0,0,380,180)
// Keep the ripple optics on the animation canvas. Sampling the page via
// backdrop-filter can stall the first frame on software compositors.
frame.limitFrameGap=48
function draw(t){
 // Slow both fish together as they fold into the central turn.
 t+=.056*sin(tau*t)
 const ox=w*(.5+.034*px),oy=h*(.5+.035*py)
 const sweep=tau*(t-.5)*b+.08*sin(phase)
 const flow=spreading?1:-1

 const boundary=q=>h*t+unit*(.23*cos(tau*q+sweep)+.036*sin(21*q+sweep*2+phase)-.38*cos(PI*t))
 softReveal(u=>boundary(u/w))
 const water=ramp(c.createLinearGradient(0,h*t-unit*.58,0,h*t+unit*.56),
  [pond+'00',pond+'81',pond+'92',pond+'00'])
 c.fillStyle=water;c.fillRect(0,0,w,h)
 for(let j=0;j<12;j++){
  const ripple=new Path2D()
  for(let i=0;i<=76;i++){
   const q=i/76
   ripple.lineTo(w*q,boundary(q)+unit*(.022*(j-5)+.021*cos(17*q+j*.76+t*6)))
  }
  line(c,ripple,'#cdf8ee28',1.3)
 }
 function position(p,i){
  const z=(p-.5)*b*7+.08*sin(phase),side=i?-1:1
  const entry=(2*p-1)**5
  const radius=unit*max(.63,e)*(.168+.123*(1-Math.exp(-5*z*z)))
  return [ox+side*(radius*sin(z)+entry*w*.86),
   oy+flow*side*(radius*cos(z)+entry*h*.55)]
 }
 const centers=[position(t,0),position(t,1)]
 for(const [q,z,spin] of petals){
  let u=w*q+unit*.065*sin(spin+4*t),v=h*z+unit*.14*(t-.5),turn=spin+flow*t*2
  for(const [cx,cy] of centers){
   const dx=u-cx,dy=v-cy
   const push=.84*Math.exp(-32*(dx*dx+dy*dy)/(unit*unit))
   u+=push*(dx-.6*dy);v+=push*(dy+.6*dx);turn+=flow*push
  }
  c.save();c.translate(u,v);c.rotate(turn)
  const size=unit*(.014+.008*cos(spin))
  c.scale(size,size)
  c.fillStyle=ramp(c.createLinearGradient(-1,0,1,0),['#bc546c','#ffcfce','#fffaf2'])
  c.fill(petal);line(c,new Path2D('M-.87 0 Q0 -.16 .6 -.07'),'#fff7ea',.06);c.restore()
 }
 for(let i=0;i<2;i++){
  const [u,v]=position(t,i),[nx,ny]=position(t+.001,i)
  const scale=min(300,unit*.455)*a/440
  const beat=20*t*d+PI*i+phase
  for(let k=0;k<4;k++){
   const age=(t*3+k/4)%1
   const [cx,cy]=position(t-.075*age,i)
   c.beginPath();c.ellipse(cx,cy,unit*.34*age,unit*.255*age,.17,0,tau)
   c.save();c.globalAlpha*=min(1,.64*f)*(1-age)*smooth(age*5)
   c.strokeStyle='#ccfffa';c.lineWidth=1.3;c.stroke()
   c.beginPath()
   c.ellipse(cx,cy+2,unit*.34*age,unit*.255*age,.17,0,tau)
   c.strokeStyle=pond;c.lineWidth=1.6;c.stroke()
   c.beginPath()
   const arc=t*3+i*PI+age
   c.ellipse(cx,cy,unit*.34*age,unit*.255*age,.17,arc,arc+1.12)
   c.strokeStyle='#fff6cb';c.lineWidth=2;c.stroke()
   c.restore()
  }
  c.save();c.translate(u,v)
  c.rotate(Math.atan2(ny-v,nx-u));c.scale(scale,scale)
  const curl=flow*113*Math.exp(-50*(t-.5)**2)
  const bend=q=>(sin(beat+q*2.3)*42-curl)*q*q
  function paintSpine(texture){
   for(let j=0;j<19;j++){
    const q=1-j/14,next=1-(j+1)/14
    const y1=bend(max(0,q)),y2=bend(max(0,next))
    c.save();c.translate(-180+20*j,y1)
    c.transform(1,(y2-y1)/20,0,1,0,0)
    c.drawImage(texture,20*j,0,21,180,0,-90,21,180)
    c.restore()
   }
  }
  c.save()
  c.translate(9,14)
  paintSpine(shadow.canvas)
  c.restore()
  c.fillStyle=ramp(c.createLinearGradient(0,0,-95,-35),i?[gold+'ea',gold+'85',ivory+'43']:[ivory+'f5',ivory+'93',red+'45'])
  c.strokeStyle=i?gold:ivory
  for(const side of [-1,1]){
   c.save();c.translate(54,36*side);c.scale(1,-side)
   c.rotate(.21*sin(beat)*side+.12);c.fill(fin);c.stroke(fin);c.stroke(rays);c.restore()
  }
  c.save();c.translate(-148,bend(.87));c.rotate(-.38*sin(beat+2.5)+curl*.005)
  for(const side of [-1,1]){
   c.save();c.scale(1.32,side*.86);c.fill(fin);c.stroke(fin);c.stroke(rays);c.restore()
  }
  c.restore()
  paintSpine(fish[i])
  c.restore()
 }
 // Moving projections on the scales are broken into small crescents.
 if(!lean)for(const [u,v] of centers){
  for(let j=0;j<9;j++){
   const z=phase+j*2.4+t*4
   const streak=new Path2D()
   const cx=u+unit*.16*cos(z),cy=v+unit*.14*sin(z*1.34)
   streak.moveTo(cx,cy)
   streak.quadraticCurveTo(cx+unit*.026,cy-4,cx+unit*.057,cy+3)
   line(c,streak,'#fffde057',1.2)
  }
 }
}
