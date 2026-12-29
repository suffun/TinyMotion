function glitchScene(){
  const {sin,cos,PI}=Math
  const noise=i=>{const n=sin(i*37.13+2)*42753;return n-Math.floor(n)}
  const phosphors=Array.from({length:3},(_,k)=>{
    const path=new Path2D()
    for(let x=-49+2*k;x<43;x+=6)path.rect(x,-38,1,75)
    return path
  })
  const runs=new WeakMap()
  let polarity=1
  function distort(c,cleanup,p,w){
    if(!cleanup || !c.canvas?.parentElement)return
    if(!runs.has(cleanup)){
      const root=c.canvas.parentElement
      const view=root.ownerDocument.documentElement
      const vw=view.clientWidth,vh=view.clientHeight
      const selector=root.querySelector('[data-fx-item]')?'[data-fx-item]':'main > *, header, footer, body > h1'
      const visible=[...root.querySelectorAll(selector)].filter(el=>{
        if(!el.animate || el.parentElement.closest('[data-fx-item]'))return false
        const r=el.getBoundingClientRect()
        return r.width>0 && r.height>0 && r.bottom>0 && r.right>0 && r.top<vh && r.left<vw &&
          (!el.checkVisibility || el.checkVisibility({opacityProperty:true,visibilityProperty:true}))
      })
      const tracks=[]
      for(const el of visible){
        const i=tracks.length
        const dx=Math.min(90,w*.085)*(i%2?-1:1)
        const frames=[0,.1,-.15,.65,.42,-1,-.8,.24,-.12,0].map(v=>({
          transform:'translate('+v*dx+'px,'+v*7+'px) skewX('+v*16+'deg)',
          textShadow:(v*10)+'px 0 #ff327bb0,'+(-v*10)+'px 0 #00ebffb0'
        }))
        const a=el.animate(frames,{duration:1000,composite:'add',fill:'both'})
        a.pause()
        tracks.push(a)
      }
      runs.set(cleanup,tracks)
      cleanup.push(()=>{tracks.forEach(a=>a.cancel());runs.delete(cleanup)})
    }
    runs.get(cleanup).forEach((a,i)=>a.currentTime=1000*Math.min(1,Math.max(0,(p-.035*(i%4))/.84)))
  }
  function draw({c,t,p,lag=0,dark,accent,density=.85,pull,angle}){
    const k=sin(PI*p)**2, phase=t*2.1, hot='#ff427e', ice='#55faff'
    const kick=Math.pow(Math.max(0,cos(t*1.71)),28)
    if(!p)polarity=dark?-1:1
    const charge=Math.min(1,pull+k), tear=polarity*(1.2+pull*7+kick*5+k*14)
    // Discrete clock slips, followed by a short phase correction.
    const shift=tear*(1-1.75*k*(Math.floor(p*13)%3===1))
    // Lose horizontal sync in pixel steps as the casing changes direction.
    const slip=Math.round(lag*6+polarity*kick*3)
    const scan=t*.29+polarity*(pull*.75+p*2)
    c.save()
    c.rotate(angle*.52-.075+.032*sin(phase))
    const bounce=polarity*k*sin(PI*p*5)
    c.translate(-5,2*sin(phase)-63)
    c.transform(1-.09*bounce,0,.14*bounce,1+.12*bounce,0,0)
    c.translate(0,63)
    function path(d,fill,line,width=1){
      const a=new Path2D(d)
      if(fill){c.fillStyle=fill;c.fill(a)}
      if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(a)}
    }
    function grad(x,y,u,v,...colors){
      const g=c.createLinearGradient(x,y,u,v)
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
      return g
    }
    function box(x,y,w,h,r,f,s){
      c.beginPath();c.roundRect(x,y,w,h,r)
      c.fillStyle=f;c.fill()
      if(s){c.lineWidth=1;c.strokeStyle=s;c.stroke()}
    }
    const shell='M-64 -40 Q-64 -51 -53 -54 L-36 -61 Q-32 -63 -24 -63 H57 Q76 -63 76 -44 V34 Q76 44 67 49 L52 58 Q48 61 38 61 H-46 Q-64 61 -64 43 Z'
    // Residual phosphor trails the eye movement by a few scan lines.
    const tracking=sin(t*1.3)*3+angle*9+polarity*charge*5
    const ghost=tracking-6*lag+polarity*k*5
    function unit(){
      path(shell,grad(0,-63,9,56,'#d0d6fb','#494760','#18172e','#514672','#131128'),'#100e27',2)
      path('M-56 -52 L-32 -61 H59 Q67 -61 71 -55 L54 -46Z',grad(-42,-56,60,-56,'#eeeaff','#8684af','#ccc8e6'))
      for(let i=0;i<8;i++)path('M'+(i*6-24)+' -55 l10 -5',null,'#302c46',2)
      for(let i=0;i<6;i++)path('M61 '+(12+i*5)+' l11 -6',null,'#070919',2.5)
      box(-64,-53,122,114,17,grad(-32,-53,11,61,'#fafaff','#8384ac','#4e4c70','#26233e'),'#201a3d')
      box(-60,-49,114,106,14,grad(-40,-45,38,55,'#373853','#19192f','#454162'),'#aba7d7')
      box(-53,-42,100,83,13,'#080819','#66678f')
      box(-49,-38,92,75,11,grad(0,-38,0,37,'#22405a','#071222','#10142d','#244458'),'#020519')
      c.save()
      c.beginPath();c.roundRect(-49,-38,92,75,11);c.clip()
      c.globalAlpha*=.2;c.fillStyle=accent
      for(let j=-38;j<38;j+=4)c.fillRect(-49,j,92,1)
      c.restore()
      c.save();c.beginPath();c.roundRect(-49,-38,92,75,11);c.clip()
      // RGB phosphor columns show through the scanning raster.
      c.save();c.globalAlpha*=.1+.12*charge
      for(let k=0;k<3;k++){
        c.fillStyle=['#ff426b','#40ffb5','#487bff'][k]
        c.fill(phosphors[k])
      }
      c.restore()
      const row=-38+75*(scan-Math.floor(scan))
      c.fillStyle=grad(0,row-14,0,row,'#51fcff00','#62faff40')
      c.fillRect(-49,row-14,92,14);c.fillStyle='#beffff99';c.fillRect(-49,row,92,1)
      for(let j=0;j<6;j++){
        c.fillStyle=j<charge*6?hot:'#80faff68'
        c.fillRect(-40+j*4,26,2,-2-j*.7)
      }
      c.restore()
      // Collapse the picture into a phosphor line and regain vertical sync.
      const sync=Math.exp(-(((p-.31)/.1)**2))*Math.min(1,k*3)
      c.save();c.scale(1+.1*sync,1-.96*sync)
      const blink=Math.max(0,cos(t*1.92+.7))**90
      for(const side of [-1,1]){
        const ex=side*19-3+tracking,ey=-9+cos(phase)*2+pull*6
        c.fillStyle=side<0?'#ff427e66':'#55faff66'
        c.fillRect(side*19-10+ghost,ey-8,14,16*(1-blink))
        c.save();c.translate(ex,ey);c.scale(1,1-blink*.86)
        c.shadowColor=accent;c.shadowBlur=9
        box(-7,-11,14,22,3,accent)
        box(-4,-9,7,15,2,'#edffff')
        c.restore()
      }
      path(charge>.54?'M-19 15h7v-5h6v10h6v-9h6v4h7':'M-18 12h6v5H5v-5h7',null,charge>.54?hot:ice,4)
      c.restore()
      if(sync>.01){
        c.save();c.globalAlpha*=sync
        c.fillStyle=ice;c.fillRect(-43,-2,80,4)
        c.fillStyle='white';c.fillRect(-38,-1,70,2);c.restore()
      }
      path('M-45 -24 Q-45 -35 -34 -35 H15 L-30 -10 H-45Z','#ffffff14')
      box(-44,46,23,4,2,'#070915')
      box(-42,47,11+9*pull,2,1,hot)
      const active=Math.floor(scan*8)&3
      for(let i=0;i<4;i++)box(15+i*7,45,4,6,1,i===active?accent:'#9694ba')
    }
    for(const s of [-1,1]){
      c.save();c.translate(s*shift,0);path(shell,s===1?hot:ice);c.restore()
    }
    const cut=-23+sin(t*1.6)*15*(1-charge)+charge*polarity*16*sin(p*PI*4+pull*3)
    const bands=[-68,cut,cut+9,22,26,66]
    for(let i=0;i<5;i++){
      c.save();c.beginPath();c.rect(-100,bands[i],200,bands[i+1]-bands[i]);c.clip()
      c.translate(i===1?shift+slip:i===3?-shift-slip*.5:0,0);unit();c.restore()
    }
    for(let i=0;i<24*density;i++){
      const f=(noise(i)+t*.32)%1,s=i%2?1:-1
      c.save();c.globalAlpha*=sin(PI*f)**2
      c.fillStyle=[hot,accent,dark?ice:'#4a389c'][i%3]
      c.fillRect(s*(61+f*22)+5,noise(i+44)*120-60,s*(3+noise(i+82)*12),2+i%4)
      c.restore()
    }
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density=.85,cleanup}){
    distort(c,cleanup,p,w)
    const colors=['#ff3978','#39f6ff',accent,dark?'#eaeaff':'#262047']
    const env=sin(PI*p)**2
    c.save()
    const alpha=c.globalAlpha
    const lock=dark?p:1-p
    const bw=Math.min(w,80+w*lock*1.6),bh=h*lock**2
    for(let i=-1;i<=1;i++){
      c.globalAlpha=alpha*.7*env;c.strokeStyle=colors[i+1];c.lineWidth=3
      c.strokeRect(x-bw/2+i*env*13,y-bh/2,bw,bh)
    }
    // A split scan front unlocks successive rows of displaced signal.
    for(let i=0;i<64;i++){
      const yy=i*h/64, distance=Math.abs(yy-y)/h
      const q=Math.min(1,Math.max(0,(p-distance*.32)/.64))
      const a=sin(PI*q)**2
      if(a<.001)continue
      const side=(dark?1:-1)*(i%2?1:-1), bh=h/64+1
      // Incoming scan lines lock to the bezel in discrete steps.
      const travel=dark?q*q:Math.round((1-q)**3*48)/48
      const start=x+side*(travel*w*1.45-noise(i)*w*(dark?.27:.18*travel))
      const len=w*(.08+noise(i+90)*.49)*(dark?1:.16+travel)
      c.globalAlpha=alpha*a*(.16+.49*density)
      c.fillStyle=colors[i%4];c.fillRect(start,yy,-side*len,bh)
      c.fillStyle=colors[(i+1)%4];c.fillRect(start+side*8,yy,-side*len,2)
      c.fillStyle=dark?'#090c23':'#fffaff'
      for(let j=0;j<12*density;j++){
        if(noise(i*20+j)>.5)c.fillRect(start-side*j*9,yy,side*5,bh*.58)
      }
    }
    c.translate(x,y)
    for(let i=0;i<155*density;i++){
      const a=noise(i)*2*PI,q=Math.max(0,p-noise(i+52)*.28)
      const r=(dark?q*q:(1-p)**4*.42)*Math.hypot(w,h)*(1+noise(i+37)*2)
      c.globalAlpha=alpha*env*.85;c.fillStyle=colors[i%4]
      c.fillRect(cos(a)*r,sin(a)*r,3+noise(i+88)*36,2+i%5)
    }
    c.globalAlpha=alpha*.15*env;c.fillStyle=colors[3]
    for(let j=-y;j<h-y;j+=5)c.fillRect(-x,j,w,1)
    c.restore()
  }
  return {draw,burst}
}

