// Preserve the original preset indices so saved ginkgo links still open in gold.
const [sun,mid,red,umber]=[
 ['#ffcf68','#ed6519','#bd2311','#660f23'],
 ['#ffcb95','#c06737','#91422c','#15404a'],
 ['#fff1a4','#f4bb16','#cd6c0d','#6a4821']
][look]
const rain=look===1
const petiole=36
const grain=surface(272,272)
for(let i=0;i<1750;i++){
 grain.fillStyle=i%4?'#62220933':'#fffaca60'
 grain.fillRect(random()*272,random()*272,random()*2+.3,random()*1.6+.35)
}

// Build a radial maple blade from seven toothed lobes. The same points
// drive the branches of the veins so each tooth has its own capillary.
function maple(outline,veins,ribs){
 const tips=[[-94,66],[-117,-16],[-81,-90],[3,-122],[76,-98],[117,-26],[96,54]]
 const valleys=[[-7,40],[-41,32],[-37,4],[-20,-12],[17,-15],[39,3],[46,30],[7,40]]
 outline.moveTo(...valleys[0])
 for(let j=0;j<tips.length;j++){
  const [tx,ty]=tips[j],curl=random()*10-5
  ribs.moveTo(0,petiole);ribs.quadraticCurveTo(tx*.4+curl,petiole+.44*(ty-petiole),tx,ty)
  for(const side of [0,1]){
   const [vx,vy]=valleys[j+side]
   const dist=hypot(tx-vx,ty-vy)
   const dx=(ty-vy)/dist*(side?-1:1),dy=-(tx-vx)/dist*(side?-1:1)
   const teeth=5+Math.floor(dist/26)
   for(let k=1;k<=teeth;k++){
    const q=side?1-k/teeth:k/teeth
    const arc=sin(PI*q)
    const radius=arc*(j===0||j===6?10:13)*(1+.18*random())
    const u=vx+(tx-vx)*q+dx*radius,v=vy+(ty-vy)*q+dy*radius
    if(k<teeth){
     const tooth=arc*(3+random()*4)
     const x1=u+tooth*(dx+(tx-vx)/dist),y1=v+tooth*(dy+(ty-vy)/dist)
     if(side)outline.lineTo(u,v)
     outline.lineTo(x1,y1)
     const p=.18+.69*q
     veins.moveTo(tx*p,petiole+(ty-petiole)*p)
     veins.quadraticCurveTo((u+tx*p)*.5,v+7,x1,y1)
    }
    if(!side||k===teeth)outline.lineTo(u,v)
   }
  }
 }
 outline.closePath()
}
function ginkgo(outline,veins,ribs){
 outline.moveTo(0,62);outline.quadraticCurveTo(-94,18,-119,-48)
 for(let j=-44;j<=44;j++){
  const q=j/44,angle=q*1.02
  const r=164+4*sin(j*.86)+random()*4-30*Math.exp(-j*j*.34)-20*q*q
  const u=sin(angle)*r,v=62-cos(angle)*r
  outline.lineTo(u,v)
  const vein=j%6?veins:ribs
  vein.moveTo(0,62);vein.quadraticCurveTo(u*.33,v*.25+25,u,v)
 }
 outline.quadraticCurveTo(94,18,0,62);outline.closePath()
}
function paintLeaf(index){
 const leaf=surface(272,272),blade=new Path2D(),veins=new Path2D(),ribs=new Path2D()
 const fan=look===2||index===3
 leaf.translate(136,136)
 if(fan)ginkgo(blade,veins,ribs)
 else maple(blade,veins,ribs)
 const stem=new Path2D()
 stem.moveTo(0,fan?60:petiole);stem.quadraticCurveTo(5,92,38,122)
 line(leaf,stem,'#723513',4);line(leaf,stem,sun,1.35)
 leaf.save();leaf.clip(blade)
 const color=index===1?sun:index===2?red:mid
 leaf.fillStyle=ramp(leaf.createLinearGradient(-78,-103,65,80),[sun,color,fan?mid:red,umber])
 leaf.fillRect(-136,-136,272,272)
 for(let i=0;i<32;i++){
  const u=random()*236-118,v=random()*194-109
  const spot=leaf.createRadialGradient(u,v,0,u,v,random()*35+5)
  spot.addColorStop(0,i%3?sun+'79':umber+'ab');spot.addColorStop(1,mid+'00')
  leaf.fillStyle=spot;leaf.fillRect(u-41,v-41,82,82)
 }
 leaf.drawImage(grain.canvas,-136,-136)
 line(leaf,veins,'#ffdc8e82',1.05)
 line(leaf,ribs,'#6e261682',3.4);line(leaf,ribs,'#ffe5a3dc',1.65)
 if(rain)for(const [u,v,r] of [[-6,-32,8],[7,-53,4],[35,-14,6],[-43,-21,3]]){
  dot(leaf,u,v+2,r+1,'#361a1688')
  leaf.fillStyle=ramp(leaf.createRadialGradient(u-1,v-2,0,u,v,r),['#dbf7fc55','#92b9c744','#faffffe0'])
  leaf.beginPath();leaf.arc(u,v,r,0,tau);leaf.fill()
  dot(leaf,u-r*.34,v-r*.4,r*.24,'#fff')
 }
 leaf.restore();line(leaf,blade,'#70260e80',1.1)
 const backlit=surface(272,272)
 backlit.translate(136,136);backlit.clip(blade)
 backlit.fillStyle=ramp(backlit.createRadialGradient(-22,-28,0,0,0,136),['#fffacbbc',sun+'72',mid+'00'])
 backlit.fillRect(-136,-136,272,272)
 line(backlit,veins,'#fff9b87c',1.4);line(backlit,ribs,'#fffacda4',2.6)
 return {image:leaf.canvas,light:backlit.canvas}
}
const leaves=Array.from({length:4},(_,index)=>paintLeaf(index))
// A small alpha map gives the projected shadow a soft edge without a blur filter.
const silhouette=surface(22,22)
silhouette.imageSmoothingQuality='high'
silhouette.drawImage(leaves[0].image,0,0,22,22)
silhouette.globalCompositeOperation='source-in'
silhouette.fillStyle='#401d27a0';silhouette.fillRect(0,0,22,22)
const count=Math.round((compact?34:56)*b*particleScale)
const canopy=Array.from({length:count},(_,i)=>({
 q:(i+random())/count,depth:random(),spin:random()*tau,
 drift:random()-.5,delay:random()*.125,shape:i%4
})).sort((l,r)=>l.depth-r.depth)
const dust=Array.from({length:compact?38:82},()=>[random(),random(),random()*tau])
frame.limitFrameGap=48
function flutter(shape,u,v,size,angle,roll,light,alpha,near=false){
 if(alpha<=0||v< -size||v>h+size||u< -size||u>w+size)return
 const image=leaves[shape]
 c.save();c.globalAlpha*=alpha
 c.translate(u,v)
 if(near||(!lean&&size>unit*.083)){
  c.save()
  c.translate(-size*.06,size*(.09+.055*sin(angle)))
  c.rotate(angle);c.scale(.2+.8*Math.abs(cos(roll)),1)
  c.globalAlpha*=near ? .44 : .23
  c.drawImage(silhouette.canvas,-size*.5,-size*.5,size,size)
  c.restore()
 }
 c.rotate(angle)
 c.transform(.12+.88*Math.abs(cos(roll)),.17*sin(roll),.08*sin(angle),1,0,0)
 if(near&&!lean){
  // Flex the blade around its central rib while the stem trails the turn.
  for(let j=0;j<8;j++){
   const q=j/8-.5
   const bend=sin(roll)*.31
   c.save();c.translate(q*size,size*(bend*q*q-.5))
   c.transform(1,bend*(2*q+.125),0,1,0,0)
   c.drawImage(image.image,j*34,0,34,272,0,0,size/8+.4,size)
   c.save();c.globalAlpha*=light
   c.drawImage(image.light,j*34,0,34,272,0,0,size/8+.4,size)
   c.restore();c.restore()
  }
 }else{
  c.drawImage(image.image,-size*.5,-size*.5,size,size)
  if(light>.04){
   c.globalAlpha*=light
   c.drawImage(image.light,-size*.5,-size*.5,size,size)
  }
 }
 c.restore()
}
function draw(t){
 const right=x>w/2
 const fromRight=spreading?right:!right
 const gust=smooth((t-.12)/.28)*(1-smooth((t-.54)/.25))
 const wind=spreading?1:-1
 const time=t+.042*sin(tau*t)
 const level=h*(1.12*smooth((time-.12)/.79)-.06)-unit*.33*cos(PI*time)
 const sunX=w*(.39+.27*sin(t*4-.8))+.06*unit*px
 function crest(q){
  return level+unit*(.21*sin(q*tau-.46+2.8*(time-.5))+.10*(q-.5)+.03*cos(13*q+phase))
 }
 softReveal(u=>crest(fromRight?1-u/w:u/w))
 if(fromRight){c.translate(w,0);c.scale(-1,1)}
 // Low angled light breaks through the canopy. The cool palette keeps
 // the copper leaf tones but replaces sunlit dust with fine falling rain.
 const beam=rain?'#d4f8f7':'#ffedb9'
 const air=ramp(c.createLinearGradient(0,level-unit*.68,0,level+unit*.57),
  [umber+'00',umber+'52',rain?'#7297a065':mid+'39',sun+'00'])
 c.fillStyle=air;c.fillRect(0,0,w,h)
 c.save()
 c.globalAlpha*=min(1,.83*f)*sin(PI*t)
 const sunlight=ramp(c.createRadialGradient(sunX,h*.16,0,sunX,h*.16,unit*.83),
  [beam+'ac',sun+'32',sun+'00'])
 c.fillStyle=sunlight;c.fillRect(0,0,w,h)
 for(let i=0;i<6;i++){
  const u=sunX+unit*((i-2.5)*.127+.055*sin(phase+i*2+3*t))
  const width=unit*(.04+.044*(1+cos(11*i)))
  const rays=ramp(c.createLinearGradient(u-width,0,u+width,width*.92),[beam+'00',beam+'27',beam+'00'])
  c.fillStyle=rays;c.fillRect(u-width-h*.46,0,2.5*width+h*.46,h)
 }
 for(const [q,z,spin] of dust){
  const u=q*w+unit*.044*cos(spin+t*4)
  const v=h*((z+t*(rain?1.35:.21))%1)
  const glint=1-smooth(Math.abs(u-sunX+.46*v)/(unit*.49))
  if(rain){
   const drop=new Path2D()
   drop.moveTo(u,v);drop.lineTo(u-2,v+6+4*sin(spin))
   line(c,drop,'#e8f8ff59',.85)
  }else if(glint>.05){
   dot(c,u,v,glint*(1.1+.7*sin(spin+t*6)),'#fff8d9c9')
  }
 }
 c.restore()
 for(const leaf of canopy){
  const age=t-leaf.delay
  const alpha=smooth((age-.095)/.14)*(1-smooth((age-.56)/.146))
  if(!alpha)continue
  const z=leaf.spin+age*(5+leaf.depth*4)
  const drift=leaf.drift*(1-.63*gust)
  const q=leaf.q+.43*d*(time-.48)+.064*sin(z)+.043*px
  const u=q*w
  const v=crest(q)+unit*(drift+.046*sin(z*1.44)+.18*(leaf.depth-.55)+.04*py)
  const size=min(92,unit*.127)*a*(.27+.76*leaf.depth)
  const glint=smooth(1-Math.abs(u-sunX+.46*v)/(unit*.47))
  flutter(leaf.shape,u,v,size,wind*e*(z*.63+.45*sin(z)),z*1.13,
   min(1,glint*f),alpha*(.26+.72*leaf.depth))
 }
 // One leaf enters first, banks towards the sun, then drifts out alone.
 const pause=t+.087*sin(tau*t)
 const last=smooth((t-.735)/.265)
 const q=.07+.71*smooth(pause/.76)+.157*sin(6*pause+.24)-.35*last
 const height=h*(-.085+.385*smooth(t/.32)+.094*smooth((t-.36)/.4)+.73*last)
 const lift=unit*(.049*sin(10*pause)+.03*py+.023*d*sin(phase+8*pause))
 const light=smooth((t-.47)/.17)*(1-smooth((t-.66)/.16))
 const size=min(168,unit*.235)*a*(.68+.31*light+.095*sin(PI*t))
 const roll=((pause-.59)*8.6*e+.28*sin(13*t))*(1-smooth((t-.68)/.20))-.48*last
 const angle=wind*(.56+1.9*(pause-.5)+.68*sin(8*pause+.62)+last*1.29)
 flutter(0,w*q+unit*.04*px,height+lift,size,angle,roll,min(1,light*f),1,true)
}
