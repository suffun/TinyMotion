function dragonScene(){
  const {sin,cos,PI}=Math, tau=2*PI
  const paths=new Map()
  function paint(c,path,fill,stroke,width=1){
    if(typeof path==='string'){
      if(!paths.has(path)) paths.set(path,new Path2D(path))
      path=paths.get(path)
    }
    if(fill){ c.fillStyle=fill; c.fill(path) }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path) }
  }
  function oval(c,x,y,a,b,fill,stroke,width,tilt=0){
    const path=new Path2D()
    path.ellipse(x,y,a,b,tilt,0,tau)
    paint(c,path,fill,stroke,width)
  }
  function shade(c,x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function clamp(v){ return Math.max(0,Math.min(1,v)) }
  function noise(i){ const v=sin(83.17*i+4)*13875; return v-Math.floor(v) }

  let inhale=false
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle,force=.5,opt}){
    if(!p)inhale=dark
    // A slow inhale lifts the sail, then the ear and tail follow the exhale.
    const breath=.85*sin(t*2)+.15*sin(t*4-.65), sigh=Math.max(0,cos(t*.94+1))**6
    const wake=clamp(pull+.23*Math.max(0,cos(t*1.5+2))**28+sin(PI*clamp(p*1.3))**2)
    const thrust=(inhale?-1:1)*sin(PI*clamp(p/.56))**2*(.55+.55*force)
    const stroke=v=>sin(tau*v)*sin(PI*v)**2
    const flap=stroke(clamp(p/.69))*(.72+.42*force)
    const sweep=stroke(clamp((p-.12)/.88))
    const flick=Math.tanh(angle*3)-.55*lag+sin(p*tau*2)*sin(PI*p)
    const ink='#112637', gold=shade(c,-35,-46,-26,-18,'#fff5bb','#eab667','#87452b')
    c.save()
    c.lineJoin=c.lineCap='round'
    c.rotate(angle*.36)
    c.translate(0,-2+breath*1.3)
    oval(c,0,-44,7,10,null,ink,5)
    oval(c,0,-44,7,10,null,'#ffc976',2)
    // Overlapping jade plates catch the light in staggered rows.
    function plates(x,y,cols,rows,tilt){
      c.save();c.translate(x,y);c.rotate(tilt)
      const enamel=shade(c,-2,-2,1,4,'#021f3740','#11615755','#e2ffd999')
      for(let j=rows-1;j>=0;j--)for(let i=0;i<cols;i++){
        c.save();c.translate(i*6+(j%2)*3,j*4)
        c.globalAlpha=.45+.23*cos(i*.7+j*.34+angle*7+breath*.5)
        paint(c,'M-3 0 Q-3 3 0 4 Q3 3 3 0',enamel,'#09384a',.7)
        paint(c,'M-2 1 Q-2 2 0 3',null,'#ecffda',.72)
        c.restore()
      }
      c.restore()
    }
    // Coiled spine and plated belly
    paint(c,'M-23 -22 Q-15 -44 -19 -52 Q-6 -50 -3 -39 Q8 -47 6 -60 Q24 -51 23 -38 Q39 -40 42 -49 Q49 -36 42 -24 L60 -30 L54 -8Z',gold,ink,2)
    paint(c,'M-47 18 C-58 -39 17 -61 48 -22 C79 13 53 59 9 57 Q-35 56 -47 18Z',shade(c,0,-40,18,57,'#b3ffe0',accent,'#14595c',ink),ink,2.6)
    oval(c,2,26,40,25,shade(c,0,6,0,51,'#a85b35','#ffda89','#b56739'),ink,2)
    for(let i=0;i<5;i++){
      c.save(); c.translate(-15+i*9,0)
      paint(c,'M0 10 Q-6 25 4 44',null,'#76352788',1.6); c.restore()
    }
    // The raised sail casts a softer, more distant shadow as it opens.
    c.save();c.translate(20+6*wake,4+6*wake);c.rotate(-.48)
    c.scale(1,.55)
    const shadow=c.createRadialGradient(0,0,2,0,0,35)
    shadow.addColorStop(0,'#081733ae');shadow.addColorStop(1,'#08173300')
    c.globalAlpha*=1-.58*wake
    oval(c,0,0,35,35,shadow);c.restore()
    // Folded sail lifts at the shoulder
    c.save(); c.translate(8,7); c.rotate(-.58*wake-.43*flap+.055*breath-.19*sigh+.17*flick); c.scale(1+.42*wake,1+.3*wake)
    paint(c,'M-6 1 Q-5 -45 33 -57 Q27 -49 28 -40 Q60 -39 69 -1 Q54 -11 48 5 Q36 -3 30 12 Q16 3 6 16Z',shade(c,15,-43,30,12,'#712f45','#e25842','#ffba59'),ink,2.5)
    c.save()
    c.clip(paths.get('M-6 1 Q-5 -45 33 -57 Q27 -49 28 -40 Q60 -39 69 -1 Q54 -11 48 5 Q36 -3 30 12 Q16 3 6 16Z'))
    // Tension stretches the translucent web between the opaque ribs.
    const bow=6*(1-wake)+2*breath+4*sigh+5*lag-4*thrust
    c.beginPath()
    for(let i=0;i<3;i++){
      const x=7+i*21,y=14-5*i
      c.moveTo(24,-31);c.quadraticCurveTo(x+6,-13,x,y)
      c.quadraticCurveTo(x+14,y-15-bow,x+21,y-5)
      c.quadraticCurveTo(x+18,-22,24,-31)
    }
    c.fillStyle=shade(c,24,-31,29,13,'#30092bbd','#9e2d3444','#ffec9377');c.fill()
    const sun=18+9*breath+20*wake
    c.fillStyle=shade(c,sun-23,0,sun+25,-9,'#440d3600','#ff833680','#fff49ead','#f6824200')
    c.fillRect(-7,-57,78,75)
    c.restore()
    paint(c,'M-5 2 Q-4 -45 33 -57 L27 -39 Q57 -36 69 -1 Q48 -31 24 -30 Q9 -18 5 14Z',shade(c,0,-53,20,4,'#cbffcb',accent,'#154757'),ink,2)
    paint(c,'M24 -31 Q43 -25 48 4 M24 -31 Q33 -14 30 11 M24 -31 Q14 -12 7 12',null,'#642838',3)
    for(let i=1;i<9;i+=opt?.quality?2:1){
      const u=i/9
      c.save();c.globalAlpha=.3
      c.beginPath();c.moveTo(24,-31);c.quadraticCurveTo(33+u*9,-19,30+16*u,10-u*10)
      c.strokeStyle='#ffe1aa';c.lineWidth=.48;c.stroke();c.restore()
    }
    paint(c,'M24 -32 Q43 -26 49 1 M24 -32 Q34 -14 31 8 M1 -12 Q5 -38 25 -49',null,'#ffd993',1.4)
    oval(c,25,-34,4,4,gold,ink,1)
    oval(c,24,-35,1.5,1.5,'#fff6c7')
    c.restore()
    // Tapering tail wraps across the foreground
    c.save();c.translate(53,-4);c.rotate(.035*breath+.09*flick-.06*wake+.18*sweep);c.translate(-53,4)
    paint(c,'M53 -4 C75 36 37 77 -18 58 C-37 51 -45 36 -65 46 Q-51 23 -22 37 C19 55 49 35 53 -4Z',shade(c,0,32,0,63,'#267375',accent,'#124854'),ink,2.3)
    c.save();c.translate(-48,39);c.rotate(.21*sin(t*2-.9)-.23*flick+.32*sigh+.52*sweep);c.translate(48,-39)
    paint(c,'M-44 38 Q-63 27 -77 46 L-66 43 L-69 55Z',shade(c,-60,33,-56,54,'#fff5ac','#d56a32'),ink,2)
    paint(c,'M-64 41 Q-54 36 -42 39 M-67 49 L-55 42',null,'#fff6ad',1.5)
    c.restore()
    plates(-19,45,4,2,.32);plates(4,51,4,2,-.12);plates(29,45,4,2,-.69)
    paint(c,'M-27 39 Q11 59 40 38',null,'#fff3bdcc',1.25)

    c.restore()
    for(const x of [-23,9]){
      oval(c,x,32,13,9,shade(c,x,23,x,42,accent,'#14545c'),ink,2)
      for(let i=-1;i<=1;i++) oval(c,x+i*6,38-Math.abs(i),2.3,4,'#ffe5a9',ink,1,.3)
    }
    c.save(); c.translate(-31+10*thrust-5*sweep,-1-10*wake-2*breath); c.rotate(.12*wake-.11*flick+.055*breath+.09*thrust)
    paint(c,'M-19 -15 Q-38 -29 -34 -46 Q-26 -32 -10 -32 L-3 -17 M8 -19 Q31 -28 32 -50 Q42 -21 16 -9',gold,ink,2)
    c.save();c.translate(12,-7)
    c.rotate(.25*sigh*sin(t*14)+.18*lag-.2*wake);c.translate(-12,7)
    paint(c,'M9 -11 Q26 -29 43 -18 Q34 -2 16 1',accent,ink,2)
    paint(c,'M18 -9 L36 -17 Q29 -7 18 -6','#833f3e')
    c.restore()
    paint(c,'M-23 4 C-35 -28 3 -41 17 -19 Q29 0 10 18 Q-1 27 -30 21 C-50 18 -48 3 -34 1Z',shade(c,-14,-29,-3,23,'#d5ffcd',accent,'#176165'),ink,2.4)
    plates(-16,-22,4,2,.04);plates(5,-13,2,3,-.4)
    paint(c,'M-43 13 Q-30 19 -9 11 Q-1 9 4 13 Q-14 31 -36 21Z','#702337',ink,1.6)
    c.save();c.translate(-5,13);c.rotate(-.24*wake-.065*sigh-.13*Math.abs(thrust));c.translate(5,-13)
    paint(c,'M-43 13 Q-30 19 -9 11 Q-1 9 4 13 Q-14 31 -36 21Z',gold,ink,1.6)
    c.restore()
    paint(c,'M-34 15 L-31 19 L-29 15 M-22 15 L-19 18 L-17 14','#fff9d1')
    paint(c,'M-30 -33 L-23 -29 M-27 -28 L-19 -24 M23 -29 L31 -25 M20 -25 L28 -21',null,'#88472499',1.2)
    paint(c,'M-24 -9 Q-12 -20 3 -14 M-39 6 Q-36 3 -32 5',null,'#d6ffda',2)
    oval(c,-34,8,3,2,ink)
    // The two barbels trail the muzzle, with more drag at the fine tips.
    for(const side of [-1,1]){
      const curl=sin(t*2.2+side)*4-12*lag-8*thrust
      const whisker=new Path2D()
      whisker.moveTo(-35,9)
      whisker.bezierCurveTo(-53,8,-49,-7+side*13,-59+curl*.36,-10+side*12)
      whisker.quadraticCurveTo(-70+curl,-13+side*13,-65+curl,-24+side*15+4*breath)
      paint(c,whisker,null,ink,2.3)
      paint(c,whisker,null,'#ffd992',1.15)
    }
    if(wake>.02){
      const iris=shade(c,-11,-3-8*wake,-11,-3+8*wake,'#963115','#ffb82e','#fff7ac')
      oval(c,-11,-3,9,8*wake,iris,ink,1.8)
      oval(c,-13+2*flick,-3,2,7*wake,ink)
      oval(c,-15+2*flick,-3-2*wake,1.5,1.5*wake,'white')
    }else paint(c,'M-21 -5 Q-13 4 -3 -5 L0 -6',null,ink,3)
    for(let i=0;i<3;i++) oval(c,3+i*4,3-i*3,1.4,1.2,'#ffda80')
    // A tapered flame starts at the muzzle before the larger jets fan out.
    if(p>0 && p<.59){
      const heat=sin(PI*p/.59)
      c.save();c.translate(-39,15+4*wake)
      const fire=c.createRadialGradient(0,0,0,0,0,39)
      fire.addColorStop(0,'#ffffbe');fire.addColorStop(.36,'#ff9c37b0');fire.addColorStop(1,'#ff541000')
      c.save();c.globalAlpha*=heat*(.8+.16*sin(p*89))
      oval(c,0,0,39,39,fire);c.restore()
      c.scale(heat*(.66+.56*force),heat*(.78+.32*force))
      // Phase travels from the jaw to the tips. Each tongue has its own curling edge.
      const samples=opt?.quality?14:28
      for(let j=0;j<4;j++){
        const length=[135,114,153,103][j], offset=[-25,18,-6,-3][j]
        const flame=new Path2D()
        for(const side of [-1,1])for(let k=0;k<=samples;k++){
          const u=side<0?k/samples:1-k/samples, wave=11*u+(inhale?38:-42)*p+j*1.9
          const center=u*(offset+9*sin(wave)+4*cos(wave*1.7))-12*u**3
          const width=(j===3?7:13)*sin(PI*u)**.72*(1+.24*cos(wave*2))*(inhale?.24+.6*u:1)
          flame.lineTo(-length*u,center+side*width)
        }
        const tip=['#fa431900','#ff713000','#ff981900','#fff79000'][j]
        paint(c,flame,shade(c,0,0,-length,0,'#fffde7',inhale?'#ff8061':j===3?'#fff9b7':'#ffb12f',tip))
      }
      for(let i=0;i<18*density;i++){
        const u=(noise(i)+2+(inhale?-3:3)*p)%1
        c.globalAlpha=heat*sin(PI*u)
        oval(c,-174*u,u*(66*noise(i+8)-33)-24*u*u,2+3*u,1,i%2?'#ff931f':'#fff396',null,1,u*.45)
      }
      c.restore()
    }
    c.restore()
    for(let i=0;i<density*5;i++){
      const q=(t*.42+i*.21)%1
      c.globalAlpha=(.38+.57*sigh)*sin(PI*q)
      oval(c,-68-q*13+3*sin(8*q+i),4-34*q-10*wake,1+q,2+q,dark?'#ffd18a':'#e37735')
    }
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density,force=.5,opt}){
    const alpha=c.globalAlpha, reach=Math.min(590,Math.hypot(w,h))*(.46+.5*force), heat=dark?'#ff6a24':'#d94824'
    c.save(); c.translate(x,y); c.lineCap='round'
    for(let i=0;i<3;i++){
      const u=clamp((p-.07*i)/.73),q=dark?u:1-u
      if(!u||u===1)continue
      const r=reach*(.09+.69*q*q)
      c.save();c.translate(-54*(1-q),-35*sin(PI*q))
      c.rotate(i*tau/3+3*q)
      c.globalAlpha=alpha*.68*sin(PI*u)
      c.beginPath();c.ellipse(0,0,r,.74*r,0,-.8,.64)
      c.strokeStyle=heat;c.lineWidth=1+5*(1-q);c.stroke()
      oval(c,r*cos(.64),.74*r*sin(.64),6,2.2,'#ffdf83',null,1,-.8)
      c.restore()
    }
    if(!dark){
      // Cooling filaments spiral into the mouth, fading to gold at ignition.
      for(let i=0;i<(opt?.quality?14:26)+50*density;i++){
        const q=clamp((p-.22*noise(i))/.67)
        if(!q||q===1)continue
        const a=i*2.4-3*q*q,r=reach*(1-q)**1.6*(.4+.65*noise(i+9))
        const dx=r*cos(a)-54*q,dy=r*sin(a)*.76-54*sin(PI*q)
        c.globalAlpha=alpha*sin(PI*q)**.6
        oval(c,dx,dy,2+11*q,1.4,q>.7?'#ffda74':i%3?'#ce5136':accent,null,1,a+1.3*(1-q))
      }
      c.restore();return
    }
    // Spiralling jets with a white-hot inner lip
    for(let j=0;j<7;j++){
      c.save(); c.rotate(j*tau/7+p*2.3)
      const r=reach*clamp((p-.12-.018*j)*1.89)**1.6
      if(!r){c.restore();continue}
      c.scale(r,r*.32)
      c.globalAlpha=alpha*.34*sin(PI*p)
      paint(c,'M0 0 C.21 -.48 .61 .26 1 0 Q.87 .18 .72 .13 L.84 .21 C.48 .24 .27 -.27 0 0',shade(c,0,0,.95,0,'#ff993b',heat,'#ffbd42','#fff6ce'))
      paint(c,'M.15 -.116 C.44 -.17 .62 .22 .95 .04 Q.71 .21 .51 .025 Q.29 -.12 .15 -.116','#fff3ac')
      c.restore()
    }
    for(let i=0;i<20+85*density;i++){
      const q=clamp((p-.32*noise(i)) *1.55), a=i*2.4+q*1.9
      const r=reach*q**1.5*(.25+noise(i+81))
      c.globalAlpha=alpha*.72*sin(PI*q)
      oval(c,r*cos(a),r*sin(a),1+10*noise(i+4)*q,1+2*noise(i),i%3?heat:'#fff7b3',null,1,a+.7*q)
    }
    c.restore()
  }
  return {draw,burst}
}