function gravityScene(){
  let start=false
  const {sin,cos,PI}=Math, tau=2*PI
  const clamp=v=>Math.min(1,Math.max(0,v))
  const ease=v=>{v=clamp(v);return v*v*(3-2*v)}
  const seed=i=>{const n=sin(i*135.93+73)*5371;return n-Math.floor(n)}
  const flights=new WeakMap()
  function lift(c,cleanup,p,h,dark){
    if(!cleanup || !c.canvas?.parentElement)return
    if(!flights.has(cleanup)){
      const root=c.canvas.parentElement
      const view=root.ownerDocument.documentElement
      const vw=view.clientWidth,vh=view.clientHeight
      const selector=root.querySelector('[data-fx-item]')?'[data-fx-item]':'main > *, header, footer, body > h1'
      const visible=[...root.querySelectorAll(selector)].filter(el=>{
        if(!el.animate || el.parentElement.closest('[data-fx-item]'))return false
        const r=el.getBoundingClientRect()
        return r.width>0 && r.height>0 && r.bottom>0 && r.right>0 && r.top<vh && r.left<vw &&
          (!el.checkVisibility || el.checkVisibility({opacityProperty:true,visibilityProperty:true}))
      })
      const tracks=[]
      for(const el of visible){
        const i=tracks.length, s=i%2?1:-1
        const frame=(offset,v,spin)=>({offset,
          transform:'translate('+s*32*v+'px,'+(dark?-1:1)*h*v+'px) rotate('+spin*s+'deg)'})
        const a=el.animate([frame(0,0,0),frame(.1,-.02,-2),frame(.46,.13,7),
          frame(.52,.12,6),frame(.83,-.028,-4),frame(.92,.009,1),frame(1,0,0)],
          {duration:1000,fill:'both',composite:'add'})
        a.pause();tracks.push(a)
      }
      flights.set(cleanup,tracks)
      cleanup.push(()=>{tracks.forEach(a=>a.cancel());flights.delete(cleanup)})
    }
    flights.get(cleanup).forEach((a,i)=>a.currentTime=1000*clamp((p-.024*(i%4))/.92))
  }
  function draw({c,t,p,lag=0,dark,accent,density=.85,pull,angle}){
    if(!p)start=dark
    const flip=ease((p-.16)/.54)
    const force=sin(p*PI)**2
    c.save()
    c.rotate(angle*.55+.075*sin(t*1.65))
    function metal(x,y,u,v,...colors){
      const g=c.createLinearGradient(x,y,u,v)
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
      return g
    }
    const gold=metal(-45,-58,49,64,'#784326','#fff4b9','#c5803a','#75401c','#ffd989','#fff9ca','#99592d')
    function arc(rx,ry,from,to,color,width){
      c.beginPath();c.ellipse(0,0,rx,ry,0,from,to)
      c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
    function ball(x,y,r,colors){
      const g=c.createRadialGradient(x-r*.32,y-r*.42,0,x,y,r)
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
      c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
    }
    const brass=['#fffddd','#f2b658','#723513','#ffd794']
    const direction=start?-1:1
    const tilt=-.43+sin(t*.9)*.15+direction*(force*PI+pull*.58)
    // A plumb bob slides against the dial as the field inverts.
    const travel=-.48*lag+direction*(pull*.9+sin(flip*PI)*1.6)
    function orbit(front){
      c.save();c.rotate(tilt)
      const b=front?0:PI, ry=21+pull*12+6*cos(t*1.13)
      arc(86,ry,b,b+PI,'#532d1d',5)
      arc(86,ry,b,b+PI,gold,3)
      arc(86,ry,b,b+PI,'#fff5ca',.7)
      for(let i=0;i<3;i++){
        const mean=t*.72+travel+direction*flip*tau+i*tau/3
        const a=((mean+.28*sin(mean))%tau+tau)%tau
        if((a<PI)===front)ball(86*cos(a),ry*sin(a),(i===0?8:4)*(1+.24*sin(a)),brass)
      }
      c.restore()
    }
    function gimbal(front){
      c.save();c.rotate(-tilt*.68+direction*flip*tau+.72)
      const b=front?0:PI,ry=17+22*force
      arc(76,ry,b,b+PI,'#422b25',3)
      arc(76,ry,b,b+PI,gold,1.7)
      ball(76*cos(b),0,4,brass)
      c.restore()
    }
    gimbal(false)
    orbit(false)
    ball(0,0,65,['#4a5464','#182232','#080f20','#101627'])
    arc(63,63,0,tau,'#562f21',8)
    arc(63,63,0,tau,gold,6)
    arc(58,58,0,tau,'#fbe1a4',1)
    arc(46,46,0,tau,'#d5d5ff55',.8)
    arc(40,40,0,tau,'#ffe4aa30',1)
    // Suspended counterweights ride opposite curved tracks and settle after inversion.
    const settle=sin(PI*flip)*sin(11*flip)
    for(const side of [-1,1]){
      c.save();c.rotate(side*PI/2+side*.48*travel)
      arc(40,40,-.34,.34,gold,2)
      const bob=.31*Math.tanh(travel+.6*settle+side*.33*sin(t*1.8)-lag)
      arc(40,40,-.34,bob,accent,1)
      for(let j=-2;j<=2;j++){
        c.save();c.rotate(.16*j);c.fillStyle='#ffeeb7';c.fillRect(36,-.45,2,.9);c.restore()
      }
      ball(40*cos(bob),40*sin(bob),3.6,brass)
      c.restore()
    }
    c.save();c.rotate(-t*.085-direction*flip*tau/12-travel*.4)
    for(let i=0;i<60;i++){
      c.rotate(tau/60)
      c.fillStyle=i%5?'#c39866':'#ffecb9'
      c.fillRect(-.75,-56,1.5,i%5?3:8)
    }
    for(let i=0;i<48*density;i++){
      const a=seed(i)*tau,r=Math.sqrt(seed(i+99))*44
      c.fillStyle=i%3?'#fff8d68c':accent
      c.fillRect(cos(a)*r,sin(a)*r,1+i%2,1+i%2)
    }
    c.restore()
    c.save()
    c.rotate((start?0:PI)+direction*(PI*flip-.55*pull)+.07*sin(t*2.4)-.32*lag+direction*
      .22*sin(15*(p-.62))*sin(PI*ease((p-.62)/.38)))
    function facet(d,f){
      c.fillStyle=f;c.fill(new Path2D(d))
    }
    c.shadowColor=accent;c.shadowBlur=7+pull*10
    facet('M0 -52 L24 -9 L10 -15 L8 28 L-8 28 L-10 -15 L-24 -9Z',accent)
    c.shadowBlur=0
    facet('M0 -52 L0 28 L-8 28 L-10 -15 L-24 -9Z','#ffffff79')
    facet('M0 -52 L24 -9 L10 -15Z','#0915346b')
    facet('M-21 -12 L0 -52 L-9 -18Z','#fff9de')
    for(let i=0;i<2;i++){
      // Telescoping tail vanes trail the needle and rebound separately.
      c.translate(0,10+4*pull+force*6*sin(PI*p*5-i))
      c.rotate(direction*force*.34*sin(PI*p*4-i*.8))
      facet('M-15 24 L0 16 L15 24 L15 30 L0 22 L-15 30Z',gold)
    }
    c.restore()
    ball(0,0,10,brass);ball(0,0,6,['#ffffff',accent,'#132440'])
    orbit(true)
    gimbal(true)
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density=.85,cleanup}){
    lift(c,cleanup,p,h,dark)
    const dir=dark?-1:1, env=sin(p*PI)**2, span=Math.hypot(w,h)
    c.save()
    const alpha=c.globalAlpha
    c.translate(x,y);c.scale(1,dir)
    // Sweep the dial divisions through the inversion plane.
    c.save();c.rotate(dir*PI*ease(p));c.scale(1,.28+.72*Math.abs(cos(p*PI)))
    const ring=50+span*.48*(dark?p:1-p)**2
    c.globalAlpha=alpha*env*.76
    for(let i=0;i<36;i++){
      c.rotate(tau/36);c.fillStyle=i%3?accent:'#ffc475'
      c.fillRect(-1,ring,2,i%3?7:21)
    }
    c.restore()
    // Expanding elliptical wavefronts and bent lines of force.
    for(let i=0;i<9;i++){
      const q=clamp(((dark?p:1-p)-i*.046)*1.58)
      if(!q)continue
      c.globalAlpha=alpha*sin(q*PI)**2*.65
      c.strokeStyle=i%2?accent:'#ffd990';c.lineWidth=1+i%3
      c.beginPath();c.ellipse(0,q*q*h*.8,span*q,span*q*.22,0,0,tau);c.stroke()
    }
    for(let i=-14;i<=14;i++){
      const dx=i*span/14
      c.globalAlpha=alpha*env*.27;c.strokeStyle=accent;c.lineWidth=1
      c.beginPath();c.moveTo(dx,-h)
      c.bezierCurveTo(dx,h*.18,dx*.08,-h*.18,dx,h);c.stroke()
    }
    for(let i=0;i<112*density;i++){
      const q=clamp((p-seed(i)*.25)/.74)
      const depth=seed(i+132), r=2+depth**4*19
      const u=seed(i+500)*w-x
      // Fall into the focus, then rebound once before settling.
      const impact=clamp((q-.54)/.46)
      const fall=q<.54?(q/.54)**2-1:-.23*sin(impact*PI*2)**2*(1-impact)
      const v=dark?(q*q*2.55-seed(i+300)-.45)*h:fall*(y+90)*(.6+depth)
      const focus=Math.exp(-12*(v/h)**2)
      const xx=(u*(1-.58*focus)+sin(i+q*7)*25+dir*focus*w*.09*sin(q*9))*(dark?1:1-ease(q))
      if(Math.abs(v)>h+220)continue
      c.save();c.translate(xx,v);c.globalAlpha=alpha*env*(.45+.55*depth)
      const tail=r*(dark?2+q*10:10*(1-impact)+.1)
      const trail=c.createLinearGradient(0,0,0,-tail)
      trail.addColorStop(0,accent);trail.addColorStop(1,'transparent')
      c.fillStyle=trail;c.fillRect(-.7,-tail,1.4,tail)
      c.rotate(i+q*(depth+.2)*7);c.scale(r,r)
      for(let j=0;j<3;j++){
        c.rotate(tau/3)
        c.fillStyle=[i%3?accent:'#f3ad56','#fff2c4',dark?'#765843':'#252640'][j]
        c.beginPath();c.moveTo(0,0);c.lineTo(0,-1);c.lineTo(.866,-.5);c.lineTo(.866,.5);c.fill()
      }
      c.restore()
    }
    c.restore()
  }
  return {draw,burst}
}

