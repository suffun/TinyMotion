// Keep the original material indices for saved links.
const [silk,light,air,shadow,seedColor]=[
 ['#fffbed','#ffdf93','#b27e4f','#364842','#754021'],
 ['#fff5f2','#ffb8bb','#a77891','#503d62','#793f39'],
 ['#ecfbff','#b4deff','#496794','#142641','#453641']
][look]
frame.limitFrameGap=48

// Each parachute has two layers of fine curved filaments. Store the tuft
// separately so it can turn and compress independently of the hanging seed.
function makeTuft(variant){
 const tuft=surface(192,128)
 const width=variant===0?1:.87
 for(let j=0;j<78;j++){
  const theta=(j+random()*.8)*tau/78
  const dx=cos(theta)*width*(77+random()*14)
  const dy=sin(theta)*(variant===2?35:23)
  const tip=42+dy+random()*10
  const hair=new Path2D()
  hair.moveTo(96,98)
  hair.bezierCurveTo(96+dx*.38,65+dy*.4,96+dx*.78,tip+7,96+dx,tip)
  tuft.globalAlpha=.44+random()*.48
  if(j%3===0)line(tuft,hair,shadow+'8a',2.65)
  line(tuft,hair,j%6?silk:light,1.12+random()*.84)
  dot(tuft,96+dx,tip,random()*.92+.47,silk)
 }
 tuft.globalAlpha=1
 dot(tuft,96,98,3,light)
 const small=surface(72,48)
 small.drawImage(tuft.canvas,0,0,72,48)
 return {large:tuft.canvas,small:small.canvas}
}
const tufts=[0,1,2].map(makeTuft)
const nut=surface(32,84)
const husk=new Path2D('M16 2 C22 16 31 48 18 81 Q6 68 7 48 Q9 14 16 2')
nut.fillStyle=ramp(nut.createLinearGradient(6,0,25,0),[seedColor,light,seedColor,'#432721'])
nut.fill(husk)
line(nut,husk,seedColor,1.3)
for(let j=0;j<6;j++)line(nut,new Path2D('M10 '+(19+j*6)+' l-5 -7 M21 '+(19+j*6)+' l5 -7'),seedColor,1.3)

// A Fibonacci sphere gives the head its airy perimeter and foreshortens
// the stems nearest the viewer. Detachment times follow the passing gust.
const count=max(3,Math.round((compact?152:226)*b*particleScale))
const seeds=Array.from({length:count},(_,i)=>{
 const depth=2*(i+.5)/count-1
 const theta=i*2.399963+phase+.065*random()
 const radius=Math.sqrt(1-depth*depth)
 const delay=.201+.245*(.5-.5*sin(theta)*radius)+.115*random()
 return {depth,theta,radius,delay,beat:random()*tau,size:.58+.52*random(),
  speed:.85+.34*random(),lane:random(),tuft:tufts[i%3]}
})
const first={...seeds[0],depth:.45,radius:.99,theta:1.04,delay:.115,lane:.28,size:1.28}
const lastSeed={...seeds[1],depth:.72,radius:1,theta:.31,delay:.748,lane:.24,size:1.3}
seeds.push(first,lastSeed)
const pollen=Array.from({length:compact?34:79},()=>[random(),random(),random()*tau])
const glow=surface(96,96)
glow.fillStyle=ramp(glow.createRadialGradient(48,48,0,48,48,48),[silk+'98',light+'30',light+'09',light+'00'])
glow.fillRect(0,0,96,96)

