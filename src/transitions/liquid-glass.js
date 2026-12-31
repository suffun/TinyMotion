// Bend the live backdrop through a moving lens in engines with SVG backdrop filters.
// The painted meniscus remains visible independently of filter support.
const lens=surface(128,128)
const map=lens.createImageData(128,128)
for(let i=0;i<16384;i++){
 const dx=(i%128-64)/64,dy=((i>>7)-64)/64,r=hypot(dx,dy)
 const strength=114*Math.exp(-((r-.91)**2)/.003)-67*(1-smooth((r-.68)/.24))
 map.data.set([128+dx*strength,128+dy*strength,128,255],4*i)
}
lens.putImageData(map,0,0)
const ns='http://www.w3.org/2000/svg'
function svg(tag,attrs,parent){
 const el=document.createElementNS(ns,tag)
 for(const key in attrs)el.setAttribute(key,attrs[key])
 parent.append(el)
 return el
}
const id='tmGlass'+Math.floor(Math.random()*1e9)
const filter=svg('filter',{id,x:0,y:0,width:'100%',height:'100%','color-interpolation-filters':'sRGB',primitiveUnits:'userSpaceOnUse'},svg('svg',{width:0,height:0},canvas))
svg('feFlood',{'flood-color':'#808080',result:'neutral'},filter)
const image=svg('feImage',{href:lens.canvas.toDataURL(),result:'drop'},filter)
svg('feComposite',{in:'drop',in2:'neutral',operator:'over',result:'lens'},filter)
const bend=svg('feDisplacementMap',{in:'SourceGraphic',in2:'lens',xChannelSelector:'R',yChannelSelector:'G'},filter)
// Drop the expensive backdrop pass on slow devices. Keep the page mask
// and optical highlights identical so there is no change in timing.
let previous=0,slowGlass=0
const filterUrl='url(#'+id+')'
let refract=CSS.supports('backdrop-filter','url(#'+id+')')&&w*h*ratio*ratio<1550000
let wave=0,time=0
function radius(r,angle){
 return max(.01,r+wave*(sin(angle*3+phase+time*7)+.46*cos(angle*5-time*8)))
}
function arc(r){
 const path=new Path2D(),steps=lean?96:176
 for(let j=0;j<steps;j++){
  const angle=j*tau/steps,z=radius(r,angle)
  path.lineTo(x+z*cos(angle),y+z*sin(angle))
 }
 path.closePath()
 return path
}
// Bring two beads together along the tangent of the wave. The neck
// widens before the two lobes settle into a single circular surface.
function joinDrops(t,glint){
 if(t<.16||t>.86)return
 const axis=Math.atan2(h/2-y,w/2-x)
 const approach=smooth((t-.18)/.29),join=smooth((t-.39)/.16)
 const centerX=w*.5+unit*(.07*px-.2*cos(axis)*(1-approach))
 const centerY=h*.5+unit*(.055*py-.2*sin(axis)*(1-approach))
 const size=unit*.029*f
 const gap=size*(3.8*(1-approach)+.83)*(1-join)
 const rx=size*(1+.34*join+.21*sin(PI*approach))
 const ry=size*(1+.34*join-.13*sin(PI*approach))
 c.save();c.translate(centerX,centerY);c.rotate(axis+PI/2+.14*sin(t*6+phase))
 c.globalAlpha*=smooth((t-.16)/.11)
 const pulse=smooth((t-.48)/.38)
 if(pulse>0){
  c.save();c.globalAlpha*=(1-pulse)**2*.72
  for(const lag of [0,.09]){
   const ripple=new Path2D()
   ripple.arc(0,0,size+unit*.48*max(0,pulse-lag),0,tau)
   line(c,ripple,lag?'#88c8e799':glint,lag?1:2)
  }
  c.restore()
 }
 c.globalAlpha*=1-smooth((t-.51)/.15)
 const shape=new Path2D()
 const neck=smooth((rx-gap)/size)
 if(!neck){
  for(const side of [-1,1]){
   shape.moveTo(side*gap+rx,0);shape.ellipse(side*gap,0,rx,ry,0,0,tau)
  }
 }else{
  // Match the two ellipse tangents at contact, then round out the bridge.
  const pinch=ry*(.62*neck+.38*join)
  const edge=gap*(.448-.098*neck)
  const inner=gap*.48*neck
  const tangent=pinch+(ry-pinch)*.552*(1-neck)**3
  shape.moveTo(-gap,-ry)
  shape.bezierCurveTo(-edge,-ry,-inner,-tangent,0,-pinch)
  shape.bezierCurveTo(inner,-tangent,edge,-ry,gap,-ry)
  shape.ellipse(gap,0,rx,ry,0,-PI/2,PI/2)
  shape.bezierCurveTo(edge,ry,inner,tangent,0,pinch)
  shape.bezierCurveTo(-inner,tangent,-edge,ry,-gap,ry)
  shape.ellipse(-gap,0,rx,ry,0,PI/2,PI*1.5)
 }
 c.fillStyle=ramp(c.createLinearGradient(0,-ry,0,ry),['#f8ffffca','#86cfec42','#6093c42b','#1946738a','#fbffffd9'])
 c.fill(shape);line(c,shape,glint,1.45)
 for(const side of [-1,1])dot(c,side*gap-rx*.24,-ry*.65,ry*.12,'#ffffffdc')
 c.restore()
}
function draw(t){
 t=settle(t)
 const r=(far+unit*.055)*(1-(1-t)**(spreading?1.64:1.21))
 const width=min(r*.18,unit*.085)*a
 time=t+.06*px;wave=width*(.26+.055*py)*sin(t*PI)/e
 reveal(arc(r-width*.45*sin(PI*t)))
 if(refract){
  const now=performance.now()
  if(previous&&now-previous>48)slowGlass++
  previous=now
  if(slowGlass>=2||lean&&!compact){
   refract=false
   canvas.style.backdropFilter='none'
  }else{
   image.setAttribute('x',x-r);image.setAttribute('y',y-r)
   image.setAttribute('width',2*r);image.setAttribute('height',2*r)
   bend.setAttribute('scale',width*b*1.6)
   if(!canvas.style.backdropFilter)canvas.style.backdropFilter=filterUrl
  }
 }
 const lip=ramp(c.createRadialGradient(x,y,max(0,r-width*2),x,y,r),look===1?
  ['#00667500','#08bda525','#08c6cf55','#086a8ba8','#052b59bd','#38ebdfda','#d5fffa','#58e8cfcc','#f5ffff']:
  look===2?
  ['#795df900','#b35dfa2c','#a872ff58','#5144aea8','#622d86ac','#fc82cfdb','#fff4a7','#76eaffcc','#efeaff']:
  [
  '#77e0ff00','#82def91a','#acc6fa4a','#36429560','#152863a0','#aff9ffbd','#ffffffed','#9a9bfb66','#ebffffe0'])
 if(look){
  const pearl=c.createRadialGradient(x,y,0,x,y,r)
  pearl.addColorStop(0,'#ffffff00')
  pearl.addColorStop(.78,look===1?'#00b5b525':'#9c72ee2e')
  pearl.addColorStop(1,'#ffffff00')
  c.fillStyle=pearl;c.fill(arc(r))
 }
 c.fillStyle=lip;c.fill(arc(r))
 const glint=c.createConicGradient(5*time*d*(spreading?1:-1),x,y)
 const spectrum=look===1?['#c6fff7','#48e1dc','#024d70','#81fff4','#fafffe','#31d9c5','#107eac','#c6fff7']:
 look===2?['#fff3ac','#e4adff','#8298f9','#5bfff0','#f8ffc6','#ffabdc','#b078ff','#fff3ac']:['#ffffff','#5acaff44','#29245899','#ffe6fc','#ffffff','#69e3ff66','#6168af99','#fff']
 spectrum.forEach((col,i)=>glint.addColorStop(i/7,col))
 c.save()
 c.clip(arc(r))
 c.globalAlpha*=.14*(1-smooth((t-.55)*2.4))
 // Focus light just behind the rim, leaving the page centre clear.
 for(let i=0;i<5;i++){
  const caustic=new Path2D()
  for(let j=0;j<=64;j++){
   const angle=tau*j/64
   const z=radius(r,angle)-width*(1.05+.12*i+.21*sin(5*angle+time*8+i*.56))
   caustic.lineTo(x+z*cos(angle),y+z*sin(angle))
  }
  caustic.closePath()
  line(c,caustic,glint,1.3)
 }
 c.restore()
 line(c,arc(r+1),'#f285ad72',1.4)
 line(c,arc(r-1),'#4cfffa88',1.3)
 line(c,arc(r),glint,2.4)
 line(c,arc(r-width*(.66+.24*b)),glint,1.35)
 // Taper the two reflected windows as the lens tilts.
 const incident=Math.atan2(h*.5-y,w*.5-x)+.64*sin(time*4*d+phase)+.28*px
 for(const side of [0,PI]){
  const reflection=new Path2D()
  for(let j=0;j<=64;j++){
   const u=j/64,angle=side+incident+.86*(u-.5)
   const z=radius(r,angle)-width*(.29+.08*sin(PI*u))
   reflection.lineTo(x+z*cos(angle),y+z*sin(angle))
  }
  for(let j=64;j>=0;j--){
   const u=j/64,angle=side+incident+.86*(u-.5)
   const z=radius(r,angle)-width*(.29+.16*sin(PI*u))
   reflection.lineTo(x+z*cos(angle),y+z*sin(angle))
  }
  c.fillStyle='#ffffffb8';c.fill(reflection)
 }
 for(let j=0;j<7;j++){
  const angle=2.4*j+time*d*(spreading?1:-1)+phase
  const merge=smooth((t-.16-.035*j)*4)
  const size=f*width*(.08+.16*(j%4)/4)*(1-merge**3)
  if(size<.4)continue
  const z=radius(r,angle)+width*(.7+.36*sin(j))*(1-merge)**2
  const u=x+z*cos(angle),v=y+z*sin(angle)
  c.save();c.translate(u,v);c.rotate(angle)
  const stretch=1+.55*sin(PI*merge)**2
  c.scale(stretch,1/Math.sqrt(stretch));c.translate(-u,-v)
  dot(c,u,v,size,ramp(c.createRadialGradient(u,v,0,u,v,size),['#70d4ff11','#6388b899','#fff']))
  dot(c,u-size*.4,v-size*.4,size*.27,'white')
  c.restore()
 }
 joinDrops(t,glint)
}
