// Inline only the chosen artwork in each standalone export.
function studioField(canvas,wash,x,y,spreading,mobile,createWash,[a=1,b=1,d=1,e=1,f=1,material=0,...extra]=[]){
 const w=root.clientWidth,h=root.clientHeight
 const compact=mobile||navigator.hardwareConcurrency<=4
 let lean=compact,last=0,late=0
 const ratio=min(devicePixelRatio,2,Math.sqrt((compact?950000:1600000)/(w*h)))
 canvas.width=wash.width=Math.ceil(w*ratio)
 canvas.height=wash.height=Math.ceil(h*ratio)
 const c=canvas.getContext('2d'),shade=createWash(wash,spreading,w,h)
 if(!c||!shade)return null
 c.scale(canvas.width/w,canvas.height/h)
 const far=hypot(max(x,w-x),max(y,h-y))+5,unit=min(w,h)
 const look=material===1||material===2?material:0
 const sign=(x>w/2?-1:1)*(spreading?1:-1)
 let tracking=false,px=0,py=0,targetX=0,targetY=0
 if(canvas.playbackSignal){
  window.addEventListener('pointermove',event=>{
   tracking=true
   targetX=clamp(event.clientX/w)*2-1
   targetY=clamp(event.clientY/h)*2-1
  },{passive:true,signal:canvas.playbackSignal})
 }
 let seed=Math.floor(Math.random()*4294967296)
 const phase=random()*tau
 function random(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 function surface(width,height){
  const tile=document.createElement('canvas')
  tile.width=width;tile.height=height
  return tile.getContext('2d')
 }
 function ramp(g,colors){
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
 }
 function line(ctx,path,color,width){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)
 }
 function dot(ctx,u,v,r,color){
  ctx.beginPath();ctx.arc(u,v,r,0,tau);ctx.fillStyle=color;ctx.fill()
 }
 function reveal(path){
  // The shared wash inverts the mask when returning to light.
  if(!spreading)path.rect(0,0,w,h)
  shade(path,c)
 }
 // Soften only the travelling edge. Preserve exclusions for text artwork,
 // images and videos by multiplying the existing wash instead of blurring it.
 let veil
 function softReveal(edge,vertical=false,reverse=false){
  const length=vertical?h:w,depth=vertical?w:h
  const radius=unit*.086
  const size=112
  if(!veil){
   const layer=surface(size,size)
   veil={layer,pixels:layer.createImageData(size,size)}
  }
  const {layer,pixels}=veil
  const path=new Path2D()
  function point(u,v){
   if(reverse)v=depth-v
   path.lineTo(vertical?v:u,vertical?u:v)
  }
  point(0,0)
  for(let i=0;i<size;i++){
   const u=i*length/(size-1),front=edge(u)
   point(u,front+radius*1.6)
   for(let j=0;j<size;j++){
    const v=(j+.5)*depth/size
    const index=vertical?i*size+j:j*size+i
    pixels.data[4*index+3]=255*smooth(.5+(front-(reverse?depth-v:v))/(2*radius))
   }
  }
  point(length,0);path.closePath()
  reveal(path)
  layer.putImageData(pixels,0,0)
  const mask=wash.getContext('2d')
  mask.save();mask.resetTransform()
  mask.globalCompositeOperation='destination-in'
  mask.drawImage(layer.canvas,0,0,wash.width,wash.height)
  mask.restore()
 }
 // Keep the same endpoints when reversing or scrubbing a refined effect.
 function settle(t){
  return t-.035*sin(tau*t)
 }
 function frame(progress){
  const now=performance.now()
  if(last&&now-last>36&&++late>=3)lean=true
  const follow=1-Math.exp(-min(50,now-last)/105)
  px+=(targetX-px)*follow
  py+=(targetY-py)*follow
  last=now
  const t=spreading?progress:1-progress
  c.clearRect(0,0,w,h)
  c.save()
  c.globalAlpha=smooth(t*9)*smooth((1-t)*8)
  draw(t+.17*t*(1-t)*(2*t-1))
  c.restore()
 }
 /* ARTWORK */
 return frame
}
