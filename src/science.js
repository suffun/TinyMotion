function eyeScene(){
  let gaze=1
  const tau=2*Math.PI, {sin,cos}=Math
  function paint(g,...colors){
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function disc(c,x,y,r,color){
    c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=color; c.fill()
  }
  function almond(c,r,h){
    c.beginPath(); c.moveTo(-r,0)
    c.bezierCurveTo(-r*.36,-h*1.34,r*.36,-h*1.34,r,0)
    c.bezierCurveTo(r*.36,h*1.34,-r*.36,h*1.34,-r,0)
    c.closePath()
  }
  function flare(c,x,y,r,color){
    c.beginPath(); c.moveTo(x,y-r)
    for(let i=0;i<4;i++){
      let a=i*tau/4
      c.quadraticCurveTo(x,y,x+r*cos(a),y+r*sin(a))
    }
    c.fillStyle=color; c.fill()
  }
  function iris(c,t,accent,dilation,tracking=0){
    const radial=(...colors)=>paint(c.createRadialGradient(0,0,0,0,0,36),...colors)
    disc(c,0,0,36,radial('#fffbd0','#ffb967',accent,'#423398','#080c2b'))
    const pupil=13+5*dilation+sin(t*1.6)
    c.save(); c.rotate(.16*sin(t*.76)+dilation*.46)
    for(let i=0;i<144;i++){
      c.rotate(tau/144)
      const end=29+4*sin(i*47)
      // The iris bunches into folds as the pupil expands.
      const fold=pupil+(end-pupil)*(.36+.13*sin(i*1.7))
      c.beginPath(); c.moveTo(pupil,0); c.lineTo(fold,sin(i*3)*(1+dilation));c.quadraticCurveTo((fold+end)/2,-sin(i*3)*2,end,0)
      c.strokeStyle=['#fff6cf99','#120c4577','#87fbff88','#16073966'][i%4]
      c.lineWidth=.5+.55*(1+sin(i*53)); c.stroke()
      if(i%6===0) disc(c,end,0,.8,'#fffce1')
    }
    c.restore()
    disc(c,0,0,pupil+1.4,'#ffd892')
    disc(c,0,0,pupil,paint(c.createRadialGradient(-4,-6,0,0,0,pupil),'#433877','#100e32','#04051b'))
    c.beginPath();c.arc(0,0,pupil+4,2.3+dilation,4.5+dilation)
    c.strokeStyle='#ffedaebd';c.lineWidth=1.2;c.stroke()
    flare(c,0,0,pupil*.75,'#fff4ce')
    // The cornea catches a fixed window as the iris moves underneath it.
    c.save();c.translate(-tracking*5,tracking*1.8);c.rotate(-tracking*.32)
    disc(c,-12,-14,5,'#ffffffed'); disc(c,-5,-19,2,'white')
    c.beginPath();c.arc(0,0,26,3.56,4.43);c.strokeStyle='#ffffff88';c.lineWidth=2.5;c.stroke()
    c.restore()
    c.beginPath(); c.arc(0,0,30,.45,1.38); c.lineWidth=2; c.strokeStyle='#cffbffba'; c.stroke()
  }
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle,gaze:pointer=0}){
    c.save(); c.rotate(angle*.48)
    const gold=paint(c.createLinearGradient(-48,-46,40,54),'#96552d','#fff6b9','#d28d42','#fff1ae','#a35a29')
    const pulse=sin(p*Math.PI), blink=Math.pow(Math.max(0,cos(t*.94+2)),180)
    if(!p)gaze=dark?-1:1
    const lid=gaze>0?.32:.22
    const snap=Math.exp(-(((p-lid)/(p<lid?.063:.124))**2))
    // Hold a fixation between short saccades, tracking against the swing.
    const scan=Math.tanh(5*sin(.91*t)+1.4*sin(2.73*t))
    const focus=gaze*(pull*.78+pulse*Math.cos(p*Math.PI*2))
    const h=40*(1-.94*blink)*(1-.52*pull+.12*pulse)*(1-.95*snap)
    // Machined iris collar with individual fasteners.
    for(let i=0;i<24;i++){
      const a=i*tau/24
      c.save();c.rotate(a);c.translate(49,0)
      c.fillStyle=gold;c.fillRect(0,-3,6,6)
      disc(c,3,0,1.5,'#252445');c.restore()
    }
    for(let i=0;i<32;i++){
      const a=tau*i/32, r=1/Math.hypot(cos(a)/78,sin(a)/46)
      const length=(i%2?13:26)+sin(3*t+i)*3+6*pull+7*pulse*cos(a*4-gaze*p*tau*2)
      c.save(); c.rotate(a); c.translate(r-5,0)
      // Each hinged sun ray folds against the rim, then springs upright.
      const hinge=pulse*sin(4*Math.PI*p-.85*cos(2*a))
      c.rotate(gaze*(.66*pull+.93*snap+.54*hinge))
      c.beginPath(); c.moveTo(0,-3); c.lineTo(length*.6,-1.7); c.lineTo(length,0)
      c.lineTo(length*.6,1.7); c.lineTo(0,3); c.closePath()
      c.fillStyle=dark?'#ffdb8b':'#b67939'; c.fill()
      if(i%2===0) disc(c,length+4,0,2,dark?'#ffedc1':'#92512e')
      c.restore()
    }
    almond(c,89,51); c.fillStyle=gold; c.fill()
    almond(c,84,47); c.fillStyle='#10112e'; c.fill()
    almond(c,78,h); c.strokeStyle=gold; c.lineWidth=3; c.stroke()
    c.save(); c.clip()
    c.fillStyle=paint(c.createLinearGradient(0,-h,0,h),'#625580','#eee2ee','#fffbea','#b7b2d6')
    c.fillRect(-80,-50,160,100)
    const look=((1-Math.abs(pointer))*9*scan+18*pointer-8*lag)*(1-pulse)+focus*16+angle*13
    c.translate(look,3*cos(1.4*t)-3*scan+pull*7)
    c.scale(1-.11*Math.min(1,Math.abs(look)/20),1)
    c.rotate(focus*.45)
    const spring=pulse*sin(5*Math.PI*p)
    c.translate(0,-8*gaze*spring)
    c.rotate(gaze*spring*.7)
    iris(c,t,accent,pull+pulse*.6+.24*(1-scan*scan)+gaze*.44*pulse,look/20)
    c.restore()
    for(let i=0;i<density*18;i++){
      let a=tau*i/18+.06*t
      flare(c,86*cos(a),65*sin(a),2+1.6*sin(i+t*2),dark?'#fff6cf':'#9b6436')
    }
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density}){
    const R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y)), wave=sin(Math.PI*p)
    // On return the rays close into the pupil before the lids meet.
    const aperture=dark?p:(1-p)**2
    const radius=R*(.04+(dark?1.35*p*p:.42*aperture)), ink=dark?'#ffdc94':'#824126'
    c.save(); c.translate(x,y); c.globalAlpha*=Math.min(1,wave*4)
    c.fillStyle=paint(c.createRadialGradient(0,0,0,0,0,radius*1.8),'#090826','#251645ea',accent,'#6246be00')
    c.fillRect(-x,-y,w,h)
    c.save(); c.rotate((dark?1:-1)*p*1.2)
    const rays=density<.5?48:96
    for(let i=0;i<rays;i++){
      c.rotate(tau/rays)
      let end=radius*(i%4===0?2.6:1.4+.5*sin(i*77))
      c.beginPath(); c.moveTo(radius*.64,-radius*.024); c.lineTo(end,0); c.lineTo(radius*.64,radius*.024)
      c.fillStyle=i%2?'#fff6b855':'#fff5ce25'; c.fill()
      if(i%4===0) flare(c,radius*1.22,0,radius*.064,'#fff2b6')
    }
    c.restore()
    for(let j=0;j<3;j++){
      c.beginPath(); c.arc(0,0,radius*(1+j*.09),0,tau)
      c.lineWidth=j===1?3:1; c.strokeStyle=ink; c.stroke()
    }
    // Scissor blades sweep around the opening without covering the pupil.
    c.save();c.rotate((dark?1:-1)*wave*1.3)
    for(let i=0;i<12;i++){
      c.rotate(tau/12)
      c.beginPath();c.moveTo(radius*.92,0)
      c.quadraticCurveTo(radius*1.32,radius*.14,radius*(1.1+.46*wave),radius*.82)
      c.lineTo(radius*.88,radius*.24)
      c.closePath();c.fillStyle=i%2?'#ffcc765c':'#fffbdc88';c.fill()
    }
    c.restore()
    c.save(); c.scale(radius/40,radius/40)
    almond(c,68,38*Math.min(1,wave*2.6)); c.strokeStyle='#ffe4a5'; c.lineWidth=1; c.stroke()
    c.clip(); c.fillStyle='#fff3d9'; c.fillRect(-70,-40,140,80)
    iris(c,aperture*9,accent,aperture*1.7); c.restore()
    const open=Math.max(0,Math.min(1,(p-.21)/.4))
    c.save();c.globalAlpha*=.18;disc(c,0,0,radius*.32+R*open**2,dark?'#060814':'#fffbed');c.restore()
    for(let i=0;i<130*density;i++){
      const a=i*2.4+aperture*.8, r=R*((i*.618)%1)*aperture
      flare(c,r*cos(a),r*sin(a),wave*(3+4*(1+sin(i*12))),i%3?'#fff7ce':accent)
    }
    c.restore()
  }
  return {draw,burst}
}

