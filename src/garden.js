// The night garden is drawn once per size. Only its small inhabitants move.
function setupGarden(){
 const launch=document.createElement('button')
 launch.id='visitGarden'
 launch.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22V10Q2 8 12 2Q22 8 12 10M12 19Q12 10 3 12Q4 19 12 19M12 16Q12 9 21 10Q20 16 12 16Z"/></svg>Motion Garden'
 $('.storyTour').after(launch)
 let audio
 function sound(){
  if(!audio)return
  const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain()
  osc.frequency.setValueAtTime(820,t);osc.frequency.exponentialRampToValueAtTime(240,t+.065)
  gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.12)
  osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.13)
 }
 launch.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.id='nightGarden'
  dialog.setAttribute('aria-labelledby','gardenName')
  dialog.innerHTML=`<div class="grove"><canvas aria-hidden="true"></canvas>
   <div class="gardenBar"><button aria-pressed="false">Sound off</button><button autofocus>Close ×</button></div>
   <div class="gardenTitle"><h2 id="gardenName">Motion Garden</h2><p>Choose a light in the garden to explore its effect.</p></div>
   <div class="specimens"></div></div>`
  const [mute,close]=dialog.querySelectorAll('button')
  mute.hidden=!window.AudioContext
  mute.onclick=()=>{
   if(audio){audio.close();audio=null}else{audio=new AudioContext();sound()}
   mute.textContent=audio?'Sound on':'Sound off'
   mute.setAttribute('aria-pressed',!!audio)
  }
  close.onclick=()=>dialog.close()
  const grove=dialog.firstChild,canvas=grove.firstChild,c=canvas.getContext('2d')
  const items=[
   ['Butterfly Aurora','#studio/butterfly-aurora',15,45],
   ['Glass Shatter','#studio/glass-shatter',31,68],
   ['Fireflies','#cord/bioluminescence',50,49],
   ['Saved flowers','',69,68],
   ['Lantern','#cord/lantern',85,42]
  ]
  const butterfly=butterflyScene()
  const plants=items.map(([name,href,x,y],i)=>{
   const el=document.createElement(href?'a':'button')
   if(href)el.href=href
   el.innerHTML='<canvas width="240" height="216" aria-hidden="true"></canvas><span></span>'
   el.lastChild.textContent=href?name:name+' · '+favorites.size
   el.style.setProperty('--x',x+'%');el.style.setProperty('--y',y+'%')
   el.onclick=()=>{
    sound()
    if(!href){openPersonalCollections();return}
    dialog.close()
   }
   dialog.querySelector('.specimens').append(el)
   const pen=el.firstChild.getContext('2d')
   pen.translate(120,108)
   drawPlant(pen,i)
   return el
  })
  function drawPlant(p,i){
   p.lineWidth=2
   if(i===0){p.rotate(-.3);butterfly.draw({c:p,t:2,p:0,accent:'#55ffeb',density:0,dark:true,pull:0,angle:0});return}
   if(i===1){
    for(const [x,turn,h] of [[-20,-.56,96],[23,.42,108],[0,.04,156]]){
     p.save();p.translate(x,74);p.rotate(turn)
     const points=[[0,0],[-31,-h*.68],[1,-h],[29,-h*.7],[6,-h*.58]]
     for(const [a,b,color] of [[0,1,'#648dec'],[1,2,'#d6ffff'],[2,3,'#76fbff'],[3,0,'#a399fa']]){
      p.beginPath();p.moveTo(...points[a]);p.lineTo(...points[b]);p.lineTo(...points[4]);p.closePath()
      p.fillStyle=color;p.fill();p.strokeStyle='#e3ffff';p.stroke()
     }
     p.restore()
    }
   }else if(i===2){
    for(let n=0;n<11;n++){
     const x=Math.cos(n*2.4)*n*9,y=Math.sin(n*2.4)*n*7
     const g=p.createRadialGradient(x,y,0,x,y,42)
     g.addColorStop(0,'#fffbc2');g.addColorStop(.18,'#bdff73bb');g.addColorStop(1,'#98ff4a00')
     p.fillStyle=g;p.fillRect(x-42,y-42,84,84)
     p.beginPath();p.arc(x,y,3+n%3,0,7);p.fillStyle='#ffffdc';p.fill()
    }
   }else if(i===3){
    for(let n=0;n<16;n++){
     p.rotate(Math.PI/8)
     p.beginPath();p.ellipse(0,-37,18,46,0,0,7)
     p.fillStyle=n%2?'#ffb1dadd':'#c692ffdf';p.fill();p.strokeStyle='#ffe0ec';p.stroke()
    }
    p.fillStyle='#ffdf94';p.beginPath();p.arc(0,0,25,0,7);p.fill()
   }else{
    const g=p.createRadialGradient(0,0,5,0,0,83)
    g.addColorStop(0,'#fffbd4');g.addColorStop(.65,'#ffb356');g.addColorStop(1,'#e34a33')
    p.fillStyle=g;p.beginPath();p.ellipse(0,0,62,78,0,0,7);p.fill()
    p.strokeStyle='#9e402d99'
    for(let x=16;x<=62;x+=15){p.beginPath();p.ellipse(0,0,x,76,0,0,7);p.stroke()}
    p.fillStyle='#ac5437';p.fillRect(-25,-82,50,10);p.fillRect(-25,72,50,10);p.fillRect(-4,81,8,24)
   }
  }
  function landscape(){
   const w=grove.clientWidth,h=grove.clientHeight,d=Math.min(2,devicePixelRatio,Math.sqrt(2300000/(w*h)))
   if(!w||!h)return
   canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
   let seed=54
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const sky=c.createLinearGradient(0,0,0,h)
   ;['#070e24','#1f3463','#857ca5','#f5b688','#2f507a','#0b172b'].forEach((color,i)=>sky.addColorStop([0,.3,.52,.61,.62,1][i],color))
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill()}
   for(let i=0;i<w*.32;i++)dot(w*rnd(),h*.5*rnd(),.3+rnd(),i%4?'#fbf3da70':'#fff')
   const mx=w*.68,my=h*.317,r=Math.min(w,h)*.041
   dot(mx,my,r,'#fff2cd');c.fillStyle='#253861';c.beginPath();c.arc(mx+r*.38,my-r*.28,r*.89,0,7);c.fill()
   for(let j=0;j<4;j++){
    c.beginPath();c.moveTo(0,h)
    for(let x=0;x<=w+5;x+=4){
     const u=x/w
     c.lineTo(x,h*(.51+.03*j+.047*Math.sin(u*9+j*2)+.024*Math.sin(u*26+j*3)-.47*(u-.5)**2-.012*rnd()))
    }
    c.lineTo(w,h);c.lineTo(w,.62*h);c.lineTo(0,.62*h);c.closePath()
    c.fillStyle=['#696690','#4c507b','#273761','#142747'][j];c.fill()
   }
   for(let j=0;j<700;j++){
    const y=.62+.38*rnd(),x=rnd()
    c.fillStyle=Math.abs(x-.67)<.09*rnd()?'#ffe9be70':'#bad7ff20'
    c.fillRect(x*w,y*h,3+20*rnd(),rnd()*2)
   }
   // Tapered leaves grow along a bent stem, in three planes.
   for(let layer=0;layer<3;layer++){
    c.fillStyle=['#204860','#112f46','#081c30'][layer]
    c.beginPath();c.moveTo(0,h)
    for(let x=0;x<=w+4;x+=4){
     const u=x/w
     c.lineTo(x,h*(.88+.055*layer-.55*Math.abs(u-.5)+.028*Math.cos(15*u+layer)))
    }
    c.lineTo(w,h);c.fill()
    for(let j=0;j<w/5;j++){
     const u=rnd(),x=u*w,y=h*(.96+.055*layer-.55*Math.abs(u-.5)+.028*Math.cos(15*u+layer))
     const length=(.1+rnd()*.2)*Math.min(w,h)
     c.save();c.translate(x,y);c.rotate((rnd()-.5)*1.5)
     c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(0,0);c.lineTo(0,-length);c.stroke()
     for(let k=1;k<=10;k++){
      const a=-k*length/11,b=(k%2?1:-1)*length*(.22-k*.011)
      c.beginPath();c.moveTo(0,a);c.quadraticCurveTo(b*.2,a+b*.1,b,a-length*.14);c.quadraticCurveTo(b*.29,a-length*.12,0,a);c.fill()
     }
     if(rnd()<.13)dot(0,-length,1+rnd()*2,'#ffdf97')
     c.restore()
    }
   }
   const lamp=plants[4]
   c.fillStyle='#ffdc9a99';const top=w<=760?h*.54:0;c.fillRect(lamp.offsetLeft,top,1,lamp.offsetTop-top)
  }
  document.body.append(dialog)
  dialog.showModal()
  heroPause()
  const observer=new ResizeObserver(landscape)
  observer.observe(grove)
  function heroPause(){
   const hero=launch.closest('.hero')
   hero.inert=true
   dialog.addEventListener('close',()=>{hero.inert=false;if(!$('#home').hidden)launch.focus({preventScroll:true})},{once:true})
  }
  function exit(){dialog.close()}
  window.addEventListener('hashchange',exit)
  dialog.onclose=()=>{
   observer.disconnect();window.removeEventListener('hashchange',exit)
   audio?.close();audio=null;dialog.remove()
  }
 }
}