function spiderScene(){
  const {sin,cos,PI}=Math, tau=2*PI
  const paths=new Map()
  function paint(c,path,fill,stroke,width=1){
    if(typeof path==='string'){
      if(!paths.has(path)) paths.set(path,new Path2D(path))
      path=paths.get(path)
    }
    if(fill){ c.fillStyle=fill; c.fill(path) }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path) }
  }
  function oval(c,x,y,a,b,fill,stroke,width,tilt=0){
    const path=new Path2D()
    path.ellipse(x,y,a,b,tilt,0,tau)
    paint(c,path,fill,stroke,width)
  }
  function shade(c,x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function clamp(v){ return Math.max(0,Math.min(1,v)) }
  function noise(i){ const v=sin(83.17*i+4)*13875; return v-Math.floor(v) }

  const ink='#100f20'
  function draw({c,t,p,lag=0,dark,accent,pull,angle,opt}){
    const flex=pull+sin(p*PI), tick=t*1.6
    const recoil=clamp((p-.49)/.51)
    const bounce=sin(tau*recoil)**2*(1-recoil)
    const descent=17*bounce+58*sin(PI*clamp(p*1.65))**2+12*pull
    const swing=Math.tanh(3*angle)+sin(tau*p*2)*sin(PI*p)
    c.save();c.rotate(.48*angle)
    c.beginPath();c.moveTo(0,-59);c.quadraticCurveTo((swing*.16-lag*.19)*descent,-57+descent*.5,swing*descent*.32,descent-55)
    c.strokeStyle=dark?'#ddeafa':'#35334a';c.lineWidth=1.4;c.stroke()
    c.translate(swing*descent*.32,descent-55)
    c.rotate(.22*swing*sin(PI*p)-.15*bounce);c.translate(0,55)
    c.save(); c.lineCap=c.lineJoin='round'
    const brass=shade(c,-20,-36,20,31,'#673427','#ffdb88','#a25b2d','#ffdb8e','#7c402c')
    function bearing(x,y,r){
      oval(c,x,y,r,r,shade(c,x,y-r,x,y+r,'#fffacd','#b86731','#5b291f'),ink,1.6)
      oval(c,x,y,r*.55,r*.55,ink)
      oval(c,x-.5,y-.7,r*.29,r*.29,accent)
      c.save();c.translate(x,y);c.rotate(Math.atan2(y,x)+flex*1.6)
      paint(c,'M-3.7 0 H-2 M2 0 H3.7',null,'#fff2bd',1.1)
      c.restore()
    }
    // Two rigid links per leg, each in its own local frame
    function link(x,y,u,v,tip){
      c.save(); c.translate(x,y); c.rotate(Math.atan2(v-y,u-x))
      c.scale(Math.hypot(u-x,v-y)/50,1)
      const metal=shade(c,0,-5,0,5,'#f9e3a4','#ae693f','#412c36','#171728')
      paint(c,tip?'M0 -5 Q35 -6 50 0 Q31 -1 11 5 L0 4Z':'M0 -4 L35 -6 L50 -3 L50 4 L35 6 L0 3Z',metal,ink,2)
      paint(c,tip?'M7 -2 L27 -2':'M7 -2 L34 -3 L40 -2',null,'#fff4bc',1.4)
      paint(c,'M10 -4 L10 4 M14 -4 L14 4',null,ink,1.4)
      c.restore()
    }
    for(const side of [-1,1]){
      c.save(); c.scale(side,1)
      ;[[36,-51,69,-62],[58,-26,85,3],[59,13,77,49],[38,39,45,73]].forEach(([a,b,u,v],i)=>{
        // Stagger the knees and lift each toe briefly on its return stroke.
        const phase=t*2.7+i*1.7+side*PI/2
        const step=Math.max(0,sin(phase))**4
        // Solve each elbow from the two manufactured lengths. Feet brace
        // against silk as the suspended chassis moves underneath them.
        const hip=3+i*6,L=Math.hypot(a-13,b-hip),M=Math.hypot(u-a,v-b)
        const catchAt=clamp((p-.045*i-(side+1)*.035)/.44)
        const tuck=sin(PI*catchAt)**2*cos(tau*catchAt)
        const dx=17*tuck+u-13+5*flex-6*side*lag+step*4*cos(phase)
        const dy=(i-1.5)*12*tuck+v-hip-9*step-5*flex+side*swing*(i-1.5)*3
        const reach=Math.hypot(dx,dy),d=Math.max(Math.abs(L-M)+.01,Math.min(L+M-.01,reach))
        const nx=dx/reach,ny=dy/reach,along=(L*L-M*M+d*d)/(2*d)
        const bend=Math.sign((u-13)*(b-hip)-(v-hip)*(a-13))*Math.sqrt(Math.max(0,L*L-along*along))
        const k=13+along*nx-bend*ny,l=hip+along*ny+bend*nx
        const toeX=13+nx*d,toeY=hip+ny*d
        link(13,3+i*6,k,l,false)
        link(k,l,toeX,toeY,true)
        if(!opt?.quality){
          const thread=new Path2D()
          thread.moveTo(toeX,toeY)
          thread.quadraticCurveTo(toeX+9,toeY+5+step*6-16*tuck,99-side*swing*6,v*1.17)
          paint(c,thread,null,dark?'#c2ecff88':'#4d557e77',.75)
          oval(c,toeX,toeY,1.8,1.8,'#ffe3a3',ink,.7)
        }
        bearing(k,l,5.4)
      })
      paint(c,'M7 32 Q27 44 7 55 Q13 46 3 40',brass,ink,2)
      c.restore()
    }
    c.translate(0,1.4*sin(tick))
    oval(c,0,-52,6,9,null,brass,4)
    oval(c,0,-19,31,37,shade(c,-17,-53,16,16,'#718195','#252638','#090918'),ink,2.6)
    oval(c,0,-20,26,28,ink,brass,3)
    c.save(); c.translate(0,-20); c.rotate(.34*t+PI*p*2-pull*2.3)
    for(let j=0;j<16;j++){
      c.rotate(tau/16)
      paint(c,'M-2 -24 L2 -24 L3 -17 L-3 -17Z','#e2a75c')
      if(j%4===0) paint(c,'M-2 -18 L2 -18 L3 -6 L-3 -6Z','#cd8642')
    }
    oval(c,0,0,18,18,null,'#ffc873',3)
    for(let i=0;i<8;i++){
      c.rotate(PI/4)
      oval(c,0,-18,1.45,1.45,ink)
      oval(c,-.4,-18.4,.68,.68,'#fff3bb')
    }
    c.restore()
    oval(c,0,-20,11,13,shade(c,-6,-32,6,-9,'#fff',accent,'#230f37'),brass,2)
    paint(c,'M-8 -21 L0 -31 L8 -19 L0 -10Z','#ffffff22','#ffffff88')
    paint(c,'M0 -31 L-8 -21 L0 -19Z M8 -19 L0 -10 L0 -19Z','#fff5be88')
    paint(c,'M0 -31 L8 -19 L0 -19Z','#52143566')
    paint(c,'M-22 -30 Q-18 -42 -6 -44',null,'#fff7d7aa',2)
    oval(c,0,20,24,21,shade(c,0,0,4,39,'#677083','#191831','#080818'),brass,3)
    for(const s of [-1,1]){
      bearing(17*s,15,4)
      oval(c,s*8,24,6.5,7,ink,'#bb7946',1.6)
      c.save(); c.shadowBlur=opt?.quality?0:7; c.shadowColor=accent
      oval(c,s*8+swing,24,4.4,4.4+flex,accent)
      c.restore()
      oval(c,s*8-1,22,1.7,1.7,'white')
    }
    paint(c,'M-12 8 Q0 3 12 8 L0 13Z',brass); c.restore()
    c.restore()
  }
  let anchors
  function burst({c,w,h,x,y,p,dark,accent,density,opt,main,cleanup}){
    const R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y)), n=opt?.quality?10:16
    const rings=opt?.quality?6:Math.min(w,h)<500?8:12
    const silk=dark?'#c6eaff':'#3c4264'
    // Sample visible corners once per throw. No page nodes are modified.
    if(!anchors&&cleanup&&main?.ownerDocument){
      anchors=[]
      const root=main.ownerDocument.fullscreenElement||main.ownerDocument
      for(const el of Array.from(root.querySelectorAll('[data-fx-item],header a,h1,h2,button:not(.handle)')).slice(0,64)){
        const b=el.getBoundingClientRect()
        if(b.width<22||b.bottom<0||b.top>h||b.right<0||b.left>w)continue
        const X=(b.left>x?b.left:b.right)-x,Y=(b.top>y?b.top:b.bottom)-y
        if(Math.hypot(X,Y)<90||anchors.some(a=>Math.hypot(a.X-X,a.Y-Y)<72))continue
        anchors.push({X,Y})
        if(anchors.length>=(opt?.quality?4:8))break
      }
      cleanup.push(()=>{anchors=null})
    }
    c.save();c.translate(x,y)
    anchors?.forEach(({X,Y},i)=>{
      const q=clamp((p-.025*i)/(dark?.34:.55)),u=dark?1-(1-q)**3:1-q*q
      if(!u)return
      const sag=(1-u)*38+sin(24*p-i)*8*(1-p)
      c.globalAlpha=clamp(sin(PI*p)*2)*.83
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(X*u*.5,Y*u*.5+sag,X*u,Y*u)
      c.lineWidth=1.25;c.strokeStyle=silk;c.stroke()
      oval(c,X*u,Y*u,3,3,accent,'white',1)
      const bead=((dark?p:1-p)*2+i*.17)%1
      oval(c,X*u*bead,Y*u*bead+2*sag*bead*(1-bead),1.7,1.7,'#ecfcff',accent,.6)
    })
    c.restore()
    if(!dark)p=(1-p)**1.45
    c.save(); c.translate(x,y); c.rotate(-.18+.12*sin(p*PI))
    c.lineCap='round'
    for(let i=0;i<n;i++){
      c.rotate(tau/n)
      const a=tau/n, q=clamp((p-.009*i)*3.2), r=q*R
      const thread=new Path2D()
      thread.moveTo(0,0); thread.lineTo(r,0)
      c.globalAlpha=.72*sin(PI*clamp(p*1.07))**.5
      paint(c,thread,null,silk,1.6)
      oval(c,r,0,6,2,accent)
      for(let j=1;j<=rings;j++){
        const phase=clamp((p-.016*j-i*.008)*2.65)
        if(!phase||p>.985)continue
        const d=R*(j/rings)**1.55*phase*(1+.035*sin(j*2+i+20*p))
        const arc=new Path2D()
        const next=(i+1)%n
        const end=R*(j/rings)**1.55*clamp((p-.016*j-next*.008)*2.65)*(1+.035*sin(j*2+next+20*p))
        const pulse=Math.max(0,1-Math.abs(4*p-1.9-j/rings-.12*sin(i)))**3
        const bow=.81+.19*pulse
        arc.moveTo(d,0); arc.quadraticCurveTo(d*bow,d*bow*Math.tan(a/2),end*cos(a),end*sin(a))
        c.globalAlpha=.76*(1-clamp((p-.65)*3))*Math.min(1,phase*5)
        paint(c,arc,null,phase<1||pulse>.45?accent:silk,(j%3?1:1.8)+1.4*pulse)
        if(noise(13*i+j)<density*.46){
          const size=1.7+3*sin(PI*phase)+2.6*pulse
          oval(c,d,0,size,size,accent,silk,.7)
          oval(c,d-.6,-.6,.7,.7,'white')
        }
      }
    }
    c.restore()
  }
  return {draw,burst}
}