function galaxyScene(){
  let turn=1
  const {sin,cos,pow}=Math, tau=2*Math.PI
  let seed=771
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const stars=Array.from({length:2650},(_,i)=>{
    const r=pow(rand(),.78)
    return {r,a:i%3*tau/3+5.6*Math.sqrt(r)+(rand()+rand()-1)*(.58+1.2*r),
      z:(rand()+rand()-1)*(11-6*r),s:.23+pow(rand(),4)*1.28,f:rand()}
  })
  function dot(c,x,y,r,color){
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,tau); c.fill()
  }
  function glow(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color); g.addColorStop(1,'rgba(0,0,0,0)')
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2)
  }
  function glint(c,x,y,r){
    glow(c,x,y,r*2,'#cfeaff')
    c.beginPath(); c.moveTo(x,y-r*1.5)
    for(const [u,v] of [[1,0],[0,1.5],[-1,0],[0,-1.5]]) c.quadraticCurveTo(x,y,x+r*u,y+r*v)
    c.fillStyle='#fffff3'; c.fill()
  }
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle,gaze=0}){
    if(!p)turn=dark?-1:1
    const wave=sin(p*Math.PI), torque=turn*(pull*1.3+wave*1.9)
    const spin=t*.21+turn*p*tau+.18*gaze, squash=.62+.09*gaze+.05*sin(t*.8)-pull*.18+wave*.18
    // Wind the inner arms faster, keeping dust and stars on the same curve.
    const shear=2.6*torque+.86*sin(t*.69)-lag
    const twist=r=>spin+shear*(1-r)**2
    // A compression wave runs through both the luminous gas and its stars.
    const orbitRadius=r=>79*r*(1+.24*wave*sin(8*r-turn*p*tau*1.5))
    c.save(); c.rotate(-.39+angle*.65+.06*sin(t*.63))
    const shell=c.createRadialGradient(-25,-28,8,0,0,84)
    shell.addColorStop(0,'#c4cfff44');shell.addColorStop(.8,'#433fa12b')
    shell.addColorStop(.97,'#46387877');shell.addColorStop(1,'#ffffffcc')
    dot(c,0,0,84,shell)
    c.save(); c.scale(1,squash)
    glow(c,0,0,102,dark?'#664ffb':'#281462')
    const disk=c.createRadialGradient(0,0,0,0,0,85)
    ;['#fce3fc','#7836bc','#29144f','#0b1236','#28195000'].forEach((v,i)=>disk.addColorStop(i/4,v))
    dot(c,0,0,85,disk)
    c.globalCompositeOperation='screen'
    for(let j=0;j<3;j++){
      for(let k=0;k<38;k++){
        const u=k/38,a=j*tau/3+5.6*Math.sqrt(u)+twist(u)
        c.globalAlpha=.26*(1-u*.72)
        const d=orbitRadius(u)
        glow(c,d*cos(a),d*sin(a),9+9*u,j===0?accent:j===1?'#547aff':'#f256bd')
      }
    }
    c.restore()
    const palette=['#fff6dc','#93deff','#ffd1fc',accent,'#aca1ff']
    for(let i=0;i<Math.min(stars.length,450+1200*density);i++){
      const {r,a,z,s,f}=stars[i], theta=a+twist(r)
      const d=orbitRadius(r),x=d*cos(theta),y=d*sin(theta)*squash+z
      c.globalAlpha=.64+.34*sin(t*2+f*32)
      if(i%7===0 && Math.abs(torque)>.1){
        c.strokeStyle=palette[i%5];c.lineWidth=s
        c.beginPath();c.moveTo(x,y);c.lineTo(x+(y-z)*torque*.17,y-x*squash*torque*.17);c.stroke()
      }else dot(c,x,y,s,palette[i%5])
    }
    c.globalAlpha=1
    glow(c,0,0,32,'#ffae63'); glow(c,0,0,19,'#fff4bc'); glint(c,0,0,10+2*sin(2.7*t)+6*wave)
    // A close binary casts two short wakes across the plane of the disk.
    c.save();c.scale(1,squash)
    const binary=t*1.37+turn*p*tau*2-.82*lag
    for(let i=0;i<2;i++){
      const a=binary+i*Math.PI,r=(i?21:15)+5*wave
      c.beginPath();c.arc(0,0,r,a-.96,a)
      c.lineWidth=1.3;c.strokeStyle=i?'#ffdc9277':'#9efaff99';c.stroke()
      dot(c,r*cos(a),r*sin(a),i?2.3:3.2,i?'#ffcb82':'#edffff')
    }
    c.restore()
    for(let j=0;j<2;j++){
      c.save(); c.rotate((j?1.06:-.34)+(j?1:-1)*turn*(.36*pull+.68*wave*sin(p*tau)))
      const rx=j?74:98, ry=j?49:41
      const mean=t*(j?-.49:.34)+j*3+turn*p*tau+(j?-1:1)*torque*.8
      const a=mean+.19*sin(mean)-lag*(j?.18:.41)
      c.beginPath(); c.ellipse(0,0,rx,ry,0,0,Math.PI)
      c.strokeStyle=dark?'#ffe1afae':'#b48a65'; c.lineWidth=1; c.stroke()
      c.beginPath(); c.ellipse(0,0,rx,ry,0,Math.PI,tau)
      c.strokeStyle=dark?'#ffe1af45':'#b48a6566'; c.stroke()
      if(wave>.01){
        c.save();c.lineCap='round'
        for(let k=0;k<8;k++){
          const head=a-turn*k*.16
          c.beginPath();c.ellipse(0,0,rx,ry,0,head-turn*.17,head,turn<0)
          c.globalAlpha=wave*(8-k)*.1;c.lineWidth=6-k*.65
          c.strokeStyle=j?'#ffd694':'#a1eeff';c.stroke()
        }
        c.restore()
      }
      const x=rx*cos(a),y=ry*sin(a),r=(j?7:10)*(1+.18*sin(a))
      const g=c.createRadialGradient(x-r*.4,y-r*.5,0,x,y,r)
      ;['#fffae6',j?'#ffa772':accent,'#211246','#9588ef'].forEach((v,i)=>g.addColorStop([0,.42,.89,1][i],v))
      if(j){
        c.beginPath();c.ellipse(x,y,r*1.72,r*.42,-.45,Math.PI+.32,tau-.32)
        c.strokeStyle='#ad85c8';c.lineWidth=1.2;c.stroke()
      }
      dot(c,x,y,r,g)
      if(j){
        c.beginPath();c.ellipse(x,y,r*1.72,r*.42,-.45,-.32,Math.PI+.32)
        c.strokeStyle='#ffebc6';c.lineWidth=1.2;c.stroke()
      }
      c.restore()
    }
    c.beginPath();c.arc(0,0,82,0,tau);c.strokeStyle=dark?'#b4bbffab':'#433d7b99';c.lineWidth=1.2;c.stroke()
    c.beginPath();c.arc(0,0,77,3.58,4.31);c.lineWidth=4;c.strokeStyle='#ffffffcb';c.lineCap='round';c.stroke()
    c.beginPath();c.arc(0,0,78,.37,1.42);c.lineWidth=2;c.strokeStyle='#e7f7ffe0';c.stroke()
    for(let i=0;i<7;i++) glint(c,83*cos(i*2.4),54*sin(i*2.4),3+1.7*sin(t*2+i))
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density}){
    const R=Math.hypot(w,h), wave=sin(p*Math.PI), flow=dark?1:-1
    const travel=dark?p:(1-p)**3
    c.save(); c.translate(x+(w*.5-x)*travel,y+(h*.5-y)*travel)
    c.rotate(-.4+flow*p*.64); c.globalAlpha*=Math.min(1,5*wave)
    const alpha=c.globalAlpha
    glow(c,0,0,R*wave+.01,dark?'#120c39':'#574294')
    const colors=['#ffbcee',accent,'#95dcff','#fff5d1']
    for(let arm=0;arm<3;arm++){
      c.beginPath()
      for(let k=0;k<=48;k++){
        const u=k/48,a=arm*tau/3+flow*(5*p-3*u)
        const d=R*(.045+.66*travel)*u
        c.lineTo(d*cos(a),d*sin(a)*(.53+p*.45))
      }
      c.strokeStyle=colors[arm];c.globalAlpha=alpha*.28;c.lineWidth=2+wave*4;c.stroke()
    }
    for(let i=0;i<Math.min(stars.length,580+2050*density);i++){
      const {a,r,s,f,z}=stars[i], u=dark?(r+p*p*1.32)%1:r
      const d=R*u*u*(dark?.42+.78*p:.82*travel+.014)
      const theta=a+flow*(4*p+1.8*u+wave*(1-u)*2.6)
      const X=d*cos(theta), Y=d*sin(theta)*(.53+p*.45)+z*wave*3
      c.globalAlpha=alpha*Math.min(1,(1-u)*7,u*8)
      if(i%14===0) glow(c,X,Y,8+d*.08,colors[i%3])
      if(f>.94) glint(c,X,Y,2+u*7)
      else {
        c.strokeStyle=colors[i%4]; c.lineWidth=s*(.45+u*2)
        c.beginPath(); c.moveTo(X,Y)
        const tail=dark?1-.22*p:1+.38*wave
        c.lineTo(X*tail+flow*Y*.06*wave,Y*tail-flow*X*.06*wave); c.stroke()
      }
    }
    c.globalAlpha=alpha
    glow(c,0,0,1+R*.24*wave,'#ffbe91'); glint(c,0,0,4+R*.06*wave**5)
    c.restore()
  }
  return {draw,burst}
}

