// The first five slots and material belong to the original share format.
const [turbulence=1,linger=1,lighting=1,response=1,wind=0]=extra
const season=[0,1,2,3,4,5].includes(material)?material:0
const breeze=wind===1?1:wind===2?-1:sign
const lift=spreading?1:-1
const palettes=[
 ['#a01b59','#fa85ac','#ffd2dd','#fff5fa','#ffdda7'],
 ['#503681','#917ce0','#e9d4ff','#f4fbff','#dacaff'],
 ['#8a2012','#df5015','#ffb131','#fff0a8','#ffad43'],
 ['#486b94','#94c7ec','#e2f6ff','#ffffff','#b6eaff'],
 ['#bf3846','#ff7951','#ffc184','#fff3cb','#ffbf66'],
 ['#603a6e','#c77ba2','#f3ccdc','#eef8ff','#a0bee6']
]
const colors=palettes[season]
// Render each petal once. The featured blossom uses these same five
// textures both before and after separation, so its silhouette never jumps.
const highlight=spreading?'#e4e4ff':'#fff1cf'
const flower=surface(192,192),heart=surface(80,80)
const petals=[]
flower.translate(96,96)
for(let j=0;j<5;j++){
 const tile=surface(96,96)
 tile.translate(48,88)
 const curl=sin(j*2.4)*4
 const lobe=new Path2D()
 lobe.moveTo(0,0)
 lobe.bezierCurveTo(-21,-13,-44+curl,-61,-7,-76)
 lobe.quadraticCurveTo(-4,-76,1,-67)
 lobe.bezierCurveTo(9,-87,38+curl,-60,26,-33)
 lobe.quadraticCurveTo(19,-12,0,0)
 tile.fillStyle=ramp(tile.createLinearGradient(0,0,curl,-76),[colors[0],colors[1],colors[2],colors[3]])
 tile.fill(lobe)
 tile.save();tile.clip(lobe)
 for(let i=-4;i<=4;i++){
  const vein=new Path2D()
  vein.moveTo(0,0);vein.bezierCurveTo(i*1.7,-20,i*6+curl,-39,i*5,-72)
  line(tile,vein,i%2?colors[0]+'38':colors[3]+'91',.8)
 }
 const rim=season===0?(spreading?'#c5b5fa':'#ffba91'):highlight
 tile.fillStyle=ramp(tile.createLinearGradient(-28,-34,27,-42),[
  colors[0]+'55',colors[2]+'00',rim+(j%2?'35':'65'),colors[1]+'24',highlight+'c8'])
 tile.fillRect(-42,-88,84,89);tile.restore()
 line(tile,lobe,highlight+'98',1.2)
 petals.push(tile.canvas)
 flower.drawImage(tile.canvas,-48,-88)
 flower.rotate(tau/5)
}
heart.translate(40,40)
for(let j=0;j<35;j++){
 const angle=tau*j/35,r=10+random()*13
 const u=cos(angle)*r,v=sin(angle)*r
 const stem=new Path2D()
 stem.moveTo(0,0);stem.quadraticCurveTo(u*.65,v*.42,u,v)
 line(heart,stem,colors[0]+'a0',.85)
 dot(heart,u,v,1.45,'#ffdc88')
}
dot(heart,0,0,4.5,colors[0])
flower.drawImage(heart.canvas,-40,-40)
const single=petals[0]
// Cache defocused layers instead of blurring hundreds of live sprites.
function soft(image){
 const ctx=surface(192,192)
 ctx.filter='blur('+3*f+'px)'
 ctx.drawImage(image,16,16,160,160)
 return ctx.canvas
}
const farFlower=soft(flower.canvas),farPetal=soft(single)
const cloud=Array.from({length:Math.round((compact?130:235)*particleScale)},(_,i)=>({
 v:random(),offset:(random()-.5)*(i%4?.28:.95),size:random()**2,spin:random()*tau,whole:i%6===0
})).sort((l,r)=>l.size-r.size)
// Follow the original wave until the flower opens. Decelerating the
// phase keeps the last petals in view while the rest of the wave exits.
function blossom(t,drift){
 if(t<.2)return
 const r=min(53,unit*.084)*a
 const release=clamp((t-.45)/.13)
 const clock=t<.45?t:.45+.13*(release-.5*release*release)
 const v=.38+lift*.08*sin(4*clock)
 const center=drift(v,clock)+r*.86
 const orientation=phase*.22+lift*clock*2.2
 const bloom=smooth((t-.2)/.17)
 c.save()
 c.translate(center,h*v)
 c.globalAlpha*=bloom
 for(let j=0;j<5;j++){
  const angle=orientation+j*tau/5
  const age=max(0,t-.46-j*.013)
  const spread=1-Math.exp(-7*age*age)
  const tail=j%2===0?min(1,linger):0
  const fade=.7+.2*tail
  const away=unit*spread*(.24+j*.035)
  const roll=age*(5+j*.82)*d
  c.save()
  c.globalAlpha*=1-smooth((t-fade)/.13)
  c.translate(away*sin(angle)+spread*unit*(.21+.065*b*cos(roll)),
   -away*cos(angle)+lift*unit*age*age*e+.04*unit*spread*turbulence*sin(roll))
  c.rotate(angle+lift*age*(j%2?-4:4)*d)
  c.scale(1-.82*sin(roll)**2,1)
  c.drawImage(petals[j],-r*.5,-r*88/96,r,r)
  c.restore()
 }
 c.globalAlpha*=1-smooth((t-.46)/.09)
 c.drawImage(heart.canvas,-r*40/96,-r*40/96,r*80/96,r*80/96)
 c.restore()
}
const shadeLayer=wash.getContext('2d')
// A low-resolution alpha matte gives the wave a single soft transition.
// Keep its overscan outside the matte, including on steep parts of the wave.
const matte=surface(Math.ceil(w/3),Math.ceil(h/3))
matte.scale(matte.canvas.width/w,matte.canvas.height/h)
matte.filter='blur(1px)'
function draw(t){
 const travel=clamp((t-.115)/.74)
 const cursorX=px*response,cursorY=py*response
 if(t<.32){
  const age=t/.32,size=unit*.072
  c.save()
  c.globalAlpha*=1-smooth((age-.66)*3)
  c.translate(x+breeze*unit*.32*sin(age*2.3),y+(y>h*.65?-1:1)*unit*.47*age**1.4)
  c.rotate(4*age+phase);c.scale(1,.35+.65*Math.abs(cos(age*4)))
  c.drawImage(single,-size/2,-size/2,size,size)
  c.restore()
 }
 const drift=(v,time=t)=>{
  const progress=clamp((time-.115)/.74)
  return (w+unit*.86)*progress-unit*.43+unit*sin(PI*progress)*(.29*(v-y/h)+.13*b*sin(6*v-6*time+.33*cursorY)+.045*turbulence*sin(14*v+time*6))
 }
 const path=new Path2D(),edge=new Path2D()
 edge.moveTo(breeze<0?w+40:-40,-40)
 path.moveTo(breeze<0?w:0,0)
 for(let i=0;i<=72;i++){
  const v=i/72,u=breeze<0?w-drift(v):drift(v)
  path.lineTo(u+breeze*24,v*h);edge.lineTo(u,i===0?-40:i===72?h+40:v*h)
 }
 edge.lineTo(breeze<0?w+40:-40,h+40);edge.lineTo(breeze<0?w+40:-40,-40);edge.closePath()
 path.lineTo(breeze<0?w:0,h);path.closePath();reveal(path)
 if(travel>0&&travel<1){
  matte.clearRect(0,0,w,h)
  matte.fill(edge)
  shadeLayer.save()
  shadeLayer.resetTransform()
  shadeLayer.globalCompositeOperation='destination-in'
  shadeLayer.drawImage(matte.canvas,0,0,wash.width,wash.height)
  shadeLayer.restore()
  const u=breeze<0?w-drift(.5):drift(.5)
  const light=c.createRadialGradient(u,.26*h,0,u,.26*h,unit*.56)
  light.addColorStop(0,(season===0?highlight:colors[4])+Math.round(48*lighting).toString(16).padStart(2,'0'))
  light.addColorStop(1,'#ffefe000')
  c.fillStyle=light;c.fillRect(0,0,w,h)
 }
 if(breeze<0){c.translate(w,0);c.scale(-1,1)}
 c.globalAlpha*=smooth((t-.08)*7)
 for(const flake of cloud){
  const {v,offset,size,spin,whole}=flake
  const theta=spin+lift*t*(4+3*size)*d+.18*cursorX
  const eddy=sin(v*8+phase-t*5)
  const petalY=(v*1.32-.16)*h+unit*(turbulence*(.1*sin(theta)+.026*eddy)+.24*e*lift*(t*t-.33)*(.82+.32*size)+.04*cursorY)
  const trail=spin<.28?unit*.96*t*linger:0
  const petalX=drift(petalY/h)+unit*(offset+.065*b*cos(theta)+.065*cursorX*size)-trail
  const radius=min(46,unit*.064)*(size+.28)*a
  if(petalX<-radius||petalX>w+radius||petalY<-radius||petalY>h+radius)continue
  c.save();c.translate(petalX,petalY);c.rotate(theta+.17*turbulence*sin(2*theta+eddy))
  c.globalAlpha*=.52+.48*size
  c.transform(.1+.9*Math.abs(sin(theta*1.25)),.17*sin(theta),.14*cos(theta),.86+.14*cos(spin),0,0)
  if(size<.18||size>.955){
   c.globalAlpha*=size<.18?.71:.65
   c.drawImage(whole?farFlower:farPetal,-radius,-radius,2*radius,2*radius)
   c.restore();continue
  }
  if(!lean&&whole){c.shadowColor='#5f114135';c.shadowBlur=5;c.shadowOffsetY=radius*.14}
  if(whole)c.drawImage(flower.canvas,-radius,-radius,2*radius,2*radius)
  else c.drawImage(petals[Math.floor(v*5)],-radius*.48,-radius*.5,radius*.96,radius)
  c.restore()
 }
 blossom(t,drift)
 if(season===5){
  const rain=new Path2D()
  for(const flake of cloud.slice(0,lean?48:99)){
   const v=((flake.v+t*2.7)%1)*h,u=flake.spin/tau*w+.12*(v-h*.5)
   rain.moveTo(u,v);rain.lineTo(u+2,v+9+13*flake.size)
  }
  line(c,rain,spreading?'#e7f6ff83':'#617bab88',.95)
 }
}
