// Three turns of one strip. Each inner edge leaves its tip tangent to
// the preceding outer edge, curling back over it to hide the join.
function sculpture(width,height,compact,bend=0,yaw=0,pitch=0,paths=null){
 const room=compact?Math.min(1250,height-540):Math.min(520,height-56)
 if(room<=0)return ''
 const scale=Math.min((compact?970:425)/420,room/500)*(compact ? 0.88 : 1)
 const b=Math.max(-1,Math.min(1,bend))
 // Orthographic projection preserves cubic curves exactly. Rotate the
 // control net before splitting the crown so the overpass stays flush.
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch)
 function project(x,y,z){
  return [x*cy+z*sy,y*cx+(z*cy-x*sy)*sx]
 }
 const top=project(74+26*b,-248,28), left=project(-210,89,-26), right=project(210,55,16)
 const ink=['151c61','202b89','2432a8','3445bf','4457d6','586be6','7081ef','8998f6']
 const point=([x,y])=>Math.round(x*10)/10+' '+Math.round(y*10)/10
 const mix=(a,z,t)=>[a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t]
 let art=''

 // The final pass only needs the crown of the right fold. Subdivide
 // its rails exactly so the overpass doesn't require a mask or SVG IDs.
 function crown([a,p,q,z]){
  const m=mix(p,q,.5)
  const u=mix(a,p,.5), v=mix(q,z,.5)
  const s=mix(u,m,.5), e=mix(m,v,.5)
  return [a,u,s,mix(s,e,.5)]
 }
 function fold(a,z,outer,inner,tones,over=false){
  function rail(t){
   const curve=[a,mix(outer[0],inner[0],t),mix(outer[1],inner[1],t),z]
   return over?crown(curve):curve
  }
  function sheet(u,v,tone){
   const d='M'+point(a)+'C'+point(u[1])+' '+point(u[2])+' '+point(u[3])+
    (over?'L'+point(v[3]):'')+'C'+point(v[2])+' '+point(v[1])+' '+point(a)+'Z'
   if(paths){paths.push(d);return}
   const fill='var(--paper-'+tone+',#'+ink[tone]+')'
   art+='<path fill="'+fill+'" d="'+d+'"/>'
  }
  // Continuous underlay prevents pale hairlines between adjacent faces.
  let edge=rail(0)
  sheet(edge,rail(1),tones[2])
  const stops=[.14,.36,.63,.84,1]
  for(let i=0;i<stops.length;i++){
   const next=rail(stops[i])
   sheet(edge,next,tones[i])
   edge=next
  }
 }
 function returnFold(over){
  fold(top,right,[project(181+12*b,-248,-96),project(210,-70,128)],
   [project(-30+26*b,-248,148),project(116+42*b,176-25*b,-66)],[4,3,2,1,0],over)
 }
 returnFold(false)
 fold(right,left,[project(210,240,142),project(-210,361,-126)],
  [project(210,-40+32*b,-44),project(-136,241-36*b,30)],[1,2,3,5,6])
 fold(left,top,[project(-210,-42,24),project(-23+26*b,-248,140)],
  [project(-210,174+32*b,-58),project(72+46*b,-105+34*b,-26)],[7,6,5,3,2])
 returnFold(true)
 if(paths)return paths
 return '<g stroke="none" transform="translate('+width/2+' '+height/2+') scale('+scale+')">'+art+'</g>'
}