function magneticScene(){
  let polarity=1
  const {sin,cos,PI}=Math
  function metal(c,x,y,u,v,colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function orb(c,r,accent){
    const halo=c.createRadialGradient(0,0,0,0,0,2*r)
    halo.addColorStop(0,accent); halo.addColorStop(1,'rgba(0,0,0,0)')
    c.fillStyle=halo; c.fillRect(-2*r,-2*r,4*r,4*r)
    const g=c.createRadialGradient(-.33*r,-.44*r,0,0,0,r)
    ;['white','#c6faff',accent,'#111b39','#060d20','#98faff'].forEach((v,i)=>g.addColorStop([0,.17,.38,.68,.91,1][i],v))
    c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,2*PI); c.fill()
    c.beginPath(); c.arc(0,0,r*.76,.42,1.72)
    c.lineWidth=r*.08; c.strokeStyle=accent; c.stroke()
  }
  // Cubic field lines with a moving bead evaluated on the same curve.
  function flux(c,gap,width,height,phase,color,weight){
    c.beginPath(); c.moveTo(-gap,0)
    c.bezierCurveTo(-width,height,width,height,gap,0)
    c.lineWidth=weight; c.strokeStyle=color; c.stroke()
    const u=phase-Math.floor(phase), v=1-u
    const x=gap*(u**3-v**3)+3*width*u*v*(u-v),y=3*height*u*v
    c.beginPath(); c.arc(x,y,weight*1.9,0,PI*2); c.fillStyle=color; c.fill()
  }
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle}){
    if(!p)polarity=dark?-1:1
    const pulse=sin(p*PI), charge=Math.min(1,pull+pulse)
    const snap=pulse*sin(p*PI*3)
    const shift=pull*10+8*pulse+7*snap+6*pulse*sin(PI*p*5)+1.6*sin(t*1.8)
    const drift=polarity*(pull*8+snap*6)+angle*4-6*lag
    const induction=4*sin(t*2.4)+lag*8
    const coreX=drift+2*sin(t*2.4),coreY=3*cos(t*2)+induction*.45
    const recoil=polarity*5*sin(PI*p*6)*pulse*(1-p)
    c.save(); c.rotate(-.22+angle*.7+.04*sin(t))
    // The two yokes rock about the trapped core as the field reverses.
    c.rotate(polarity*(.24*pull+.52*pulse*sin(PI*p*3)))
    const field=metal(c,-67,0,67,0,['#ff594c',dark?'#cafcff':'#60809a','#358bff'])
    for(const side of [-1,1]){
      for(let i=0;i<3+4*density;i++){
        c.globalAlpha=.78-i*.066
        flux(c,32+shift,69+i*13,side*(39+i*11)+induction*cos(i*.54),t*.32+polarity*(p*3+pull*.85)+i*.23,field,1.2)
      }
    }
    c.globalAlpha=1
    for(const side of [-1,1]){
      c.save(); c.scale(side,1); c.translate(shift,0)
      const shell=metal(c,0,-53,0,53,side<0?
        ['#60101e','#ff6456','#ffb49b','#ff4135','#c41328','#710e27','#fd7063']:
        ['#101957','#3889ff','#a4eaff','#227bff','#1c41ad','#10174c','#509aff'])
      const steel=metal(c,0,-24,0,24,['#253145','#eefbff','#7a92ad','#36465c','#becddd','#152135'])
      // A beveled C-shaped magnetic yoke and a machined pole shoe.
      c.lineCap='round'
      for(const [width,color,offset] of [[30,'#101727',3],[28,shell,0],[1.8,'#ffffff80',-9]]){
        c.beginPath(); c.arc(25,offset,54,-.87,.87)
        c.lineWidth=width; c.strokeStyle=color; c.stroke()
      }
      c.beginPath(); c.roundRect(34,-19,41,38,7); c.fillStyle=steel; c.fill()
      for(let j=0;j<5;j++){
        c.beginPath(); c.roundRect(43+j*5,-20,4,40,2)
        c.fillStyle=metal(c,0,-20,0,20,['#46202b','#ffdfad','#c27541','#703833','#efaf6d']); c.fill()
      }
      // A traveling glint traces the current through the copper windings.
      const sweep=(t*.54+polarity*(p*2+pull*.5))%1
      for(let j=0;j<5;j++){
        c.fillStyle='#fffade';c.globalAlpha=(.3+.6*charge)*(.5+.5*cos(2*PI*(sweep-j/5)))**5
        c.fillRect(43+j*5,-15,3,9)
      }
      c.globalAlpha=1
      c.beginPath(); c.roundRect(27,-24,14,48,4); c.fillStyle=steel; c.fill()
      c.fillStyle=side<0?'#ff6c54':'#7ddfff'; c.fillRect(27,-17,2,34)
      for(let j=-3;j<=3;j++){
        c.fillStyle='#15233f';c.fillRect(32,j*5-1,6,2)
        c.fillStyle=Math.abs(j)<=charge*3?'#fffada':'#93acc8';c.fillRect(32,j*5-1,5,1)
      }
      // Filings align into chains at the pole edges.
      c.beginPath()
      for(let k=-3;k<=3;k++){
        const y=k*6, len=3+charge*(6+3*cos(k*4+t*2))
        c.moveTo(26,y);c.lineTo(26-len,y+k*len*.15)
      }
      c.strokeStyle=side<0?'#ff8967':'#7cdfff';c.lineWidth=1+charge;c.stroke()
      if(charge>.03){
        c.save();c.globalAlpha*=charge
        c.strokeStyle=side<0?'#ff946f':'#87faff';c.lineWidth=1.6
        c.beginPath();c.moveTo(27,0)
        for(let j=1;j<=9;j++){
          const u=j/9
          c.lineTo(27+(side*coreX-shift-27)*u,coreY*u+7*sin(j*47+t*17)*sin(u*PI))
        }
        c.stroke();c.restore()
      }
      for(const sign of [-1,1]){
        c.beginPath(); c.arc(60,sign*41,7,0,2*PI)
        c.fillStyle='#151e35'; c.fill(); c.lineWidth=1; c.strokeStyle='#ffffffaa'; c.stroke()
        c.fillStyle='white'; c.fillRect(56,sign*41-1,8,2)
        if(side<0) c.fillRect(59,sign*41-4,2,8)
      }
      c.restore()
    }
    c.translate(coreX,coreY);c.rotate(recoil*.12-.38*lag+polarity*(pull*.52+p*PI))
    if(dark)c.rotate(Math.PI/4)
    if(dark){c.beginPath();c.roundRect(-17,-17,34,34,5);c.strokeStyle=accent;c.lineWidth=3;c.stroke()}
    orb(c,(dark?14:19)+pull*4+pulse*3,accent)
    for(let i=0;i<2;i++){
      c.rotate(PI)
      c.beginPath();c.arc(0,0,10+charge*4,-.96,.96)
      c.lineWidth=2.6;c.strokeStyle=i?'#ff8465':'#99faff';c.stroke()
    }
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density}){
    const R=Math.hypot(w,h), wave=sin(PI*p), spread=R*(.025+(dark?p**1.7*.88:.36*(1-p)**3))
    c.save(); c.translate(x+(w/2-x)*wave,y+(h/2-y)*wave); c.rotate(-.22+.35*wave)
    c.globalAlpha*=Math.min(1,wave*5)
    const alpha=c.globalAlpha, field=metal(c,-spread,0,spread,0,['#ff5148','#ffbd89',accent,'#58ceff','#246fff'])
    for(const side of [-1,1]){
      for(let i=0;i<12+24*density;i++){
        const k=i/(12+24*density)
        c.globalAlpha=alpha*(.28+.5*cos(i*.77-p*9)**2)
        flux(c,spread,spread*(1+3*k),side*(.12+2.9*k)*spread,(dark?1:-1)*p*1.8+i*.618,field,i%6===0?2.6:1)
      }
      c.globalAlpha=alpha
      c.save();c.translate(side*spread,0)
      for(let j=0;j<3;j++){
        const u=Math.max(0,Math.min(1,((dark?p:1-p)-.095*j)*1.55))
        if(!u||u===1)continue
        c.globalAlpha=alpha*sin(PI*u)**2
        c.beginPath();c.arc(0,0,10+R*.23*u*u,0,2*PI)
        c.strokeStyle=side<0?'#ff835d':'#59dfff';c.lineWidth=4-3*u;c.stroke()
      }
      c.restore()
      c.save(); c.translate(side*spread,0); orb(c,10+R*.045*wave,side<0?'#ff5245':'#2687ff'); c.restore()
    }
    // Iron filings follow the local direction of a pair of opposite poles.
    c.strokeStyle=dark?'#d4faff':'#14274b'; c.lineCap='round'
    for(let i=0;i<1200*density;i++){
      const a=i*2.4+(dark?1:-1)*p*6.28
      const target=dark?1/Math.max(Math.abs(cos(a)),Math.abs(sin(a))):1
      const r=R*Math.sqrt((i*.75487766)%1)*(dark?.46*wave**2+.065*target*p:.5*(1-p)**2+.023)
      const X=r*cos(a), Y=r*sin(a), l=X+spread, b=X-spread
      const L=(l*l+Y*Y+1)**-1.5, B=(b*b+Y*Y+1)**-1.5
      const theta=Math.atan2(Y*(L-B),l*L-b*B)
      const s=(3+6*wave)*(dark?1:-1)
      c.globalAlpha=alpha*(.35+.3*sin(i*7+p*9)); c.lineWidth=1+i%3*.5
      c.beginPath(); c.moveTo(X,Y); c.lineTo(X+s*cos(theta),Y+s*sin(theta)); c.stroke()
    }
    c.restore()
  }
  return {draw,burst}
}

