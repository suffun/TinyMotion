function stormScene(){
  const {sin,cos,PI}=Math, tau=2*PI
  let seed=471
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const rain=Array.from({length:420},()=>[random(),random(),random()])
  const forks=Array.from({length:10},(_,i)=>{
    const a=tau*(i+.22+random()*.5)/10
    const point=(u,v)=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)]
    function fracture(u,v,len,slope,n){
      const path=[point(u,v)]
      let drift=0
      for(let j=1;j<=n;j++){
        drift=drift*.74+(random()-.5)*len*3/n
        path.push(point(u+len*j/n,v+slope*len*j/n+drift))
      }
      return path
    }
    const trunk=fracture(0,0,1,0,70), lines=[trunk]
    for(let j=3;j<55;j+=5){
      const [x,y]=trunk[j]
      lines.push(fracture(j/70,y*cos(a)-x*sin(a),.05+random()*.17,(random()>.5?1:-1)*(.4+random()),16))
    }
    return {lines,start:.08+.18*random()}
  })
  // Cache the optical depth and slant lighting of a turbulent cloud bank.
  let bank
  function cloud(){
    const layer=document.createElement('canvas'),w=layer.width=400,h=layer.height=240
    const ctx=layer.getContext('2d'),im=ctx.createImageData(w,h)
    const grid=Float32Array.from({length:16384},()=>random()-.5)
    const smooth=x=>x*x*(3-2*x)
    function noise(x,y){
      const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
      const a=(i+128*j)&16383
      return (grid[a]*(1-u)+grid[(a+1)&16383]*u)*(1-v)+(grid[(a+128)&16383]*(1-u)+grid[(a+129)&16383]*u)*v
    }
    const depth=new Float32Array(w*h)
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=i*.5-100,y=j*.5-80
      let d=Math.max(42-Math.hypot(x+6,y+25),31-Math.hypot(x-32,y+10),
        27-Math.hypot(x+46,y+7),20-Math.hypot(x-65,y),17-Math.hypot(x+70,y-2),29-Math.hypot(x*.34,y*1.36))
      for(let k=0;k<6;k++){
        const f=1.93**k
        d+=noise(x*f*.034+71,y*f*.04+26)*21/f
      }
      depth[j*w+i]=Math.max(0,d)
    }
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const a=i+w*j,d=depth[a]
      if(!d)continue
      let sun=0
      for(const k of [2,5,12,26,50])sun+=Math.tanh((d-(depth[a-k*w-Math.floor(k*.6)]||0))/k)
      const v=Math.max(0,Math.min(1,.41+sun*.19-j/h*.29+.16*Math.exp(-d*.19)))
      im.data.set([32+213*v,43+203*v,70+185*v,255*(1-Math.exp(-d*.33))],a*4)
    }
    ctx.putImageData(im,0,0)
    return layer
  }
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle}){
    bank ||= cloud()
    const opacity=c.globalAlpha
    c.save();c.rotate(angle*.48)
    const strike=Math.exp(-((p-.19)**2)/.003)+.65*Math.exp(-((p-.34)**2)/.002)
    const recoil=sin(tau*3*p)*Math.exp(-4*p)*(1-p)
    const wind=26*recoil+7*sin(t*1.37)+4*sin(t*2.9)-15*lag
    const gust=Math.tanh(angle*3)*24+sin(p*tau)*14+wind
    const power=Math.min(1,.31+.13*sin(t*2)+pull*.48+strike)
    c.translate(0,-65);c.scale(1+.075*pull-.06*strike,1-.09*pull+.12*strike);c.translate(0,65)
    for(let i=0;i<12+42*density;i++){
      const [u,v,z]=rain[i],f=(t*(.86+z)+v+p*3)%1
      c.globalAlpha=opacity*sin(PI*f)*(.35+.6*z)
      c.strokeStyle=dark?'#bedfff':'#416790';c.lineWidth=.45+z
      const x=(u-.5)*145+(gust-9)*f+wind*f*(1-f)*(1+z),y=6+f*f*(66+13*pull)
      c.beginPath();c.moveTo(x,y);c.lineTo(x-1-f+gust*.12,y+3+f*(10+6*pull));c.stroke()
    }
    c.globalAlpha=opacity
    // A backlit anvil shears away from the lower shelf in a crosswind.
    c.save();c.translate(-gust*.41,-8+2*cos(t*.93));c.scale(-1,1)
    c.globalAlpha*=.63;c.drawImage(bank,-86,-72,177,93);c.restore()
    c.save();c.translate(0,-65)
    c.transform(1+.14*recoil,0,.004*gust,1-.18*recoil,0,0)
    c.drawImage(bank,-100,-15,200,120);c.restore()
    // A lower shelf of cloud slides across the illuminated core.
    c.globalAlpha=opacity*.52
    c.drawImage(bank,-61-gust*.4,-26+3*sin(t)+10*pull+12*recoil,133,57)
    c.globalAlpha=opacity
    c.save();c.globalCompositeOperation='source-atop'
    const glow=c.createRadialGradient(-8+gust*.4,12,0,-8,12,57+23*strike)
    glow.addColorStop(0,'white');glow.addColorStop(.32,accent);glow.addColorStop(1,accent+'00')
    c.globalAlpha=opacity*power;c.fillStyle=glow;c.fillRect(-75,-51,140,98);c.restore()
    // Sheet lightning spreads sideways through the cloud before grounding.
    c.save();c.globalCompositeOperation='source-atop';c.globalAlpha*=power*.75
    c.beginPath()
    for(const side of [-1,1]){
      c.moveTo(-2,8)
      for(let k=1;k<=13;k++){
        const x=side*k*5+gust*.1,y=4-k*1.15-12*rain[k+17*side+20][0]
        c.lineTo(x,y)
        if(k%4===0){c.lineTo(x+side*8,y-9);c.lineTo(x,y)}
      }
    }
    c.strokeStyle='#d5efff';c.lineWidth=.65+strike;c.stroke();c.restore()
    // Charged beads gather on the lee side before falling free.
    for(let i=0;i<3+6*density;i++){
      const [u,v,z]=rain[i],age=(v+t*(.67+.3*z))%1
      const fall=Math.max(0,(age-.46)/.54)
      const X=(u-.5)*107+gust*(.18+.27*fall),Y=13-9*Math.abs(2*u-1)+fall*fall*66
      c.globalAlpha=opacity*sin(PI*age)*.85
      c.beginPath();c.ellipse(X,Y,1+z,1+z+fall*4,-gust*.005,0,tau)
      c.fillStyle=dark?'#dcf9ff':'#7398ce';c.fill()
    }
    c.lineJoin='round';c.shadowColor=accent;c.shadowBlur=density>.55?8:3
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(-2,8)
      for(let i=1;i<=32;i++){
        const y=i*(2.3+.49*pull),x=5*sin(i*.31)-i*.65+rain[i][0]*6+(i>12?16:0)+(i>21?-12:0)+gust*i/32+strike*9*sin(i*.45)
        c.lineTo(x+sin(i+t*3)*.8,8+y)
        if(i===8||i===17||i===22){
          const sign=i===17?1:-1
          c.lineTo(x+sign*12,y+16);c.lineTo(x+sign*9,y+17);c.lineTo(x+sign*20,y+29);c.moveTo(x,8+y)
        }
      }
      c.globalAlpha=opacity*[.22,.66,1][j]*Math.min(1,power+.5)
      c.strokeStyle=j===2?'#fff':accent;c.lineWidth=[6,2.8,1.15][j];c.stroke()
    }
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density}){
    const R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))
    c.save()
    const alpha=c.globalAlpha
    c.lineCap=c.lineJoin='round'
    for(let i=0;i<Math.min(rain.length,80+density*340);i++){
      const [u,v,z]=rain[i], k=(v+(dark?p:1-p)*(1+z*2))%1
      const X=u*(w+h*.32)-h*.32*k,Y=k*(h+100)-50
      c.globalAlpha=alpha*sin(PI*p)*(.12+.56*z)
      c.beginPath();c.moveTo(X,Y);c.lineTo(X-4-11*z,Y+12+34*z)
      c.strokeStyle=dark?'#b6cdff':'#5268ae';c.lineWidth=.5+z*1.5;c.stroke()
    }
    c.translate(x,y)
    // A stepped leader grounds outward. The return stroke collects at the core.
    const front=dark?Math.min(1,p*3):Math.max(0,1-p*1.45)
    c.save();c.globalAlpha=alpha*sin(PI*front)**2
    c.beginPath()
    for(let i=0;i<14+22*density;i++){
      const [u,v,z]=rain[i],a=tau*u+front*.23
      const r=(24+front*(78+87*v)),d=10+24*z
      c.moveTo(r*cos(a),r*sin(a));c.lineTo((r+d)*cos(a+.04),(r+d)*sin(a+.04))
    }
    c.strokeStyle=dark?'#bcceff':'#ffcd74';c.lineWidth=1.5;c.stroke();c.restore()
    for(let i=0;i<Math.min(forks.length,5+5*density);i++){
      const {lines,start}=forks[i],u=(p-start)/(dark?.66:.73)
      if(u<=0||u>=1)continue
      const a=alpha*Math.min(1,u*7,4*(1-u))*(.45+.55*cos(10*u)**4)
      const reach=Math.min(1,(dark?u:1-u)*2.6)
      for(let j=0;j<lines.length;j++){
        const line=lines[j], count=j?Math.min(17,Math.floor((70*reach-(5*j-2))*1.6)):Math.ceil(71*reach)
        if(count<2)continue
        c.beginPath()
        for(let k=0;k<count;k++)c.lineTo(line[k][0]*R,line[k][1]*R)
        for(const [width,color,opacity] of j?[[2,accent,.45],[.85,'#e7eeff',.9]]:
          [[30,'#716eff',.09],[13,accent,.25],[6,'#839dff',.65],[2.7,'#fffdee',1]]){
          c.globalAlpha=a*opacity;c.lineWidth=width;c.strokeStyle=color;c.stroke()
        }
      }
    }
    // A hot return pulse runs along each existing channel.
    c.save();c.lineWidth=3.2;c.strokeStyle=dark?'#fffddd':'#ffbd56'
    c.beginPath()
    for(let i=0;i<Math.min(forks.length,5+5*density);i++){
      const {lines,start}=forks[i],u=(p-start-.085)/.46
      if(u<=0||u>=1)continue
      const head=Math.round(70*(dark?1-u:u)),path=lines[0]
      for(let k=Math.max(0,head-4);k<=Math.min(70,head+4);k++){
        const [X,Y]=path[k]
        if(k===Math.max(0,head-4))c.moveTo(X*R,Y*R)
        else c.lineTo(X*R,Y*R)
      }
    }
    c.globalAlpha=alpha*.9;c.stroke();c.restore()
    const halo=c.createRadialGradient(0,0,0,0,0,R*.5)
    halo.addColorStop(0,'#fffde7');halo.addColorStop(.25,'#b8cbff88');halo.addColorStop(1,'#857aff00')
    c.globalAlpha=alpha*Math.exp(-((p-(dark?.28:.73))**2)/.017)*Math.min(1,p*8)
    c.fillStyle=halo;c.fillRect(-x,-y,w,h)
    c.restore()
  }
  return {draw,burst}
}

