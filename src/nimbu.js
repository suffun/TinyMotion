// Self-contained so the same artwork travels with the HTML, React and Vue exports.
function nimbuScene(){
 const {sin,cos,PI,exp}=Math,T=PI*2
 const cache=new Map()
 function oval(c,x,y,w,h,color,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,T);c.fill()
 }
 function stroke(c,path,width,color){
  c.lineCap=c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;c.stroke(path)
 }
 // Knit directly onto curved rows. Cache the relief and fibre detail once
 // per material, independently of the live pendulum and lighting.
 function yarn(c,fruit,green,dye){
  let seed=fruit?114:green?733:417
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const rgb=[1,3,5].map(i=>parseInt(dye.slice(i,i+2),16))
  const colors= (fruit?[.67,.32,.06,-.12,-.34]:[.43,.14,0,-.27,-.52]).map(light=>{
   const channels=rgb.map(v=>Math.round(v+(light>0?255-v:v)*light))
   return 'rgb('+channels.join(',')+')'
  })
  const shape=new Path2D(fruit?
   'M0 -35 C21 -35 35 -22 35 0 C35 20 23 33 7 36 Q0 42 -7 36 C-25 33 -36 18 -36 0 C-36 -21 -20 -35 0 -35':
   green?'M-78 22 Q-72 12 -59 10 C-37 -1 -18 -16 20 -17 C46 -19 63 -11 59 4 C56 20 36 11 16 12 C-22 10 -51 19 -65 15 Q-72 17 -78 22':
   'M-71 13 C-45 7 -29 -12 5 -14 C32 -18 54 -10 54 5 C54 24 39 14 19 11 C-14 4 -51 23 -70 18 Q-75 17 -71 13')
  const g=fruit?c.createRadialGradient(-16,-18,1,-5,-6,49):c.createLinearGradient(1,-18,6,18)
  colors.forEach((color,i)=>g.addColorStop(i/4,color))
  c.fillStyle=g;c.fill(shape)
  c.save();c.clip(shape)
  // Plush, overlapping yarn loops with fine twisted filaments and recessed seams.
  for(let row=-7;row<=7;row++){
   const lat=row*.203,cols=fruit?Math.max(3,Math.round(15*cos(lat))):20
   for(let i=0;i<=cols;i++){
    const u=(i+.27*sin(row*1.71))/cols
    const lon=PI*(u-.5)
    const x=fruit?35*cos(lat)*sin(lon):u*141-76
    const y=fruit?36*sin(lat)+3.6*cos(lon)*cos(lat):
     row*6.3+.0027*(x-13)**2+1.3*sin(x*.078+row*.35)
    c.save();c.translate(x+random()*.7,y+random()*.9)
    c.rotate(fruit?-.45+.43*sin(lon)*sin(lat):.29+.005*x)
    c.scale(fruit ? .66+.34*cos(lon):1,fruit ? .5+.53*cos(lat):1)
    for(const sign of [-1,1]){
     const dx=sign*1.72,tilt=sign*.44+.18*random()
     oval(c,dx+.3,.85,2.65,4.65,fruit?'#80470054':'#17050469',tilt)
     // Fill in object space so adjacent loops share the same light source.
     c.beginPath();c.ellipse(dx,-.25,2.32,4.23,tilt,0,T)
     c.save();c.setTransform(3,0,0,3,270,135);c.fillStyle=g;c.fill();c.restore()
     oval(c,dx-.56,-1.1,1.57,3.04,'#fff7c91e',tilt)
     for(let k=0;k<3;k++){
      const fibre=new Path2D()
      const a=dx+random()*3-1.5
      fibre.moveTo(a-sign*1.9,3.7)
      fibre.quadraticCurveTo(a-1,-.8,a+sign*1.6,-4.1)
      stroke(c,fibre,.32,random()<.52?'#fffbe659':'#4314002b')
     }
    }
    c.restore()
   }
  }
  // Side falloff and the occlusion under the stalk hold at thumbnail scales.
  const shade=fruit?c.createRadialGradient(-12,-13,9,0,0,39):c.createLinearGradient(0,-15,6,19)
  shade.addColorStop(0,'#fff5ba18');shade.addColorStop(.55,'#51200000')
  shade.addColorStop(1,fruit?'#8b440043':'#17040072')
  c.fillStyle=shade;c.fill(shape)
  if(fruit){
   const cap=c.createRadialGradient(1,-38,0,1,-38,21)
   cap.addColorStop(0,'#643000aa');cap.addColorStop(1,'#64300000')
   c.fillStyle=cap;c.fill(shape)
  }
  c.restore()
  for(let i=0;i<360;i++){
   const x=(random()-.5)*(fruit?76:151),y=(random()-.5)*(fruit?80:43)
   if(!c.isPointInPath(shape,3*(90+x),3*(45+y)))continue
   const hair=new Path2D()
   hair.moveTo(x,y);hair.quadraticCurveTo(x+1,y-2,x+random()*6-3,y-3)
   stroke(c,hair,.34,i%4?colors[i%3]:'#fff5c995')
  }
 }
 function piece(c,id,dye){
  // Keep just one raster per part, even during continuous color edits.
  if(cache.get(id)?.dye!==dye||!cache.has(id)){
   const tile=document.createElement('canvas')
   tile.width=540;tile.height=270
   const ctx=tile.getContext('2d')
   ctx.scale(3,3);ctx.translate(90,45)
   if(id!=='lemon'){
    const stem=new Path2D(id==='green'?'M48 -1 Q67 -5 73 3 T83 7':'M46 1 Q67 -1 79 13')
    stroke(ctx,stem,5,'#354619');stroke(ctx,stem,3,'#778324')
    stroke(ctx,stem,1.3,'#3b541b')
    for(let j=3;j>=0;j--){
     oval(ctx,53+j*3,1,6,11-j*2.2,'#384912',-.43)
     oval(ctx,52+j*3,-1,5,9-j*2.1,'#788326',-.43)
    }
   }
   tile.dye=dye
   yarn(ctx,id==='lemon',id==='green',dye||(id==='lemon'?'#ffdc19':id==='green'?'#08682d':'#cd1916'))
   cache.set(id,tile)
  }
  c.drawImage(cache.get(id),-90,-45,180,90)
 }
 let lastActive=0
 function draw({c,t,p,dance=1,pull,angle,lag,force,scale,opt,gaze,attention,dark,launchX=0}){
  if(pull>.01||p>0||attention>.1)lastActive=t
  const joy=dance<1?sin(PI*dance):0
  const jig=joy*sin(3*T*dance)
  const surprise=Math.min(1,Math.max(0,(force-.33)*2))*Math.max(pull,exp(-p*15)*(p>0))
  const quiet=t-lastActive
  const yawn=Math.max(0,1-Math.abs(quiet%21-14)/1.15)**2
  const glance=quiet>2 ? .5*sin(quiet*1.71)*Math.max(0,sin(quiet*1.12))**4:0
  const wind=opt.wind??1
  const recoil=(rate,loss)=>sin(p*rate)*exp(-loss*p)*(1-p)*(.53+force*.72)
  const kick=recoil(27,5.7)
  const sweep=(.19+launchX*.58)*opt.swing
  const settle=sin(PI*Math.max(0,(p-.74)/.26))**2
  c.save();c.rotate(angle*.48);c.translate(0,-71)
  const glint=5*sin(t*1.9)*wind+4*lag
  const gold=c.createLinearGradient(-14+glint,-2,14+glint,4)
  const silver=opt.material===4
  const metal=silver?['#394152','#d8e0e9','#ffffff','#88919e','#454952','#cdd6e6','#ffffff','#838f9b','#394152']:
  ['#65330e','#ffcf68','#fff6c3','#a4641c','#6f360b','#ffdf82','#fffef4','#ab6513','#693615']
  metal.forEach((s,i)=>gold.addColorStop(i/8,s))
  // A small enamel bead seats the clasp. Its reflection crosses the metal
  // as the suspension turns, while the highlight stays on the lit side.
  const bead=c.createRadialGradient(-2,-1,.3,0,1,5)
  bead.addColorStop(0,'#fff9cc');bead.addColorStop(.32,'#4ab79a')
  bead.addColorStop(.75,'#096657');bead.addColorStop(1,'#042d2a')
  const ring=new Path2D()
  ring.ellipse(0,12,10.5,13,0,0,T)
  stroke(c,ring,4.6,metal[0]);stroke(c,ring,3.65,gold)
  c.save()
  c.clip(ring)
  const clasp=new Path2D('M-5 -4 V0 Q0 12 5 0 V-4')
  stroke(c,clasp,4,metal[0]);stroke(c,clasp,2.7,gold)
  c.restore()
  oval(c,0,1,6.6,5.5,gold)
  oval(c,0,1,4.2,4,bead)
  c.translate(0,23);c.rotate(.033*wind*sin(t*1.9)+.13*lag+sweep*.6*kick+.084*gaze+.17*jig)
  const link=new Path2D()
  link.ellipse(0,5,5,6,0,0,T);stroke(c,link,3,gold)
  stroke(c,new Path2D('M0 6 L0 66'),4,'#474c19')
  // The lemon swings below the second chilli, keeping its knot connected.
  c.save();c.translate(0,38+pull*3);c.rotate(.05*wind*sin(t*1.9-.6)-.25*lag-sweep*recoil(21,4.5))
  c.translate(0,55+pull*4+kick*(5+4*surprise)-7*joy*Math.abs(jig))
  for(let i=-2;i<=2;i++){
   oval(c,i*4,-37,5,10,'#3b5212',i*.32)
   oval(c,i*4-1,-39,3,6,'#748c21',i*.32)
  }
  // Two folded leaves spring out from the knot above the fruit.
  for(const side of [-1,1]){
   c.save();c.translate(0,-35);c.scale(side,1)
   c.rotate(.15*side+.16*kick+.055*wind*sin(2.8*t+side))
   const leaf=new Path2D('M0 0 Q8 -10 24 -3 Q17 7 0 0Z')
   const blade=c.createLinearGradient(8,-6,10,4)
   blade.addColorStop(0,'#a5c44d');blade.addColorStop(.52,'#589020')
   blade.addColorStop(.56,'#275d17');blade.addColorStop(1,'#16461b')
   c.fillStyle=blade;c.fill(leaf)
   stroke(c,new Path2D('M1 0 Q12 -3 22 -3'),.85,'#c8db718a')
   c.restore()
  }
  const bounce=sin(PI*Math.min(1,p/.36))**2
  const breath=.012*sin(t*2.35)
  c.scale(1.085-.035*kick+.075*pull+breath,1+.043*kick-.095*pull-breath)
  c.save()
  c.shadowColor=dark?'#010e09a0':'#79441536'
  c.shadowBlur=10*scale;c.shadowOffsetY=5*scale
  piece(c,'lemon',opt.lemon)
  c.restore()
  // A tiny five-petal citrus blossom tucked into the leaves.
  if(opt.expression!==3){
   c.save();c.translate(13,-31);c.rotate(.24*kick)
   for(let i=0;i<5;i++){
    c.rotate(T/5)
    oval(c,0,-4.5,2.9,4.4,'#60310c4a')
    oval(c,-.4,-5.2,2.8,4.2,'#fff9df')
    oval(c,-.8,-6,1,2.7,'#ffffff')
   }
   oval(c,0,0,3.4,2.9,'#c6670b')
   oval(c,-.45,-.65,2.55,2.3,'#ffbd1b')
   c.restore()
   const sleepy=opt.expression===1,playful=opt.expression===2
   const smile=Math.min(1,joy+attention+.9*settle+.92*bounce+(playful ? .35 : 0))
   const blink=Math.max(0,1-13*Math.abs(t%4.3-3.8),.25*pull,joy)
   for(const side of [-1,1]){
    c.save();c.translate(side*12+(gaze+glance)*2.2,2-bounce-.65*smile)
    const blush=c.createRadialGradient(side*7,5,0,side*7,5,6)
    blush.addColorStop(0,'rgba(235,71,38,'+(.47+.32*pull+.2*smile)+')')
    blush.addColorStop(1,'#ea481900')
    oval(c,side*7,5,6,4,blush)
    if(pull>.05||surprise>.05){
     c.save();c.translate(0,-6-3*surprise-pull*(2+side))
     c.rotate(side*(.22-.4*surprise))
     c.globalAlpha=Math.min(1,3*pull+surprise)
     stroke(c,new Path2D('M-2 0 Q0 -1.6 2 0'),1.35,'#65370f')
     c.restore()
    }
    if(sleepy||yawn>.3||blink>.74||bounce>.72||(playful&&side===1&&smile>.55)){
     stroke(c,new Path2D(sleepy?'M-3 0 Q0 4 3 0':'M-3 1 Q0 -4 3 1'),1.9,'#411e0f')
    }else{
     c.scale(1+.18*surprise,1-.83*blink+.32*surprise)
     oval(c,0,.7,3.7,4.2,'#93440278')
     oval(c,0,0,3.55,4.2,'#30180d')
     oval(c,-.9+gaze,-1.2,1.32,1.32,'#fffbe3')
     oval(c,.8,1.1,.55,.55,'#cc9763')
    }
    c.restore()
   }
   c.save();c.translate(gaze,7);c.scale(.92+.35*smile,sleepy ? .55 : 1+.55*smile)
   if(surprise>.38)oval(c,0,1,2.5,2+surprise,"#542815")
   else if(yawn>.02)oval(c,0,1,3*yawn,5*yawn,'#58291a')
   else if(playful&&pull<.5)oval(c,0,1,3,2.5,'#71251a')
   if(yawn<.18&&surprise<=.38)stroke(c,new Path2D('M-4 0 Q0 5 4 0'),1.8,'#5a2607')
   c.restore()
  }
  c.restore()
  for(const green of [false,true]){
   const swing=green?recoil(32,6):recoil(24,5.3)
   c.save();c.translate(0,green?13:39+pull*3)
   c.rotate((green?-.03:.042)+(green?1:-1)*(.024*wind*sin(t*2.3)+(.085+.05*launchX)*swing+.078*lag+.092*jig))
   const press=Math.min(.085,.045*pull+.063*Math.max(0,-swing))
   c.scale(1+.46*press,1-press)
   c.shadowColor=dark?'#100703a8':'#240b007a';c.shadowBlur=4*scale;c.shadowOffsetY=3*scale
   piece(c,green?'green':'red',green?opt.upperChilli:opt.lowerChilli)
   c.restore()
  }
  c.restore()
  if(joy>0){
   c.save();c.globalAlpha=joy
   for(let i=0;i<8;i++){
    const x=(i%2?1:-1)*(25+(38+4*i)*sin(PI*dance*.76))
    const y=15-(120+7*i)*dance+205*dance*dance+14*sin(i*7+dance*3)
    oval(c,x,y,2.6,5,i%3?'#ffb92d':'#f68b7a',i+dance*8)
   }
   c.restore()
  }
 }
 function burst({c,w,h,x,y,p,dark,accent,density,force,opt}){
  const unit=Math.min(w,h),wind=opt.wind??1,drift=opt.launchX||0
  const count=Math.round((opt.quality?16:32)*density)
  const colors=dark?[accent,'#ffb723','#ee581d','#ffdf76']:['#fff9e5','#fffdf7','#ffe2a1','#fffbeb']
  const clamp=v=>Math.max(0,Math.min(1,v))
  const fade=v=>clamp(v)**2*(3-2*clamp(v))
  const seed=opt.variation||0
  // Trace a travelling length of silk rather than redrawing the entire
  // history. This also keeps the centre clear once the flower opens.
  if(opt.rangoli!==0&&p<.65){
   const reach=fade((p-.075)/.51),tail=fade((p-.22)/.46)
   const light=fade((p-.07)/.13)*fade((.65-p)/.23)
   const steps=opt.quality?16:32
   for(let i=0;i<8;i++){
    const angle=i*PI/4,sign=(i%2?1:-1)*(dark?1:-1)
    const yarn=new Path2D()
    let a,b
    for(let j=0;j<=steps;j++){
     const u=tail+(reach-tail)*j/steps
     const theta=angle+sign*(1-u)*(.78+.37*sin(u*6+seed))+.18*drift*(1-u)
     const r=(.8+.15*sin(i*7))*unit*.64*u
     a=x+cos(theta)*r;b=y+sin(theta)*r
     if(j)yarn.lineTo(a,b)
     else yarn.moveTo(a,b)
    }
    c.globalAlpha=light*.74
    stroke(c,yarn,1.1,dark?'#ffe2a2':'#ed942a')
    oval(c,a,b,2.4,1.65,dark?'#fff1bc':'#e88916',angle)
   }
  }
  // Warm pinpoints hover in small groups, each with its own pulse.
  for(let i=0;i<count;i++){
   const life=(p-.12-.18*(i%7)/7)/.64
   if(life<=0||life>=1)continue
   const a=i%5*T/5+.31*sin(i*2+seed)
   const r=unit*(.09+.32*(i%11)/11)*(1-(1-life)**3)
   const u=x+r*cos(a)+wind*13*sin(life*5+i),v=y+r*sin(a)+unit*.16*life*life
   c.globalAlpha=sin(PI*life)*(.55+.43*sin(8*life+i))
   if(!opt.quality)oval(c,u,v,4.5,4.5,dark?'#ffd24f29':'#ffda8030')
   oval(c,u,v,1.55,1.25,dark?'#ffea83':'#fff6d4')
  }
  // Later, a second, slower wave of petals turns through the air.
  for(let i=0;i<count;i++){
   const u=(p-.28-.25*((i*17)%43)/43)/.46
   if(u<=0||u>=1)continue
   const a=i*2.39996+seed,r=unit*(.14+.36*((i*13)%29)/29)*(.8+.4*force)
   const gust=wind*sin(PI*u)*unit*.055*sin(7*u+a)
   const dx=cos(a)*r*(1-exp(-4*u))+gust+drift*unit*.18*u
   const dy=dark?unit*.63*u*u-r*(.22+.66*sin(a))*u*1.62:
    unit*.31*sin(PI*u)-r*(.58+.54*sin(a))*u
   const depth=.65+.55*((i*19)%31)/30
   const size=(5+i%6)*depth*Math.min(1,unit/430)
   c.save();c.translate(x+dx,y+dy+unit*.14*depth*u*u);c.rotate(a+(dark?1:-1)*u*5*depth+.3*sin(u*9+a))
   c.globalAlpha=fade(u*5)*fade((1-u)*3)*Math.min(1,depth)
   c.scale(size*(.32+.68*Math.abs(cos(a+u*8))),size)
   if(!dark&&i%4===0){
    // An amber underlay keeps the jasmine readable on pale pages.
    for(let j=0;j<5;j++){
     c.rotate(T/5)
     oval(c,0,-.61,.42,.71,'#c37a277a')
     oval(c,0,-.58,.32,.64,'#fffcf1')
    }
    oval(c,0,0,.28,.28,'#ed9e1e')
   }else{
    const petal=c.createLinearGradient(-1,0,1,0)
    petal.addColorStop(0,dark?colors[i%4]:'#d98a35');petal.addColorStop(.48,dark?'#ffcc64':'#fff7db')
    petal.addColorStop(1,dark?colors[i%4]:'#eeb66b')
    c.fillStyle=petal;c.beginPath();c.moveTo(0,1)
    c.bezierCurveTo(-.42,.55,-1.03,-1.3,0,-.81)
    c.bezierCurveTo(1,-1,.25,.45,0,1);c.fill()
   }
   c.restore()
  }
  c.globalAlpha=1
 }
 return {draw,burst}
}