function candleScene(){
  let cool=false
  const {PI,sin,cos}=Math,tau=PI*2
  const seed=i=>{const n=sin(i*45.8+23)*8547;return n-Math.floor(n)}
  function glow(c,x,y,r,color,amount){
    c.save();c.globalAlpha*=amount
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,'transparent')
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
  }
  function draw({c,t,p,lag=0,dark,accent,density=.85,pull,angle,force=.5}){
    if(!p)cool=dark
    const breath=sin(t*2.7), lift=sin(PI*p)**2
    const draft=-1.1*lag+(cool?-1:1)*(pull*.75+lift*sin(p*PI*2)*1.45)
    c.save();c.rotate(angle*.55)
    function gradient(x,y,u,v,...colors){
      const g=c.createLinearGradient(x,y,u,v)
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
      return g
    }
    function shape(d,color,stroke,width=1){
      const a=new Path2D(d)
      if(color){c.fillStyle=color;c.fill(a)}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(a)}
    }
    function oval(x,y,w,h,color){
      c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
    }
    const gold=gradient(-56,0,56,0,'#452617','#c59155','#fff2ac','#945525','#5b3621','#ffdc93','#51301a')
    // A three-point hanging dish keeps the flame clear of the cord.
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      shape('M0 -79 L52 45',null,'#533828',2)
      c.setLineDash([2,1]);shape('M0 -79 L52 45',null,'#ffe6ac',1.1);c.restore()
    }
    shape('M-57 43 Q-49 67 -12 68 L-7 74 H7 L12 68 Q49 67 57 43Z',gold,'#563327',1)
    oval(0,44,57,15,gold);oval(0,43,54,13,'#4b2f2b')
    oval(0,46,44,9,'#b57d47');oval(0,46,35,7,'#46261e')
    for(let i=0;i<22;i++){
      const x=48*cos(i*PI/21)
      oval(x,50+12*sin(i*PI/21),1,1.5,'#341913ab')
    }
    c.save()
    const wax=gradient(-29,0,29,0,'#aa806e','#f3dbbc','#fff6dd','#f1d3a9','#bf8969','#835846')
    shape('M-29 -11 L-29 43 C-29 54 29 54 29 43 L29 -11Z',wax)
    for(let j=0;j<46;j++){
      const y=j*1.12-10
      shape('M-28 '+y+' q24 12 56 0',null,j%2?'#7543291a':'#fffadd38',.5)
    }
    const melt='M-29 -11 Q-14 -20 29 -11 L28 7 C24 13 25 -6 19 1 C14 8 22 23 15 24 C7 24 16 2 6 1 Q-8 -7 -11 6 C-14 12 -9 33 -17 33 C-23 32 -15 7 -23 6 Q-29 8 -29 -11Z'
    c.shadowColor='#7136178c';c.shadowBlur=3;c.shadowOffsetY=2
    // Warm wax stretches from the lip while the candle body stays rigid.
    const drip=.048*(1+sin(t*.93))+.11*lift
    c.save();c.translate(0,-11);c.transform(1,0,-lag*.055,1+drip,0,0);c.translate(0,11)
    shape(melt,wax);c.shadowColor='transparent'
    shape('M-19 29 Q-19 27 -18 21 M13 20 L13 11',null,'#fffcec',1.3)
    oval(-17,29,2.6,3.4,'#ffdfab')
    oval(-18,28,.85,1.7,'#fffbe6')
    c.restore();c.shadowColor='transparent'
    oval(0,-11,29,8,'#fff6d4');oval(0,-11,24,6,'#d29453')
    oval(0,-10,21,5,'#ffe7ab')
    glow(c,0,-12,45,dark?accent:'#ffbb53',.54)
    shape('M0 -10 Q-3 -18 1 -24',null,'#392226',2.5)
    // Molten wax rocks around the wick after release.
    c.save();c.translate(0,-10);c.rotate(-.13*Math.tanh(angle*4)+.09*sin(p*PI*6)*sin(PI*p))
    oval(0,0,18,3.6,'#ce712e73')
    oval(5+4*lag+2*breath,1,8,.9,'#ffeba0')
    c.restore()
    oval(-9,-12,6,1,'#fffef1')
    oval(1,-23,1.8,2,'#ff6731')
    // Smoke curls off the ember during the pause between flames.
    if(lift>.01){
      c.save();c.globalAlpha*=lift;c.translate(1,-23)
      c.scale(cool?-1:1,1);c.transform(1,0,-draft*.32,1,0,0)
      // Advect the bends up the plume while keeping both edges pinned to the wick.
      const fog=gradient(0,0,0,-66,'#ffce93',dark?'#bddcff99':'#62799b88','#a7c7ef00')
      for(let i=0;i<3;i++){
        c.beginPath()
        for(const side of [-1,1])for(let k=0;k<=36;k++){
          const u=side<0?k/36:1-k/36, phase=u*11-t*3-8*p+i*.65
          const curl=(6+9*force)*sin(phase)+4*sin(phase*1.8)
          const width=(.7+4*u)*(.65+.35*cos(phase+i))
          c.lineTo(u*(curl+(i-1)*6)+side*width,-66*u+3*u*cos(phase))
        }
        c.fillStyle=fog;c.fill()
      }
      c.restore()
    }
    // A detached flame rolls downwind before the wick catches again.
    if(lift>.01){
      const q=cool?1-p:p,side=cool?-1:1
      c.save();c.translate(side*39*sin(PI*q)**2+draft*9,-23-69*q)
      c.rotate(side*(q*3-.7));c.globalAlpha*=lift
      const r=lift*(.8+.4*force)
      c.scale(r,r)
      glow(c,0,0,32,accent,.7)
      shape('M0 8 C-18 0 1 -8 -5 -26 C10 -13 13 3 0 8Z',accent)
      shape('M0 6 Q-7 0 1 -9 Q8 2 0 6Z','#fffce0')
      c.restore()
    }
    const x=sin(4*t)*4+sin(7*t)*2-angle*19+draft*13
    const kindle=lift*sin(PI*p*4)
    const tip=-63+16*kindle+breath*3-pull*9+Math.abs(x)*.32+1.8*sin(13*t)
    glow(c,x*.36,-33,57,accent,(dark?.62:.32)*(1-lift))
    c.save();c.translate(0,-15);c.scale(1+lift*.15-.18*pull,(1-lift*.98)*(1+.45*lift*sin(PI*p*2)*(cool?1:-1)));c.translate(0,15)
    c.shadowBlur=12;c.shadowColor=dark?accent:'#ff9b29'
    shape('M0 -14 C-21 -20 -6 -39 '+x+' '+tip+' C'+(x+4)+' -44 22 -20 0 -14Z',
      gradient(0,-65,0,-14,dark?accent:'#ff8326',dark?'#b4fff4':'#ffe362','#fffbd4','#6d8dee'))
    shape('M0 -17 Q-9 -22 '+(x*.38)+' -42 Q10 -20 0 -17Z','#fffef1')
    c.restore()
    for(let i=0;i<13*density;i++){
      const f=(seed(i)+t*.38)%1
      c.save();c.globalAlpha*=sin(PI*f)
      oval((i%2?1:-1)*(21+seed(i+66)*27)+5*sin(t+i)+draft*19*f,-19-57*f,1.4,2.1,accent)
      c.restore()
    }
    c.restore();c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density=.85,force=.5}){
    const env=sin(p*PI)**2, span=Math.max(w,h)
    const pearl=dark?'#edfff7':'#fff6d2'
    c.save()
    const alpha=c.globalAlpha
    glow(c,x,y,Math.min(180,span*(.1+.3*p)),accent,env*.22)
    // Two curved ember trails unwind from the wick or spiral back into it.
    c.save();c.translate(x,y)
    for(const side of [-1,1]){
      c.beginPath()
      for(let i=0;i<=24;i++){
        const u=Math.max(0,(dark?p:1-p)-i*.009)
        const dx=side*span*.32*u*sin(u*8),dy=-h*u*u*1.3
        if(!i){
          glow(c,dx,dy,26,accent,env)
          c.moveTo(dx,dy)
        }else c.lineTo(dx,dy)
      }
      c.globalAlpha=alpha*env*.8;c.lineWidth=3;c.strokeStyle=side<0?accent:pearl;c.stroke()
    }
    c.restore()
    // Returning embers spiral into the wick and kindle a compact amber flare.
    const drawIn=(1-p)**3
    if(!dark)glow(c,x,y,12+54*drawIn,'#ffbc58',sin(PI*p)**2*.74)
    // Curling translucent veils rise from the wick and fan out.
    for(let i=0;i<8;i++){
      const q=Math.max(0,(dark?p:drawIn)-i*.035), side=i%2?1:-1
      if(!q)continue
      const xx=x+side*Math.min(w,490)*(.16+seed(i)*.47)*q, yy=y-q*h*1.55
      const bend=sin(7*p+i)*Math.min(w,380)*(.08+.19*force)*q
      const g=c.createLinearGradient(x,y,xx,yy)
      g.addColorStop(0,'transparent');g.addColorStop(.67,i%2?accent:pearl);g.addColorStop(1,'transparent')
      c.globalAlpha=alpha*env*.15
      c.beginPath();c.moveTo(x,y)
      c.bezierCurveTo(x-bend,y-h*.31,xx+bend,yy+h*.36,xx,yy)
      c.bezierCurveTo(xx+bend+side*(24+33*force)*q,yy+h*.29,x-bend,y-h*.16,x,y)
      c.fillStyle=g;c.fill()
    }
    for(let i=0;i<3+8*density;i++){
      const q=Math.min(1,Math.max(0,((dark?p:1-p)-seed(i)*.32)/.68))
      if(!q || q===1)continue
      const dx=seed(i+90)*w-x
      const xx=x+dx*Math.min(1,q*2)+sin(i+q*8)*q*52
      const yy=y+(h-y)*seed(i+12)*sin(q*PI)-q*q*(y+160)
      const r=(9+seed(i+34)**3*24)*Math.min(1,w/540)*Math.sqrt(q*2)
      c.save();c.globalAlpha=alpha*sin(PI*q)**2*.48
      c.translate(xx,yy);c.rotate(.22*sin(i+6*q)+dx/w*.38);c.scale(r,r)
      glow(c,0,0,2,accent,.45)
      const g=c.createLinearGradient(0,-1,0,1.85)
      g.addColorStop(0,pearl);g.addColorStop(.61,accent);g.addColorStop(1,'transparent')
      const sway=.55*sin(i+q*11)
      c.beginPath();c.arc(0,0,1,PI,tau)
      c.bezierCurveTo(1,.6,1+sway,1,1+sway,1.55)
      for(let j=0;j<3;j++){
        const a=1+sway-j*2/3
        c.quadraticCurveTo(a-.33,.72,a-2/3,1.55)
      }
      c.quadraticCurveTo(-1,.9,-1,0);c.fillStyle=g;c.fill()
      c.fillStyle='#2b214e'
      for(const s of [-1,1]){
        c.beginPath();c.ellipse(s*.34,-.11,.105,.19,0,0,tau);c.fill()
      }
      c.beginPath();c.arc(0,.24,.105,0,tau);c.fill()
      c.restore()
    }
    for(let i=0;i<115*density;i++){
      const q=(seed(i)+(dark?p:1-p)*.83)%1
      c.globalAlpha=alpha*env*sin(q*PI)
      c.fillStyle=i%3?pearl:accent
      const a=i*2.4+p*8,r=drawIn*span*(.16+.69*seed(i+91))
      const px=dark?w*seed(i+91)+sin(i+p*8)*32:x+r*cos(a)
      const py=dark?h*(1-q):y+r*.72*sin(a)-44*drawIn
      c.beginPath();c.ellipse(px,py,1+i%3,2+i%5,dark?.25:a,0,tau);c.fill()
    }
    c.restore()
  }
  return {draw,burst}
}