function waterScene(){
  const {PI,sin,cos}=Math, tau=PI*2
  let seed=802
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const spray=Array.from({length:190},()=>[rand()*tau,rand(),rand(),rand()])
  function ramp(g,...colors){
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function pearl(c,x,y,r,color){
    const g=ramp(c.createRadialGradient(x-r*.33,y-r*.48,0,x,y,r),'#ffffff','#aaffff',color,'#1259ad','#88faff')
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=g;c.fill()
  }
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle}){
    const phase=t*.91+p*tau,opacity=c.globalAlpha
    const rebound=sin(p*tau*3.5)*Math.exp(-4*p)
    const slosh=Math.tanh(3*angle-1.4*lag)+.78*rebound
    const stretch=1+.15*pull+.024*sin(t*2)+.09*sin(p*tau*3)*sin(p*PI)
    function orbit(front){
      for(let i=0;i<8*density;i++){
        const a=i*2.4+t*.57+p*tau+pull*.8,z=sin(a)
        if((z>0)!==front)continue
        const size=(1+spray[i][1]*4)*(1+.38*z)
        pearl(c,(71-11*pull)*cos(a),16+42*z-24*cos(a)+pull*14,size,accent)
      }
    }
    orbit(false)
    c.save();c.rotate(angle*.48);c.translate(0,-73)
    c.transform(1,0,.055*slosh,1,0,0)
    c.scale(1/Math.sqrt(stretch),stretch);c.translate(0,73)
    const drop=new Path2D('M0 -73 C-4 -44 -54 -16 -54 19 C-54 90 54 90 54 19 C54 -16 4 -44 0 -73Z')
    c.fillStyle=ramp(c.createRadialGradient(-9,15,4,0,16,60),dark?'#123455':'#d8f6ff',accent+'80','#197caaac','#043654','#96f6ff')
    c.fill(drop);c.save();c.clip(drop)
    c.translate(0,5*sin(phase)-pull*15);c.rotate(-angle*.6-.2*slosh+.05*sin(t*1.5))
    // Let the distant crests trail the front edge as the drop rocks.
    const wave=j=>sin(phase+j*1.5)*11+slosh*12+lag*(3-j)*4
    for(let j=0;j<4;j++){
      const y=2+j*6,v=wave(j)
      c.beginPath();c.moveTo(-70,y);c.bezierCurveTo(-18,y+v*2,14,y-v*2,70,y)
      c.lineTo(70,100);c.lineTo(-70,100);c.closePath()
      c.fillStyle=ramp(c.createLinearGradient(0,y,0,73),'#ecffff73',accent+'65','#09326488','#6dffffad')
      c.fill();c.strokeStyle='#d2ffff88';c.lineWidth=.6;c.stroke()
    }
    c.save();c.clip()
    // A raised meniscus wraps around the front of the liquid.
    const crest=wave(3)
    c.beginPath();c.moveTo(-70,20)
    c.bezierCurveTo(-18,20+crest*2,14,20-crest*2,70,20)
    c.bezierCurveTo(14,30-crest*2,-18,27+crest*2,-70,20)
    c.fillStyle=ramp(c.createLinearGradient(-50,0,50,0),'#98fdff44','#ffffffdc','#79efff55','#faffffbf');c.fill()
    // Trace ribbons of focused light beneath the nearest moving wave.
    for(let i=0;i<4+5*density;i++){
      const a=phase+i*1.91,x=-52+i*104/Math.max(1,Math.ceil(4+5*density)-1)+5*sin(a)
      const bend=14*cos(a*.87)+slosh*18
      const beam=ramp(c.createLinearGradient(x,0,x+bend,72),'#faffff00','#acffff70','#61eaff00')
      c.beginPath();c.moveTo(x,-14)
      c.bezierCurveTo(x+7,19,x+bend-10,37,x+bend+16,72)
      c.quadraticCurveTo(x+bend+9,28,x+3,-14)
      c.fillStyle=beam;c.fill()
    }
    c.restore()
    // Refracted light pools follow the shifting surface.
    for(let j=0;j<6;j++){
      const a=phase+j*1.7
      c.beginPath();c.ellipse(15*sin(a),31+j*5,20+8*cos(a),3+2*sin(a),.2*cos(a),.25,4.7)
      c.lineWidth=1.1+.7*cos(a);c.strokeStyle='#9fffff66';c.stroke()
    }
    for(let i=0;i<8+15*density;i++){
      const [a,b,z]=spray[i],f=(z+t*(.13+.09*b))%1
      c.globalAlpha=opacity*sin(PI*f)*.83
      pearl(c,41*cos(a)+3*sin(a+phase)-slosh*11*f,64-80*f,.5+b*b*2.6,accent)
    }
    c.restore()
    const highlight=(path,...colors)=>{
      c.fillStyle=ramp(c.createLinearGradient(-45,-18,22,58),...colors)
      c.fill(new Path2D(path))
    }
    highlight('M-45 17 Q-44 -6 -5 -47 Q-23 -16 -29 1Z M-46 22 L-30 6 Q-35 25 -39 35Z','#fff','#e9ffff99','#aefeff00')
    highlight('M-39 43 Q-3 78 47 22 Q21 89 -39 43Z M14 -39 Q62 8 46 30 Q47 1 14 -39Z','#fff0','#8ffaff66','#fffffff0')
    const glint=phase*.72+slosh+lag*.52+.14*sin(phase*2.3)
    c.save();c.clip(drop)
    const lens=c.createRadialGradient(-13+9*sin(glint),12,26,0,19,55)
    c.fillStyle=ramp(lens,'#ffffff00','#06285822','#05387480','#baffffc9')
    c.fillRect(-55,-74,110,150)
    c.beginPath();c.arc(0,19,49,1.05+.32*sin(glint),2.14+.26*sin(glint))
    c.strokeStyle='#e0ffffcf';c.lineWidth=1.6;c.stroke()
    c.restore()
    // A pendant bead stretches the lower meniscus, then snaps back.
    const neck=3+8*pull+11*Math.abs(rebound),dx=-lag*7
    c.beginPath();c.moveTo(-9,68);c.quadraticCurveTo(dx,69,dx,69+neck)
    c.quadraticCurveTo(dx+2,69,9,68);c.fillStyle='#53cdf8ac';c.fill()
    // Pinch off a bead, then retract the neck before the next oscillation.
    const fall=Math.min(1,Math.max(0,(p-.09)*2.1))
    const bead=3.4+pull*1.7
    pearl(c,dx,69+neck,bead*(1-.85*sin(PI*fall)),accent)
    if(fall>0&&fall<1){
      c.save();c.globalAlpha*=Math.min(1,5*(1-fall))
      pearl(c,dx+fall*(10*slosh-12*lag),69+neck+46*fall*fall,bead*(1+.5*sin(PI*fall)),accent)
      c.restore()
    }
    c.strokeStyle='#b3faff';c.lineWidth=1.35;c.stroke(drop)
    c.restore()
    orbit(true)
  }
  function burst({c,w,h,x,y,p,dark,accent,density}){
    const R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))
    c.save();c.translate(x,y)
    const alpha=c.globalAlpha
    // Crown jets follow ballistic arcs. Returning water spirals into the drop.
    const phase=dark?p:1-p
    // Lift a continuous scalloped sheet between the spray jets.
    const lift=Math.min(1,phase*2.15)
    if(lift>0&&lift<1){
      const span=23+113*lift,high=sin(PI*lift)
      c.save();c.globalAlpha=alpha*high
      c.translate(0,32);c.beginPath()
      for(let i=0;i<=64;i++){
        const a=PI*i/64
        c.lineTo(span*cos(a),span*.32*sin(a)-high*(16+28*cos(8*a+(dark?lift:-lift))**6))
      }
      c.strokeStyle='#c9ffff';c.lineWidth=2;c.stroke()
      c.ellipse(0,0,span,span*.32,0,PI,0,true)
      c.fillStyle=ramp(c.createLinearGradient(0,-38,0,40),'#eaffffbe',accent+'88','#147de214');c.fill()
      c.restore()
    }
    const jets=8+Math.round(density*8),steps=density>.55?180:96
    for(let i=0;i<jets;i++){
      const [a,b,z]=spray[i],v=(phase-.09*z)*2.1
      if(v<=0||v>=1)continue
      const theta=tau*i/jets+(dark?.18:1.38)*v
      const r=26+v*(55+78*b),height=4*v*(1-v)*(30+60*z)
      const X=r*cos(theta),Y=r*.37*sin(theta)-height+32
      c.globalAlpha=alpha*sin(PI*v)
      c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X*.86,Y-height*.23,X*.68,Y+height*.43)
      c.lineWidth=1+3*(1-v);c.strokeStyle='#86ebffb8';c.stroke()
      pearl(c,X,Y,2+3*b,accent)
    }
    for(let j=0;j<(density>.55?5:3);j++){
      const u=phase-j*.064
      if(u<=0)continue
      const radius=R*(1-(1-Math.min(1,u))**2)*1.25
      const band=c.createRadialGradient(0,0,radius*.71,0,0,radius*1.08)
      ;['#00adff00','#0065bb47','#36e6ec99','#cffeffaa','#2abfff00'].forEach((s,i)=>band.addColorStop(i/4,s))
      c.globalAlpha=alpha*(1-u)*Math.min(1,u*14)
      c.fillStyle=band;c.fillRect(-x,-y,w,h)
      for(let k=0;k<(density>.55?6:4);k++){
        c.beginPath()
        for(let i=0;i<=steps;i++){
          const a=tau*i/steps
          const r=radius*(.96-k*.016+.023*sin(7*a+u*13+k*.5)+.015*cos(13*a-u*12)+.007*sin(32*a+u*24+k))
          c.lineTo(cos(a)*r,sin(a)*r)
        }
        c.closePath()
        c.strokeStyle=k===0?'#eaffff':k%2?accent:dark?'#8aeaff':'#168cd8'
        c.lineWidth=k===0?3:1;c.stroke()
      }
    }
    for(let i=0;i<Math.min(spray.length,32+density*158);i++){
      const [theta,b,z,k]=spray[i],u=Math.max(0,((dark?p:1-p)-.24*z)/.76)
      const a=theta+(dark?.25:1.9)*u
      if(u<=0||u>=1)continue
      const r=R*(.14+b)*(1-(1-u)**3)
      c.globalAlpha=alpha*sin(PI*u)**.5
      c.save();c.translate(r*cos(a),r*sin(a)+u*u*h*.34)
      c.rotate(a);c.scale(1+2*(1-u)**5,1)
      pearl(c,0,0,1+11*k**3,accent);c.restore()
    }
    c.restore()
  }
  return {draw,burst}
}

