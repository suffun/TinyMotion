// The same seekable timebase drives the inspector, the page and exported players.
function mixPaint(c,t,opt,w,h,x,y,reverse){
 const {sin,cos,PI,hypot,min,max}=Math
 const unit=min(1.45,max(.58,min(w,h)/640)),d=hypot(w,h),tau=2*PI
 const rand=n=>{const v=sin(n*78.13+6.32+(opt.variation||0))*43758.54;return v-Math.floor(v)}
 const colors=[opt.glow,'#fafaff',reverse?'#8567ca':'#b3acff',reverse?'#408598':'#87f4ef']
 for(const key of ['a','b']){
  const mode=opt[key+'Fx']
  if(!mode)continue
  let u=(t*100-opt[key+'In'])/(opt[key+'Out']-opt[key+'In'])
  if(!(u>0&&u<1))continue
  const peak=opt[key+'Peak']/100
  const amp=sin(.5*PI*(u<peak?u/peak:(1-u)/(1-peak)))**2*opt[key+'Gain']/100
  if(!amp)continue
  if(opt[key+"Back"])u=1-u
  const sign=reverse?-1:1
  const seed=key==='a'?10:990
  c.save()
  c.lineJoin=c.lineCap='round'
  c.globalCompositeOperation=['source-over','screen','multiply','lighter'][opt[key+'Blend']]||'source-over'
  c.translate(x,y)
  c.globalAlpha=amp
  if(mode===1||mode===2||mode===6){
   const n=(mode===1?24:mode===2?125:58)*(opt.quality?.5:1)
   for(let i=0;i<n;i++){
    const z=seed+i,f=rand(z),depth=rand(z+80)
    let p=max(0,min(1,(u-f*.24)/.76))
    if(reverse)p=1-p
    const a=rand(z+51)*tau
    const dx=(rand(z+38)*1.36-.18)*w-x,dy=(rand(z+60)*1.28-.14)*h-y
    const drift=sin(p*PI),size=unit*(.4+depth*1.15)
    c.save()
    c.translate(dx*p+drift*56*size*cos(a+p*5),dy*p-drift*size*(mode===6?-95:60)*sin(a+p*4))
    c.rotate(.52*sin(p*6+a)+.32*sign)
    c.scale(size,size)
    c.globalAlpha=amp*(.38+.6*depth)*sin(p*PI)
    c.fillStyle=colors[i%4]
    if(mode===1){
     const wing=.14+.86*Math.abs(sin(p*22+f*tau))
     c.scale(wing,1)
     for(let side=0;side<2;side++){
      c.scale(-1,1)
      c.beginPath();c.moveTo(0,1)
      c.bezierCurveTo(13,-24,25,-14,10,1)
      c.bezierCurveTo(16,13,5,15,0,3);c.fill()
      c.strokeStyle=reverse?'#453561':'#fff';c.lineWidth=.65;c.stroke()
      c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(5,-5,14,-10);c.stroke()
     }
    }else if(mode===2){
     const r=.7+2.2*f
     c.beginPath();c.arc(0,0,r,0,tau);c.fill()
     c.globalAlpha*=.16;c.beginPath();c.arc(0,0,4*r,0,tau);c.fill()
    }else{
     c.rotate(a+sign*p*6)
     c.scale(.22+.78*Math.abs(cos(a+p*6)),1)
     c.beginPath();c.moveTo(-4,10);c.quadraticCurveTo(-14,-9,4,-14);c.quadraticCurveTo(11,5,-4,10);c.fill()
    }
    c.restore()
   }
  }else if(mode===3||mode===4){
   const count=mode===3?6:14
   for(let i=0;i<count;i++){
    const a=tau*(i+.4*rand(seed+i))/count
    const length=d*(.38+.53*rand(i+3))*min(1,u*3)
    c.save();c.rotate(a)
    c.beginPath();c.moveTo(0,0)
    const steps=mode===3?47:9
    for(let j=1;j<=steps;j++){
     const rx=j*length/steps,ry=(rand(seed+i*63+j)-.5)*unit*(mode===3?32:19)
     c.lineTo(rx,ry)
     if(j%6===2){c.lineTo(rx+26,ry+18);c.lineTo(rx+44,ry+15);c.moveTo(rx,ry)}
    }
    c.strokeStyle=opt.glow;c.lineWidth=mode===3?4:2;c.globalAlpha=amp*.28;c.stroke()
    c.strokeStyle=reverse?'#51477c':'#f8faff';c.lineWidth=mode===3?1.5:.82;c.globalAlpha=amp*.86;c.stroke()
    c.restore()
   }
  }else if(mode===5||mode===7){
   for(let i=0;i<7;i++){
    const k=max(0,(u-i*.053)/.69)
    if(k<=0||k>=1)continue
    c.save();c.rotate(sign*(i*.14+u*2))
    const radius=d*(reverse?1-k:k)*.86
    c.lineWidth=unit*(1+i*.34);c.strokeStyle=colors[i%4]
    c.globalAlpha=amp*(1-k)*.8
    c.beginPath();c.ellipse(0,0,radius,radius*(mode===7?.68:.98),0,0,mode===7?4.9:tau);c.stroke()
    c.restore()
   }
  }else if(mode===8){
   for(let i=0;i<(opt.quality?42:96);i++){
    const a=rand(seed+i)*tau,r=d*(.1+.75*rand(i+42))*u
    c.globalAlpha=amp*(1-u)*(.4+.6*rand(i+12))
    c.strokeStyle=i%2?'#ffa34f':'#ffdc95';c.lineWidth=unit*(.7+1.8*rand(i+13))
    c.beginPath();c.moveTo(cos(a)*r,sin(a)*r-u*u*h*.32);c.lineTo(cos(a)*(r+8),sin(a)*(r+8)-u*u*h*.32-6);c.stroke()
   }
  }else if(mode===9){
   // Folded curtains. Adjacent strips share a moving hem and fade toward the sky.
   const n=opt.quality?36:76
   for(let j=0;j<(opt.quality?2:3);j++){
    const phase=sign*u*5+j*2.3+rand(seed)
    const hem=q=>h*(.36+.13*j+.11*sin(q*6+phase)+.05*sin(17*q-phase)+.021*cos(43*q+phase))-y
    const tint=['#34f6bb','#55cfff','#be86ff'][j]
    const veil=c.createLinearGradient(0,h*(.13*j-.03)-y,0,h*(.13*j+.39)-y)
    veil.addColorStop(0,tint+'00');veil.addColorStop(.65,tint+'88');veil.addColorStop(1,tint)
    c.fillStyle=veil
    let left=hem(0)
    for(let i=1;i<=n;i++){
     const q=i/n,right=hem(q),X=q*w-x,H=h*(.21+.15*sin(phase+q*9)**2)
     c.globalAlpha=amp*(.42+.29*cos(phase+q*34)+.11*sin(q*83))
     c.beginPath();c.moveTo(X-w/n-.5,left);c.lineTo(X,right)
     c.lineTo(X+H*.32,right-H);c.lineTo(X-w/n+H*.32,left-H);c.fill()
     c.strokeStyle='#cffff3';c.lineWidth=unit*2
     c.beginPath();c.moveTo(X-w/n,left);c.lineTo(X,right);c.stroke()
     left=right
    }
   }
  }else if(mode===11){
   // Long specular bands slide across stretching chrome droplets.
   for(let i=0;i<(opt.quality?10:22);i++){
    const a=rand(seed+i)*tau,r=d*(.09+.58*rand(i+41))*(reverse?1-u:u)
    const size=unit*(6+25*rand(i+17)),L=size*(1.3+sin(PI*u)*1.45)
    c.save();c.translate(r*cos(a),r*sin(a)+h*.21*u*u);c.rotate(a+.33*sin(i+u*6))
    const chrome=c.createLinearGradient(-size*.24,-size,size*.24,size)
    const edge=.5+.14*sin(a+u*7)
    for(const [offset,color] of [[0,'#24344c'],[.18,'#e7faff'],[edge-.07,'#819bbd'],[edge,'#172033'],[edge+.16,opt.glow],[.9,'#fff'],[1,'#526177']])chrome.addColorStop(offset,color)
    c.fillStyle=chrome;c.beginPath();c.moveTo(-L,0)
    c.bezierCurveTo(0,-size*.6,L,-size*1.9,L,0)
    c.bezierCurveTo(L,size*1.9,0,size*.6,-L,0);c.fill()
    c.beginPath();c.ellipse(.55*L,-size*.5,size*.34,size*.09,-.2,0,tau);c.fillStyle='#fff';c.fill()
    c.restore()
   }
  }else if(mode===12){
   // A rotating corona sheds hot filaments along outward spirals.
   const n=opt.quality?32:72
   for(let i=0;i<n;i++){
    const a=tau*i/n+sign*u*1.7,z=rand(seed+i),r=d*(.035+.32*u)*(.65+.6*z)
    const L=d*(.045+.23*rand(seed+i+57))*(.65+.35*sin(i+u*9))
    c.save();c.rotate(a)
    for(let k=0;k<3;k++){
     const b=unit*(12+15*z)/(k+1),l=L*(1-.27*k)
     c.globalAlpha=amp*(k?.76:.34);c.fillStyle=['#fb3921','#ff8d20','#fff4a3'][k]
     c.beginPath();c.moveTo(r,-b)
     c.bezierCurveTo(r+l*.4,-b,r+l*.6,sign*l*.54-b,r+l,sign*l*.32)
     c.quadraticCurveTo(r+l*.48,sign*l*.54+b,r,b);c.fill()
    }
    c.restore()
   }
  }else if(mode===13){
   // Refracting shards tumble edge-on as the pane breaks apart.
   for(let i=0;i<(opt.quality?20:44);i++){
    const a=rand(seed+i)*tau,q=reverse?1-u:u,r=d*q*(.12+.68*rand(i+12))
    const L=unit*(14+65*rand(i+81)),face=cos(a+q*8)
    c.save();c.translate(r*cos(a),r*sin(a)+h*q*q*.24);c.rotate(a+q*4)
    c.scale(.08+.92*Math.abs(face),1)
    c.beginPath();c.moveTo(-L*.24,-L*.3);c.lineTo(L,0);c.lineTo(-L*.45,L*.38);c.closePath()
    c.fillStyle=face>0?'#caf3ff66':'#839bd866';c.fill()
    c.strokeStyle=reverse?'#41578c':'#efffff';c.lineWidth=1.2*unit;c.stroke()
    c.beginPath();c.moveTo(-L*.24,-L*.3);c.lineTo(L,0);c.lineTo(0,-L*.16)
    c.fillStyle='#ffffffa0';c.fill();c.restore()
   }
  }
  c.restore()
 }
}
