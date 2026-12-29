const {sin,cos,PI,exp,hypot,abs,pow}=Math
function rng(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
// A twisted sheet in world space, projected through a moving camera.
function makeRibbon(canvas,hero,reduced){
 const columns=190,rows=58,count=columns*rows
 const vertices=new Float32Array(count*4),seeds=new Float32Array(count*3)
 const random=rng(554)
 for(let i=0;i<seeds.length;i++)seeds[i]=random()-.5
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:true,depth:false})
 let draw,clock=0,prev=0,frame=0,visible=true,paused=false
 let px=440,py=235,mx=440,my=235,power=0,target=0,rx=0,ry=0,age=2
 const clamp=x=>Math.max(0,Math.min(1,x))
 function gpu(){
  const program=gl.createProgram()
  function shader(type,source){
   const part=gl.createShader(type)
   gl.shaderSource(part,source);gl.compileShader(part)
   gl.attachShader(program,part);gl.deleteShader(part)
  }
  shader(gl.VERTEX_SHADER,`
   attribute vec4 point;
   uniform float density;
   varying float light;
   varying float radius;
   void main(){
    gl_Position=vec4(point.x/400.-1.,1.-point.y/235.,0.,1.);
    radius=point.z*density;
    gl_PointSize=ceil(2.*radius+2.);
    light=point.w;
   }`)
  shader(gl.FRAGMENT_SHADER,`
   precision mediump float;
   varying float light;
   varying float radius;
   uniform vec3 nearHue,farHue;
   void main(){
    float d=length(gl_PointCoord-.5)*ceil(2.*radius+2.);
    float a=(1.-smoothstep(radius-.65,radius+.65,d))*light;
    gl_FragColor=vec4(mix(farHue,nearHue,light)*a,a);
   }`)
  gl.linkProgram(program);gl.useProgram(program)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  const point=gl.getAttribLocation(program,'point')
  gl.vertexAttribPointer(point,4,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(point)
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  const near=gl.getUniformLocation(program,'nearHue'),far=gl.getUniformLocation(program,'farHue'),density=gl.getUniformLocation(program,'density')
  draw=dark=>{
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform1f(density,canvas.width/800)
   gl.uniform3fv(near,dark?[.43,.78,1]:[.035,.19,1])
   gl.uniform3fv(far,dark?[.37,.27,1]:[.54,.42,1])
   gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW)
   gl.drawArrays(gl.POINTS,0,count)
  }
 }
 if(gl){
  gpu()
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true})
  canvas.addEventListener('webglcontextrestored',()=>{gpu();paused=false;paint();wake()})
 }else{
  const c=canvas.getContext('2d')
  draw=dark=>{
   c.setTransform(canvas.width/800,0,0,canvas.height/470,0,0)
   c.clearRect(0,0,800,470)
   c.fillStyle=dark?'#83aaff':'#324cff'
   for(let i=0;i<vertices.length;i+=4){
    const r=vertices[i+2];c.globalAlpha=vertices[i+3]
    c.fillRect(vertices[i]-r,vertices[i+1]-r,2*r,2*r)
   }
  }
 }
 function paint(dt=0){
  if(paused)return
  clock+=dt;age+=dt
  const ease=1-exp(-dt*9),phase=clock*.52
  mx+=(px-mx)*ease;my+=(py-my)*ease
  power+=(target-power)*(1-exp(-dt*(target?7:3.5)))
  const yaw=(mx-400)*.00075*power,pitch=(my-235)*.00125*power
  for(let i=0;i<columns;i++){
   const u=i/(columns-1),base=60+825*u
   const spine=226+97*sin(6.64*u+.25*sin(phase)) + 18*sin(13*u-phase)
   const angle=7.6*u+.5*sin(phase*.9)-.2
   const drift=40*cos(6*u-phase*.77)
   const spread=1.1+65*(1-u)**5+66*u**7
   for(let j=0;j<rows;j++){
    const k=i*rows+j,v=j/(rows-1)-.5
    const bend=angle+v*1.45
    const z=drift+v*185*sin(bend)+seeds[k*3+2]*spread
    const scale=800/(800-z)
    const scatter=spread*(1+4*seeds[k*3+2]**2)
    let x=400+(base-400+z*yaw+seeds[k*3]*scatter)*scale
    let y=235+(spine-235+v*195*cos(bend)+17*sin(11*u+v*5-phase*1.6)+z*pitch+seeds[k*3+1]*scatter*2.45)*scale
    const focus=power*exp(-((x-mx)**2+(y-my)**2)/17500)
    x+=(x-mx)*focus*.45
    y+=((y-my)*.55-22)*focus
    let pulse=0
    if(age<1.5){
     const distance=hypot(x-rx,y-ry)
     const d=(distance-age*380)/37
     pulse=exp(-d*d)*(1-age/1.5)
     y+=pulse*d*54
    }
    const depth=clamp(.49+z/250)
    const fade=clamp((x-83)/175)*clamp((447-y)/58)*clamp((y-20)/55)
    const glint=.5+.5*cos(u*11+v*3-clock*1.15)
    vertices[k*4]=x;vertices[k*4+1]=y
    vertices[k*4+2]=(.55+1.19*depth+.42*glint+.6*focus+.9*pulse)*scale
    vertices[k*4+3]=fade*clamp(.12+.71*depth+.15*glint+.38*focus+.48*pulse)
   }
  }
  draw(document.documentElement.classList.contains('dark'))
 }
 function wake(){
  if(!frame&&visible&&!paused&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick)
 }
 function tick(t){
  frame=0
  if(reduced.matches||!visible||paused||document.hidden)return
  if(!document.querySelector('[data-symbiote]')){
   paint(Math.min(.04,(t-prev)/1000))
   prev=t
  }
  wake()
 }
 function point(e){
  if(reduced.matches)return
  const box=canvas.getBoundingClientRect()
  px=800*(e.clientX-box.left)/box.width;py=470*(e.clientY-box.top)/box.height
  target=clamp((px+100)/200)
 }
 hero.addEventListener('pointermove',point,{passive:true})
 hero.addEventListener('pointerdown',e=>{
  if(reduced.matches||e.target.closest('a,button'))return
  point(e);rx=px;ry=py;age=0
 })
 for(const name of ['pointerleave','pointercancel','pointerup'])hero.addEventListener(name,e=>{
  if(name!=='pointerup'||e.pointerType!=='mouse')target=0
 })
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(canvas)
 new ResizeObserver(([entry])=>{
  const {width,height}=entry.contentRect
  if(!width||!height)return
  const density=Math.min(2,devicePixelRatio)
  canvas.width=Math.round(width*density);canvas.height=Math.round(height*density)
  paint()
 }).observe(canvas)
 document.addEventListener('visibilitychange',wake)
 reduced.addEventListener('change',()=>{target=power=0;age=2;paint();wake()})
 wake()
 return ()=>paint()
}
// One embedded atlas keeps the original cover positions available offline.
const atlas=new Image()
atlas.src='data:image/webp;base64,GALLERY_DATA'
const covers=atlas.decode()
const slots=['neural-network','eclipse','liquid-metal','firestorm','pixel-dissolve','black-hole','glass-shatter','lightning-strike',null,'ink-bleed','butterfly-aurora','symbiote']
async function poster(canvas,id){
 const i=slots.indexOf(id)
 await covers
 const w=atlas.naturalWidth/3,h=atlas.naturalHeight/4
 canvas.width=Math.floor(w)-6;canvas.height=Math.floor(h)-6
 canvas.getContext('2d').drawImage(atlas,Math.round(i%3*w)+3,Math.round(Math.floor(i/3)*h)+3,
  canvas.width,canvas.height,0,0,canvas.width,canvas.height)
}