function frostScene(){
  const {PI,sin,cos}=Math,tau=PI*2
  let seed=393
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const snow=Array.from({length:185},()=>[rand(),rand(),rand(),rand()])
  let winding=1
  function ring(c,r,color,width){
    c.beginPath();c.arc(0,0,r,0,tau)
    if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
    else {c.fillStyle=color;c.fill()}
  }
  const cuts=new Map()
  function cut(path){
    if(!cuts.has(path))cuts.set(path,new Path2D(path))
    return cuts.get(path)
  }
  function ice(c,r,accent){
    c.save();c.scale(r/80,r/80)
    const facet=(path,color)=>{c.fillStyle=color;c.fill(cut(path))}
    facet('M0 -80 L9 -61 6 -36 -6 -36 -9 -61Z','#bbf6ff')
    facet('M0 -80 L0 -38 -9 -61Z','#fff')
    facet('M0 -80 L9 -61 0 -48Z',accent)
    facet('M0 -48 L9 -61 6 -36Z','#568ed6')
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1)
      facet('M4 -54 L20 -68 18 -57 4 -44Z','#8cd6ff')
      facet('M4 -54 L20 -68 14 -59 4 -49Z','#ecffff')
      facet('M4 -65 L13 -76 11 -68 5 -60Z','#d8ffff')
      facet('M6 -59 L15 -64 9 -57Z','#4a91ce')
      c.restore()
    }
    c.restore()
  }
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle,force=.5}){
    c.save();c.rotate(.52*angle+.025*sin(t));c.translate(0,1.4*cos(t*1.2))
    const steel=c.createLinearGradient(-39,-51,39,51)
    ;['#5781be','#efffff','#94deff','#4677b2','#fff','#629eda'].forEach((s,i)=>steel.addColorStop(i/5,s))
    c.shadowColor='#1e5aa66b';c.shadowBlur=12;c.shadowOffsetY=5
    ring(c,56,steel);c.shadowColor='transparent'
    // The escapement kicks the crystal rim once per second.
    const tick=Math.min(1,t%1*5)
    const kick=sin(tick*PI*2)*(1-tick)**2
    const snap=sin(tau*p*3)*Math.exp(-3*p)*(1-p)
    const wind=pull*.48+winding*(PI*p/3+.34*snap)-.16*lag+.05*kick
    c.save();c.rotate(.055*sin(t*.65)+wind)
    for(let i=0;i<12;i++){
      const bloom=sin(PI*p)**2*(.55+.9*force)*(1+cos(i*PI/3-p*tau*2))
      // Alternate hinged blades fold against the bezel as the clock winds.
      c.save();c.translate(0,-49)
      c.rotate((i%2?1:-1)*(.59*pull+.77*snap+.18*bloom));c.translate(0,49)
      const flash=Math.max(0,cos(i*PI/6-wind*3-t*.68))**26
      if(flash>.05){
        c.beginPath();c.moveTo(-3,-44);c.lineTo(0,-74);c.lineTo(3,-41)
        c.strokeStyle='rgba(224,251,255,'+flash*.86+')';c.lineWidth=1.3;c.stroke()
      }
      ice(c,i%2?63+4*kick+2*sin(t+i*PI/3+wind*2)+9*pull+8*bloom:77+6*pull+6*bloom,accent);c.restore()
      c.rotate(PI/6)
    }
    c.restore()
    ring(c,54,steel);ring(c,50,'#22477d')
    const dial=c.createRadialGradient(-13,-15,1,0,0,49)
    dial.addColorStop(0,dark?'#305387':'#e4ffff');dial.addColorStop(.75,dark?'#102452':'#abddfc')
    dial.addColorStop(1,dark?'#03183f':'#679ed7')
    ring(c,48,dial);ring(c,46,'#eaffff',.8)
    const ink=dark?'#d9ffff':'#19396a'
    c.save()
    for(let i=0;i<60;i++){
      c.fillStyle=i%5?ink:dark?'#fff':'#112e59'
      if(i%5)c.fillRect(-.53,-43,1.06,2.6)
      else{
        c.fill(new Path2D('M0 -45 L2 -40 0 -35 -2 -40Z'))
        c.beginPath();c.moveTo(0,-30);c.lineTo(6,-11);c.lineTo(0,0);c.lineTo(-6,-11);c.closePath()
        c.strokeStyle=dark?'#95eaff48':'#3778bd55';c.lineWidth=.85;c.stroke()
      }
      c.rotate(tau/60)
    }
    c.restore()
    ring(c,32,ink,.6)
    c.save();c.rotate(-wind)
    for(let i=0;i<12;i++){
      c.rotate(PI/6)
      c.fillStyle=i%2?accent:steel
      c.fill(new Path2D('M0 -31 L2 -25 0 -17 -2 -25Z'))
      c.fillStyle='#ffffffbc';c.fill(new Path2D('M0 -31 L0 -18 -1.6 -25Z'))
    }
    c.restore()
    // An open balance wheel ticks behind the hands under a sapphire jewel.
    c.save();c.rotate(.5*sin(t*PI*4)+wind*2.5-.27*lag)
    ring(c,11,'#0e2855',3);ring(c,9,steel,1.2)
    for(let i=0;i<12;i++){
      c.rotate(PI/6);c.fillStyle=i%3?steel:'#f6dfa5'
      c.fillRect(-.75,-12,1.5,i%3?2:11)
    }
    c.restore()
    ring(c,13,steel,1.3)
    function hand(a,len,width,color){
      c.save();c.rotate(a)
      c.beginPath();c.moveTo(0,-len);c.lineTo(width,-len*.63);c.lineTo(0,8);c.lineTo(-width,-len*.63);c.closePath()
      c.fillStyle=color;c.fill();c.strokeStyle=dark?'#ffffff':'#244177';c.lineWidth=.8;c.stroke()
      c.restore()
    }
    if(!p)winding=dark?-1:1
    const advance=winding*(1-(1-p)**3+.028*sin(p*tau*4)*sin(PI*p))
    hand(-1.05+t*tau/43200+advance*tau-pull*.25,26,3.8,ink)
    hand(.87+t*tau/3600+advance*tau*2-pull*PI,35,2.7,ink)
    c.save()
    c.rotate(2.6+(Math.floor(t)+1-(1-tick)**3+.45*kick)*tau/60-pull*.55-advance*tau*3)
    c.fillStyle=accent;c.fillRect(-.85,-40,1.7,52);c.fillRect(-2,8,4,6)
    c.restore()
    // Dendrites creep inward over the hands from the cold rim.
    const freeze=Math.min(1,pull+sin(PI*p)**2)
    c.save();c.beginPath()
    for(let i=0;i<9;i++){
      c.rotate(tau/9)
      const depth=6+(12+14*snow[i][0])*freeze
      c.moveTo(0,-46);c.lineTo(0,-46+depth)
      for(let j=1;j<=3;j++){
        const y=-46+depth*j*.21,w=depth*(.32-.05*j)
        c.moveTo(-w,y+w);c.lineTo(0,y);c.lineTo(w,y+w)
      }
    }
    c.strokeStyle='#5088d755';c.lineWidth=2.5;c.stroke()
    c.strokeStyle='#f2ffffda';c.lineWidth=.9;c.stroke();c.restore()
    ring(c,5.2,steel);ring(c,2.7,accent)
    c.fillStyle='#ffffff24';c.fill(new Path2D('M-43 -12 A45 45 0 0 1 35 -28 Q-8 -18 -40 18Z'))
    for(let i=0;i<4+density*9;i++){
      const [u,v,z]=snow[i],a=tau*u+t*.09,r=55+24*v
      const s=(.5+.5*sin(t*2.2+z*tau))**4*4
      c.save();c.translate(cos(a)*r,sin(a)*r)
      c.fillStyle='#fff';c.fillRect(-s,-.6,s*2,1.2);c.fillRect(-.6,-s,.75,s*2);c.restore()
    }
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density,force=.5}){
    const R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))
    c.save()
    const alpha=c.globalAlpha
    c.translate(x,y)
    const growth=dark?p:1-p
    const radius=R*(1-(1-Math.min(1,growth*1.47))**2)
    c.globalAlpha=alpha*sin(PI*p)**.6
    ring(c,radius,'#aeeaff77',1.25)
    c.save();c.rotate(-.4*(1-growth)**3)
    for(let i=0;i<60;i++){
      c.fillStyle=i%5?'#c8f6ff':accent
      c.fillRect(-1.5,-radius,i%5?1.5:4,radius*(i%5?.035:.11))
      c.rotate(tau/60)
    }
    c.restore()
    c.save();c.rotate(tau*growth)
    c.beginPath();c.moveTo(0,0);c.lineTo(0,-radius)
    c.strokeStyle=dark?'#fff':'#448ace';c.lineWidth=2.5;c.stroke()
    c.restore()
    // Sixfold dendrites grow out from the advancing second marks.
    function branch(length,depth,growth){
      if(growth<=0)return
      c.moveTo(0,0);c.lineTo(0,-length*Math.min(1,growth))
      if(!depth)return
      for(const u of [.38,.65,.82]){
        if(u>=growth)break
        for(const side of [-1,1]){
          c.save();c.translate(0,-length*u);c.rotate(side*PI/3)
          const scale=(1-u)*.72
          branch(length*scale,depth-1,(growth-u)/scale)
          c.restore()
        }
      }
    }
    for(let i=0;i<12;i++){
      c.save();c.rotate(i*PI/6+.08)
      const age=Math.max(0,growth*1.96-i*.032)
      const length=Math.min(410,R)*(.54+.46*force)*(i%2?.63:1)
      c.rotate((i%2?1:-1)*.32*(1-Math.min(1,age))**2)
      c.beginPath();branch(length,density>.45?2:1,age)
      c.lineWidth=3;c.strokeStyle='#5dbbff30';c.stroke()
      c.globalAlpha*=.49;c.lineWidth=1.2;c.strokeStyle=dark?'#eaffff':'#65a8e0';c.stroke()
      c.restore()
    }
    c.translate(-x,-y)
    for(let i=0;i<15+82*density;i++){
      const [a,b,z,k]=snow[i],X=a*w,Y=b*h
      const dist=Math.hypot(X-x,Y-y)/R
      const u=(p-.37*(dark?dist:1-dist)-.12*k)*1.7
      if(u<=0||u>=1)continue
      const thaw=dark?0:Math.min(1,Math.max(0,(u-.35)*2.5))
      c.save();c.translate(X+20*sin(u*4+k*6),Y+(dark?u**4*90:thaw**2*155))
      c.rotate(k*tau+u*u);c.globalAlpha=alpha*.65*sin(PI*u)**.6
      const r=(2+(18+12*force)*z**5)*Math.min(1,u*5)
      if(thaw>0){
        c.save();c.rotate(-k*tau-u*u)
        c.beginPath();c.ellipse(0,0,r*.28*thaw,r*.45*thaw,0,0,tau)
        c.fillStyle='#6ebdecab';c.fill();c.strokeStyle='#eaffff';c.lineWidth=1;c.stroke()
        c.restore();c.scale(1-thaw,1-thaw)
      }
      if(r>9){
        // Hollow hexagonal plates form before the finer side branches.
        c.beginPath()
        for(let j=0;j<6;j++){
          c.lineTo(0,-r*.36);c.lineTo(r*.065,-r*.21);c.rotate(PI/3)
        }
        c.closePath();c.fillStyle=dark?'#b4faff66':'#498bef55';c.fill()
        c.strokeStyle=accent;c.lineWidth=.85;c.stroke()
      }
      c.beginPath()
      for(let j=0;j<6;j++){branch(r,r>9?1:0,Math.min(1,u*3.7));c.rotate(PI/3)}
      c.strokeStyle=dark?'#ebffff':'#5597d3';c.lineWidth=r>9?1.8:1;c.stroke()
      c.restore()
    }
    c.restore()
  }
  return {draw,burst}
}

