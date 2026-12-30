function network(canvas,wash,x,y,spreading,mobile,createWash,[aGain=1,bGain=1,cGain=1]=[]){
 const w=root.clientWidth,h=root.clientHeight
 const dpr=Math.min(devicePixelRatio,1.6,Math.sqrt(1600000/(w*h)))
 canvas.width=wash.width=Math.ceil(w*dpr)
 canvas.height=wash.height=Math.ceil(h*dpr)
 const c=canvas.getContext('2d'),shade=createWash(wash,spreading,w,h)
 if(!c||!shade)return null
 c.scale(canvas.width/w,canvas.height/h)
 const far=hypot(max(x,w-x),max(y,h-y))
 const scale=max(min(mobile?47:64,far/10),Math.sqrt(w*h/320))
 // Recreate the same constellation when switching from a still to playback.
 let seed=719
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const nodes=[{x,y,d:0,depth:1,links:[]}]
 // Hit-test a sparse grid once. A visible edge becomes a relay, even
 // when the document contains thousands of off-screen cards.
 const seen=new Set()
 const cols=mobile?3:5
 for(let j=0;j<4;j++)for(let i=0;i<cols;i++){
  const hit=document.elementFromPoint?.((i+.5)*w/cols,(j+.5)*h/4)
  const el=hit?.closest('h1,h2,h3,p,article,button,a,img,video,[data-fx-item]')
  if(!el||seen.has(el))continue
  seen.add(el)
  const box=el.getBoundingClientRect()
  if(box.width<20||box.height<12||box.width*box.height>w*h*.7)continue
  const a=box.left+box.width/2<x?box.right+4:box.left-4
  const b=spreading?box.top-3:box.bottom+3
  if(a<0||a>w||b<0||b>h||nodes.some(n=>hypot(a-n.x,b-n.y)<scale*.55))continue
  nodes.push({x:a,y:b,d:hypot(a-x,b-y),depth:1,relay:true,links:[]})
 }
 const relays=nodes.slice()
 for(let j=-1;j<h/scale+1;j++)for(let i=-1;i<w/scale+1;i++){
  const a=(i+.1+random()*.8)*scale,b=(j+.1+random()*.8)*scale
  if(relays.some(n=>hypot(a-n.x,b-n.y)<scale*.44))continue
  nodes.push({x:a,y:b,d:hypot(a-x,b-y),depth:.38+.62*random(),links:[]})
 }
 nodes.sort((a,b)=>a.d-b.d)
 for(let i=1;i<nodes.length;i++){
  const n=nodes[i]
  // Retain only the closest three upstream cells, without sorting
  // or allocating an array of every possible pair.
  for(let k=i-1;k>=0;k--){
   const p=nodes[k],links=n.links
   if(links.length===3&&n.d-p.d>links[2].l)break
   const d2=(n.x-p.x)**2+(n.y-p.y)**2
   if(links.length===3&&d2>=links[2].l**2)continue
   const l=Math.sqrt(d2)
   let at=links.length
   while(at&&links[at-1].l>l)at--
   links.splice(at,0,{p,l})
   if(links.length>3)links.pop()
  }
  n.links=n.links.filter(({l},j)=>!j||l<scale*1.55*aGain)
  for(const [j,link] of n.links.entries()){
   const {p,l}=link
   const bend=(random()-.5)*.28+.095*sin(n.d/scale+n.depth*3)
   link.cx=(p.x+n.x)/2-(n.y-p.y)*bend
   link.cy=(p.y+n.y)/2+(n.x-p.x)*bend
   link.weight=n.depth*(j===0?1:.52)
   link.span=max(.5*l,n.d-p.d,.24*scale)
  }
 }
 const bloom=document.createElement('canvas')
 bloom.width=bloom.height=96
 const b=bloom.getContext('2d'),g=b.createRadialGradient(48,48,0,48,48,48)
 const colors=spreading?['#f5feff','#a8faff','#468affc0','#5244f955','#482bff00']:
  ['#fff9ed','#ffdfc6','#c0a1ffd9','#8054e944','#573ffe00']
 colors.forEach((color,i)=>g.addColorStop([0,.06,.18,.44,1][i],color))
 b.fillStyle=g;b.fillRect(0,0,96,96)
 return progress=>{
  const t=spreading?progress:1-progress
  const power=smooth(progress*7)*smooth((1-progress)*7)
  const r=(far+scale*2.5)*(.72*t+.28*smooth(t))-scale*1.15
  const front=new Path2D()
  for(let i=0;i<256;i++){
   const a=i*tau/256,k=max(0,r+power*scale*(.35*sin(9*a+6*t)+.16*sin(21*a-5*t)))
   front.lineTo(x+cos(a)*k,y+sin(a)*k)
  }
  front.closePath()
  if(!spreading)front.rect(0,0,w,h)
  c.clearRect(0,0,w,h);shade(front,c)
  c.save()
  const glow=c.createRadialGradient(x,y,max(0,r-3*scale),x,y,max(1,r+2.5*scale))
  glow.addColorStop(0,'#4534fa00');glow.addColorStop(spreading ? .46 : .64,spreading?'#2829a57a':'#54348868');glow.addColorStop(1,'#2132bd00')
  c.globalAlpha=power;c.fillStyle=glow;c.fillRect(0,0,w,h)
  c.lineCap='round'
  for(const n of nodes){
   // Inward pulses start at the outer cell and converge on the trigger.
   // A trailing sheath stays ionized after the brighter tip has passed.
   const age=(spreading?r-n.d:n.d-r)/scale
   if(age>3.5||age< -2.2)continue
   const tail=power*smooth(1-max(0,age)/3.5)
   for(const {p,cx,cy,span,weight} of n.links){
    const start=spreading?p:n,end=spreading?n:p
    const f=clamp((spreading?1:0)+(age+.32)*scale*bGain/span)
    if(!f)continue
    const u=1-f,qx=u*start.x+f*cx,qy=u*start.y+f*cy
    const a=u*qx+f*(u*cx+f*end.x),b=u*qy+f*(u*cy+f*end.y)
    const light=tail*weight*smooth(f*3)*(.84+.16*sin(f*PI+n.depth))
    c.beginPath();c.moveTo(start.x,start.y);c.quadraticCurveTo(qx,qy,a,b)
    c.globalAlpha=.18*light;c.strokeStyle=spreading?'#4855df':'#915ccf';c.lineWidth=2+3*weight;c.stroke()
    c.globalAlpha=light*.82;c.strokeStyle=spreading?'#a2ecff':'#e8ceff';c.lineWidth=.5+weight;c.stroke()
    if(f<1){
     // Follow the same quadratic as the axon with a fading pulse tail.
     if(weight>.36){
      const z=max(0,f-.22),v=1-z
      c.beginPath()
      c.moveTo(v*v*start.x+2*z*v*cx+z*z*end.x,v*v*start.y+2*z*v*cy+z*z*end.y)
      c.lineTo(a,b);c.lineWidth=1.45*weight
      c.strokeStyle=spreading?'#ecfdff':'#fff3ff'
      c.globalAlpha=light*smooth(u*5);c.stroke()
     }
     const s=cGain*scale*(.10+.22*weight)
     c.globalAlpha=light*smooth(u*4)
     c.drawImage(bloom,a-s,b-s,2*s,2*s)
    }
   }
   const energy=tail*n.depth*smooth((age+.77)/.55)
   if(energy<.008)continue
   const radius=scale*n.depth*(.26+.38*Math.exp(-3*(age+.18)**2))
   if(n.relay){
    const halo=radius*(1.6+smooth(age/2))
    c.globalAlpha=.32*energy
    c.drawImage(bloom,n.x-halo,n.y-halo,halo*2,halo*2)
   }
   c.globalAlpha=energy*.87;c.drawImage(bloom,n.x-radius,n.y-radius,radius*2,radius*2)
  }
  c.restore()
 }
}