function dnaScene(){
  let direction=1
  const {sin,cos,PI}=Math
  function pearl(c,x,y,r,color,back){
    const g=c.createRadialGradient(x-r*.36,y-r*.42,0,x,y,r)
    g.addColorStop(0,back?'#b7c3ed':'#ffffff')
    g.addColorStop(.29,color); g.addColorStop(.75,back?'#262458':'#35295e')
    g.addColorStop(.94,color); g.addColorStop(1,'#201746')
    c.beginPath(); c.arc(x,y,r,0,2*PI); c.fillStyle=g; c.fill()
  }
  function helix(c,start,end,width,pitch,phase,accent,dark,split,front=0,bend=0){
    // The fork travels along the backbone. Each pair opens in sequence.
    const opening=y=>split*Math.exp(-(((y-front)/(pitch*.51))**2))
    const colors=[accent,dark?'#bc8aff':'#ff7969'], bases=['#ffd569','#89baff','#ff97bc','#59e3bc']
    const step=pitch/16, size=Math.min(width*.205,step*1.3)
    // Cache both endpoints of each rung for the depth pass and base pairs.
    const rows=[]
    for(let i=start;i<=end+1;i++){
      const y=i*step,gap=opening(y)
      const twist=y*2*PI/pitch+phase+.24*sin(phase-y*.048)
      const axis=bend*(y/pitch+.625)**2+3*sin(phase*2-y*.056)
      const unwind=gap/(width+gap)
      const theta=twist+unwind*1.35*sin((y-front)*PI/pitch)
      const dx=width*cos(theta)*(1-unwind)-gap,z=sin(theta)
      rows.push([{x:axis+dx,y,z,r:size*(1+.24*z)},{x:axis-dx,y,z:-z,r:size*(1-.24*z)}])
    }
    // Layer links by depth so the crossing changes sides as the molecule turns.
    const segments=[]
    for(let i=start;i<=end;i++){
      for(let side=0;side<2;side++){
        const a=rows[i-start][side], b=rows[i-start+1][side]
        segments.push({a,b,side,last:i===end,z:(a.z+b.z)/2})
      }
    }
    segments.sort((a,b)=>a.z-b.z)
    c.lineCap='round'
    function strand(front){
      for(const {a,b,side,last,z} of segments){
        if((z>=0)!==front) continue
        if(!last){
          const dx=b.x-a.x,dy=b.y-a.y,scale=a.r*.83/Math.hypot(dx,dy)
          const g=c.createLinearGradient(a.x-dy*scale,a.y+dx*scale,a.x+dy*scale,a.y-dx*scale)
          g.addColorStop(0,'#251946'); g.addColorStop(.38,colors[side])
          g.addColorStop(.62,front?'#fff7ff':'#afadc9'); g.addColorStop(1,colors[side])
          c.beginPath(); c.moveTo(a.x,a.y); c.lineTo(b.x,b.y)
          c.strokeStyle=g; c.lineWidth=a.r*1.65; c.stroke()
        }
        pearl(c,a.x,a.y,a.r,colors[side],!front)
      }
    }
    strand(false)
    for(let i=start;i<=end;i++){
      const [a,b]=rows[i-start],y=a.y,mid=(a.x+b.x)/2
      if(Math.abs(a.x-b.x)<size) continue
      const k=(i%4+4)%4, gap=opening(y)
      for(const [j,node] of [a,b].entries()){
        const r=size*.44
        const g=c.createLinearGradient(0,y-r,0,y+r)
        g.addColorStop(0,'#fff7ea'); g.addColorStop(.38,bases[j?3-k:k]); g.addColorStop(1,'#473358')
        const tip=mid+(node.x-mid)*gap/(width+gap)
        // Unpaired bases pivot away from the fork.
        const lift=(j?1:-1)*r*2.8*gap/(size+gap)
        const hinge=node.x+(tip-node.x)*.53
        c.beginPath(); c.moveTo(node.x,y); c.lineTo(hinge,y); c.lineTo(tip,y+lift)
        c.strokeStyle=g; c.lineWidth=r*2; c.stroke()
        if(gap>size*.35)pearl(c,tip,y+lift,r*1.16,bases[j?3-k:k],false)
      }
      if(gap<=size*.35) pearl(c,mid,y,size*.4,dark?'#f6edff':'#c6bcea',false)
    }
    strand(true)
    // A pair of half rings follows the active fork at either scale.
    if(split>1){
      c.save();c.globalAlpha*=Math.min(1,split/width)*Math.min(1,Math.max(0,(end*step-Math.abs(front))/step))
      c.translate(bend*(front/pitch+.625)**2+3*sin(phase*2-front*.056),front)
      for(let j=0;j<2;j++){
        c.rotate(PI);c.beginPath()
        c.ellipse(0,0,width+split*.8,size*1.65,0,.13,PI-.13)
        c.strokeStyle=j?'#ffcf76':'#80efff';c.lineWidth=size*.42;c.stroke()
      }
      c.restore()
    }
  }
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle,force=.5}){
    if(!p)direction=dark?-1:1
    const pulse=sin(PI*p), phase=.84*t+direction*(pull*1.2+p*2*PI)
    const fork=direction*(p?Math.min(76,(p-.46)*190):(pull-.65)*90)
    c.save(); c.rotate(.46+angle*.55+.055*sin(t*.8))
    for(let i=0;i<24*density;i++){
      const a=i*2.4+t*.37
      const capture=pulse**2*(.5+.5*cos(i*2.4-direction*p*PI*4))
      c.globalAlpha=.52+.28*cos(i+2*t)
      pearl(c,cos(a)*(49-37*capture),55*sin(a*1.07+i)*(1-capture)+fork*capture,1.6+.65*cos(i),i%2?accent:'#ff9268',false)
    }
    c.globalAlpha=1
    helix(c,-10,10,32-3*pull,104+4*pull,phase,accent,dark,20*pull+(17+20*force)*pulse,fork,-10*lag+direction*11*pulse*sin(PI*p*4))
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density,force=.5}){
    const wave=sin(PI*p), R=Math.hypot(w,h), scale=24+Math.min(46,R*.055)*wave
    const travel=dark?Math.min(1,p*2):(1-p)**2
    c.save(); c.translate(x+(w*.5-x)*travel,y+(h*.5-y)*travel)
    c.rotate(1.08+.52*p)
    c.globalAlpha*=.42*Math.min(1,wave*5)
    const alpha=c.globalAlpha
    for(let i=0;i<62*density;i++){
      const a=i*2.4+(dark?p:-p)*1.7,r=R*((i*.618)%1)*(dark?wave:travel)
      const X=r*cos(a),Y=r*sin(a)
      c.globalAlpha=alpha*(.15+.42*cos(i)**2)
      const s=2+7*wave*(.5+.5*sin(i*12))
      c.beginPath(); c.moveTo(X,Y); c.lineTo(X+s*2*cos(a),Y+s*2*sin(a))
      c.lineWidth=s*.45; c.strokeStyle=dark?'#b4dfff':'#664787'; c.stroke()
      pearl(c,X,Y,s,i%2?accent:'#ff8979',false)
      pearl(c,X+s*2*cos(a),Y+s*2*sin(a),s*.58,'#ffdb77',false)
    }
    c.globalAlpha=alpha
    const n=Math.min(Math.ceil(28+68*density),Math.ceil(Math.min(R*.9,75+R*travel)/(scale*.24)))
    const split=Math.min(320,R*.32)*(.48+.52*force)*(dark?wave**4:wave*travel*2)
    helix(c,-n,n,scale,scale*3.84,(dark?1:-1)*p*PI*3,accent,dark,split,(dark?1:-1)*(p-.5)*R*1.6)
    c.restore()
  }
  return {draw,burst}
}