function bubbleScene(){
  const {PI,cos,sin}=Math,tau=PI*2
  let seed=821
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const mist=Array.from({length:210},()=>[rand(),rand(),rand(),rand()])
  function spectrum(c,phase,accent){
    const g=c.createConicGradient?c.createConicGradient(phase,0,0):c.createLinearGradient(-70,0,70,0)
    ;['#ff97db','#ffe898','#77fff3',accent,'#bf98ff','#ff88bd','#ffe8ae','#a0ffef','#77bcff','#ff97db'].forEach((s,i)=>g.addColorStop(i/9,s))
    return g
  }
  function film(c,x,y,r,time,dark,accent,detail){
    c.save();c.translate(x,y);c.scale(r/70,r/70)
    const alpha=c.globalAlpha
    const rim=spectrum(c,time*.46,accent)
    const glass=c.createRadialGradient(-7,-10,5,0,0,70)
    glass.addColorStop(0,dark?'#beedff0a':'#fdffff16')
    glass.addColorStop(.61,dark?'#bcaaff1a':'#9db6ff29')
    glass.addColorStop(.86,dark?'#79f8ff47':'#66bbfa61')
    glass.addColorStop(.95,'#f1bbff91');glass.addColorStop(1,'#fcffffd4')
    c.beginPath();c.arc(0,0,70,0,tau);c.fillStyle=glass;c.fill()
    if(detail&&!dark){c.strokeStyle='#7556ac85';c.lineWidth=4;c.stroke()}
    c.strokeStyle=rim;c.lineWidth=detail?2.4:5;c.stroke()
    c.clip()
    if(detail){
      // Interference fringes drift at different speeds over the curved film.
      for(let j=0;j<4;j++){
        c.save();c.rotate(time*.16+j*1.63)
        for(let k=0;k<4;k++){
          const y0=-54+k*4+5*sin(time+j)
          c.beginPath();c.moveTo(-66,-24)
          c.bezierCurveTo(-40,-78,31,-82,65,-24)
          c.bezierCurveTo(34,y0+12*sin(time*.9+k*.5),-31,y0-9,-66,-24)
          c.globalAlpha=alpha*(.33-.068*k)
          c.fillStyle=rim;c.fill()
        }
        c.restore()
      }
      // Thin film drains downward, gathering a prismatic reservoir at the foot.
      for(let i=0;i<5;i++){
        const age=(time*.17+i*.2)%1,y=116*age-57
        c.globalAlpha=alpha*.52*sin(PI*age)**2
        c.beginPath();c.moveTo(-70,y)
        c.bezierCurveTo(-39,y+24+8*sin(time+i),27,y+20-9*cos(time+i),70,y-4)
        c.lineWidth=.65+age*2;c.strokeStyle=rim;c.stroke()
      }
      c.globalAlpha=alpha
      c.beginPath();c.ellipse(0,58+2*sin(time),36,6,.07*sin(time),0,tau)
      c.fillStyle='#98caff4d';c.fill()
      c.globalAlpha=alpha*.42
      c.fillStyle=rim
      c.fill(new Path2D('M-69 6 C-32 56 23 -13 69 1 Q11 -6 -9 14 Q-47 34 -69 6Z M-54 41 C-10 71 38 29 62 23 Q16 79 -54 41Z'))
      c.globalAlpha=alpha*.64
      c.save();c.rotate(.24*sin(time))
      for(let j=0;j<3;j++){
        c.beginPath();c.ellipse(0,5,66-j*3,52-j*3,-.42,.28,2.1)
        c.lineWidth=2-j*.55;c.strokeStyle=j===1?'#fff':rim;c.stroke()
      }
      c.restore()
      c.globalAlpha=alpha
      c.lineCap='round'
      for(const [a,b,width,color] of [[.12,1.17,2,'#fff'],[1.32,2.08,3,'#ffffff9c'],[2.35,3.06,1.2,'#fff'],[4.42,5.3,1.5,'#fff'],[5.51,5.94,4,'#ffffff99']]){
        c.beginPath();c.arc(0,0,66,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
      }
      c.fillStyle='#ffffffde'
      c.fill(new Path2D('M-54 -22 Q-51 -43 -28 -53 L-21 -44 Q-39 -35 -45 -18Z M-24 -55 Q-14 -59 -6 -58 L-5 -49 -18 -45Z'))
      c.fillStyle='#ffffff73'
      c.fill(new Path2D('M-54 -17 L-47 -14 Q-51 -6 -50 7 Q-58 1 -54 -17Z M22 55 Q45 44 55 19 Q55 47 22 55Z'))
    }else{
      c.beginPath();c.arc(0,0,53,3.55,4.43);c.strokeStyle='#ffffffed';c.lineWidth=10;c.lineCap='round';c.stroke()
    }
    c.beginPath();c.ellipse(34,44,9,3,-.65,0,tau);c.fillStyle='#fff';c.fill()
    c.restore()
  }
  function draw({c,t,p,lag=0,dark,accent,density,pull,angle,force=.5}){
    c.save()
    c.rotate(angle*.48)
    const wobble=sin(p*tau*4.5)*Math.exp(-3.7*p)*(1-p)
    const sway=.019*sin(t*2.1)+.115*pull+(.045+.09*force)*wobble
    const drift=Math.tanh(angle*4-lag)*10+(5+9*force)*wobble
    // Satellite bubbles ride opposite sides of the film at different rates.
    const split=sin(PI*Math.min(1,p*1.42))**2
    const roll=.22*sin(t*1.14)+.21*lag+.18*wobble
    film(c,-(78+28*split)*cos(.57+roll)+pull*16,-78*sin(.57+roll)+12*pull-17*split,13+3*pull+6*split,t+2,dark,accent,false)
    // Surface tension preserves projected area as the film stretches.
    c.save();c.translate(0,-68);c.transform(1/(1+sway),0,drift/68,1+sway,0,0);c.translate(0,68)
    film(c,0,0,68,t+pull*1.7+sin(PI*p)*3,dark,accent,true)
    c.restore()
    const bx=(71+36*split)*cos(.52-roll)+drift,by=71*sin(.52-roll)+24*pull-28*split
    // A soap bridge thins to a thread before the daughter bubble separates.
    const distance=Math.hypot(bx-drift,by-68*sway)
    if(distance>62&&distance<98){
      const width=(98-distance)*.47
      c.save();c.translate(drift,68*sway);c.rotate(Math.atan2(by-68*sway,bx-drift))
      c.beginPath();c.moveTo(58,-width);c.quadraticCurveTo(75,width*.7,distance,-width)
      c.lineTo(distance,width);c.quadraticCurveTo(75,-width*.7,58,width);c.closePath()
      c.fillStyle='#aefcff54';c.fill();c.strokeStyle='#fff9';c.lineWidth=.8;c.stroke();c.restore()
    }
    film(c,bx,by,19-5*pull+4*split,t*1.3,dark,accent,false)
    for(let i=0;i<1+5*density;i++){
      const [u,v,z]=mist[i],a=u*tau+.18*t+p*tau+pull
      film(c,83*cos(a),74*sin(a),2+v*5,t+z,dark,accent,false)
    }
    c.restore()
  }
  function burst({c,w,h,x,y,p,dark,accent,density,force=.5}){
    const R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))
    c.save()
    const alpha=c.globalAlpha
    // The returning fragments seal back into one continuous film.
    if(!dark)p=1-p
    const shell=Math.min(146,R*.22)*(.62+.38*force)
    if(p<.37){
      c.globalAlpha=alpha*.46*Math.min(1,p*19,(.37-p)*10)
      film(c,x,y,65+shell*(p/.37)**1.6,p*6,dark,accent,true)
    }
    c.translate(x,y)
    const rim=spectrum(c,3*p,accent)
    // Rupture travels from a single puncture. The reverse seals from below.
    for(let j=0;j<32;j++){
      const [u,v,z]=mist[j],delay=.05*(1-cos(j*tau/32+(dark?2.2:1.57)))
      const q=(p-.22-delay)*1.65
      if(q<=0||q>=1)continue
      const a=j*tau/32+q*.11,b=a+tau/32*(1-q**.6)
      const r=65+shell*((.22+delay)/.37)**1.6+Math.min(510,R)*(.4+v*.48)*(1-(1-q)**2)
      c.globalAlpha=alpha*.53*Math.min(1,q*12)*(1-q)
      c.beginPath();c.arc(0,0,r,a,b)
      c.strokeStyle=rim;c.lineWidth=(2+z*6)*(1-q);c.stroke()
      c.strokeStyle="#ffffffcc";c.lineWidth=1.4;c.stroke()
      if(j%3===0){
        const bead=2+6*sin(PI*q)
        film(c,r*cos(b),r*sin(b),bead,q*4+j,dark,accent,false)
      }
    }
    for(let i=0;i<18+83*density;i++){
      const [u,v,z,k]=mist[i],q=(p-.19-.2*z)/.65
      if(q<=0||q>=1)continue
      const a=tau*u+(dark?0:q*q*1.2),r=Math.min(680,R)*(.55+.45*force)*(.14+v*.96)*(1-(1-q)**3)
      const X=r*cos(a)+q*30*sin(7*q+u*6),Y=r*sin(a)-q*q*h*.25
      const size=(1.6+Math.min(40,w*.065)*k**6)*Math.min(1,q*9)
      c.globalAlpha=alpha*.61*Math.min(1,q*9,(1-q)*6)
      if(size>6){
        const stretch=1+(.08+.12*force)*sin(19*q+a)*(1-q)
        c.save();c.translate(X,Y);c.rotate(a);c.scale(stretch,1/stretch)
        film(c,0,0,size,5*q+a,dark,accent,size>30)
        c.restore()
        // The film breaks into a ring of beads just before it vanishes.
        if(k>.84&&q>.74){
          const pop=(q-.74)/.26
          c.globalAlpha*=sin(PI*pop)
          c.fillStyle=i%2?accent:'#ffffff'
          for(let j=0;j<7;j++){
            const b=a+tau*j/7,d=size*(1+pop*(.6+z))
            c.beginPath();c.arc(X+d*cos(b),Y+d*sin(b),1.8*(1-pop),0,tau);c.fill()
          }
        }
      }
      else{
        c.beginPath();c.arc(X,Y,size,0,tau);c.fillStyle=i%3?rim:'#fff';c.fill()
      }
    }
    c.restore()
  }
  return {draw,burst}
}
