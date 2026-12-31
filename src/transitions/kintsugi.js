// Intersect perpendicular bisectors once. Each pair of adjacent porcelain
// pieces shares its seam, even when the viewport is very wide or tall.
const count=Math.round((mobile?35:68)*a)
const sites=Array.from({length:count},(_,i)=>i?[random()*w,random()*h]:[x,y])
// Cache each split edge once. Neighbouring shards traverse it in reverse.
const edges=new Map()
function fracture(start,end){
 const label=p=>p.map(v=>v.toFixed(3)).join(',')
 const reverse=label(start)>label(end)
 const key=[label(start),label(end)].sort().join('/')
 if(!edges.has(key)){
  const points=[]
  function split([u,v],[p,q],depth){
   if(!depth||hypot(p-u,q-v)<6){points.push([p,q]);return}
   const k=.36+.28*random(),j=(random()-.5)*.21*e
   const middle=[u+(p-u)*k+(v-q)*j,v+(q-v)*k+(p-u)*j]
   split([u,v],middle,depth-1);split(middle,[p,q],depth-1)
  }
  points.push(reverse?end:start)
  split(points[0],reverse?start:end,compact?4:5)
  edges.set(key,points)
 }
 const pts=edges.get(key)
 return reverse?pts.slice().reverse():pts
}
const metal=[
 ['#9b480d','#ffcd60','#fff8ac','#bc6316','#ffdc78','#fff9bf'],
 ['#4e5e76','#bdc8d8','#fff','#728197','#cfdeeb','#fff'],
 ['#9a4634','#f7b58c','#ffe4d4','#ae5346','#ffba9a','#fff6e1']
][look]
const pieces=sites.map(([u,v])=>{
 let ring=[[0,0],[w,0],[w,h],[0,h]]
 for(const [p,q] of sites){
  if(p===u&&q===v)continue
  const side=([i,j])=>(i-(p+u)/2)*(p-u)+(j-(q+v)/2)*(q-v)
  const clipped=[]
  ring.forEach((start,i)=>{
   const end=ring[(i+1)%ring.length],l=side(start),r=side(end)
   if(l<=0)clipped.push(start)
   if((l<=0)!==(r<=0))clipped.push(start.map((k,n)=>k+(end[n]-k)*l/(l-r)))
  })
  ring=clipped
 }
 const tile=new Path2D(),seams=[],vein=new Path2D()
 ring.forEach(([p,q],j)=>{
  tile.lineTo(p,q)
  const [s,z]=ring[(j+1)%ring.length]
  if((s===p&&(p===0||p===w))||(q===z&&(q===0||q===h)))return
  const pts=fracture([p,q],[s,z])
  for(const point of pts)tile.lineTo(...point)
  // Fill from the end nearest the trigger. Track true length on bent seams
  // so the molten tip stays on the final visible dash.
  const ordered=hypot(p-x,q-y)<=hypot(s-x,z-y)?pts:pts.slice().reverse()
  const seam=new Path2D(),distances=[0]
  ordered.forEach(([ax,ay],k)=>{
   seam.lineTo(ax,ay)
   if(k)distances.push(distances[k-1]+hypot(ax-ordered[k-1][0],ay-ordered[k-1][1]))
  })
  const [sx,sy]=pts[Math.floor(pts.length*.5)]
  if(j%2===0){
   vein.moveTo(sx,sy)
   for(let k=1;k<=9;k++)vein.lineTo(sx+(u-sx)*k*.074+random()*4,sy+(v-sy)*k*.074+random()*5)
  }
  seams.push({seam,ordered,distances,length:distances.at(-1),sx,sy})
 })
 tile.closePath()
 const glaze=ramp(c.createLinearGradient(u-80,v-90,u+90,v+60),spreading?
  [['#0d121c','#303743','#111521','#080e19'],['#000008','#181c2c','#050619','#233045'],['#361725','#704348','#341726','#542433']][look]:
  [['#e1d8c5','#fffdf3','#eee6d9','#fffaf0'],['#bfc7da','#fff','#edeff6','#e5eef9'],['#ebbfb6','#fffaf3','#ffddd9','#fcf1e8']][look])
 return {tile,seams,vein,glaze,arrival:hypot(u-x,v-y)/far*.68+random()*.038}
})
// One pass of reflected light over the seams that have already cooled.
const flecks=surface(128,128)
for(let i=0;i<560;i++){
 dot(flecks,random()*128,random()*128,.21+random()*.57,i%2?'#fff8d72e':'#110d1538')
}
const grain=c.createPattern(flecks.canvas,'repeat')
function draw(t){
 t=settle(t)
 const mask=new Path2D(),repaired=new Path2D()
 const glint=ramp(c.createLinearGradient(0,h*(t+px*.19),w,h*(1-t+py*.18)),metal)
 const flowTime=spreading?t:t*(1.22-.22*t)
 if(t<.34){
  c.save();c.globalAlpha*=1-smooth((t-.17)/.17)
  const split=new Path2D()
  split.moveTo(x,y)
  for(let j=1;j<=32;j++){
   const r=j*unit*.009*smooth(t*6)
   const angle=Math.atan2(h*.5-y,w*.5-x)+.045*sin(phase+j*7)
   split.lineTo(x+cos(angle)*r,y+sin(angle)*r)
  }
  line(c,split,glint,1.45);c.restore()
 }
 for(const {tile,seams,arrival,vein,glaze} of pieces){
  const age=(flowTime-arrival)*4.2
  if(age<=0)continue
  if(age>.39)mask.addPath(tile)
  if(age>.84&&t>.55)for(const {seam} of seams)repaired.addPath(seam)
  if(age>1.16)continue
  c.save()
  c.globalAlpha*=smooth(age*4)*smooth((1.16-age)*1.7)
  c.fillStyle=glaze;c.fill(tile)
  if(!lean){c.fillStyle=grain;c.fill(tile)}
  c.save();c.clip(tile)
  line(c,tile,spreading?'#f4efdc30':'#61382338',4)
  c.restore()
  c.save();c.clip(tile)
  c.globalAlpha*=.57
  line(c,vein,spreading?'#bacadd50':'#79552a4c',.9)
  c.restore()
  c.lineCap='round'
  for(const {seam,ordered,distances,length,sx,sy} of seams){
   line(c,seam,'#05061299',6*b)
   const flow=smooth(age*1.81*f)
   c.setLineDash([max(.001,flow*length),length+1])
   line(c,seam,glint,3.8*b)
   c.save()
   c.translate(-.55*b,-.65*b)
   c.globalAlpha*=.46+.54*(1-smooth(age-.12))
   line(c,seam,metal[2],.98*b)
   c.restore()
   c.setLineDash([])
   if(flow>0&&flow<1&&length>20){
    const distance=flow*length
    const k=distances.findIndex(v=>v>=distance)
    if(k>0){
     const mix=(distance-distances[k-1])/(distances[k]-distances[k-1])
     const [ax,ay]=ordered[k-1],[bx,by]=ordered[k]
     const u=ax+(bx-ax)*mix,v=ay+(by-ay)*mix
     const heat=b*sin(PI*flow)**.55
     dot(c,u,v,heat*3.2,metal[1])
     dot(c,u,v,heat*1.95,metal[5])
    }
   }
   if(!lean&&age>.25&&length>60){
    const r=unit*.046*d*(age-.25)
    dot(c,sx+sin(sy)*r,sy-r+age*age*10,1.2*sin(PI*age/1.16),glint)
   }
  }
  c.restore()
 }
 if(t>.55){
  const sweep=smooth((t-.55)/.42)
  const u=(w+unit*.72)*sweep-unit*.36
  const glimmer=ramp(c.createLinearGradient(u-unit*.25,0,u+unit*.25,unit*.2),
   [metal[0]+'00',metal[1]+'44',metal[5],metal[2]+'59',metal[0]+'00'])
  c.save()
  c.globalAlpha*=.74*sin(PI*sweep)
  line(c,repaired,glimmer,2.1*b)
  c.restore()
 }
 reveal(mask)
}
