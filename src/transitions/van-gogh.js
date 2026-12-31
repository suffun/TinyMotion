// The flow field curls around two eddies. Layer broken bristle marks and a
// thin edge of lighter paint on the same stroke for a raised oil texture.
frame.limitFrameGap=80
const picture=surface(w,h)
picture.fillStyle=spreading?'#112758':'#ecd479'
picture.fillRect(0,0,w,h)
const palette=look===1?['#9b4913','#cf691a','#e69b15','#ffd345','#fff09a','#5f5022']:
 look===2?['#05265a','#04539a','#017fb2','#36b6c0','#affaea','#fff1bb']:spreading?['#10204b','#213e87','#175a88','#327e9f','#8ebacc','#ffd361']:
 ['#f4ce59','#fce288','#dc9439','#fff1aa','#6bb8be','#275c91']
const step=max(4,Math.sqrt(w*h/((compact?1550:3300)*min(1.35,particleScale)))*max(.78,a))
const sparks=Array.from({length:Math.round(12*f)},()=>[random()*w,random()*h,step*(1+random()*1.8)*f])
const curls=[[w*(.32+.035*cos(phase)),h*.38],[w*.73,h*(.63+.04*sin(phase))]]
for(let j=0;j<3;j++){
 for(let v=-step;v<h+step;v+=step){
  for(let u=-step;u<w+step;u+=step){
   const px=u+random()*step,py=v+random()*step
   const [cx,cy]=curls[px<w*.54?0:1]
   const r=hypot(px-cx,py-cy),theta=Math.atan2(py-cy,px-cx)
   const swirl=theta+1.35+.19*sin(r/23)
   const angle=r<unit*.32*b?swirl:.3*sin(px/70+py/46)-.2
   const hue=.5+.5*sin(r/(unit*.039)+theta*2+random()*1.6)
   const bright=r<unit*.058||random()<.015
   picture.save();picture.translate(px,py);picture.rotate(angle)
   picture.lineCap='round'
   const stroke=new Path2D()
   stroke.moveTo(-step*2,0);stroke.quadraticCurveTo(0,-step*.6,step*1.7,0)
   line(picture,stroke,palette[bright?5:Math.floor(hue*4.98)],step*(1.36-j*.43))
   picture.translate(0,-step*.24)
   line(picture,stroke,'#ffffd75c',.96*e)
   picture.translate(0,step*.46)
   line(picture,stroke,'#08143965',.93*e)
   if(!compact&&j===2){
    for(let k=-2;k<=2;k++){
     picture.translate(0,step*.07)
     line(picture,stroke,k%2?'#ffffff34':'#130c2124',.45*e)
    }
   }
   picture.restore()
  }
 }
}
// Broken rings of cadmium and cream around each point of starlight.
for(const [px,py,r] of sparks){
 dot(picture,px,py,r*.46,'#fff5b5')
 for(let j=0;j<33;j++){
  const phi=random()*tau
  const arc=new Path2D()
  arc.arc(px,py,r*(.46+random()*1.1),phi,phi+.34+random()*.55)
  line(picture,arc,['#ffd240','#fff8d7','#ee9820','#fff9bc99'][j%4],.09*r)
 }
}
// Carry the paint along a continuous brush curve. The central pass lays
// down pigment and thinner, split bristles trail beyond the leading edge.
const bristles=Array.from({length:Math.ceil(h/(step*1.6))},()=>random())
function draw(t){
 t=settle(t)
 const mask=new Path2D(),hairsPath=new Path2D(),relief=new Path2D()
 // Build coverage with solid strokes and apply the oil texture in one pass.
 const opacity=c.globalAlpha
 const crest=smooth((t-.24)/.26)*(1-smooth((t-.52)/.26))
 c.globalAlpha=1
 c.fillStyle='#fff'
 c.lineCap='round'
 mask.moveTo(sign<0?w:0,0)
 const rows=Math.ceil(h/(step*1.6))
 for(let i=0;i<rows;i++){
  const v=i/rows,rowY=v*h
  const wave=sin(v*8+t*4+py*.33)
  const z=(w+unit*1.25)*t-unit*.62+unit*sin(PI*t)*(.16*wave+.018*cos(i*7)+.05*sin(v*14))
  const front=sign<0?w-z:z
  mask.lineTo(front,rowY)
  if(i===rows-1)mask.lineTo(front,h)
  for(let j=0;j<(lean?3:4);j++){
   const arrival=smooth((t-.08*(1+sin(i*3+phase))-.024*j)*5)
   const band=new Path2D()
   const sweep=.5+.5*sin(13*t+phase+i*.91+j*.4)
   const start=front+sign*unit*(.05+.064*sweep+.037*bristles[i]+.024*px)*arrival
   const end=start-sign*unit*(.48+.22*crest+.065*cos(i*.36+j*.32))*d*arrival*(.8+.2*sweep)
   const bend=rowY+unit*.13*cos(v*4+t*4)
   const tip=rowY+j*step*.43
   const middle=(start+end)/2
   const spread=step*(j===0?2.4:.94)
   band.moveTo(start,tip)
   band.quadraticCurveTo(middle,bend-spread,end,rowY)
   band.quadraticCurveTo(middle,bend+spread,start,tip)
   c.fill(band)
   if(j===0){
    const hairs=lean?4:8
    for(let k=0;k<hairs;k++){
     const offset=(k/hairs-.5)*step*1.5
     const hair=hairsPath
     const length=step*(.6+1.7*sin(k*3.73+bristles[i]*6)**2)*arrival
     hair.moveTo(start+sign*length,tip+offset+length*(tip-bend)/max(step*4,Math.abs(start-end)))
     hair.quadraticCurveTo(middle,bend+offset,end-sign*length,rowY+offset)
    }
   }
   if(!lean&&j===0)relief.addPath(band)
  }
 }
 mask.lineTo(sign<0?w:0,h);mask.closePath()
 reveal(mask)
 line(c,hairsPath,'#fff',step*(lean?.23:.1))
 // A translucent underpainting joins the broken strokes at the crest.
 // The website stays legible through the gaps between the two eddies.
 if(crest>0){
  const sky=c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#fff0');sky.addColorStop(.3,'#fff8')
  sky.addColorStop(.65,'#fff6');sky.addColorStop(1,'#fff0')
  c.globalAlpha=.58*crest;c.fillStyle=sky;c.fillRect(0,0,w,h)
 }
 c.globalAlpha=opacity
 c.globalCompositeOperation='source-in'
 c.drawImage(picture.canvas,0,0,w,h)
 c.globalCompositeOperation='source-atop'
 if(!lean){
  line(c,relief,'#fff5b25b',e*.76)
  c.save();c.translate(0,step*.22)
  line(c,relief,'#13224961',e*.76);c.restore()
 }
 // A broken highlight follows the raised paint around each star.
 for(const [sx,sy,r] of sparks){
  if(crest>0){
   const halo=new Path2D()
   halo.arc(sx,sy,r*(1.26+.17*sin(7*t+sx)),0,tau)
   c.save();c.globalAlpha*=crest*.52
   line(c,halo,'#fff1a5',max(1,r*.075));c.restore()
  }
  const glint=new Path2D()
  const theta=phase+sx/w*tau+t*5*sign
  glint.arc(sx,sy,r*.87,theta,theta+1.55)
  line(c,glint,'#fff4aeaf',max(.8,r*.1))
 }
 for(const [cx,cy] of curls){
  for(let j=0;j<(lean?22:57);j++){
   const r=unit*.005*(j+1)*b,phi=phase-j*.38+(spreading?1:-1)*t*4+px*.25
   const path=new Path2D()
   const span=.45+.24*cos(j)+.48*crest
   for(let k=0;k<=8;k++){
    const angle=phi+span*k/8
    const distance=r*(1+.11*k/8)
    path.lineTo(cx+distance*cos(angle),cy+distance*sin(angle))
   }
   line(c,path,j%5?'#fffbd659':'#ffd14ad9',e*(1+j%3))
  }
 }
}