function draw(t){
 // Rewind the release order on the way to light. The theme boundary
 // still travels forward, starting on the opposite side of the flower.
 const age=spreading?t:1-t
 const mirror=x<w/2
 const reverse=mirror===spreading
 const revealTime=spreading?smooth((t-.08)/.68):1-smooth((age-.08)/.68)
 const front=(w+unit*.64)*revealTime-unit*.32
 const wave=v=>front+unit*(.11*sin(v/h*5.8-age*6)+.032*cos(v/h*13+age*8+phase))
 softReveal(wave,true,reverse)
 if(mirror){c.translate(w,0);c.scale(-1,1)}
 const level=spreading?front:w-front
 const wind=smooth((age-.065)/.26)*(1-smooth((age-.425)/.285))
 const radius=min(unit*.163*a,w*.212,h*.235,166*a)
 const cx=max(w*.17,radius*1.22)+unit*(.05*wind+.013*sin(age*9+phase))
 const cy=h*.626+unit*(.028*wind+.018*cos(7*age+phase))
 const presence=1-smooth((age-.749)/.147)
 const beam=ramp(c.createLinearGradient(level-unit*.80,0,level+unit*.94,0),
  [air+'00',air+'62',shadow+'a9',air+'52',air+'00'])
 c.fillStyle=beam;c.fillRect(0,0,w,h)
 c.save();c.globalAlpha*=presence
 const haze=ramp(c.createRadialGradient(cx,cy,0,cx,cy,radius*3.8),
  [shadow+'c9',shadow+'87',air+'2c',air+'00'])
 c.fillStyle=haze;c.fillRect(0,0,w,h)
 const sunX=cx-radius*.68,sunY=cy-radius*.85
 c.save();c.globalAlpha*=.58
 c.drawImage(glow.canvas,sunX-1.1*radius,sunY-1.1*radius,radius*2.2,radius*2.2)
 c.restore()
 // Tapered, springy stalk with a highlight along the sunward edge.
 const rootX=max(w*.17,radius*1.22)-radius*.37
 const stalk=new Path2D()
 stalk.moveTo(rootX,h+4)
 stalk.bezierCurveTo(rootX-radius*.2,h*.82,cx-radius*(.32+.48*wind),cy+radius*.53,cx,cy)
 c.lineCap='round'
 line(c,stalk,'#405335',radius*.065)
 line(c,stalk,look===2?'#73928a':'#9ca663',radius*.044)
 c.save();c.translate(-radius*.018,0);line(c,stalk,'#fff1aeab',radius*.012);c.restore()
 for(let j=0;j<7;j++){
  const angle=(j-3)*.394
  const bract=new Path2D()
  bract.moveTo(cx,cy)
  bract.quadraticCurveTo(cx+radius*.22*sin(angle),cy+radius*.064,cx+radius*.32*sin(angle),cy+radius*.26*cos(angle))
  line(c,bract,j%2?'#748342':'#acb878',radius*.022)
 }
 const center=ramp(c.createRadialGradient(cx-.05*radius,cy-.05*radius,0,cx,cy,radius*.155),[silk,light,seedColor])
 dot(c,cx,cy,radius*.15,center)
 for(let i=0;i<48;i++){
  const z=i*2.4,r=radius*.136*Math.sqrt(i/48)
  dot(c,cx+r*sin(z),cy+r*cos(z),radius*.012,seedColor+'b0')
 }
 c.restore()
 const pointerX=(1+(mirror?-px:px))*w*.5,pointerY=(1+py)*h*.5
 for(const seed of seeds){
  const final=seed===lastSeed,hero=final||seed===first
  const flight=clamp((age-seed.delay)/(final ? .252 : min(.52/seed.speed,.77+.123*seed.lane-seed.delay)))
  if(flight>=1)continue
  const airborne=smooth(flight*4.2)
  const lift=sin(PI*flight)
  const z=seed.beat+flight*7.1
  const tremor=final ? .075*sin(age*66)*smooth((age-.615)/.1):.014*sin(age*11+z)
  const theta=seed.theta+tremor+.13*wind
  const r=radius*(.105+.8*seed.radius)
  const dx=r*sin(theta),dy=-r*cos(theta)
  const travel=final?smooth(flight)*.57:flight**(1.23/d)
  const swing=spreading?sin(z):cos(z*1.17)
  let u=cx+dx+(w*1.22-cx-dx)*travel+unit*lift*(.11*e*swing+.12*(seed.size-.73))
  let v=cy+dy+(seed.lane*h-cy-dy)*smooth(flight*2.4)+unit*lift*(.103*e*cos(z*.79)-.155*f)
  // A rising gust bends the main stream over the centre of the page.
  const crossing=smooth((u/w-.16)/.25)*(1-smooth((u/w-.56)/.29))
  v-=crossing*lift*unit*.126
  if(final)v=cy+dy-unit*(.31*f*flight+.075*lift)
  if(tracking&&flight>0){
   const rx=u-pointerX,ry=v-pointerY
   const push=lift*.52*Math.exp(-28*(rx*rx+ry*ry)/(unit*unit))
   u+=push*(rx-.4*ry);v+=push*ry
  }
  const length=r*.884*(1-airborne)+unit*(final ? .185:.066)*a*seed.size*(.92+.40*lift)*airborne
  const width=radius*(.254+.17*seed.size)*(1-airborne)+length*(final ? .89:1.03)*airborne
  if(u>w+length||v< -length||v>h+length)continue
  const leanAngle=.39+.37*swing+.17*sin(2*z)
  // Choose a winding once, independent of the changing breeze angle.
  const winding=Math.round((seed.theta-.39)/tau)
  const turn=theta+(leanAngle+tau*winding-theta)*airborne
  c.save();c.translate(u,v);c.rotate(turn)
  const focus=smooth(Math.abs(v/h-.51)/.19)
  c.globalAlpha*=hero?1:(.56+.23*seed.depth+.19*airborne)*(1-.69*crossing*(1-focus))
  const curve=length*.098*sin(z)*airborne
  const filament=new Path2D()
  filament.moveTo(0,0);filament.quadraticCurveTo(curve,length*.39,0,length*.91)
  if(hero||(!lean&&flight>.05&&u>level))line(c,filament,shadow+'6a',hero?1.8:1.12)
  line(c,filament,silk,hero?max(.85,length*.009):.55)
  const huskLength=min(length*.29,radius*.15+airborne*length*.14)
  c.drawImage(nut.canvas,-huskLength*.14,length*.895,huskLength*.28,huskLength)
  const opening=width*(1-.22*airborne*sin(z)**2)
  c.scale(1,.74+.22*airborne+.15*sin(z))
  if(hero||(!lean&&seed.depth>.6&&flight>.02)){
   c.save();c.globalAlpha*=.32+.21*lift
   c.drawImage(glow.canvas,-width,-width*1.22,width*2,width*2);c.restore()
  }
  c.drawImage(hero?seed.tuft.large:seed.tuft.small,-opening/2,-width*98/192,opening,width*128/192)
  c.restore()
 }
 if(!lean)for(const [q,z,beat] of pollen){
  const u=w*q+unit*.21*(age-.5),v=h*z+unit*.045*sin(beat+age*6)
  const lit=1-smooth(Math.abs(u-level+.3*(v-cy))/(unit*.57))
  if(lit>0)dot(c,u,v,lit*(.94+.58*sin(beat+t*8)),light+'bc')
 }
}
