function portalScene(){
 const {PI,sin,cos,pow,max,min,hypot}=Math,tau=PI*2
 const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
 let seed=417
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const stream=Array.from({length:470},()=>[rnd(),rnd(),rnd(),rnd()])
 let clock=0,direction=1
 const cycle=v=>v-Math.floor(v)
 function fog(c,x,y,r,tint){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function disc(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()
 }
 function cosmos(c,r,t,dark,accent,density,depth=0){
  c.save()
  const alpha=c.globalAlpha
  c.beginPath();c.arc(0,0,r,0,tau);c.clip()
  c.fillStyle='#05071b';c.fillRect(-r,-r,2*r,2*r)
  // Move the vanishing point more than the rim for tunnel parallax.
  const dx=r*(.17*sin(t*.68)-.24*depth),dy=.11*r*cos(t*.9)
  c.translate(dx,dy)
  fog(c,-r*.45,-r*.46,r*.96,dark?'#324ddbbb':'#8441aebb')
  fog(c,r*.58,r*.46,r*.74,'#f2683277')
  c.globalCompositeOperation='lighter'
  const layers=density>.55?16:9
  for(let j=0;j<layers;j++){
   const u=cycle(j/layers+t*.14),z=pow(u,2.4),a=.64*t-4*u
   c.save();c.translate(-dx*z,-dy*z);c.rotate(a)
   const radius=r*(.17+.91*z)
   c.beginPath();c.ellipse(0,0,radius,radius*(.78+.22*z),0,0,tau)
   c.lineWidth=max(.28,r*.003*z)
   c.strokeStyle=j%3?'#5994ff55':'#ffc99455';c.stroke()
   for(let k=0;k<8;k++){
    c.rotate(tau/8)
    c.beginPath();c.arc(0,0,radius,k*.03,k*.03+.28)
    c.lineWidth=radius*.023;c.strokeStyle=k%2?accent+'5c':'#ffa5714f';c.stroke()
   }
   c.restore()
  }
  for(let i=0;i<min(stream.length,100+310*density);i++){
   const [a,b,s,k]=stream[i],u=cycle(a+t*.125),theta=tau*b+.31*t-1.9*u
   const d=r*pow(u,2)*1.23,X=d*cos(theta),Y=d*sin(theta)
   c.globalAlpha=alpha*(.33+.65*k);c.strokeStyle=i%4?'#b9e9ff':'#ffe7b3'
   c.lineWidth=max(.45,r*.004*s)
   c.beginPath();c.moveTo(X,Y);c.lineTo(X*(1+.09*u)-Y*.028,Y*(1+.09*u)+X*.028);c.stroke()
  }
  c.globalAlpha=alpha;c.globalCompositeOperation='source-over'
  const size=r*.215
  fog(c,0,0,size*2.5,'#7dbeff')
  const g=c.createRadialGradient(-size*.51,-size*.52,0,0,0,size)
  ;['#fff2bc','#ff8a4a','#7b3d77','#151538','#030619','#85cfff'].forEach((v,i)=>g.addColorStop([0,.21,.42,.61,.957,1][i],v))
  // The moon passes behind the planet on the far half of its orbit.
  const a=t*1.9,moonX=size*2.06*cos(a),moonY=size*.48*sin(a)
  const tilt=-.38+.1*sin(t)
  c.save();c.rotate(tilt)
  if(sin(a)<0)disc(c,moonX,moonY,size*.08,'#afa8dc')
  c.restore()
  disc(c,0,0,size,g)
  c.save();c.beginPath();c.arc(0,0,size,0,tau);c.clip()
  c.rotate(-.35)
  for(let j=0;j<5;j++){
   const y=size*(j*.29-.68)
   c.beginPath();c.moveTo(-size,y)
   c.quadraticCurveTo(size*.22*sin(t+j),y+size*.43,size,y-size*.12)
   c.lineWidth=size*(j%2?.045:.105);c.strokeStyle=j%2?'#ffe7ad72':'#3814544d';c.stroke()
  }
  c.restore()
  c.rotate(tilt)
  c.beginPath();c.ellipse(0,0,size*1.75,size*.39,0,-.28,PI+.28)
  c.lineWidth=size*.082;c.strokeStyle='#edceac';c.stroke()
  c.beginPath();c.ellipse(0,0,size*2.06,size*.48,0,-.36,PI+.36)
  c.lineWidth=size*.025;c.strokeStyle='#ffbc809c';c.stroke()
  if(sin(a)>=0)disc(c,moonX,moonY,size*.105,'#ffefca')
  c.restore()
 }
 function gate(c,r,t,accent,density,amplitude){
  c.save();c.lineCap='round';const opacity=c.globalAlpha
  for(let side=0;side<2;side++){
   const color=side?'#ff6b18':accent,tip=side?'#fff9c7':'#e1fcff'
   const a=side*PI+t*.67
   for(const [line,alpha] of [[.24,.07],[.14,.14],[.08,.44],[.047,.94],[.014,1]]){
    c.globalAlpha=opacity*alpha;c.lineWidth=max(.55,r*line)
    c.strokeStyle=line===.014?tip:color
    c.beginPath();c.arc(0,0,r,a,a+PI);c.stroke()
   }
   // Twin bright seams mark the meeting of the two currents.
   c.save();c.rotate(a);c.translate(r,0)
   c.globalAlpha=opacity
   fog(c,0,0,r*.19,side?'#ff9939dd':'#73ecffdd')
   c.beginPath();c.moveTo(-r*.115,0);c.lineTo(0,-r*.035)
   c.lineTo(r*.115,0);c.lineTo(0,r*.035);c.closePath()
   c.fillStyle=tip;c.fill();c.restore()
   for(let j=0;j<16;j++){
    const k=stream[j],b=a+k[0]*PI,q=r*(.935+.13*k[1]+.016*sin(t*5+j))
    c.globalAlpha=opacity*(.35+.58*k[3]);c.strokeStyle=j%4?color:tip
    c.lineWidth=max(.35,r*.008*k[3])
    c.beginPath();c.arc(0,0,q,b,b+.05+k[2]*.68);c.stroke()
   }
   for(let i=0;i<32+density*130;i++){
    const [u,v,s,k]=stream[i+side*184],age=cycle(v+t*(.72+.51*k))
    // Ejecta conserve angular momentum as the stream expands.
    const spread=(.12+s*s*.67)*amplitude
    const b=a+u*PI+age*.68/(1+age*spread)
    const d=r*(1+age*spread)
    const X=d*cos(b),Y=d*sin(b)+r*age*age*.49*amplitude
    const length=r*(.01+.087*s)*(1-age)
    c.globalAlpha=opacity*(1-age)**1.3
    c.lineWidth=max(.55,r*.005*k);c.strokeStyle=i%3?color:tip
    c.beginPath();c.moveTo(X,Y);c.lineTo(X+length*cos(b+.8),Y+length*(sin(b+.8)+age));c.stroke()
   }
  }
  c.restore()
 }
 function draw({c,t,p,lag=0,angle,dark,pull,accent,density}){
  if(!p){clock=t;direction=dark?-1:1}
  const recoil=sin(tau*3*p)*Math.exp(-3*p)*(1-p)
  const squeeze=sin(p*PI)**2,wind=direction*(pull*1.55+squeeze*2.4+.88*recoil)
  c.save();c.rotate(angle*.64)
  c.transform(1,0,angle*.22-.13*lag,1,0,0)
  // The aperture precesses behind the bright mouth, revealing a deep rim.
  c.save();c.translate(-lag*9-4*cos(t*.81),4+3*pull)
  c.scale(.98-.06*pull,1)
  c.beginPath();c.arc(0,0,69,0,tau);c.strokeStyle='#1e193e';c.lineWidth=9;c.stroke()
  c.strokeStyle=accent;c.lineWidth=1.4;c.stroke();c.restore()
  c.scale(.94+.054*cos(t*1.2+pull)-.23*pull+.12*squeeze+.17*recoil,1+.1*pull-.1*recoil)
  const r=69+sin(t*2.6)*1.3
  fog(c,0,0,110,accent+'66')
  c.save();c.rotate(-wind*.48-angle*.42)
  cosmos(c,r,t+wind*.7,!dark,accent,density,lag+.55*sin(PI*p));c.restore()
  // Iris vanes overlap the tunnel and spring back behind the rim.
  const closure=.64*pull+.29*squeeze+.37*recoil
  if(closure>.01){
   c.save();c.rotate(-wind*.72)
   const inner=r*(1-.53*closure)
   for(let i=0;i<10;i++){
    c.rotate(tau/10)
    c.beginPath();c.arc(0,0,r,0,.65)
    c.lineTo(inner*cos(1.04),inner*sin(1.04))
    c.arc(0,0,inner,1.04,.39,true);c.closePath()
    c.fillStyle=i%2?'#142451df':'#302358df';c.fill()
    c.strokeStyle=i%2?accent:'#ffba74';c.lineWidth=.9;c.stroke()
   }
   c.restore()
  }
  gate(c,r,t+wind,accent,density,.59+pull+squeeze)
  c.restore()
 }
 function burst({c,w,h,x,y,p,dark,accent,density,scale}){
  const R=hypot(max(w-x,x),max(h-y,y))
  const travel=dark?p:max(0,.62-p*.78),v=ease((travel-.025)/.55)
  const r=69*scale+R*1.17*v*v,t=clock+travel*(2+5*v)
  if(travel>.92||travel<=0)return
  c.save();c.translate(x,y)
  c.globalAlpha*=(1-ease((travel-.6)/.32))*ease(travel/.085)
  c.save();c.globalAlpha*=.28;cosmos(c,r,t,dark,accent,density);c.restore()
  // Light trails stretch into the aperture as the tunnel closes.
  c.save();c.globalAlpha*=sin(PI*v)*.8
  c.beginPath()
  for(let i=0;i<12+32*density;i++){
   const [u,b,z]=stream[i],a=u*tau+v*(dark?.48:-.82),d=r*(.45+.5*b)
   c.moveTo(d*cos(a),d*sin(a));c.lineTo((d+r*.3*z)*cos(a+.06),(d+r*.3*z)*sin(a+.06))
  }
  c.strokeStyle=dark?'#ffe0a7':'#d0faff';c.lineWidth=1.4;c.stroke();c.restore()
  // A tilted pair of counter-rotating arcs overtakes the gate.
  c.save();c.globalAlpha*=sin(PI*v)
  c.rotate((dark?1:-1)*v*PI)
  for(let i=0;i<2;i++){
   const d=r*(.71+.48*v)
   c.beginPath();c.ellipse(0,0,d,d*(.26+.68*v),i*PI/2,i*PI,i*PI+4.6)
   c.strokeStyle=i?accent:'#ffaa69';c.lineWidth=5;c.stroke()
   c.strokeStyle='#fff6dd';c.lineWidth=1.3;c.stroke()
  }
  c.restore()
  c.globalAlpha*=1-ease((travel-.54)/.18)
  if(!c.globalAlpha){c.restore();return}
  gate(c,r,t,accent,density,1.15)
  c.restore()
 }
 return {draw,burst}
}

function mirrorScene(){
 const {sin,cos,PI,hypot,max,min}=Math,tau=PI*2
 const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
 let glass,dirty=true,sources=[],pose=0,lean=1
 // An inert, isolated copy of just the visible interface. No scripts, observers or recursive mirrors.
 function reflection(parent,main,dark,opt,wide){
  const host=document.createElement('div')
  host.inert=true;host.setAttribute('aria-hidden','true');host.dataset.reflection=''
  host.style.cssText='position:'+(wide?'fixed':'absolute')+';inset:0;overflow:hidden;pointer-events:none;contain:strict;'+(wide?'z-index:2147483646':'')
  const shadow=host.attachShadow({mode:'closed'})
  const embedded=main.getRootNode()!==document
  const style=document.createElement('style')
  style.textContent=(embedded?'':document.querySelector('style')?.textContent||'').replaceAll(':root','.surface')+
    '.surface{position:absolute;inset:0 auto auto 0;transform-origin:0 0;pointer-events:none}*{transition:none!important;animation:none!important;view-transition-name:none!important}'
  const surface=document.createElement('div'),body=document.createElement('body')
  surface.className='surface'+(dark?' dark':'')
  const W=document.documentElement.clientWidth,H=innerHeight
  surface.style.width=W+'px'
  surface.style.height=H+'px'
  body.style.cssText='min-height:100%;background:var(--bg,'+(dark?opt.night:opt.light)+');color:var(--fg,'+(dark?'#eee':'#111')+')'
  const section=main.closest('#cord'),root=document.fullscreenElement
  const home=main.closest('.hero')
  const parts=embedded?[]:root?[root]:section||home?[document.querySelector('header'),section||home]:[main]
  if(embedded){
   // Project visible text only. Do not clone a host app's scripts, controls or frames.
   for(const el of document.querySelectorAll('h1,h2,h3,p,nav a,button')){
    if(body.childElementCount>=48)break
    const rect=el.getBoundingClientRect()
    if(!rect.width||rect.bottom<0||rect.top>H)continue
    const text=document.createElement('div')
    const css=getComputedStyle(el)
    Object.assign(text.style,{position:'absolute',left:rect.x+'px',top:rect.y+scrollY+'px',
     font:css.font,textAlign:css.textAlign,width:rect.width+'px',lineHeight:css.lineHeight})
    text.textContent=el.innerText
    body.append(text)
   }
  }
  host.style.background=dark?opt.night:opt.light
  const copies=[]
  for(const part of parts){
   if(!part)continue
   const clone=part.cloneNode(true)
   clone.querySelectorAll('[data-reflection],[data-cord-wave],script,iframe,video,object,embed').forEach(el=>el.remove())
   const canvases=part.querySelectorAll('canvas:not([data-cord-wave])')
   clone.querySelectorAll('canvas').forEach((el,i)=>{
    const src=canvases[i]
    if(!src)return
    if(el.classList.contains('sky')){
     el.style.background=dark?opt.light:opt.night
     el.style.filter='invert(1) hue-rotate(180deg)'
    }
    copies.push([src,el])
   })
   for(const el of (clone.matches('.orbit')?[clone]:clone.querySelectorAll('.orbit'))){
    el.style.color=dark?'#ededed':'#141414'
    el.style.background=home?'transparent':dark?opt.night:opt.light
   }
   clone.querySelectorAll('.phase').forEach(el=>el.textContent=dark?'Dark mode':'Light mode')
   const label=clone.querySelector('#theme')
   if(label)label.textContent=dark?'Light mode':'Dark mode'
   body.append(clone)
  }
  surface.append(body);shadow.append(style,surface)
  parent.insertBefore(host,wide?parent.querySelector('[data-cord-wave]'):main.querySelector('.disk'))
  const backdrop=main.querySelector(".sky")
  function refresh(){
   for(const [src,el] of copies){
    if(src.width<2||!src.offsetWidth||src===backdrop)continue
    const b=src.getBoundingClientRect()
    if(b.bottom<0||b.top>H)continue
    const ratio=min(1,(wide?1150:250)/src.width)
    const width=Math.ceil(src.width*ratio),height=Math.ceil(src.height*ratio)
    if(el.width!==width)el.width=width
    if(el.height!==height)el.height=height
    el.getContext('2d').clearRect(0,0,width,height)
    el.getContext('2d').drawImage(src,0,0,el.width,el.height)
   }
  }
  function place(x,y,r,a,tilt,q,parallax=0){
   const width=r*(1-.17*Math.abs(tilt))
   host.style.clipPath='ellipse('+width+'px '+r*1.26+'px at '+x+'px '+y+'px)'
   const zoom=section?max(2.2*r/W,2.5*r/H):min(1.96*r/W,2.42*r/H)
   const v=min(1,zoom)*(1-q)+q
   const dx=x+(W*.5-x)*q+tilt*r*.34+r*parallax,dy=y+(H*.5-y)*q-r*parallax*.4
   surface.style.opacity=1-.95*Math.exp(-(((q-.36)/.09)**2))
   surface.style.transform='translate('+dx+'px,'+dy+'px) perspective('+max(300,r*6)+'px) rotateY('+(tilt*29)+'deg) rotate('+a+'rad) scale('+(v*(2*ease((q-.12)/.48)-1))+','+v+') translate('+(-W/2)+'px,'+(-H/2-(root?0:scrollY))+'px)'
  }
  refresh()
  return {host,place,refresh,dark}
 }
 function dispose(){
  glass?.host.remove();glass=null
  for(const off of sources)off()
  sources=[];dirty=true
 }
 function bind(main,schedule){
  const mark=()=>{dirty=true;schedule()}
  window.addEventListener('scroll',schedule,{passive:true})
  sources.push(()=>window.removeEventListener('scroll',schedule))
  for(const [el,event] of [[window,'resize'],[document,'input'],[document,'click']]){
   el.addEventListener(event,mark,{passive:true})
   sources.push(()=>el.removeEventListener(event,mark))
  }
 }
 function frame(c,t,accent,tilt,pull,density,swing=0){
  const drift=tilt*32+sin(t*.83)*9
  const gold=c.createLinearGradient(-60+drift,-78,51+drift,76)
  ;['#723b17','#fff1b8',accent,'#75401a','#ffeab1',accent,'#56301d','#ffd68b'].forEach((v,i)=>gold.addColorStop(i/7,v))
  function ring(x,y,w,h,col,line){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.strokeStyle=col;c.lineWidth=line;c.stroke()
  }
  c.save()
  c.scale(1-.17*Math.abs(tilt),1)
  // Expose the bronze sidewall on the receding edge.
  for(let i=4;i>0;i--){
   ring(-i*tilt*1.8,2+i*.48,60,75,i%2?'#79441e':'#41241b',13)
  }
  ring(0,-86,6,8,'#503423',4);ring(0,-86,6,8,gold,2.4)
  ring(0,2,60,75,'#342117',14);ring(0,0,60,75,gold,12)
  ring(0,0,64,79,'#ffe4ac',1);ring(0,0,61,76,'#653516',2)
  ring(0,0,56,70,'#4b2815',3);ring(0,0,54,68,gold,2)
  const studs=density>.55?76:44
  for(let i=0;i<studs;i++){
   const a=tau*i/studs,x=58.5*cos(a),y=73*sin(a)
   c.beginPath();c.arc(x,y,1.65,0,tau);c.fillStyle='#704019';c.fill()
   const flash=(.5+.5*cos(2*a+1.3+tilt*3+.35*sin(t)))**12
   c.beginPath();c.arc(x-.35+tilt*.45,y-.5,1.07+.32*flash,0,tau)
   c.fillStyle=flash>.55?'#ffffee':'#ffe1a3';c.fill()
   if(flash>.45){
    c.save();c.translate(x,y);c.rotate(a)
    c.globalAlpha*=(flash-.45)*1.65
    c.fillRect(-5,-.32,10,.64);c.fillRect(-.32,-2,.64,4);c.restore()
   }
  }
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   for(const pole of [-1,1]){
    c.save();c.scale(1,pole)
    c.translate(0,-72);c.rotate(-.24*pull-.32*swing);c.translate(0,72)
    c.beginPath();c.moveTo(0,-72);c.bezierCurveTo(8,-99,23,-72,32,-83)
    c.bezierCurveTo(32,-65,11,-67,8,-77);c.bezierCurveTo(22,-51,39,-74,46,-63)
    c.quadraticCurveTo(37,-85,19,-73);c.closePath()
    c.fillStyle=gold;c.strokeStyle='#603517';c.lineWidth=1.5;c.stroke();c.fill()
    c.restore()
   }
   c.beginPath();c.moveTo(62,-28);c.bezierCurveTo(78,-39,61,-7,76,0)
   c.bezierCurveTo(61,7,78,39,62,28);c.fillStyle=gold;c.fill()
   c.restore()
  }
  for(const y of [-78,78]){
   const gem=c.createRadialGradient(-2,y-3,0,0,y,7)
   gem.addColorStop(0,'#edfff8');gem.addColorStop(.32,'#37aea5');gem.addColorStop(1,'#05232c')
   ring(0,y,5,7,gold,4);c.fillStyle=gem;c.fill()
  }
  // Hinged emerald drops lag the frame and catch light as they turn.
  for(const side of [-1,1]){
   c.save();c.translate(side*70,1);c.rotate(-tilt*.68+.16*sin(t*2.7+side)+pull*side*.35+swing*side*.96)
   ring(0,3,2.3,4,gold,1.6)
   c.beginPath();c.moveTo(0,6);c.lineTo(5,14);c.lineTo(0,23);c.lineTo(-5,14);c.closePath()
   c.fillStyle='#075560';c.fill();c.strokeStyle=gold;c.lineWidth=1.3;c.stroke()
   c.beginPath();c.moveTo(0,7);c.lineTo(-4,14);c.lineTo(tilt*2,20);c.closePath()
   c.fillStyle='#92fff3';c.fill();c.restore()
  }
  c.beginPath();c.ellipse(0,0,54,68,0,0,tau);c.clip()
  const u=tilt*42+sin(t*.93)*23+pull*47+52*swing,g=c.createLinearGradient(-65+u,-20,70+u,29)
  ;[[0,'#bfecff5a'],[.26,'#ffffff08'],[.31,'#ffffff77'],[.38,'#ffffff18'],[.42,'#ffffff4a'],[.43,'#ffffff00'],[.87,'#779dcc20'],[1,'#d2f3ff8c']].forEach(([a,v])=>g.addColorStop(a,v))
  c.fillStyle=g;c.fillRect(-60,-74,120,148)
  const bevel=c.createRadialGradient(0,0,32,0,0,54)
  bevel.addColorStop(0,'#00000000');bevel.addColorStop(.85,'#09203944');bevel.addColorStop(1,'#edfaff9a')
  c.scale(1,1.26);c.fillStyle=bevel;c.fillRect(-55,-55,110,110)
  // Split highlights in the cut glass move opposite the reflected image.
  for(let i=0;i<32;i++){
   const a=i*tau/32,b=a+tau/32
   const light=cos(a*2+tilt*4+.42*sin(t))
   c.beginPath();c.arc(0,0,54,a,b);c.arc(0,0,49,b,a,true);c.closePath()
   c.fillStyle=light>0?'rgba(222,251,255,'+(.12+.58*light**4)+')':'rgba(18,46,83,'+(-.42*light)+')'
   c.fill()
  }
  ring(0,0,49,49,'#dbfeff94',.55)
  // A second, displaced reflection comes from the silvered back surface.
  c.save();c.beginPath();c.arc(0,0,49,0,tau);c.clip()
  c.rotate(.37);c.translate(u*.74-17,0)
  const offset=3+tilt*6
  c.fillStyle='#92eaff38';c.fillRect(offset-4,-58,7,116)
  c.fillStyle='#fff5d966';c.fillRect(-4,-58,1.4,116)
  c.fillStyle='#ffffff35';c.fillRect(1,-58,10,116)
  c.restore()
  if(pull>0){
   const matrix=c.getTransform()
   const hair=min(1,2.3/Math.sqrt(hypot(matrix.a,matrix.b)||1))
   // Short caustics follow the advancing crack tips.
   c.save();c.globalAlpha*=min(1,pull*3)
   for(let i=0;i<7;i++){
    const a=i*tau/7+.25,d=49*ease(pull*1.4-i*.068)
    const x=-9+cos(a)*d,y=4+sin(a)*d
    c.beginPath();c.moveTo(-9,4);c.lineTo(x,y);c.lineTo(x-13*sin(a),y+13*cos(a))
    c.closePath();c.fillStyle=i%2?'#83eaff2b':'#fff6d938';c.fill()
   }
   c.restore()
   for(let i=0;i<6+density*6;i++){
    const a=i*2.4,b=min(1,max(0,pull*1.55-i*.041))
    c.beginPath();c.moveTo(-9,4)
    for(let j=1;j<=9;j++){
     const d=j*8*b,l=a+.13*sin(i*19+j*7)
     const X=-9+cos(l)*d,Y=4+sin(l)*d
     c.lineTo(X,Y)
     if(j===4||j===6){c.lineTo(X+cos(l+.62)*16*b,Y+sin(l+.62)*16*b);c.moveTo(X,Y)}
    }
    c.lineWidth=1.25*hair;c.strokeStyle='#071426a1';c.stroke()
    c.translate(.44*hair,-.36*hair);c.lineWidth=.55*hair;c.strokeStyle='#f3fbffcf';c.stroke();c.translate(-.44*hair,.36*hair)
    if(b>.1&&b<.81){
     const d=b*72,l=a+.13*sin(i*19+63)
     c.fillStyle='#fffde8';c.beginPath();c.arc(-9+d*cos(l),4+d*sin(l),hair*1.48,0,tau);c.fill()
    }
   }
  }
  c.restore()
 }
 function draw({c,t,p,lag=0,angle,pull,accent,density,dark,main,opt,schedule,x,y,scale,force=.5,gaze=0}){
  if(!sources.length)bind(main,schedule)
  if(!glass||glass.dark===dark||dirty){
   glass?.host.remove()
   glass=reflection(main,main,!dark,opt,false);dirty=false
  }
  if(!p)lean=dark?-1:1
  // Keep the glass seated in its frame while the image slides behind it.
  const turn=lean*(sin(PI*p)**2+.38*sin(PI*p*5)*Math.exp(-3*p))
  pose=angle+.2*gaze+.19*sin(t*1.4)+lean*pull*(.43+.4*force)+.38*turn-.23*lag
  const parallax=-.24*gaze+.09*sin(t*.87)-.24*lag-.32*turn
  glass.place(x,y,54*scale,pose*.26,pose,0,parallax)
  c.save();c.rotate(pose*.26)
  const swing=sin(PI*p*7)*Math.exp(-3*p)*(1-p)*(.72+.56*force)
  frame(c,t,accent,pose,max(pull,sin(PI*p)**2),density,swing)
  c.restore()
  if(!p&&(t===0||!glass.updated||t-glass.updated>.11)){glass.refresh();glass.updated=t}
 }
 function burst({c,w,h,x,y,p,dark,accent,density,scale,force=.5}){
  const u=dark?p:1-p,q=ease((u-.11)/.34)
  const X=x+(w/2-x)*q,Y=y+(h/2-y)*q,r=54*scale+(max(54*scale,min(135,w*.19,h*.22))-54*scale)*q*q
  const a=pose*(1-q)+.84*sin(PI*q)
  const alpha=c.globalAlpha
  c.save();c.translate(X,Y);c.scale(r/54,r/54);c.rotate(a*.26)
  // Fragments fan out on the flip and retrace their paths on return.
  const fan=sin(PI*q)
  // Twin reflected edges separate during the flip and reunite at rest.
  if(fan>.01){
   c.save();c.globalAlpha*=fan*.62
   for(const side of [-1,1]){
    c.beginPath();c.ellipse(side*fan*26,0,54*(1-.73*fan),68,side*.23*fan,0,tau)
    c.strokeStyle=side>0?'#ffcd84':'#92fcff';c.lineWidth=2.5;c.stroke()
   }
   c.restore()
  }
  if(fan>.01){
   for(let i=0;i<8+12*density;i++){
    const spin=i*1.7+q*(i%2?5:-4), face=cos(spin)
    const length=6+6*sin(i*77)**2, spread=(16+32*force)*fan
    // Gravity pulls loose facets down. Returning facets spiral into their seats.
    c.save();c.translate(0,dark?fan*q*42:-fan*8)
    c.rotate(i*2.4+q*(dark?.65:1.65))
    c.translate(64+spread*(.6+sin(i*77)**2),fan*9*cos(i))
    c.rotate(i+spin*.59+.33*fan*sin(i+q*12));c.scale(.09+.91*Math.abs(face),1)
    c.globalAlpha*=fan*.71
    c.beginPath();c.moveTo(-4,-length);c.lineTo(5,-2)
    c.lineTo(1,length);c.lineTo(-5,3);c.closePath()
    const silver=c.createLinearGradient(-5,-length,5,length)
    const stripe=.5+.34*sin(spin)
    silver.addColorStop(0,face>0?'#dafaff':'#566689')
    silver.addColorStop(stripe-.08,'#609ac4')
    silver.addColorStop(stripe,'#fffde0')
    silver.addColorStop(stripe+.08,face>0?accent:'#93aed3')
    silver.addColorStop(1,'#284569')
    c.fillStyle=silver;c.fill()
    c.lineWidth=.65;c.strokeStyle='#fff9df';c.stroke()
    c.beginPath();c.moveTo(-4,-length);c.lineTo(1,length);c.lineTo(-1,-1)
    c.fillStyle='#ffffff98';c.fill()
    c.restore()
   }
  }
  const glint=Math.exp(-(((q-.36)/.12)**2))
  if(glint>.002){
   const flash=c.createLinearGradient(-54,-8,54,8)
   flash.addColorStop(0,'#6f90ad00');flash.addColorStop(.48,'#c3e4ffb0');flash.addColorStop(.5,'#fffde8');flash.addColorStop(.54,'#e9ce8f90');flash.addColorStop(1,'#99abce00')
   c.globalAlpha=alpha*.38*glint;c.fillStyle=flash;c.beginPath();c.ellipse(0,0,54,68,0,0,tau);c.fill()
  }
  c.globalAlpha=alpha*(1-.78*q)*ease(u/.09)*(1-ease((u-.48)/.25))
  frame(c,u,accent,a,ease(u/.17)*(1-ease((u-.34)/.25)),density,fan*cos(PI*q)*1.5)
  c.restore()
 }
 return {draw,burst,dispose}
}