function butterflyScene(){
  const {sin,cos,PI}=Math, tau=2*PI
  const paths=new Map()
  function paint(c,path,fill,stroke,width=1){
    if(typeof path==='string'){
      if(!paths.has(path)) paths.set(path,new Path2D(path))
      path=paths.get(path)
    }
    if(fill){ c.fillStyle=fill; c.fill(path) }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path) }
  }
  function oval(c,x,y,a,b,fill,stroke,width,tilt=0){
    const path=new Path2D()
    path.ellipse(x,y,a,b,tilt,0,tau)
    paint(c,path,fill,stroke,width)
  }
  function shade(c,x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function clamp(v){ return Math.max(0,Math.min(1,v)) }
  function noise(i){ const v=sin(83.17*i+4)*13875; return v-Math.floor(v) }

  // Interpolate the whole palette at once so both wings share the same light.
  function tint(day,night,k){
    if(k<=0)return day
    if(k>=1)return night
    const channel=i=>parseInt(day.slice(i,i+2),16)*(1-k)+parseInt(night.slice(i,i+2),16)*k
    return '#'+[1,3,5].map(i=>Math.round(channel(i)).toString(16).padStart(2,'0')).join('')
  }
  function wings(c,accent,fold,phase,detail,bank=0,material=0,dawn=0,grip=0,twilight=+!dawn){
    const brass=material===3,neon=material===5
    const ink=brass?'#331e17':'#081337',lining=brass?'#452817':tint('#0a1745','#0b1336',twilight)
    const vein=brass?'#683914':'#112264'
    const pearl=brass?'#ffedbd':tint('#e4f8ff','#fff1ce',twilight)
    const edge=brass?'#efc27c':tint('#94bfff','#efbf79',twilight)
    // Keep highlights narrow and reserve the brightest color for the wing edge.
    const tones=brass?['#703810','#ba7425',accent,'#ffdf9a','#c67e2f','#8b4b19']:
      neon?(dawn?['#171063','#3324c2',accent,'#9275ff','#4b54ff','#272198']:
        ['#14134e','#3331c8',accent,'#ac87ff','#6864ff','#312499']):
      ['#10256b','#2145bc',accent,'#acdfff','#426adc','#172f8b'].map((color,i)=>
        tint(color,['#101632','#283461',accent,'#ffe8b7','#d39852','#352747'][i],twilight))
    const lowerTones=[tones[0],tones[1],tones[2],tones[3],tones[4]]
    for(const side of [-1,1]){
      c.save(); c.scale(side*Math.max(.17,fold*(1-.24*side*bank+.045*side*sin(phase+.7))),1); c.rotate(.05*sin(phase+side*.32)+.12*bank*side)
      const lower='M3 2 Q31 -21 63 3 Q76 17 61 23 Q63 36 52 37 Q51 46 44 45 Q39 58 51 69 Q37 72 30 48 Q14 53 4 20Z'
      const upper='M3 4 C9 -28 42 -54 82 -61 Q94 -61 83 -33 L79 -22 Q85 -13 72 -7 Q75 2 63 5 Q61 14 47 12 Q26 18 3 8Z'
      // Hindwings trail the leading edge through the reversal of each stroke.
      c.save();c.translate(3,6);c.rotate(.12*cos(phase-.55)+.055*side*bank)
      c.scale(1+.12*cos(phase-.68)+.12*(1-fold),1-.09*sin(phase-.55));c.translate(-3,-6)
      paint(c,lower,lining,edge+(dawn?'66':'bc'),.95)
      paint(c,'M7 8 L58 5 Q63 18 53 20 Q57 32 42 31 Q37 45 29 38 Q12 43 7 8',shade(c,4,6,54,38,...lowerTones))
      paint(c,'M8 7 L51 22 M9 8 L41 32 M9 10 L28 39',null,vein,1.65)
      // The hindwing follows the same change in incidence as the forewing.
      const incidence=fold-.18*side*bank+.085*sin(phase+side*.38)
      paint(c,'M14 24 Q27 43 39 31 Q53 31 56 13 Q56 35 42 35 Q27 48 14 24Z',
        shade(c,9+14*incidence,24,45+14*incidence,32,...lowerTones.slice(1)))
      oval(c,35,31,9,8,brass?'#ffdc98':lowerTones[3],lining,2)
      oval(c,34,30,6,5,ink)
      oval(c,33,29,3,2,pearl)
      if(detail){
        paint(c,'M29 32 Q33 38 40 32 M41 42 Q39 55 46 64',null,edge,1.3)
        oval(c,32+1.4*bank*side,28+sin(phase),1.5,1.5,'white')
        c.clip(paths.get(lower))
        // The upper wing lifts away from the hindwing during the downstroke.
        const cast=5+8*(1-fold)+2*cos(phase)
        c.fillStyle=shade(c,0,cast-6,1,cast+14,'#25163370','#37265700')
        c.fill(paths.get(lower))
        const glint=18+26*incidence+6*sin(phase)
        c.fillStyle=shade(c,glint-24,6,glint+22,33,'#ffffff00',pearl+'24','#ffffff00')
        c.fill(paths.get(lower))
      }
      for(const [x,y] of [[60,15],[55,27],[46,37],[25,43],[43,60]])
        oval(c,x,y,1.45,2.4,edge,null,1,.48)
      c.restore()
      c.transform(1,.12*cos(phase-.38)+.1*(1-fold),.08*sin(phase-.35),1+.06*sin(phase-.68),0,0)
      paint(c,upper,lining,edge+(dawn?'66':'bc'),.95)
      // A translucent wash between veins gathers light at grazing angles.
      c.save()
      c.globalAlpha*=.91+.08*(1-fold)
      const g=shade(c,4,8,46+26*incidence,-30-18*incidence,...tones)
      if(detail){
        paint(c,'M43 -43 Q63 -55 83 -58 L74 -49 Q62 -49 43 -43 M68 -40 L81 -47 L74 -31Z M67 -27 L77 -31 L70 -19Z M66 -15 L75 -19 L67 -8Z',g)
      }
      paint(c,'M6 3 Q17 -29 72 -52 Q67 -40 61 -36 Q68 -29 62 -23 Q71 -16 61 -11 Q64 -3 54 -2 Q56 8 43 7 Q23 11 6 3Z',g)
      c.restore()
      paint(c,'M6 3 Q28 -18 40 -26 L61 -36 M40 -26 Q32 -26 28 -30 M39 -25 L41 -14 L62 -23 M41 -14 L40 -7 L61 -11 M40 -7 L35 0 L54 -2 M35 0 L44 7 M35 0 L7 4 M41 -14 L7 3',null,vein,1.75)
      paint(c,'M9 0 Q25 -28 62 -44 Q39 -32 9 0',pearl+'54')
      if(detail){
        // Narrow iridescent bands roll across the scales as the wings fold.
        c.save();c.clip(paths.get(upper))
        const x=17+44*fold+14*side*bank+9*sin(phase)
        const sheen=shade(c,x-18,-26,x+17,-9,edge+'00',edge+'20',pearl+'55',edge+'16',edge+'00')
        paint(c,'M17 -5 Q35 -21 50 -23 L63 -31 M32 -15 L51 -19 L59 -17 M26 -8 L46 -11 L54 -8 M18 2 L43 4 L49 1 M35 -27 L47 -35 L52 -34 M51 -39 L58 -38',null,vein+'99',.72)
        c.fillStyle=sheen;c.fillRect(0,-62,90,78)
        if(grip>.72){
          const pulse=shade(c,x-32,0,x+32,0,'#fff0',pearl+'a8','#fff0')
          paint(c,'M5 3 Q31 -25 61 -36 M5 3 Q30 -13 62 -23 M6 4 Q33 1 54 -2',null,pulse,1.6)
        }
        // Short rows of scales flash in sequence as their angle changes.
        const opacity=c.globalAlpha
        for(let j=0;j<9;j++){
          c.beginPath()
          for(let k=0;k<14;k++){
            const u=11+k*4.2+(j%2)*2,v=4-(u*.71+1)*j/9
            c.moveTo(u,v);c.quadraticCurveTo(u+1.3,v+1.8,u+3.7,v-.7-j*.15)
          }
          c.lineWidth=1.04
          c.strokeStyle=j%2?pearl:edge
          c.globalAlpha=opacity*(.065+.38*(.5+.5*cos(j*.92+phase+side*bank*2))**5)
          c.stroke()
        }
        c.restore()
        paint(c,'M12 1 Q27 -11 38 -14 M44 -16 L59 -22 M47 -28 L58 -34 M44 -8 L59 -11',null,pearl+'88',.9)
        for(const [x,y,r] of [[79,-53,2],[76,-44,3],[72,-35,2],[71,-26,3],[74,-16,2],[66,-4,2],[59,4,1.6]]){
          oval(c,x,y,r*.78,r*1.35,pearl,null,1,.48)
        }
        for(let i=0;i<28;i++){
          const u=noise(i), v=noise(i+25)
          oval(c,13+39*u,-(5+u*32)*v,.65,.65,pearl+'77')
        }
      }
      c.restore()
    }
    oval(c,0,6,4.4,24,shade(c,-5,0,5,0,ink,edge,ink),ink,1.6)
    oval(c,0,-8,6,11,ink)
    oval(c,0,-19,4,4,ink)
    c.save();c.translate(0,-20);c.rotate(.09*sin(phase-.7)-.16*bank);c.translate(0,20)
    for(const sign of [-1,1]){
      const tip=sign*(16+3*sin(phase*.57+sign*.86)-5*grip),y=-38+2*cos(phase*.38+sign)
      c.beginPath();c.moveTo(sign*2,-20);c.quadraticCurveTo(sign*5,-34,tip,y)
      c.strokeStyle=ink;c.lineWidth=1.45;c.stroke()
      oval(c,tip,y,1.6,2.6,edge,ink,1,sign*-.7)
    }
    c.restore()
    if(detail)for(const sign of [-1,1]){
      c.beginPath()
      for(let i=0;i<3;i++){
        const knee=sign*(8+i*2+1.4*sin(phase*.74+i+sign))
        c.moveTo(2*sign,-10+i*6);c.lineTo(knee,-14+i*9)
        c.lineTo(sign*(12-10*grip+i*2),-20+i*14+grip*(i*4-2))
      }
      c.strokeStyle=ink;c.lineWidth=1.3;c.stroke()
    }
    paint(c,'M-2 -14 Q-4 -8 -2 -5 M-3 7 L3 7 M-3 13 L3 13 M-2 19 L2 19',null,edge,1.3)
  }
  function draw({gaze=0,c,t,p,opt={},lag=0,dark,accent,density,pull,angle,force=.5}){
    const away=opt.reveal?0:presence(p)
    if(away>=1)return
    // Quick paired strokes separated by a glide with the wings spread.
    const flutter=(.5+.5*cos(t*1.65+.31*sin(.87*t)))**2*ease((.93+sin(1.17*t))/.84)
    const phase=4.95*t+1.25*sin(t*1.65)+.34*sin(2.17*t)+p*tau*4+(force-.5)*1.8*sin(tau*p)+pull*2
    const bank=Math.tanh(angle*3-.9*lag+gaze*.72)+.5*sin(p*tau*2)*sin(PI*p)
    c.save();c.globalAlpha*=1-away
    const opacity=c.globalAlpha
    c.rotate(angle*.48+gaze*.11+pull*lag*.22+.035*sin(t*2)); c.scale(1+.009*sin(t*2.1),1+.018*sin(t*2.1)); c.translate(0,2*sin(t)+2.8*flutter*sin(phase-.65)+sin(PI*p)*(4+7*force)*cos(phase))
    c.lineJoin=c.lineCap='round'
    // The downstroke pushes pollen outwards. A slower eddy trails each wing.
    const pulse=(.5+.5*cos(phase-.6))*(.4+flutter+pull)
    for(let i=0;i<16*density;i++){
      const q=(noise(i)+t*.18)%1
      const side=i%2?1:-1,eddy=sin(PI*q)*pulse
      c.globalAlpha=opacity*sin(PI*q)*.8
      oval(c,side*(45+41*noise(i+1)+7*sin(q*5)+12*eddy)-8*lag*q,53-116*q+9*eddy+pull*q*95,1,2,dark?(opt?.material===3?'#ffdfa5':'#bccfff'):accent,null,1,side*(eddy+q))
    }
    c.globalAlpha=opacity
    const idle=1-.68*pull-(1-pull)*(.035+.41*flutter)*(.5+.5*sin(phase))**1.5
    const catchWing=p>0&&!opt.reveal?ease((1-p)/.024):0
    const held=p<.5?.32:.77
    wings(c,accent,idle+(held-idle)*catchWing,phase,!opt?.quality,bank,opt?.material,!dark,.7+.3*pull)
    c.restore()
  }
  const ease=v=>clamp(v)**2*(3-2*clamp(v))
  const presence=p=>ease((p-.062)/.028)*ease((.986-p)/.032)
  // All phases scale with the selected duration. Keep wing phase continuous through the hover and the return.
  const launch=.09,arrive=.41,leave=.56,dock=.895
  function flightPose(p,seconds){
    const back=p>leave,u=clamp(back?(p-leave)/(dock-leave):(p-launch)/(arrive-launch))
    const beats=seconds<1.2?1:seconds<2?2:3
    const travel=.58*ease(u/.48)+.42*ease((u-.56)/.44)
    const hover=ease((p-arrive+.07)/.07)*ease((leave+.07-p)/.07)
    const breath=ease((p-arrive)/(leave-arrive))
    const phase=tau*(beats*(travel+Number(back))+(seconds>=2.5?2:1)*breath)
    const lift=sin(PI*u),glide=ease((u-.32)/.14)*ease((.71-u)/.13)
    const close=.5+.5*cos(phase+.32*sin(phase))
    const stroke=.67*close**1.4*(1-.91*glide)*(back?ease(u/.17):1)
    const fold=.98-stroke*(1-ease((u-.79)/.21))-hover*close*(.24+.21*sin(PI*breath)**2)-.21*ease((p-dock+.02)/.07)
    return {phase,lift,hover,fold,bob:lift*(3.6*sin(phase-.65)+1.6*cos(PI*u))}
  }
  let lastOrigin,flightPlan
  function burst({c,w,h,x,y,p,dark,accent,density,force=.5,opt,main,home,origin,scale}){
    const U=Math.min(w,h),side=x>w/2?-1:1
    // Choose once per pull. The butterfly, its trail and the reveal sample
    // this path at different times and must agree even on dropped frames.
    const seed=opt.variation??0
    if(!flightPlan||lastOrigin!==origin||flightPlan.seed!==seed){
      lastOrigin=origin
      const controls=main?.closest?.('#liveCord')?.closest('.hero')?.querySelector('.first-actions')
      const bottom=controls?.getBoundingClientRect().bottom||0
      const minY=bottom?Math.min(h*.71,Math.max(h*.44,bottom+Math.min(65,h*.085))):h*.34
      const maxY=h*(bottom ? .78 : .72)
      let lane=.18+.64*noise(seed+7)
      // Keep successive destinations visibly distinct without alternating sides.
      if(flightPlan&&Math.abs(lane-flightPlan.lane)<.17)
        lane+=lane<.5 ? .31 : -.31
      flightPlan={seed,lane,tx:w*lane,ty:minY+(maxY-minY)*noise(seed+17),
        outward:.055+.087*noise(seed+27),inward:.09+.15*noise(seed+41),
        dip:.04+.08*noise(seed+57),turn:noise(seed+77)<.5?-1:1}
    }
    const {tx:targetX,ty:hoverY,outward,inward,dip,turn}=flightPlan
    const ink=dark?['#a3eaff','#a997ff',accent]:['#ffca87','#ffe8bd','#fff8ed']
    const compact=opt.quality||U<480
    const endpoint=main?.getBoundingClientRect?.()||origin
    const hx=home?endpoint.left+home.x:x,hy=home?endpoint.top+home.y:y
    const base=Math.min(scale||1,U/200)
    const direction=side*turn
    // Share this route with the silk mask. Only the return tracks the live cord.
    function route(v){
      const back=v>leave,u=ease(back?(v-leave)/(dock-leave):(v-launch)/(arrive-launch))
      const f=back?1-u:u,arc=sin(PI*u)
      const ax=back?hx:x,ay=back?hy:y
      const drift=direction*U*(back?-inward*arc:outward*sin(tau*u))
      const float=ease((v-arrive)/(leave-arrive))*tau
      const tx=ax+(targetX-ax)*f+drift+direction*U*.022*sin(float)
      const ty=ay+(hoverY-ay)*f+U*(back?dip:-dip*.52)*arc+U*.009*(cos(float)-1)
      const margin=Math.min(w*.29,base*106)
      const safe=Math.max(margin,Math.min(w-margin,tx))
      return [tx+(safe-tx)*ease(f*3),ty]
    }
    // Blend from the recoiling silk, preventing a second, detached silhouette.
    const [px,py]=route(p),[past]=route(p-.017),[future]=route(p+.017)
    const free=ease((p-.071)/.1)
    const a=hx+(px-hx)*free,b=hy+(py-hy)*free
    const pose=flightPose(p,opt.duration)
    const velocity=(future-past)/U
    const bank=Math.tanh(velocity*10)*pose.lift
    const roll=bank*.77+direction*pose.hover*.135*sin(pose.phase)
      +.14*direction*sin(tau*clamp((p-dock)/.11))*ease((.987-p)/.085)
    const settle=p>dock?Math.exp(-35*(p-dock))*sin((p-dock)*90)*5:0
    const beat=p*tau*(opt.duration<1?3:7)+.8*sin(4*PI*p),lift=pose.lift
    c.save()
    // A fan of transmitted light opens with the wings. The transparent tips
    // die away before the page edge, leaving the live layout readable.
    const radiance=ease((p-.235)/.2)*ease((.82-p)/.27)*(opt.lightLevel??1)
    if(radiance>0&&!opt.reveal){
      c.save()
      c.translate(a,b)
      c.rotate(roll*.25)
      const length=Math.min(U*.68,540)
      const shafts=compact?4:7
      for(const sign of [-1,1]){
        for(let i=0;i<shafts;i++){
          const angle=sign*(.38+1.62*i/shafts+.11*sin(beat*.18+i))
          const reach=length*(.62+.38*noise(i+4))
          const width=reach*(.04+.19*noise(i+2))
          const hue=ink[i%2]
          c.save()
          c.rotate(angle)
          c.globalAlpha=Math.min(.18,radiance*(.044+.052*noise(i+3))*(.72+.28*pose.fold))
          c.fillStyle=shade(c,0,0,0,-reach,hue+'00',hue+'ff',hue+'42',hue+'00')
          c.beginPath();c.moveTo(0,0)
          c.quadraticCurveTo(-width*.33,-reach*.58,-width,-reach)
          c.lineTo(width,-reach);c.quadraticCurveTo(width*.18,-reach*.5,0,0)
          c.fill();c.restore()
        }
      }
      c.restore()
    }
    // A shared curved spine keeps the fine filaments coherent at any frame rate.
    const wake=ease((p-.07)/.07)*ease((.99-p)/.15)
    if(!opt.reveal&&wake>.001){
      const steps=compact?18:34,threads=compact?12:30
      const spine=Array.from({length:steps+1},(_,i)=>{
        const u=i/steps,v=Math.max(.065,p-u*.24),[tx,ty]=route(v)
        const twist=cos(6*u+beat*.19),span=base*(1-u)*(48-15*sin(v*tau*7))
        return [tx,ty,span*twist,base*sin(PI*u)*(20+13*sin(u*8+beat*.3)),u]
      })
      for(const sign of [-1,1]){
        for(let k=0;k<threads;k++){
          const seed=noise(k+31),offset=2*seed-1
          c.beginPath()
          for(const [tx,ty,span,width,u] of spine){
            const ripple=width*(offset+.24*sin(7*u+seed*4+beat*.22))
            const dx=tx+sign*(span+ripple),dy=ty-Math.abs(span)*.68+ripple*cos(6*u+sign)
            if(u===0)c.moveTo(dx,dy)
            else c.lineTo(dx,dy)
          }
          c.globalAlpha=wake*(.32+.68*lift)*(.08+.21*noise(k))*(compact?1.34:1)
          c.strokeStyle=ink[k%3];c.lineWidth=k%8===0?1.3:.58;c.stroke()
        }
      }
    }
    // Different depths, takeoff delays and wing frequencies keep the flock loose.
    const count=Math.round(density*(compact?4:7))
    for(let i=0;i<count;i++){
      const depth=noise(i+9),q=clamp((p-.16-.14*noise(i))/(.65-.16*depth))
      if(q<=0||q>=1)continue
      const speed=.45*q+.55*ease(q),f=dark?speed:1-speed
      const curl=1.1+.7*noise(i+12),arc=sin(PI*f)
      const theta=i*2.4+f*curl+.18*sin(opt.variation||0)
      const sway=.055*U*sin(7*f+i)*arc
      const rx=(.35+.53*noise(i+7))*w,ry=(.32+.52*noise(i+17))*h
      const [sx,sy]=route(dark?Math.max(launch,p-.05-.085*depth):Math.min(dock,p+.065))
      const u=sx+(w*.5-sx)*f+rx*f*cos(theta)+sway,v=sy+(h*.5-sy)*f+ry*f*sin(theta)-arc*U*.085
      if(u<-50||u>w+50||v<-50||v>h+50)continue
      const dx=w*.5-sx+rx*(cos(theta)-curl*f*sin(theta))+.055*U*(7*cos(7*f+i)*arc+PI*cos(PI*f)*sin(7*f+i))
      const dy=h*.5-sy+ry*(sin(theta)+curl*f*cos(theta))-.085*U*PI*cos(PI*f)
      const turn=Math.atan2(dy,dx)
      const phase=i+q*(21+11*noise(i+4))+.55*sin(12*q+i)
      const glide=(.5+.5*sin(q*10+i*2.3))**3
      const s=(.045+.115*depth**2)*(.72+f*.6)*Math.min(1,U/420)
      c.save();c.globalAlpha=.84*sin(PI*q)**.58
      c.translate(u,v);c.rotate(turn+(dark?1:-1)*PI/2);c.scale(s,s)
      wings(c,ink[i%3],.94-(1-.86*glide)*.72*(.5+.5*cos(phase))**1.45,phase,false,.36*cos(phase*.4),opt.material,!dark)
      c.restore()
    }
    // Scales fan out from the open wings, then drift down at dusk or up at dawn.
    const bloom=clamp((p-.405)/.28)
    if(bloom>0&&bloom<1){
      for(let i=0;i<Math.round((compact?22:54)*density);i++){
        const k=clamp((bloom-.19*noise(i))/.81)
        if(!k||k===1)continue
        const sign=i%2?1:-1,r=U*(.065+.15*noise(i+31))*(1-(1-k)**3)
        const angle=noise(i+4)*2.3-1.15+(dark?1:-1)*.72*sin(PI*k)
        const dx=sign*(base*40+r*cos(angle)),dy=r*sin(angle)+(dark?1:-1)*U*.11*k*k
        c.globalAlpha=sin(k*PI)*.88
        oval(c,targetX+dx,hoverY+dy,1+noise(i+5)*1.4,.79,ink[i%3],null,1,angle+k*5)
      }
    }
    // Sample earlier positions analytically so dropped frames never leave gaps.
    const n=Math.round((compact?52:126)*density)
    for(let i=0;i<n;i++){
      const born=.055+noise(i)*.82,age=(p-born)/(.14+.23*noise(i+7))
      if(age<=0||age>=1)continue
      const [u,v]=route(born),[prevX,prevY]=route(born-.012)
      // Integrate a drag-decayed launch velocity from the local flight tangent.
      const carry=2.8*(1-Math.exp(-age*4))*(.55+.45*noise(i+22))
      const s=.55+1.18*noise(i+33)
      const dx=(i%2?1:-1)*(13+noise(i+8)*40)*base+age*20*cos(i+age*3)
      const dy=(dark?1:-1)*age*(age*67-18*noise(i+3))+10*sin(i)
      c.globalAlpha=sin(age*PI)*ease((1-p)*9)*.86
      oval(c,u+dx+(u-prevX)*carry,v+dy+(v-prevY)*carry,s,s*.49,ink[i%3],null,1,age*5+i)
    }
    if(!opt.reveal){
      const phase=pose.phase
      const approach=ease((p-launch)/(arrive-launch))*ease((dock-p)/(dock-leave))
      const peak=Math.min(U/580,base*(1.24+.1*force))
      const size=base+(peak-base)*approach
      const fold=pose.fold
      if(!compact&&opt.lightLevel!==0){
        c.save()
        c.translate(a+lift*19,b+lift*26+7)
        c.rotate(roll);c.scale(size*fold,size*.74)
        c.globalAlpha=.15*presence(p)*(opt.lightLevel??1)
        c.filter='blur('+Math.round(3+lift*7)+'px)'
        for(const sign of [-1,1])oval(c,sign*37,-10,49,25,'#110e30',null,1,-sign*.64)
        c.restore()
      }
      c.translate(a,b+pose.bob+settle)
      c.rotate(roll)
      c.scale(size,size)
      c.globalAlpha=presence(p)*(opt.opacity??1)
      const aura=c.createRadialGradient(0,0,0,0,0,94)
      aura.addColorStop(0,ink[1]+'52');aura.addColorStop(1,ink[0]+'00')
      c.fillStyle=aura;c.fillRect(-94,-94,188,188)
      const light=ease((p-.31)/.38)
      wings(c,accent,fold,phase,!opt.quality,bank,opt.material,!dark,ease((p-dock+.025)/.06),dark?light:1-light)
    }
    c.restore()
    if(!opt.reveal)return route
  }
  return {draw,burst}
}

