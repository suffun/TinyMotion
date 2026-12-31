// Bake a damped chain from the pinned selvedge to the loose hem. Sampling by
// progress keeps scrubbing, dropped frames and mid-sweep reversals consistent.
const rows=32,frames=144,cloth=[new Float32Array(rows+1)]
const velocity=new Float32Array(rows+1)
for(let k=1;k<=frames;k++){
 const t=k/frames,prev=cloth[k-1],next=prev.slice()
 next[0]=.13*sin(t*9+phase)*sin(PI*t)
 for(let j=1;j<=rows;j++){
  const v=j/rows
  const tension=(prev[j-1]+prev[min(rows,j+1)]-2*prev[j])*.49
  const gust=.006*e*sin(10*t-5*v+phase)*sin(PI*t)
  velocity[j]=.89*velocity[j]+tension+gust+.002*f*v-.038*prev[j]
  next[j]+=velocity[j]
 }
 cloth.push(next)
}
const swatch=surface(512,1)
swatch.fillStyle=ramp(swatch.createLinearGradient(0,0,512,0),look===2?
 ['#140410','#38071d','#630f2f','#8f1f42','#bc395c','#ec8f8a','#ffdfbe']:
 look===1?['#5b3d21','#926d49','#c89664','#ebbf8f','#ffe0ac','#ffeed3','#fff']:spreading?
 ['#050819','#101934','#1a2a56','#344680','#697bb0','#b9c4e6','#fff5e8']:
 ['#5d4455','#a58383','#d1ad99','#e8cbb6','#fce4c9','#fff4de','#fff'])