function whaleScene(){
  const {sin,cos,PI}=Math, tau=2*PI
  const paths=new Map()
  function paint(c,path,fill,stroke,width=1){
    if(typeof path==='string'){
      if(!paths.has(path)) paths.set(path,new Path2D(path))
      path=paths.get(path)
    }
    if(fill){ c.fillStyle=fill; c.fill(path) }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path) }
  }
  function oval(c,x,y,a,b,fill,stroke,width,tilt=0){
    const path=new Path2D()
    path.ellipse(x,y,a,b,tilt,0,tau)
    paint(c,path,fill,stroke,width)
  }
  function shade(c,x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function clamp(v){ return Math.max(0,Math.min(1,v)) }
  function noise(i){ const v=sin(83.17*i+4)*13875; return v-Math.floor(v) }

  function star(c,x,y,r,color){
    c.save(); c.translate(x,y); c.scale(r,r)
    paint(c,'M0 -1.35 Q.1 -.1 1 0 Q.1 .1 0 1.35 Q-.1 .1 -1 0 Q-.1 -.1 0 -1.35',color)
    c.restore()
  }
  function cumulus(c,x,y,size,dark){
    c.save();c.translate(x,y);c.scale(size,size)
    paint(c,'M-72 0 Q-71 -22 -46 -20 Q-27 -68 12 -39 Q32 -46 39 -23 Q65 -26 76 0Z',shade(c,0,-43,0,0,dark?'#c3cdff':'#ffffff',dark?'#6f80d199':'#ffffffc4',dark?'#607eb500':'#c7e4ff00'))
    c.restore()
  }
  function leviathan(c,accent,beat,blink,dive=0,detail=true){
    const ink='#102646', pearl='#fff1cd'
    c.lineJoin=c.lineCap='round'
    const stroke=sin(beat-.72),flex=sin(beat-1.34)
    c.save(); c.translate(51,-6); c.rotate(.36*stroke+.35*dive)
    c.transform(1,.11*(flex-stroke),.19*flex,1-.16*flex,0,0)
    paint(c,'M-10 1 Q13 -6 15 -26 Q0 -33 3 -55 Q19 -52 25 -35 Q33 -48 49 -44 Q45 -26 27 -23 Q26 0 3 13Z',shade(c,4,-50,23,6,accent,'#295490',ink),ink,2)
    paint(c,'M7 -49 Q19 -41 20 -29 M29 -29 Q34 -37 43 -40',null,'#aceaff',1.7)
    paint(c,'M6 -43 Q10 -32 17 -30 M32 -28 Q39 -30 45 -39 M22 -21 Q19 -6 6 1',null,'#bceeff88',1.1)
    c.restore()
    c.save();c.translate(-43,19);c.rotate(-.23*sin(beat-1.2)+.32*dive);c.translate(43,-19)
    paint(c,'M-26 21 Q-54 58 -74 41 Q-53 33 -52 16',shade(c,-57,20,-61,47,ink,'#518abb'),ink,2)
    c.restore()
    paint(c,'M6 -19 Q22 -36 34 -29 Q24 -23 28 -11',accent,ink,2)
    const body='M-86 0 C-85 -32 -36 -49 5 -28 Q42 -6 56 -11 L61 -2 C45 16 20 40 -24 37 Q-80 34 -86 0Z'
    paint(c,body,shade(c,-27,-37,-15,33,'#beffff',accent,'#3365a2','#172451',ink),ink,2.4)
    // Broken skylight travels down the curved back as the whale rolls.
    c.save();c.clip(paths.get(body))
    c.translate(12*sin(beat-.68),6*dive);c.rotate(.08*cos(beat))
    paint(c,'M-99 -6 Q-51 -51 -7 -16 T83 -8 Q34 7 -8 -12 Q-52 -44 -99 -6 M-72 -5 Q-46 -26 -21 -13 T39 -2 Q8 5 -22 -11 Q-48 -23 -72 -5','#adffff50')
    c.restore()
    paint(c,'M-85 4 Q-75 19 -39 13 Q4 31 56 3 Q22 45 -34 36 Q-75 32 -85 4Z',shade(c,0,12,0,39,'#ffe9bb','#fff9df','#9cc8cf'),ink,1.8)
    paint(c,'M-70 15 Q-64 26 -49 31 M-57 16 Q-45 33 -31 34 M-43 16 Q-34 31 -16 36 M-28 19 Q-18 31 -1 34 M-13 21 Q-4 30 11 31',null,'#b18970',1.4)
    paint(c,'M-76 -13 Q-54 -39 -15 -30 Q-48 -30 -76 -13','#ffffff9c')
    paint(c,'M-26 -16 L-8 -6 L7 -14 L21 -4 L38 -3',null,'#ffe5a6b0',1)
    paint(c,'M-67 -7 Q-51 -25 -22 -23 Q-49 -20 -67 -7 M2 11 Q23 9 42 1 Q26 12 2 11','#93faff66')
    for(const [a,b,r] of [[-26,-16,4],[-8,-6,2],[7,-14,3],[21,-4,2],[38,-3,2],[-48,-21,2]]){
      const light=.95+.22*cos(beat*2-a*.13)+.32*Math.abs(dive)
      oval(c,a,b,r*light*1.7,r*light*1.7,'#fff5bd25')
      star(c,a,b,r*light,pearl)
    }
    if(detail){
      for(let i=0;i<24;i++) oval(c,-59+75*noise(i),-20+24*noise(i+51),.85,.85,'#ffffff99')
      c.save();c.clip(paths.get(body))
      c.translate(13*cos(beat*.6),4*stroke)
      paint(c,'M-91 -6 Q-70 -25 -45 -17 T1 -14 T54 -1 M-64 -36 Q-57 -17 -40 -8 T1 -14 Q27 -2 17 18',null,'#c0ffff59',1.35)
      c.restore()
    }
    c.save(); c.translate(-6,13); c.rotate(.16*sin(beat-.7)-.45*dive)
    paint(c,'M-10 5 Q12 48 45 41 Q22 25 14 8 Q5 -4 -7 -2',shade(c,15,1,3,34,ink,'#3365a2',accent),ink,2)
    paint(c,'M-4 10 Q12 33 34 38',null,'#99ecff',1.6)
    paint(c,'M3 10 Q17 30 30 33 M10 12 Q19 25 24 27',null,'#89cfff99',1)
    c.restore()
    if(blink>.1){
      oval(c,-48,3,7,7*blink,ink,'#8acada',1.3)
      oval(c,-49,1,2.5,2.5*blink,'white')
      oval(c,-45,5,1,blink,accent)
    }else paint(c,'M-54 3 Q-48 8 -42 3',null,ink,2.6)
    oval(c,-37,9,5,2,'#ffa78099')
  }
  let returning=false
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle,opt}){
    if(!p)returning=dark
    const kick=sin(PI*clamp(p/.48))**2
    const coast=sin(PI*clamp((p-.32)/.68))**2
    const beat=2*t+tau*2*p+1.28*kick-.72*coast+pull-.76*lag, rise=pull+sin(PI*p)
    const dive=(returning?-1:1)*sin(tau*p)*sin(PI*p)-.7*pull+.45*Math.tanh(3*angle)-.38*lag
    c.save();c.rotate(angle*.48);c.translate(0,-23);c.rotate(.055*cos(beat)+.24*dive)
    c.translate(-6-11*kick+6*coast,27+2*sin(beat)+(returning?1:-1)*(13*kick-7*coast))
    c.scale(.92,.92)
    cumulus(c,38+sin(t)*7,30,.93,dark)
    for(let i=0;i<12*density;i++){
      const q=(t*.43+noise(i))%1
      const r=(1-q)*2.4+.5
      c.globalAlpha=.78*sin(PI*q)
      oval(c,62+q*42+6*sin(beat-q*3),-22-32*q+14*sin(beat-q*4+i),r,r,null,dark?'#e2ffff':'#458cca',.85)
    }
    c.globalAlpha=1
    leviathan(c,accent,beat,clamp((1-cos(t*1.46+2))*75),dive,!opt?.quality)
    cumulus(c,-44+cos(t)*8,49,.67,dark)
    // Twin arcs of stardust from the blowhole
    for(let i=0;i<6+density*14;i++){
      const q=(noise(i)+t*.52+p)%1
      const spout=kick+(1-kick)*(.5+.5*cos(t*1.83-q*2.4))
      c.globalAlpha=sin(PI*q)*(.18+.82*spout)
      star(c,-33+(i%2?1:-1)*q*q*(18+23*noise(i+3))+18*q*dive,-35-(12+25*spout+19*rise)*4*q*(1-q),1+3*noise(i+4),i%3?accent:dark?'#fff6ca':'#eda638')
    }
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density,opt,force=.5}){
    c.save()
    if(!dark){c.translate(w,0);c.scale(-1,1);x=w-x}
    const sky=dark?'#d8fcff':'#428ac1'
    for(let i=0;i<24+72*density;i++){
      const u=clamp(((dark?p:1-p)-noise(i)*.23)*1.4)
      if(!u||u===1)continue
      c.globalAlpha=sin(PI*u)
      star(c,x+(noise(i+12)*w-x)*u*1.55,y+(noise(i+52)*h-y)*u*1.55-h*.16*sin(u*PI),1+6*noise(i+7),i%3?sky:'#ffc768')
    }
    for(let j=0;j<(opt?.quality?5:10);j++){
      c.globalAlpha=.72*sin(PI*p)
      cumulus(c,noise(j)*w+w*.34*(.5-p),h*(.34+.37*noise(j+10)-.18*sin(PI*p)),w/500*(1+noise(j+3)),dark)
    }
    // A pod breaches between translucent swells
    for(let i=0;i<6;i++){
      const level=h*(.64+i*.06-.36*sin(PI*p))
      const wave=new Path2D()
      for(let j=0;j<=60;j++){
        const a=j/60
        wave.lineTo(a*w,level+h*(.09*sin(7*a+p*8+i*.52)+.025*cos(a*15+p*12)))
      }
      c.globalAlpha=.8*sin(PI*p)
      paint(c,wave,null,sky,2)
      wave.lineTo(w,h); wave.lineTo(0,h); wave.closePath()
      paint(c,wave,shade(c,0,level-h*.12,0,level+.32*h,accent,'#488dee00'))
      if(i===1||i===3||i===4){
        const q=clamp((p-.05*(i-1))*1.3)
        const s=Math.min(w,h)/380*(i===3?1:.45)
        c.save()
        const arc=dark?sin(PI*q):sin(PI*q)**2
        const lift=dark?.49+.15*force:.44
        const pitch=dark?cos(PI*q):sin(tau*q)
        c.translate(w+110*s-(w+220*s)*q,h*(.88-lift*arc)+(i-3)*.048*h)
        c.rotate(Math.atan2(h*lift*PI*pitch,w+220*s)); c.scale(s,s)
        leviathan(c,accent,12*q+i,1,pitch,false)
        c.restore()
        // Spray follows the crest immediately in front of the lead whale.
        if(i===3)for(const v of [.19,.78]){
          const age=(q-v)/.22
          if(age<=0||age>=1)continue
          const X=w+110*s-(w+220*s)*v,a=X/w
          const Y=h*(.88-.36*sin(PI*p)+.09*sin(7*a+p*8+2.08)+.025*cos(a*15+p*12))
          c.save();c.translate(X,Y);c.scale(s,s)
          c.globalAlpha*=sin(PI*age)**.6
          oval(c,0,0,12+102*age,3+11*age,null,sky,2)
          for(let j=0;j<(opt?.quality?8:16);j++){
            const dx=(j%2?1:-1)*(18+79*noise(j))*age
            const dy=4*age*(age-1)*(24+58*noise(j+11))
            oval(c,dx,dy,1.8,3+3*noise(j+4),j%3?sky:'#fff6cf',null,1,dx*.012)
          }
          c.restore()
        }
      }
    }
    c.restore()
  }
  return {draw,burst}
}