swatch.fillRect(0,0,512,1)
const pixels=swatch.getImageData(0,0,512,1).data
const dyes=Array.from({length:512},(_,i)=>'rgb('+pixels.slice(i*4,i*4+3).join(',')+')')
// A spring lattice drives the depth of the sheet. Fixed simulation steps let
// the scrubber seek backwards without integrating negative time.
function silkMesh(){
 const sheet=document.createElement('canvas')
 const gl=sheet.getContext('webgl2',{alpha:true,depth:true,antialias:false})
 if(!gl)return null
 const release=()=>gl.getExtension('WEBGL_lose_context')?.loseContext()
 canvas.playbackSignal?.addEventListener('abort',release,{once:true})
 const program=gl.createProgram()
 function shader(type,source){
  const part=gl.createShader(type)
  gl.shaderSource(part,source);gl.compileShader(part)
  gl.attachShader(program,part);gl.deleteShader(part)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 point;
 layout(location=1) in vec2 uv;
 out vec3 position;
 out vec2 weave;
 void main(){
  position=point;weave=uv;
  gl_Position=vec4(point.x*2.-1.,1.-2.*point.y,-point.z,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 position;
 in vec2 weave;
 uniform vec3 dye,shine;
 uniform float gloss,clockTime,cursor;
 out vec4 frag;
 void main(){
  vec3 n=normalize(cross(dFdx(position),dFdy(position)));
  if(n.z<0.)n=-n;
  vec3 light=normalize(vec3(-.64+cursor*.29,-.42,1.));
  vec3 halfVector=normalize(light+vec3(0.,0.,1.));
  vec3 tangent=normalize(vec3(n.z,0.,-n.x));
  float satin=pow(max(0.,1.-abs(dot(tangent,halfVector))),12.);
  float diffuse=.32+.64*max(dot(light,n),0.);
  // Bind the fibre highlights to the cloth, fading subpixel detail.
  vec2 yarn=weave*vec2(940.,1220.);
  float thread=sin(yarn.y+sin(yarn.x))*cos(yarn.x)*(1.-smoothstep(1.,4.,length(fwidth(yarn))));
  float occlusion=smoothstep(-.082,.055,position.z);
  vec3 silk=dye*(diffuse+.3*occlusion+.05*thread);
  silk+=shine*gloss*(.48*satin+.38*pow(max(dot(n,halfVector),0.),36.)+.06*thread);
  float sweep=weave.y+.37*weave.x+.09*sin(weave.x*9.)-.32*clockTime+.5;
  // A jacquard motif is visible only where the moving light grazes the yarn.
  float lightBand=exp(-32.*sweep*sweep);
  vec2 cell=weave*vec2(19.,23.);
  float motif=abs(cos(cell.x*6.28318)+cos(cell.y*6.28318));
  float detail=(1.-smoothstep(.06,.2,motif))*(1.-smoothstep(.055,.18,length(fwidth(cell))));
  vec3 pearl=mix(shine,vec3(1.,.86,.65),.45);
  silk+=pearl*gloss*lightBand*(.12+.24*satin+.115*detail);
  silk+=pearl*.08*exp(-680.*sweep*sweep)*gloss;
  silk*=.79+.21*smoothstep(-.064,.014,position.z);
  float hem=min(weave.x,1.-weave.x);
  float stitch=abs(hem-.018-.005*sin(weave.y*174.+weave.x*5.));
  float aa=max(.0005,fwidth(hem));
  float braid=1.-smoothstep(.001,.002+aa,min(hem,stitch));
  vec3 gold=mix(vec3(.67,.38,.12),vec3(1.,.91,.64),.5+.5*cos(weave.y*29.-clockTime));
  silk=mix(silk,gold,braid*(1.-smoothstep(.006,.025,aa)));
  frag=vec4(silk,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){release();return null}
 gl.useProgram(program)
 const cols=96,stride=cols+1,count=stride*(rows+1)
 const vertices=new Float32Array(count*5),indices=[]
 const z=new Float32Array(count),speed=new Float32Array(count)
 const history=[z.slice()]
 for(let i=0;i<count;i++){
  const col=i%stride,row=Math.floor(i/stride)
  vertices[i*5+3]=col/cols;vertices[i*5+4]=row/rows
  if(col<cols&&row<rows)indices.push(i,i+stride,i+1,i+1,i+stride,i+stride+1)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i)
  gl.vertexAttribPointer(i,i?2:3,gl.FLOAT,false,20,i*12)
 }
 const uniform=name=>gl.getUniformLocation(program,name)
 const color=(name,i)=>gl.uniform3fv(uniform(name),[...pixels.slice(i*4,i*4+3)].map(v=>v/255))
 color('dye',215);color('shine',489)
 gl.uniform1f(uniform('gloss'),d*(look===2?.54:.88))
 const clock=uniform('clockTime'),cursor=uniform('cursor')
 gl.enable(gl.DEPTH_TEST)
 sheet.width=canvas.width;sheet.height=canvas.height
 gl.viewport(0,0,sheet.width,sheet.height)
 function advance(t){
  for(let i=0;i<count;i++){
   const u=vertices[i*5+3],v=vertices[i*5+4]
   const tension=(i%stride?z[i-1]:z[i])+(i%stride<cols?z[i+1]:z[i])+
    (i>=stride?z[i-stride]:z[i])+(i<count-stride?z[i+stride]:z[i])-4*z[i]
   const gust=sin(u*23*b+4*v+phase+5*t+sin(u*11-6*t))+.34*sin(u*42+v*9-6*t)
   speed[i]=.83*speed[i]+.19*tension+.095*(.044*gust*e-z[i])-.00065*v*f
  }
  for(let i=0;i<count;i++)z[i]+=speed[i]
  history.push(z.slice())
 }
 return (index,mix,centers,span,t)=>{
  if(gl.isContextLost())return false
  while(history.length<=index+1)advance(history.length/frames)
  for(let i=0;i<count;i++){
   const row=Math.floor(i/stride),u=vertices[i*5+3],v=row/rows
   const depth=history[index][i]*(1-mix)+history[index+1][i]*mix
   vertices[i*5]=(centers[row]+span*(u-.5+.82*depth+.06*sin(v*6+u*3+5*t)+px*.035))/w
   vertices[i*5+1]=v+.07*depth*sin(v*PI)
   vertices[i*5+2]=depth
  }
  gl.uniform1f(clock,t*7);gl.uniform1f(cursor,px+.2*py)
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  c.drawImage(sheet,0,0,w,h)
  return true
 }
}
// Short previews should not spend their first frames compiling a shader.
const quick=typeof duration==='number'&&duration<900
const mesh=compact||quick?null:silkMesh()
function draw(t){
 t=settle(t)
 const index=min(frames-1,Math.floor(t*frames)),mix=t*frames-index
 const billow=sin(PI*t),span=unit*.87*a*billow**.7
 const start=(w+unit*.96)*t-unit*.48+(sign>0?x:x-w)*.25*billow
 const centers=cloth[index].map((z,j)=>start+unit*billow*(z*(1-mix)+cloth[index+1][j]*mix+.19*(j/rows-y/h)+.036*px+.025*py*sin(6*j/rows)+.035*sin(23*t+5*j/rows)*smooth((t-.6)*3)))
 function warp(u){
  const path=new Path2D()
  for(let j=0;j<=rows;j++){
   const v=j/rows
   const fold=.092*sin(4*v+u*3+6*t)+.045*cos(8*v-5*t+u*4)
   path.lineTo(centers[j]+span*(u-.5+fold),v*h)
  }
  return path
 }
 const mask=new Path2D()
 mask.moveTo(sign<0?w:0,0)
 for(let j=0;j<=rows;j++)mask.lineTo(sign<0?w-centers[j]:centers[j],j*h/rows)
 mask.lineTo(sign<0?w:0,h);mask.closePath();reveal(mask)
 if(sign<0){c.translate(w,0);c.scale(-1,1)}
 if(mesh?.(index,mix,centers,span,t))return
 const folds=lean||quick?180:380
 const hem=ramp(c.createLinearGradient(0,-h+t*h,h*.22,h+t*h),['#935421','#ffe3a4','#ac722c','#fff1bb','#986322'])
 for(let i=0;i<=folds;i++){
  const u=i/folds,z=u*24*b+5*t+1.38*sin(u*8-t*4+phase)
  const ridge=.5+.5*cos(z+.53*sin(z*1.72+t*5))
  const sheen=.12+.45*ridge+.12*sin(u*13-t*3)+.34*ridge**10*d+.025*sin(i*4)
  const thread=warp(u)
  line(c,thread,dyes[Math.floor(clamp(sheen)*511)],1.6+span*1.65/folds)
  if(i===folds||i===folds-4||i===0)line(c,thread,hem,1.15)
 }
 c.globalCompositeOperation='source-atop'
 c.fillStyle=ramp(c.createLinearGradient(0,(t-.65)*h,unit*.3,(t+.65)*h),['#f7deff39','#06032265','#ffedff44','#1d083855'])
 c.fillRect(0,0,w,h)
 const height=t*(h+unit*.88)-unit*.44
 const beam=ramp(c.createLinearGradient(0,height-unit*.19,unit*.1,height+unit*.19),
  ['#fff3da00','#ffdfa51c','#fff3d945','#ffe8c01a','#fff3da00'])
 c.fillStyle=beam;c.fillRect(0,0,w,h)
 if(!lean){
  c.fillStyle='#ffffff0a'
  for(let v=0;v<h;v+=3)c.fillRect(0,v,w,.7)
 }
}
