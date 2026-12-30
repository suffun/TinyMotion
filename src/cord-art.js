// Each factory owns one handle’s drawing state. The player supplies the clock, cord and theme.
function hourglassArt({c,bg,points,mouse,threshold,clamp,lerp,PI,TAU,rgb}){
 let W,H,S,rest,opt,time,blend,angle,flash=0,particles=[]
 let wind=0,launch=0,direction=1;
 let flipping=false,oldSand=1,sand=1,flipStart=0,flipAngle=0;
let seed=742;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function mix(a,b,t=blend){
 return 'rgb('+[16,8,0].map(k=>Math.round(lerp(a>>k&255,b>>k&255,t))).join(',')+')';
}
const dust=Array.from({length:135},()=>({
 x:random(),y:random(),r:random()**2*1.7+.24,
 p:random()*TAU,speed:random()*.7+.18
}));
const grains=Array.from({length:1400},()=>({
 x:random()*45-22.5,y:random()*91-45.5,
 r:.12+random()*.33,a:random(),p:random()*TAU
}));
const falling=Array.from({length:32},()=>({p:random(),x:random()*2-1,s:random()*.4+.8}));
const noise=document.createElement('canvas');
noise.width=noise.height=180;
const nc=noise.getContext('2d');
for(let i=0;i<16000;i++){
 nc.fillStyle=random()>.5?'#ffffff09':'#21180708';
 nc.fillRect(random()*180,random()*180,1,1);
}
function pos(p){return{x:W/2+(p.x-120)*S,y:p.y*S}}
function center(){
 const e=pos(points[8]);
 return{x:e.x-Math.sin(angle)*67*S*opt.size,y:e.y+Math.cos(angle)*67*S*opt.size};
}
function circle(ctx,x,y,r,col){
 ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,TAU);
 ctx.fillStyle=col;ctx.fill();
}
function glow(ctx,x,y,r,col){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,'rgba(224,169,67,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function star(ctx,x,y,r,col){
 ctx.beginPath();ctx.moveTo(x,y-r);
 ctx.quadraticCurveTo(x+r*.07,y-r*.07,x+r,y);
 ctx.quadraticCurveTo(x+r*.07,y+r*.07,x,y+r);
 ctx.quadraticCurveTo(x-r*.07,y+r*.07,x-r,y);
 ctx.quadraticCurveTo(x-r*.07,y-r*.07,x,y-r);
 ctx.fillStyle=col;ctx.fill();
}
function grad(x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function stroke(p,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.stroke(p);
}
function rect(x,y,w,h,r,col){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
}
function gold(a,b){
 return grad(a,0,b,0,'#4c2b0b','#a47630','#f1cf84','#fff0bf','#ae7930','#67400f','#a97b34','#f2d18b','#6a4215');
}
function line(ctx,x1,y1,x2,y2,col,w=1){
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
 ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
}
function drawBackground(surfaceDark){
 const p=center();
 bg.fillStyle=surfaceDark?opt.night:opt.light;bg.fillRect(0,0,W,H);

 bg.save();
 bg.translate(W/2,(rest+67*opt.size)*S);
 const r=115*S;
 bg.globalAlpha=.12+.045*blend;
 bg.strokeStyle=mix(0x8f703f,0xc9a56c);
 bg.lineWidth=.7;
 bg.beginPath();bg.arc(0,0,r,0,TAU);bg.stroke();
 bg.beginPath();bg.arc(0,0,r+11*S,0,TAU);bg.stroke();
 for(let i=0;i<60;i++){
  const a=i*TAU/60-PI/2;
  const inner=r-(i%5===0?9:3.5)*S;
  line(bg,Math.cos(a)*inner,Math.sin(a)*inner,Math.cos(a)*r,Math.sin(a)*r,
  mix(0x896832,0xd6b370),i%5===0?1.1:.5);
 }
 bg.font=(11*S)+'px Georgia';
 bg.textAlign='center';bg.textBaseline='middle';
 bg.fillStyle=mix(0x85683f,0xcbb38b);
 const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
 for(let i=0;i<12;i++){
  const a=i*TAU/12-PI/2;
  bg.fillText(roman[i],Math.cos(a)*(r-22*S),Math.sin(a)*(r-22*S));
 }

 const now=new Date();
 const sec=now.getSeconds()+now.getMilliseconds()/1000;
 const min=now.getMinutes()+sec/60;
 const hr=now.getHours()%12+min/60;
 function hand(a,len,width,color){
  line(bg,0,0,Math.cos(a-PI/2)*len,Math.sin(a-PI/2)*len,color,width);
 }
 hand(hr*TAU/12,r*.47,2,mix(0x8e6a39,0xe5ce9d));
 hand(min*TAU/60,r*.72,1.5,mix(0x8e6a39,0xe5ce9d));
 hand(sec*TAU/60,r*.86,.7,mix(0x9d492c,0xe7976c));
 bg.restore();

 for(const a of dust.slice(0,Math.ceil(dust.length*opt.stars/100))){
  const x=a.x*W+Math.sin(time*a.speed+a.p)*14;
  const y=(a.y*H-time*a.speed*5+H*1000)%H;
  bg.globalAlpha=(.13+.5*blend)*(.4+.6*Math.sin(time*a.speed+a.p)**2);
  circle(bg,x,y,a.r,mix(0xb09054,0xffde9b));
  if(a.r>1.6&&blend>.2)star(bg,x,y,a.r*2,'#f6db9e');
 }
 bg.globalAlpha=1;
 glow(bg,p.x,p.y,135*S,'rgba(224,161,57,'+(.06+.13*blend+.18*flash)+')');
 bg.fillStyle=bg.createPattern(noise,'repeat');bg.fillRect(0,0,W,H);
}
function drawChain(){
 c.lineCap='round';c.lineJoin='round';
 const path=new Path2D();path.moveTo(W/2,0);
 points.forEach(p=>{const a=pos(p);path.lineTo(a.x,a.y)});
 stroke(path,mix(0x79582d,0xb08a49),1.25*S*opt.width);
 for(let i=1;i<points.length;i++){
  const a=pos(points[i-1]),b=pos(points[i]);
  const length=Math.hypot(b.x-a.x,b.y-a.y);
  c.save();c.translate(a.x,a.y);
  c.rotate(Math.atan2(b.y-a.y,b.x-a.x)-PI/2);
  for(let j=0;j<length;j+=3.8*S){
   c.beginPath();c.ellipse(0,j,1.15*S,2.1*S,0,0,TAU);
   c.strokeStyle=mix(0x9e7439,0xd6ad65);c.lineWidth=.65*S*opt.width;c.stroke();
   c.beginPath();c.ellipse(-.2*S,j,1.15*S,2.1*S,0,PI,PI*1.75);
   c.strokeStyle='#fff0bb';c.lineWidth=.33*S*opt.width;c.stroke();
  }
  c.restore();
 }
 c.save();c.translate(W/2,0);c.scale(S,S);
 rect(-17,-5,34,12,3,gold(-17,17));
 c.beginPath();c.ellipse(0,7,16,3,0,0,TAU);
 c.fillStyle='#664519';c.fill();
 rect(-4,6,8,5,2,gold(-4,4));
 c.restore();
}
function chamber(){
 const p=new Path2D();
 p.moveTo(-21,-45);
 p.bezierCurveTo(-24,-31,-21,-21,-14,-15);
 p.bezierCurveTo(-7,-9,-1.3,-6,-1.3,0);
 p.bezierCurveTo(-1.3,6,-7,9,-14,15);
 p.bezierCurveTo(-21,21,-24,31,-21,45);
 p.lineTo(21,45);
 p.bezierCurveTo(24,31,21,21,14,15);
 p.bezierCurveTo(7,9,1.3,6,1.3,0);
 p.bezierCurveTo(1.3,-6,7,-9,14,-15);
 p.bezierCurveTo(21,-21,24,-31,21,-45);
 p.closePath();
 return p;
}
function sandLayer(path,amount,up){
 if(amount<.002)return;
 c.save();
 c.clip(path);
 if(up){
  const level=-39*Math.sqrt(amount);
  const p=new Path2D();
  // Gravity keeps the free surface level while the cage winds up.
  const slope=clamp(Math.sin(angle+flipAngle)*19,-12,12);
  p.moveTo(-27,level-1.2+slope);
  p.quadraticCurveTo(0,level+2.7,27,level-1.2-slope);
  p.lineTo(27,0);p.lineTo(-27,0);p.closePath();
  c.clip(p);
 }else{
  const height=31*Math.sqrt(amount);
  const base=45-amount*10;
  const p=new Path2D();
  p.moveTo(-28,48);
  p.lineTo(-28,base+3);
  p.lineTo(-12,base-height*.32);
  p.quadraticCurveTo(-4,base-height*.77,0,base-height*.79);
  p.quadraticCurveTo(4,base-height*.77,12,base-height*.32);
  p.lineTo(28,base+3);
  p.lineTo(28,48);p.closePath();
  c.clip(p);
 }
 const fill=grad(-23,0,23,0,'#916020','#d49a37','#f4ca6f','#ffe8a1','#d7a34b','#946321');
 c.fillStyle=fill;c.fillRect(-25,-48,50,96);
 for(let i=0;i<grains.length;i+=opt.quality?4:1){
  const g=grains[i];
  c.globalAlpha=.35+.55*g.a;
  circle(c,g.x,g.y,g.r,g.a>.5?'#fff0b4':'#9f671f');
 }
 c.restore();
}
function glassAndSand(amount){
 const vessel=chamber();
 c.save();c.clip(vessel);
 c.fillStyle=grad(-24,0,24,0,'#edf4ff99','#d5dae344','#ffffff0d','#ffffff08','#c8d7ed25','#fff6e784');
 c.fillRect(-27,-48,54,96);
 c.restore();

 sandLayer(vessel,1-amount,true);
 sandLayer(vessel,amount,false);
 // A loose sheet of grains peels away from the wall during inversion.
 if(flipping){
  c.save();c.clip(vessel);
  const turn=Math.abs(Math.sin(flipAngle));
  c.globalAlpha=turn;
  for(const g of falling){
   const f=(g.p+Math.abs(flipAngle)*.44)%1;
   const y=76*f-38;
   const x=(g.x*9+direction*turn*10)*Math.sin(y*.058);
   circle(c,x,y,g.s*.82,'#ffefac');
  }
  c.restore();
 }

 if(!flipping&&amount<.998){
  const fallHeight=Math.max(7,45-amount*10-31*Math.sqrt(amount)*.79);
  c.save();
  c.clip(vessel);
  c.shadowColor='#eeb848';
  c.shadowBlur=4*blend;
  const drift=clamp(Math.sin(angle+flipAngle)*fallHeight,-7,7);
  line(c,0,-1,drift,fallHeight,'#dba44a99',.75);
  for(const g of falling){
   const f=(time*1.65*g.s+g.p)%1;
   const y=f*f*fallHeight;
   const x=g.x*(.28+f*.55)+drift*f*f;
   circle(c,x,y,.3+g.s*.12,'#ffe295');
  }
  // Grains skip off the crest before rolling down the pile.
  for(let i=0;i<12;i++){
   const u=(time*2.8+i*.381)%1;
   circle(c,drift+(i%2?1:-1)*u*6,fallHeight+u*3-13*u*(1-u),.48,'#fff2b2');
  }
  c.restore();
 }

 c.save();c.clip(vessel);
 const incidence=(opt.lightAngle??33)*PI/180-angle-flipAngle;
 const shift=-8*Math.sin(incidence);
 // A narrow moving caustic crosses the waist as the cage turns.
 c.save();c.rotate(-.18*Math.cos(incidence));
 c.globalAlpha=clamp((opt.lightLevel??1)*(.35+.38*flash),0,1);
 c.fillStyle=grad(shift-5,0,shift+3,0,'#fff7cf00','#fffbeaab','#fff7cf00');
 c.fillRect(shift-5,-50,8,100);c.restore();
 const reflection=grad(-24+shift,0,24+shift,0,'#a8dfff25','#fffbea77','#ffffff08','#ffffff00','#ffffff08','#ffe4a744','#ffffff12');
 c.fillStyle=reflection;c.fillRect(-25,-48,50,96);
 c.restore();
 stroke(vessel,mix(0x9f9685,0xe7dfc8),.7);

 for(const side of [-1,1]){
  c.save();c.scale(1,side);
  const p=new Path2D();
  p.moveTo(-17,-41);p.bezierCurveTo(-21,-31,-17,-21,-11,-16);
  stroke(p,'#ffffffa6',1.35);
  const q=new Path2D();
  q.moveTo(18,-39);q.quadraticCurveTo(22,-28,14,-20);
  stroke(q,'#ffffff6b',.9);
  c.restore();
 }
}
let recoil=2
function drawHourglass(){
 const e=pos(points[8]);
 c.save();c.translate(e.x,e.y);c.rotate(angle);c.scale(S*opt.size,S*opt.size);
 c.beginPath();c.ellipse(0,4.5,4,5,0,0,TAU);
 c.strokeStyle=gold(-4,4);c.lineWidth=1.8;c.stroke();
 rect(-5,8,10,5,2,gold(-5,5));

 const holder=new Path2D();
 holder.moveTo(0,10);
 holder.bezierCurveTo(-29,10,-36,21,-36,42);
 holder.lineTo(-36,67);
 holder.moveTo(0,10);
 holder.bezierCurveTo(29,10,36,21,36,42);
 holder.lineTo(36,67);
 stroke(holder,'#5d3c17',3.5);
 stroke(holder,gold(-38,38),2.6);

 c.translate(0,67);
 glow(c,0,15,62,'rgba(245,174,51,'+(.05+.12*blend+.15*flash)+')');

 c.save();
 c.rotate(flipAngle);

 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  rect(25.5,-47,3.5,94,1.7,gold(25.5,29));
  for(let j=-4;j<=4;j++){
   rect(24.8,j*7-.8,4.9,1.6,.7,gold(24.8,29.7));
   line(c,26,j*7+1,28.4,j*7+5.6,'#6f401e',.65);
  }
  for(const y of [-43,-36,36,43]){
   rect(24.7,y-1.2,5.1,2.4,.8,gold(24.7,29.8));
  }
  c.restore();
 }
 glassAndSand(flipping?oldSand:sand);

 for(const side of [-1,1]){
  c.save();c.scale(1,side);
  rect(-29,44,58,5,1.5,gold(-29,29));
  rect(-31,48,62,5,2,gold(-31,31));
  rect(-27,52,54,2,1,gold(-27,27));
  rect(-28,47,56,.65,.3,'#ffebac');
  rect(-29,51,58,.6,.3,'#543312');
  for(let i=0;i<22;i++){
   const x=-26+i*2.48;
   line(c,x,48.6,x,50.1,'#5a370e66',.42);
  }
  c.restore();
 }
 c.restore();

 for(const side of [-1,1]){
  line(c,side*28,0,side*36,0,'#906325',3.2);
  circle(c,side*36,0,4.4,gold(side*36-4,side*36+4));
  circle(c,side*36,0,2.9,grad(0,-3,0,3,'#13383f','#298781','#0a383d'));
  circle(c,side*36-.5,-.5,.8,'#ffeca9');
 }

 const glint=.15+.85*Math.pow(Math.max(0,Math.sin(time*1.4)),4);
 c.rotate(flipAngle);
 c.globalAlpha=glint;
 glow(c,-27,-49,11,'#ffdf8aaa');
 star(c,-27,-49,5,'#fff2ba');
 c.globalAlpha=1;
 c.restore();


}

function burst(now,dark){
 particles.length=0
 if(flipping&&Math.abs(flipAngle)>PI/2){
  flipAngle-=Math.sign(flipAngle)*PI;
  sand=1-oldSand;
 }
 launch=flipAngle;direction=Math.abs(launch)>.13?Math.sign(launch):dark?1:-1;
 flipping=true;oldSand=sand;flipStart=now;
 const p=center();for(let i=0;i<(opt.quality?14:32);i++){
  const a=Math.random()*TAU,v=Math.random()*1.4+.4;
  particles.push({
   x:p.x+Math.cos(a)*34*S,y:p.y+Math.sin(a)*45*S,
   vx:Math.cos(a)*v-direction*Math.sin(a)*1.4,vy:Math.sin(a)*v-.7+direction*Math.cos(a),
   life:1,r:Math.random()*1.7+.4
  });
 }

}
return function paint(frame){
 ;({W,H,S,rest,opt,blend,angle}=frame)
 time=frame.time*opt.orbit
 const {now,dark,energy,reduced}=frame
 const dt=frame.dt*1000
 flash=energy
 const end=points[8]
 if(frame.switched&&!reduced)burst(now,dark)
 if(reduced)particles.length=0
 wind=lerp(wind,reduced?0:clamp((end.y-rest)/threshold,-.45,1),1-Math.exp(-16*frame.dt))
 if(reduced||flipping)recoil=reduced?2:0
 else recoil+=frame.dt
 if(reduced){flipping=false;wind=0}
 
 if(flipping){
  const u=clamp((now-flipStart)/(opt.duration*1000),0,1);
  const smooth=u*u*(3-2*u);
  flipAngle=lerp(launch,direction*PI,smooth)+direction*.24*Math.sin(u*PI*3)*Math.sin(u*PI);
  if(u>=1){
   flipping=false;
   flipAngle=0;
   sand=1-oldSand;
  }
 }else{
  const settle=direction*.33*Math.exp(-5*recoil)*Math.sin(21*recoil)
  flipAngle=reduced?0:clamp(settle+angle*1.3+(dark?1:-1)*wind*.48,-.94,.94);
  sand=Math.min(1,sand+dt*opt.orbit/8500);
 }
 drawBackground(frame.dark);
 const focus=center()
 bg.save();bg.globalAlpha=.13+.16*blend+.18*flash
 glow(bg,focus.x,focus.y,105*S,opt.glow)
 bg.restore()
 c.clearRect(0,0,W,H);
 drawChain();drawHourglass();
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];
  const step=frame.dt*60;
  p.x+=p.vx*S*step;p.y+=p.vy*S*step;p.vx*=.98**step;p.vy+=.048*step;
  p.life-=.015*step;
  if(p.life<=0){particles.splice(i,1);continue}
  c.globalAlpha=p.life;
  glow(c,p.x,p.y,p.r*4,'#e7b95466');
  star(c,p.x,p.y,p.r*p.life,'#ffdf8b');
 }
 c.globalAlpha=1;
 
 return center()
}
}
function featherArt({c,bg,points,mouse,threshold,clamp,lerp,PI,TAU,rgb}){
 let W,H,S,rest,opt,time,blend,angle,flash=0,particles=[],previousX=120,clock=0
 let bend=0,flutter=0;
 let twist=0,twistVelocity=0;
let seed=845;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function mix(a,b,t=blend){
 return 'rgb('+[16,8,0].map(k=>Math.round(lerp(a>>k&255,b>>k&255,t))).join(',')+')';
}
const dust=Array.from({length:115},()=>({
 x:random(),y:random(),size:random()**2*1.7+.24,
 phase:random()*TAU,speed:random()*.7+.18
}));
const bokeh=Array.from({length:15},()=>({
 x:random(),y:random(),r:random()*40+12,phase:random()*TAU
}));
const barbs=Array.from({length:112},(_,i)=>({
 t:(i+.5)/112,
 variation:random()*.9+.1,
 grain:random()*.42+.35,
 wobble:random()*1.6-.8
}));
const grain=document.createElement('canvas');
grain.width=grain.height=180;
const gc=grain.getContext('2d');
for(let i=0;i<16000;i++){
 gc.fillStyle=random()>.5?'#ffffff0a':'#30200a08';
 gc.fillRect(random()*180,random()*180,1,1);
}
function pos(p){return{x:W/2+(p.x-120)*S,y:p.y*S}}
function center(){
 const e=pos(points[8]);
 return{x:e.x-Math.sin(angle)*77*S*opt.size,y:e.y+Math.cos(angle)*77*S*opt.size};
}
function circle(ctx,x,y,r,col){
 ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,TAU);
 ctx.fillStyle=col;ctx.fill();
}
function glow(ctx,x,y,r,col){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,'rgba(224,169,67,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function star(ctx,x,y,r,col){
 ctx.beginPath();ctx.moveTo(x,y-r);
 ctx.quadraticCurveTo(x+r*.07,y-r*.07,x+r,y);
 ctx.quadraticCurveTo(x+r*.07,y+r*.07,x,y+r);
 ctx.quadraticCurveTo(x-r*.07,y+r*.07,x-r,y);
 ctx.quadraticCurveTo(x-r*.07,y-r*.07,x,y-r);
 ctx.fillStyle=col;ctx.fill();
}
function grad(x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function stroke(p,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.stroke(p);
}
function rect(x,y,w,h,r,col){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
}
function gold(a,b){
 return grad(a,0,b,0,'#5c3a12','#ba8639','#ffdfa0','#96611d','#5f3a0c','#c69649','#fae3ad','#81521f');
}
function background(surfaceDark){
 const p=center();
 bg.fillStyle=surfaceDark?opt.night:opt.light;bg.fillRect(0,0,W,H);

 bg.save();
 bg.translate(W/2,(rest+77*opt.size)*S);
 for(let i=0;i<3;i++){
  bg.beginPath();
  bg.arc(0,0,(88+i*40)*S,0,TAU);
  bg.strokeStyle=blend>.5?'#d2b16c12':'#94744213';
  bg.lineWidth=.7;bg.stroke();
 }
 bg.restore();

 for(const a of bokeh.slice(0,Math.ceil(bokeh.length*opt.stars/100))){
  const x=a.x*W+Math.sin(time*.15+a.phase)*18;
  const y=a.y*H+Math.cos(time*.18+a.phase)*15;
  bg.globalAlpha=.04+.06*blend;
  glow(bg,x,y,a.r,'#e6bd71aa');
 }
 bg.globalAlpha=1;
 glow(bg,p.x,p.y,135*S,'rgba(226,176,76,'+(.07+.11*blend+.16*flash)+')');

 for(const a of dust.slice(0,Math.ceil(dust.length*opt.stars/100))){
  const x=a.x*W+Math.sin(time*a.speed+a.phase)*16;
  const y=(a.y*H-time*a.speed*6+H*1000)%H;
  bg.globalAlpha=(.12+.47*blend)*(.4+.6*Math.sin(time*a.speed+a.phase)**2);
  circle(bg,x,y,a.size,mix(0xb29054,0xffdd93));
  if(a.size>1.7&&blend>.05){
   glow(bg,x,y,6,'#f5c97866');
  }
 }
 bg.globalAlpha=1;
 bg.fillStyle=bg.createPattern(grain,'repeat');
 bg.fillRect(0,0,W,H);
}
function drawChain(){
 c.lineCap='round';c.lineJoin='round';
 const path=new Path2D();path.moveTo(W/2,0);
 points.forEach(p=>{const a=pos(p);path.lineTo(a.x,a.y)});
 stroke(path,mix(0x82602e,0xb18b4b),1.1*S*opt.width);
 for(let i=1;i<points.length;i++){
  const a=pos(points[i-1]),b=pos(points[i]);
  const length=Math.hypot(b.x-a.x,b.y-a.y);
  c.save();c.translate(a.x,a.y);
  c.rotate(Math.atan2(b.y-a.y,b.x-a.x)-PI/2);
  for(let j=0;j<length;j+=3.75*S){
   c.beginPath();c.ellipse(0,j,1.05*S*opt.width,2.02*S,0,0,TAU);
   c.strokeStyle=mix(0xa67c39,0xd1a559);c.lineWidth=.66*S*opt.width;c.stroke();
   c.beginPath();c.ellipse(-.2*S,j,1.05*S*opt.width,2*S,0,PI,PI*1.8);
   c.strokeStyle='#fff0b9';c.lineWidth=.31*S*opt.width;c.stroke();
  }
  c.restore();
 }
 c.save();c.translate(W/2,0);c.scale(S,S);
 rect(-17,-5,34,12,3,gold(-17,17));
 c.beginPath();c.ellipse(0,7,16,3,0,0,TAU);
 c.fillStyle='#664519';c.fill();
 rect(-4,6,8,5,2,gold(-4,4));
 c.restore();
}
let ripple=0
function spine(t){
 // Let the tip trail the quill and reverse the curl on release.
 return t*t*(ripple*12*Math.sin(t*7-10*blend)+bend+flutter*Math.sin(6*t-2*twist-time*4.2))+8*Math.sin(t*PI*1.3)-5*Math.sin(t*PI*.5)+t*4;
}
function vaneWidth(t,side){
 const base=Math.pow(Math.max(0,Math.sin(PI*t)),.77);
 let w=(side===1?22.5:17.5)*base*(1.23-.45*t);
 const gaps=side===1?[[.28,.034,8],[.59,.025,5],[.76,.018,5]]:[[.18,.03,6],[.42,.022,8],[.67,.025,5]];
 for(const [at,width,depth] of gaps){
  const d=Math.abs(t-at);
  if(d<width)w-=depth*(1-d/width);
 }
 return Math.max(.04,w*(1+side*.28*ripple*Math.cos(t*8-10*blend)));
}
function barbPoint(t,side){
 const width=vaneWidth(t,side);
 return{x:spine(t)+width*side,y:23+t*116-13*Math.sin(PI*t)};
}
function drawFeather(){
 const e=pos(points[8]);
 c.save();
 c.translate(e.x,e.y);
 c.rotate(angle);
 c.scale(S*opt.size,S*opt.size);

 c.beginPath();c.ellipse(0,5,4.1,5.6,0,0,TAU);
 c.strokeStyle=gold(-4,4);c.lineWidth=1.8;c.stroke();
 rect(-3.7,9,7.4,9,2,gold(-4,4));
 for(let i=0;i<3;i++)rect(-4,10+i*2.5,8,.7,.3,'#ffe5a8');
 circle(c,0,17.2,3.6,gold(-4,4));
 circle(c,-.8,16.4,.9,'#fff0bd');

 c.scale(.45+.55*Math.cos(twist),1);
 const reflective=Math.sin(twist*2+time*.52)*7;
 const shineY=76+Math.sin(time*.71+twist*1.8-bend*.075)*53;

 c.save();
 c.shadowColor='rgba(116,78,22,'+(.14+.25*blend)+')';
 c.shadowBlur=13;
 c.shadowOffsetX=3;
 c.shadowOffsetY=6;
 for(const side of [-1,1]){
  const p=new Path2D();
  p.moveTo(spine(0),23);
  for(let i=0;i<=180;i++){
   const a=barbPoint(i/180,side);
   p.lineTo(a.x,a.y);
  }
  for(let i=180;i>=0;i--){
   const t=i/180;p.lineTo(spine(t),23+t*116);
  }
  p.closePath();
  c.fillStyle=side===1?'#9e702c':'#b48941';
  c.fill(p);
 }
 c.restore();

 for(const side of [-1,1]){
  const p=new Path2D();
  p.moveTo(spine(0),23);
  for(let i=0;i<=180;i++){
   const q=barbPoint(i/180,side);
   p.lineTo(q.x,q.y);
  }
  for(let i=180;i>=0;i--){
   const t=i/180;p.lineTo(spine(t),23+t*116);
  }
  p.closePath();

  const rake=Math.sin((opt.lightAngle??33)*PI/180-angle+twist);
  const band=side*17*rake+flutter*.54;
  const metal=c.createLinearGradient(-23,20+band,27,133+band);
  const palette=side===1?
   ['#835218','#e4b65f','#fff0b3','#ba852e','#ffdf8b','#a27229','#efd08a','#744617']:
   ['#d9aa52','#966221','#e6bc6e','#fff0b5','#b98b36','#91601b','#ffdc86','#9e7029'];
  palette.forEach((v,i)=>metal.addColorStop(i/(palette.length-1),v));
  c.fillStyle=metal;c.fill(p);

  c.save();c.clip(p);
  const sheen=c.createLinearGradient(-16,shineY-30,18,shineY+26);
  sheen.addColorStop(0,'#ffffff00');
  sheen.addColorStop(.35,'#fff0b91a');
  sheen.addColorStop(.5,'#fff8d1aa');
  sheen.addColorStop(.65,'#ffedb52e');
  sheen.addColorStop(1,'#ffffff00');
  c.fillStyle=sheen;c.fillRect(-35,10,75,145);

  for(const b of barbs){
   const t=b.t;
   const q=barbPoint(t,side);
   const x=spine(t),y=23+t*116;
   const width=Math.abs(q.x-x);
   const path=new Path2D();
   path.moveTo(x,y);
   path.bezierCurveTo(
    x+side*width*.31,y-1,
    q.x-side*width*.2,q.y+3+b.wobble,
    q.x,q.y
   );
   const goldShade=Math.round(lerp(92,175,b.variation));
   stroke(path,'rgba('+goldShade+','+Math.round(goldShade*.68)+',27,'+b.grain+')',.37);
   c.save();c.translate(0,.38);
   stroke(path,'rgba(255,243,176,'+(.27+b.variation*.43)+')',.32);
   c.restore();
  }

  const lateral=c.createLinearGradient(-25,0,28,0);
  lateral.addColorStop(0,'#42250755');
  lateral.addColorStop(clamp(.5+reflective/60,.25,.75),'#fff6bc55');
  lateral.addColorStop(1,'#5d350755');
  c.fillStyle=lateral;c.fillRect(-34,15,70,130);
  c.restore();

  const outline=new Path2D();
  for(let i=0;i<=180;i++){
   const q=barbPoint(i/180,side);
   if(i===0)outline.moveTo(q.x,q.y);else outline.lineTo(q.x,q.y);
  }
  stroke(outline,side===1?'#744020':'#8c5924',.82);
  // Fine separated barbs catch a second, cooler reflection at the edge.
  for(let i=0;i<12;i++){
   const t=.16+i*.063,q=barbPoint(t,side),tip=barbPoint(t-.025,side);
   const wisp=new Path2D();
   wisp.moveTo(q.x,q.y);
   wisp.quadraticCurveTo(q.x+side*2.6,q.y-1,tip.x+side*(1.8+twist),tip.y-2);
   stroke(wisp,i%3?'#bc873b':'#ffefb5',.62);
  }
 }

 for(const side of [-1,1]){
  for(let i=0;i<9;i++){
   const t=.015+i*.012;
   const x=spine(t),y=23+t*116;
   const p=new Path2D();
   p.moveTo(x,y);
   p.quadraticCurveTo(x+side*(4+i*.5),y-6,x+side*(3+i*.8),y-10-Math.sin(i)*2);
   stroke(p,i%2?'#ebc377':'#ae8138',.38);
  }
 }

 const shaft=new Path2D();
 shaft.moveTo(0,16);
 for(let i=0;i<=120;i++){
  const t=i/120;
  shaft.lineTo(spine(t),23+t*116);
 }
 stroke(shaft,'#765019',1.95);
 stroke(shaft,grad(0,23,0,139,'#b37c31','#ffeaad','#cca24b','#fff2c3','#b88839'),1.42);
 c.save();c.translate(-.42,0);
 stroke(shaft,'#fff0b8',.55);
 c.restore();

 const glintT=.45+.4*Math.sin(time*.59);
 const glint=barbPoint(glintT,Math.cos((opt.lightAngle??33)*PI/180+twist)>0?1:-1);
 const intensity=Math.pow(Math.max(0,Math.sin(time*1.4+twist)),4);
 c.globalAlpha=intensity;
 glow(c,glint.x,glint.y,14,'#ffe7a6cc');
 star(c,glint.x,glint.y,7,'#fff9db');
 c.globalAlpha=1;

 if(blend>.01){
  c.globalAlpha=blend*(.35+.35*Math.sin(time*1.35)**2);
  glow(c,spine(.62),95,10,'#ffdc7588');
  star(c,spine(.62),95,3.7,'#fff3c5');
  c.globalAlpha=1;
 }
 c.restore();


}
function emit(count){
 const p=center();
 for(let i=0;i<count;i++){
  const a=Math.random()*TAU;
  const speed=.3+Math.random()*2;
  particles.push({
   x:p.x+Math.cos(a)*17*S,
   y:p.y+(Math.random()-.5)*101*S,
   vx:Math.cos(a)*speed,
   vy:Math.sin(a)*speed-.75,
   r:.5+Math.random()*2.4,
   life:1,decay:.005+Math.random()*.009,
   phase:Math.random()*TAU
  });
 }
}

function burst(now,dark){
 particles.length=0
 twistVelocity+=dark?.064:-.064;emit(opt.quality?24:57);
}
return function paint(frame){
 ;({W,H,S,rest,opt,blend,angle}=frame)
 time=frame.time*opt.orbit
 const {now,dark,energy,reduced}=frame
 const dt=frame.dt*1000
 flash=energy
 const end=points[8],dx=end.x-previousX
 previousX=end.x
 if(frame.switched&&!reduced)burst(now,dark)
 if(reduced)particles.length=0
 const load=clamp((end.y-rest)/threshold,-.55,1);
 bend=reduced?0:lerp(bend,clamp((120-end.x)*.42,-17,17)+load*(dark?-12:12),1-Math.exp(-9*frame.dt));
 ripple=reduced?0:(dark?1:-1)*flash+.48*load;
 flutter=reduced?0:twist*7+bend*.26+(dark?1:-1)*flash*10;
 if(reduced)twist=twistVelocity=clock=0
 else clock+=frame.dt
 while(clock>=1/60){
  clock-=1/60
  twistVelocity+=(clamp(dx/(60*frame.dt||1),-6,6)*.0028+(-twist+load*(dark?-.54:.54)+Math.sin(time*.69)*.13)*.013);twistVelocity*=.946;twist=clamp(twist+twistVelocity,-1.15,1.15);
 }
 
 background(frame.dark);
 const focus=center()
 bg.save();bg.globalAlpha=.13+.16*blend+.18*flash
 glow(bg,focus.x,focus.y,105*S,opt.glow)
 bg.restore()
 c.clearRect(0,0,W,H);
 drawChain();drawFeather();
 if(!reduced&&mouse.down&&Math.random()<.11&&particles.length<90)emit(1);
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];
  const step=frame.dt*60,roll=p.phase+(1-p.life)*11;
  p.x+=(p.vx+Math.sin(roll)*.46+(dark?-.36:.36))*step*S;
  p.y+=(p.vy+.21*Math.cos(roll*2))*step*S;
  p.vx*=.975**step;p.vy=p.vy*.98**step+(dark?-.006:.025)*step;
  p.life-=p.decay*step;
  if(p.life<=0){particles.splice(i,1);continue}
  c.globalAlpha=p.life*(.45+.55*Math.sin(time*3+p.phase)**2);
  glow(c,p.x,p.y,p.r*4,'#e7b95466');
  c.beginPath();c.ellipse(p.x,p.y,p.r*1.6,p.r*(.1+.32*Math.abs(Math.cos(roll))),roll,0,TAU);
  c.fillStyle='#ffe39c';c.fill();
 }
 c.globalAlpha=1;
 
 return center()
}
}
function lanternArt({c,bg,points,mouse,threshold,clamp,lerp,PI,TAU,rgb}){
 let W,H,S,rest,opt,time,blend,angle,flash=0,particles=[],previousX=120,clock=0
 let draft=0,bloom=0,lift=0;
 const tail=Array.from({length:10},(_,i)=>({x:120,y:261+i*3.5,ox:120,oy:261+i*3.5}));
let seed=233;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function mix(a,b,t=blend){
 return 'rgb('+[16,8,0].map(k=>Math.round(lerp(a>>k&255,b>>k&255,t))).join(',')+')';
}
const stars=Array.from({length:135},()=>({x:random(),y:random()*.67,r:random()*1.25+.2,p:random()*TAU}));
const petals=Array.from({length:38},()=>({
 x:random(),y:random(),size:random()*3.5+2.1,
 p:random()*TAU,speed:random()*17+12,
 turn:random()*1.6+.6,drift:random()*25+15
}));
const fireflies=Array.from({length:38},()=>({x:random(),y:random()*.55+.35,p:random()*TAU,r:random()*1.5+.5}));
const fibers=Array.from({length:650},()=>({x:random()*80-40,y:random()*90+13,l:random()*2+.3,p:random()}));
const grain=document.createElement('canvas');
grain.width=grain.height=200;
const gc=grain.getContext('2d');
for(let i=0;i<23000;i++){
 gc.fillStyle=random()>.5?'#ffffff0b':'#251b1209';
 gc.fillRect(random()*200,random()*200,1,1);
}
function pos(p){return{x:W/2+(p.x-120)*S,y:p.y*S}}
function center(){
 const e=pos(points[8]);
 return{x:e.x-Math.sin(angle)*59*S*opt.size,y:e.y+Math.cos(angle)*59*S*opt.size};
}
function circle(ctx,x,y,r,col){
 ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,TAU);ctx.fillStyle=col;ctx.fill();
}
function glow(ctx,x,y,r,col){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,'rgba(255,172,67,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function line(ctx,x1,y1,x2,y2,col,w=1){
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
}
function grad(x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function rect(x,y,w,h,r,col){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
}
function mountain(y,amp,index,col){
 bg.beginPath();bg.moveTo(0,H);
 for(let x=0;x<=W+3;x+=3){
  const u=x/W;
  const yy=y-amp*(.42+.24*Math.sin(u*10+index*2.8)+.2*Math.cos(u*15+index)+.07*Math.sin(u*40+index)+.015*Math.cos(x*.23));
  bg.lineTo(x,yy);
 }
 bg.lineTo(W,H);bg.closePath();bg.fillStyle=col;bg.fill();
}
function pagoda(x,y,s){
 bg.save();bg.translate(x,y);bg.scale(s,s);
 const ink=mix(0x8c7468,0x1a2536);
 bg.fillStyle=ink;
 bg.fillRect(-12,-69,24,69);
 for(let i=0;i<4;i++){
  const w=28-i*4,yy=-16-i*18;
  bg.beginPath();bg.moveTo(-w,yy);
  bg.quadraticCurveTo(-w*.5,yy+2,0,yy-12);
  bg.quadraticCurveTo(w*.5,yy+2,w,yy);
  bg.lineTo(w-4,yy+4);
  bg.lineTo(-w+4,yy+4);bg.closePath();
  bg.fillStyle=ink;bg.fill();
  for(let j=-1;j<=1;j++){
   bg.globalAlpha=blend*.82;
   bg.fillStyle='#ffbb65';bg.fillRect(j*6-1.5,yy+6,3,5);
  }
  bg.globalAlpha=1;
 }
 line(bg,0,-82,0,-100,ink,1.5);
 for(let i=0;i<5;i++)circle(bg,0,-83-i*3,2.5-i*.3,ink);
 bg.restore();
}
function background(surfaceDark){
 bg.fillStyle=surfaceDark?opt.night:opt.light;bg.fillRect(0,0,W,H);

 for(const a of stars.slice(0,Math.ceil(stars.length*opt.stars/100))){
  bg.globalAlpha=blend*(.3+.6*Math.sin(time*.8+a.p)**2);
  circle(bg,a.x*W,a.y*H,a.r,'#fff2d7');
 }
 bg.globalAlpha=1;

 const sx=W*.76,sy=H*.32,sr=clamp(W*.05,23,48);
 bg.save();
 bg.globalAlpha=1-blend;
 glow(bg,sx,sy,sr*2.2,'#fbb88444');
 circle(bg,sx,sy,sr,'#d68b72');
 bg.restore();
 bg.save();bg.globalAlpha=blend;
 glow(bg,sx,sy,sr*2.8,'#fff0bf4d');
 circle(bg,sx,sy,sr*.92,'#eee6d0');
 circle(bg,sx-sr*.25,sy-sr*.2,sr*.16,'#cfc8b833');
 circle(bg,sx+sr*.27,sy+sr*.1,sr*.21,'#cfc8b833');
 bg.restore();

 mountain(H*.65,H*.25,0,mix(0xd7c5b5,0x2e4055));
 mountain(H*.74,H*.21,1,mix(0xc2b1a0,0x23364c));
 pagoda(W*.16,H*.68,Math.min(W/740,H/620,1.25));
 mountain(H*.785,H*.17,2,mix(0xb09c8b,0x1b2c3e));

 const mist=bg.createLinearGradient(0,H*.48,0,H);
 mist.addColorStop(0,'rgba(242,228,211,0)');
 mist.addColorStop(.63,mix(0xe8dccb,0x162638));
 mist.addColorStop(1,mix(0xeae0d1,0x101d2b));
 bg.fillStyle=mist;bg.fillRect(0,H*.48,W,H*.52);

 for(let i=0;i<5;i++){
  const x=(time*(2+i*.8)+i*W*.27)%(W+300)-150;
  const y=H*(.37+i*.058);
  bg.globalAlpha=.14;
  bg.fillStyle=mix(0xfffaf0,0x9aabc4);
  bg.beginPath();bg.ellipse(x,y,120+i*10,2.5+i*.6,0,0,TAU);bg.fill();
 }
 bg.globalAlpha=1;
 bg.fillStyle=bg.createPattern(grain,'repeat');bg.fillRect(0,0,W,H);

 for(const a of fireflies.slice(0,Math.ceil(fireflies.length*opt.stars/100))){
  const x=a.x*W+Math.sin(time*.55+a.p)*20;
  const y=a.y*H+Math.cos(time*.45+a.p)*14;
  bg.globalAlpha=blend*(.2+.8*Math.sin(time*1.2+a.p)**2);
  glow(bg,x,y,9,'#ffbf4b66');
  circle(bg,x,y,a.r,'#ffdf8c');
 }
 bg.globalAlpha=1;
}
function petal(ctx,a){
 const y=(a.y*(H+70)+time*a.speed)%(H+70)-35;
 const x=(a.x*(W+100)+time*a.drift+Math.sin(time*.9+a.p)*24)%(W+100)-50;
 const lamp=center(),dx=x-lamp.x,dy=y-lamp.y;
 const plume=(lift+bloom*.65)*Math.exp(-(dx*dx+dy*dy*.36)/(140*S)**2);
 ctx.save();ctx.translate(x+plume*(dx*.38+draft*2),y-plume*84*S);ctx.rotate(time*a.turn+a.p+plume*2);
 ctx.scale(a.size*Math.max(.25,Math.abs(Math.cos(time*.65+a.p))),a.size);
 ctx.globalAlpha=.45+.38*Math.sin(time*.6+a.p)**2;
 ctx.beginPath();ctx.moveTo(0,1.2);
 ctx.bezierCurveTo(-1.2,.2,-.9,-1.4,0,-.7);
 ctx.bezierCurveTo(.9,-1.4,1.2,.2,0,1.2);
 ctx.fillStyle=mix(0xd7908d,0xf0b4c7);ctx.fill();
 ctx.restore();
}
function drawCord(){
 c.lineCap='round';c.lineJoin='round';
 const p=new Path2D();p.moveTo(W/2,0);
 points.forEach(a=>{const q=pos(a);p.lineTo(q.x,q.y)});
 c.strokeStyle=mix(0x583c2d,0x9c7150);c.lineWidth=2.7*S*opt.width;c.stroke(p);
 c.save();c.translate(-.47*S,0);
 c.strokeStyle=mix(0xb28c5b,0xd2a56e);c.lineWidth=.65*S*opt.width;c.stroke(p);c.restore();

 for(let i=1;i<points.length;i++){
  const a=pos(points[i-1]),b=pos(points[i]);
  const len=Math.hypot(b.x-a.x,b.y-a.y);
  c.save();c.translate(a.x,a.y);
  c.rotate(Math.atan2(b.y-a.y,b.x-a.x)-PI/2);
  for(let j=0;j<len;j+=3.3*S){
   line(c,-1.1*S,j,1.1*S,j+1.2*S,'#d5ad7077',.52*S);
  }
  c.restore();
 }
 c.save();c.translate(W/2,0);c.scale(S,S);
 rect(-18,-6,36,12,3,grad(-18,0,18,0,'#291e17','#67432a','#98704a','#452d21','#211711'));
 rect(-12,5,24,3,1,'#322118');
 rect(-4,7,8,4,1,'#a07846');
 c.restore();
}
let pleat=0
function drawTail(){
 const p=new Path2D();
 tail.forEach((q,i)=>{
  const a=pos(q);
  if(i===0)p.moveTo(a.x,a.y);else p.lineTo(a.x,a.y);
 });
 c.strokeStyle='#8f3027';c.lineWidth=1.7*S*opt.width;c.stroke(p);
 const a=pos(tail[2]);
 circle(c,a.x,a.y,3.3*S,'#ac7439');
 circle(c,a.x-.65*S,a.y-.7*S,1.4*S,'#ffe0a0');

 for(let j=-5;j<=5;j++){
  const f=new Path2D();
  const start=pos(tail[3]);f.moveTo(start.x,start.y);
  for(let i=4;i<tail.length;i++){
   const q=pos(tail[i]);
   const k=(i-3)/6;
   f.lineTo(q.x+(j*(.95+Math.abs(lift)*1.45)*k+Math.sin(time*1.2+i*.4+j)*.45*k)*S,q.y-Math.abs(j)*.23*S);
  }
  c.strokeStyle=j%2===0?mix(0x9e3427,0xdb5932):mix(0xc94b32,0xff8750);
  c.lineWidth=.9*S;c.stroke(f);
 }
}
function drawLantern(){
 const e=pos(points[8]);
 c.save();c.translate(e.x,e.y);c.rotate(angle);c.scale(S*opt.size,S*opt.size);
 const flicker=.96+.018*Math.sin(time*8)+.015*Math.sin(time*13.4)+.009*Math.cos(time*21);
 const intensity=clamp(blend*flicker+bloom*.28,0,1);
 glow(c,0,59,155,'rgba(255,140,35,'+(.055+intensity*.38+flash*.16)+')');
 glow(c,0,59,83,'rgba(255,181,49,'+(.1+intensity*.45)+')');

 c.beginPath();c.arc(0,5,5,0,TAU);
 c.strokeStyle='#8c6438';c.lineWidth=1.8;c.stroke();
 rect(-6,8,12,6,2,'#51301c');

 // Compress the paper between the brass caps and let the hem rebound.
 c.translate(0,14);c.scale(1+pleat*.11,1-pleat*.14);c.translate(0,-14);
 const body=new Path2D();
 body.moveTo(-23,18);
 body.bezierCurveTo(-38,23,-43,37,-43,58);
 body.bezierCurveTo(-43,80,-38,94,-23,100);
 body.lineTo(23,100);
 body.bezierCurveTo(38,94,43,80,43,58);
 body.bezierCurveTo(43,37,38,23,23,18);
 body.closePath();

 c.save();c.clip(body);
 const rake=9*Math.sin((opt.lightAngle??33)*PI/180-angle)+draft*.42;
 const paper=grad(-43-rake,0,43-rake,0,
  mix(0x6e211b,0x9c2b13),
  mix(0xae3929,0xe64d1e),
  mix(0xd35b3c,0xff9838),
  mix(0xdc7051,0xffbf63),
  mix(0xd35b3c,0xff9635),
  mix(0xae3929,0xe64d1e),
  mix(0x6e211b,0x9c2b13));
 c.fillStyle=paper;c.fillRect(-45,15,90,90);

 // Convection lifts the warm core beneath the ribs.
 const flame=draft+.8*Math.sin(time*6)+lift*4;
 const candle=c.createRadialGradient(flame,61+Math.sin(time*4)-lift*22,0,draft*.36,59,44);
 candle.addColorStop(0,'rgba(255,239,154,'+(.06+intensity*.82)+')');
 candle.addColorStop(.58,'rgba(255,169,48,'+(.04+intensity*.36)+')');
 candle.addColorStop(1,'rgba(255,93,30,0)');
 c.fillStyle=candle;c.fillRect(-45,15,90,90);

 for(const f of fibers){
  c.globalAlpha=.045+.07*f.p;
  line(c,f.x,f.y,f.x+f.l,f.y+f.l*.25,f.p>.5?'#fff0c2':'#452015',.3);
 }
 c.globalAlpha=1;
 for(let i=0;i<21;i++){
  const y=19+i*4+Math.sin(i*PI/20)*(bloom*3+lift*2*Math.sin(i*.48-time*4));
  const curve=(59-y)*.06+lift*3*Math.cos(i*.37);
  const lit=Math.exp(-(((y-104+90*blend+18*bloom)/11)**2));
  if(lit>.015){
   c.fillStyle='rgba(255,215,109,'+(lit*(.08+flash*.36+bloom*.16))+')';
   c.fillRect(-44,y-1,88,4);
  }
  c.beginPath();c.moveTo(-46,y);
  c.quadraticCurveTo(0,y+curve+2,46,y);
  c.strokeStyle='rgba(88,27,13,.37)';c.lineWidth=.72;c.stroke();
  c.beginPath();c.moveTo(-46,y+.8);
  c.quadraticCurveTo(0,y+.8+curve+2,46,y+.8);
  c.strokeStyle='rgba(255,221,162,.22)';c.lineWidth=.4;c.stroke();
 }
 for(const x of [-30,-16,16,30]){
  c.beginPath();c.moveTo(x*.64,17);
  c.quadraticCurveTo(x*1.4,58,x*.64,102);
  c.strokeStyle='rgba(80,22,12,.13)';c.lineWidth=.65;c.stroke();
 }
 c.save();
 // Gilt overlapping wave borders follow the paper ribs.
 for(const y of [24,94]){
  for(let j=-3;j<=3;j++){
   for(const radius of [3.5,6]){
    c.beginPath();c.arc(j*12,y,radius,0,PI,y>59);
    c.strokeStyle='#ffdc8eac';c.lineWidth=.85;c.stroke();
   }
  }
 }
 c.translate(draft*.26,59);
 c.beginPath();c.arc(0,0,20,0,TAU);
 c.strokeStyle='rgba(79,29,17,.76)';c.lineWidth=1.15;c.stroke();
 c.beginPath();c.arc(0,0,17.5,0,TAU);
 c.strokeStyle='rgba(79,29,17,.38)';c.lineWidth=.5;c.stroke();
 c.fillStyle=mix(0x472018,0x632510);
 c.font='bold 27px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
 c.textAlign='center';c.textBaseline='middle';c.fillText('灯',0,1);
 c.restore();
 c.restore();

 c.strokeStyle=mix(0x802c20,0xff8f38);c.lineWidth=.85;c.stroke(body);

 const wood=grad(-27,0,27,0,'#211410','#503123','#805236','#492b1e','#251711');
 rect(-26,12,52,8,2.5,wood);
 rect(-27,17,54,3,1.2,'#281914');
 rect(-24,14,48,.9,.4,'#c09358');
 rect(-26,98,52,8,2.5,wood);
 rect(-27,98,54,2.3,1,'#281914');
 rect(-24,103,48,.8,.4,'#be874b');
 rect(-6,105,12,5,1.5,'#7e4e29');
 for(const x of [-20,20])for(const y of [16,102]){
  circle(c,x,y,1.4,'#29160d');circle(c,x,y,1,'#c99453');
  circle(c,x-.32,y-.36,.44,'#fff1b6');
 }

 if(blend>.02){
  c.save();c.globalAlpha=intensity*.45;
  c.shadowColor='#ff8422';c.shadowBlur=14;
  c.strokeStyle='#ff9a36';c.lineWidth=.8;c.stroke(body);
  c.restore();
 }
 c.restore();

}

function burst(now,dark){
 particles.length=0
 
 const p=center();for(let i=0;i<(opt.quality?12:26);i++){
  const a=Math.random()*TAU,v=.35+Math.random()*1.3;
  particles.push({x:p.x+Math.cos(a)*34*S,y:p.y+Math.sin(a)*35*S,
   vx:Math.cos(a)*v,vy:Math.sin(a)*v+(dark?-1.45:.74),life:1,r:.5+Math.random()*1.3});
 }

}
return function paint(frame){
 ;({W,H,S,rest,opt,blend,angle}=frame)
 time=frame.time*opt.orbit
 const {now,dark,energy,reduced}=frame
 const dt=frame.dt*1000
 flash=energy
 const end=points[8],dx=end.x-previousX
 previousX=end.x
 if(frame.switched&&!reduced)burst(now,dark)
 if(reduced)particles.length=0
 bloom=reduced?0:clamp((end.y-rest)/threshold,0,1)
 lift=reduced?0:(dark?1:-1)*(flash-.54*bloom)
 pleat=reduced?0:.64*bloom+flash*Math.sin(PI*3*blend)*(dark?1:-1);
 const hem=(109-13.3*pleat)*opt.size;
 draft=reduced?0:lerp(draft,clamp(angle*29-dx/Math.max(.1,30*frame.dt),-12,12),1-Math.exp(-12*frame.dt))
 clock+=frame.dt
 while(clock>=1/60){
  clock-=1/60
  tail[0].x=end.x-Math.sin(angle)*hem;
 tail[0].y=end.y+Math.cos(angle)*hem;
 for(let i=1;i<tail.length;i++){
  const p=tail[i];
  const vx=(p.x-p.ox)*.967,vy=(p.y-p.oy)*.973;
  p.ox=p.x;p.oy=p.y;
  p.x+=vx+(lift*.31+pleat*.36)*i/9+.018*Math.sin(time*1.1+i*.25);
  p.y+=vy+.31;
 }
 for(let k=0;k<12;k++){
  for(let i=1;i<tail.length;i++){
   const a=tail[i-1],b=tail[i];
   const dx=b.x-a.x,dy=b.y-a.y;
   const dist=Math.hypot(dx,dy)||.001;
   const diff=(dist-3.5)/dist;
   if(i!==1){a.x+=dx*diff*.5;a.y+=dy*diff*.5}
   b.x-=dx*diff*(i===1?1:.5);
   b.y-=dy*diff*(i===1?1:.5);
  }
 }

 }
 
 background(frame.dark);
 for(let i=0;i<27;i++)petal(bg,petals[i]);
 const focus=center()
 bg.save();bg.globalAlpha=.13+.16*blend+.18*flash
 glow(bg,focus.x,focus.y,105*S,opt.glow)
 bg.restore()
 c.clearRect(0,0,W,H);
 drawCord();drawTail();drawLantern();
 for(let i=27;i<petals.length;i++)petal(c,petals[i]);
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];
  const step=frame.dt*60;
  p.x+=(p.vx+.28*Math.sin(i*5+8*p.life)+draft*.033)*S*step;
  p.y+=p.vy*S*step;p.vx*=.974**step;p.vy=p.vy*.99**step+(dark?-.015:.008)*step;
  p.life-=.012*step;
  c.globalAlpha=Math.max(0,p.life);
  glow(c,p.x,p.y,7,'#ffb84d88');
  circle(c,p.x,p.y,p.r,'#ffe6a4');
  if(p.life<=0)particles.splice(i,1);
 }
 c.globalAlpha=1;
 
 return center()
}
}
function saturnArt({c,bg,points,mouse,threshold,clamp,lerp,PI,TAU,rgb}){
 let W,H,S,rest,opt,time,blend,angle,flash=0,particles=[],clock=0
 let aperture=.26,orbitShift=0;
 let ringTilt=-.34,ringVelocity=0;
let seed=561;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function mix(a,b,t=blend){
 return 'rgb('+[16,8,0].map(k=>Math.round(lerp(a>>k&255,b>>k&255,t))).join(',')+')';
}
const stars=Array.from({length:460},()=>({
 x:random(),y:random(),r:random()**3*1.55+.18,p:random()*TAU,v:random()*.65+.2
}));
const rings=Array.from({length:112},(_,i)=>({
 radius:1.22+i*.0074,
 alpha:.3+random()*.7,
 color:[0xb98e5f,0xd8b68b,0xe8cfa9,0xcba878,0xf5e4c4,0x967554][Math.floor(random()*6)]
}));
const atmosphericBands=Array.from({length:190},(_,i)=>({
 y:-1+i/95,a:random()*.22,w:random()*.009+.001,p:random()*TAU
}));
const moons=[
 {distance:2.48,speed:.32,size:.105,phase:.6,tilt:-.43},
 {distance:2.83,speed:.19,size:.065,phase:3.6,tilt:-.12}
];
const dust=Array.from({length:48},()=>({x:random(),y:random(),p:random()*TAU,r:random()*.9+.25}));
function pos(p){return{x:W/2+(p.x-120)*S,y:p.y*S}}
function center(){
 const a=pos(points[8]);
 return{x:a.x-Math.sin(angle)*44*S*opt.size,y:a.y+Math.cos(angle)*44*S*opt.size};
}
function circle(ctx,x,y,r,col){
 ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,TAU);ctx.fillStyle=col;ctx.fill();
}
function glow(ctx,x,y,r,col){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,'rgba(188,150,109,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function star(ctx,x,y,r,col){
 ctx.beginPath();ctx.moveTo(x,y-r);
 ctx.quadraticCurveTo(x+r*.08,y-r*.08,x+r,y);
 ctx.quadraticCurveTo(x+r*.08,y+r*.08,x,y+r);
 ctx.quadraticCurveTo(x-r*.08,y+r*.08,x-r,y);
 ctx.quadraticCurveTo(x-r*.08,y-r*.08,x,y-r);
 ctx.fillStyle=col;ctx.fill();
}
function background(surfaceDark){
 const p=center();
 bg.fillStyle=surfaceDark?opt.night:opt.light;bg.fillRect(0,0,W,H);
 bg.save();
 bg.globalAlpha=blend;
 const nebula=bg.createRadialGradient(W*.22,H*.35,0,W*.22,H*.35,W*.58);
 nebula.addColorStop(0,'#57478244');
 nebula.addColorStop(1,'#57478200');
 bg.fillStyle=nebula;bg.fillRect(0,0,W,H);
 bg.restore();
 for(const a of stars.slice(0,Math.ceil(stars.length*opt.stars/100))){
  const x=a.x*W+Math.sin(time*.06+a.p)*1.7;
  const y=a.y*H;
  bg.globalAlpha=blend*(.28+.7*Math.sin(time*a.v+a.p)**2);
  circle(bg,x,y,a.r,'#e9e8ff');
  if(a.r>1.58)star(bg,x,y,a.r*2.7,'#f7eddb');
 }
 bg.globalAlpha=1;
 for(const a of dust.slice(0,Math.ceil(dust.length*opt.stars/100))){
  const x=a.x*W+Math.sin(time*.28+a.p)*9;
  const y=a.y*H+Math.cos(time*.2+a.p)*7;
  bg.globalAlpha=(1-blend)*.24;
  circle(bg,x,y,a.r,'#a99072');
 }
 bg.globalAlpha=1;
 bg.save();
 bg.translate(W/2,(rest+44*opt.size)*S);
 bg.rotate(-.34);
 for(let i=0;i<3;i++){
  bg.beginPath();
  bg.ellipse(0,0,(112+i*42)*S,(51+i*24)*S,0,0,TAU);
  bg.strokeStyle=blend>.5?'#aab7dd13':'#a3856015';
  bg.lineWidth=.8;
  bg.stroke();
 }
 bg.restore();
 glow(bg,p.x,p.y,158*S,'rgba(239,179,98,'+(.12+flash*.17)+')');
}
function drawCord(){
 c.lineCap='round';c.lineJoin='round';
 const path=new Path2D();path.moveTo(W/2,0);
 points.forEach(p=>{const a=pos(p);path.lineTo(a.x,a.y)});
 c.strokeStyle=mix(0x8b7355,0xb09872);c.lineWidth=1.65*S*opt.width;c.stroke(path);
 c.save();c.translate(-.37*S,0);
 c.strokeStyle=mix(0xffedc5,0xffdf9a);c.lineWidth=.55*S*opt.width;c.stroke(path);c.restore();
 const g=c.createLinearGradient(W/2-18*S,0,W/2+18*S,0);
 ['#51381e','#b28b53','#e9ca91','#90652f','#513619','#caa469','#785029'].forEach((v,i)=>g.addColorStop(i/6,v));
 c.fillStyle=g;c.beginPath();c.roundRect(W/2-18*S,-5*S,36*S,13*S,4*S);c.fill();
 c.beginPath();c.ellipse(W/2,8*S,17*S,3*S,0,0,TAU);
 c.fillStyle='#64482d';c.fill();
 circle(c,W/2,9*S,3*S,'#d5ad70');
 const e=pos(points[8]);
 c.save();
 c.translate(e.x,e.y);c.rotate(angle);
 c.beginPath();c.arc(0,3*S,3.7*S,0,TAU);
 c.strokeStyle='#b28b53';c.lineWidth=1.5*S*opt.width;c.stroke();
 c.fillStyle='#c79c60';c.beginPath();c.roundRect(-5*S,5*S,10*S,5*S,2*S);c.fill();
 c.restore();
}
function drawRings(front){
 c.save();
 c.rotate(ringTilt);
 const flatten=aperture;
 for(const ring of rings){
  const q=ring.radius;
  if(q>1.71&&q<1.79)continue;
  if(q>1.965&&q<1.99)continue;
  const r=q*36;
  const alpha=(q<1.36?.28:q>1.93?.55:1)*ring.alpha;
  c.globalAlpha=alpha*(front?.94:.7);
  c.beginPath();
  c.ellipse(0,0,r,r*flatten,0,front?0:PI,front?PI:TAU);
  c.strokeStyle=mix(ring.color,0xe5cfa9,.18*blend);
  c.lineWidth=.47;
  c.stroke();
 }
 c.globalAlpha=1;
 for(const r of [44,49,61.5,64.5,73]){
  c.beginPath();
  c.ellipse(0,0,r,r*flatten,0,front?0:PI,front?PI:TAU);
  c.strokeStyle=front?'#fff0d18c':'#f5e5c54c';c.lineWidth=.55;c.stroke();
 }
 // A narrow dark division separates the two bright ice belts.
 c.beginPath();c.ellipse(0,0,63,63*flatten,0,front?0:PI,front?PI:TAU);
 c.strokeStyle='#50362296';c.lineWidth=1.1;c.stroke();
 for(let i=0;i<30;i++){
  const r=49+23*Math.sin(i*4)**2;
  const a=i*2.4+(time*.26+orbitShift)*(60/r)**1.5;
  if((Math.sin(a)>0)===front)circle(c,r*Math.cos(a),r*flatten*Math.sin(a),.38+.39*Math.sin(i)**2,'#fff6da');
 }
 if(!front){
  c.save();
  c.beginPath();
  c.moveTo(10,0);c.lineTo(69,-29);c.lineTo(79,-5);c.lineTo(32,3);c.closePath();
  c.clip();
  for(let r=46;r<73;r+=.8){
   c.beginPath();c.ellipse(0,0,r,r*flatten,0,PI,TAU);
   c.strokeStyle='rgba(37,23,16,'+(.25+.38*blend)+')';
   c.lineWidth=.9;c.stroke();
  }
  c.restore();
 }
 c.restore();
}
function drawSphere(){
 const r=36;
 c.save();c.rotate(ringTilt);
 c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
 const sphere=c.createLinearGradient(0,-r,0,r);
 const bands=[
  [0,'#8e7155'],[.08,'#c0a37d'],[.14,'#d4b58b'],
  [.2,'#c5a679'],[.25,'#e2c79d'],[.31,'#e5cca2'],
  [.36,'#c3a176'],[.4,'#edd5a7'],[.46,'#d8b684'],
  [.5,'#f1d9ac'],[.56,'#e6ca98'],[.63,'#c7a374'],
  [.68,'#ddbd8c'],[.74,'#b18b62'],[.82,'#d2b184'],
  [.9,'#b3926f'],[1,'#87694e']
 ];
 bands.forEach(b=>sphere.addColorStop(b[0],b[1]));
 c.fillStyle=sphere;c.fillRect(-r,-r,r*2,r*2);
 for(const band of atmosphericBands){
  const y=band.y*r;
  c.beginPath();
  c.moveTo(-r,y);
  c.bezierCurveTo(-r*.45,y+3+Math.sin(time*.2+band.p)*.2,r*.45,y+3,r,y);
  c.strokeStyle=band.p>PI?'rgba(255,244,201,'+band.a+')':'rgba(87,57,29,'+band.a+')';
  c.lineWidth=band.w*r+.12;c.stroke();
 }
 for(let i=0;i<8;i++){
  const y=-20+i*5.8;
  const x=Math.sin(time*.085+i*13)*27;
  c.beginPath();c.ellipse(x,y,3.2,.65,0,0,TAU);
  c.fillStyle='#fff6df20';c.fill();
 }
 const sun=(opt.lightAngle??33)*PI/180-ringTilt-.34;
 const lx=-23*Math.cos(sun),ly=-23*Math.sin(sun);
 const light=c.createRadialGradient(lx,ly,2,lx*.45,ly*.45,50);
 light.addColorStop(0,'#fff9dd60');
 light.addColorStop(.55,'#fff4cd05');
 light.addColorStop(.8,'#4e321e33');
 light.addColorStop(1,'#2f1b14aa');
 c.fillStyle=light;c.fillRect(-r,-r,r*2,r*2);

 c.beginPath();
 c.ellipse(0,-2,60,60*aperture,0,0,PI);
 c.strokeStyle='rgba(76,49,29,'+(.17+.22*blend)+')';
 c.lineWidth=5;c.stroke();

 const terminator=c.createLinearGradient(-r,0,r,0);
 terminator.addColorStop(0,'#0a0c1400');
 terminator.addColorStop(.31,'rgba(13,14,28,'+(.04*blend)+')');
 terminator.addColorStop(.57,'rgba(12,13,23,'+(.53*blend)+')');
 terminator.addColorStop(.85,'rgba(7,9,18,'+(.91*blend)+')');
 terminator.addColorStop(.965,'rgba(5,7,14,'+(.83*blend)+')');
 terminator.addColorStop(1,'rgba(131,163,208,'+(.18+.32*blend)+')');
 c.fillStyle=terminator;c.fillRect(-r,-r,r*2,r*2);
 c.restore();

 c.beginPath();c.arc(0,0,r,0,TAU);
 c.lineWidth=.65;c.strokeStyle='#f7dbac77';c.stroke();
 c.save();
 c.shadowColor='#ffcd81';c.shadowBlur=9*blend;
 c.beginPath();c.arc(0,0,r,PI*.67+sun,PI*1.31+sun);
 c.strokeStyle='#ffe8b8';c.lineWidth=.8+blend*.5;c.stroke();
 c.restore();
}
function drawMoons(front){
 for(const moon of moons){
  const a=time*moon.speed+moon.phase+orbitShift*moon.speed*3;
  if((Math.sin(a)>0)!==front)continue;
  const d=36*moon.distance*(1+.14*flash*Math.cos(a));
  c.save();c.rotate(moon.tilt+(ringTilt+.34)*.6);
  const x=Math.cos(a)*d,y=Math.sin(a)*d*(.16+aperture);
  if(flash>.01){
   c.save();c.globalAlpha=.65*flash;c.strokeStyle='#ffdf97';c.lineWidth=1.4;
   const arc=.82*flash;
   c.beginPath();c.ellipse(0,0,d,d*(.16+aperture),0,a-arc,a);c.stroke();
   c.restore();
  }
  const r=36*moon.size*(1+.13*Math.sin(a));
  const g=c.createRadialGradient(x-r*.43,y-r*.35,.1,x,y,r);
  g.addColorStop(0,'#f1e6d1');
  g.addColorStop(.5,'#b6a18a');
  g.addColorStop(1,'#514637');
  circle(c,x,y,r,g);
  circle(c,x-r*.12,y+r*.24,r*.19,'#5d534234');
  circle(c,x+r*.34,y-r*.12,r*.12,'#4d3f3030');
  c.restore();
 }
}
function drawPlanet(){
 const p=center();
 c.save();c.translate(p.x,p.y);c.scale(S*opt.size,S*opt.size);
 glow(c,-20,-12,65,'rgba(255,210,143,'+(.18+.13*blend)+')');
 drawMoons(false);
 drawRings(false);
 drawSphere();
 drawRings(true);
 drawMoons(true);
 c.save();
 c.rotate(ringTilt);
 const a=time*.22+orbitShift;
 const x=Math.cos(a)*66,y=Math.sin(a)*66*aperture;
 if(Math.sin(a)>0||Math.abs(x)>36){
  c.globalAlpha=.3+.6*Math.sin(time*1.6)**2;
  glow(c,x,y,8,'#fff3c5bb');
  star(c,x,y,3.3,'#fff5d8');
 }
 c.restore();
 c.restore();

}

function burst(now,dark){
 particles.length=0
 ringVelocity+=dark?.086:-.086;
 for(let i=0;i<(opt.quality?16:38);i++){
  particles.push({a:i*2.4,r:47+Math.random()*25,life:1,size:.4+Math.random()*1.3});
 }

}
return function paint(frame){
 ;({W,H,S,rest,opt,blend,angle}=frame)
 time=frame.time*opt.orbit
 const {now,dark,energy,reduced}=frame
 const dt=frame.dt*1000
 flash=energy
 const end=points[8]
 if(frame.switched&&!reduced)burst(now,dark)
 if(reduced)particles.length=0
 const tension=reduced?0:clamp((end.y-rest)/threshold,-.5,1);
 aperture=.245+.023*Math.sin(time*.33)+.145*tension+(dark?1:-1)*flash*.085;
 orbitShift=blend*1.65+tension*.58+angle*2.6+flash*2.4;
 if(reduced){ringTilt=-.34;ringVelocity=clock=0}
 else clock+=frame.dt
 while(clock>=1/60){
  clock-=1/60
  ringVelocity+=(-.34+angle*.48+tension*(dark?-.19:.19)-ringTilt)*.026;ringVelocity*=.91;ringTilt+=ringVelocity;
 }
 
 background(frame.dark);
 const focus=center()
 bg.save();bg.globalAlpha=.13+.16*blend+.18*flash
 glow(bg,focus.x,focus.y,105*S,opt.glow)
 bg.restore()
 c.clearRect(0,0,W,H);
 drawCord();drawPlanet();
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];
  // A shearing sheet of ice expands or settles back into the rings.
  p.life=Math.max(0,p.life-frame.dt*.95);
  const u=1-p.life,d=dark?u:p.life;
  const a=p.a+(dark?1:-1)*u*2.8*(60/p.r)**1.5;
  const r=p.r*(1+.56*d)*S*opt.size;
  const x=r*Math.cos(a),y=r*(aperture*Math.sin(a)+d*.17*Math.sin(i*7));
  c.globalAlpha=Math.sin(PI*u);
  star(c,focus.x+x*Math.cos(ringTilt)-y*Math.sin(ringTilt),focus.y+x*Math.sin(ringTilt)+y*Math.cos(ringTilt),p.size*S,'#fff0c8');
  if(p.life<=0)particles.splice(i,1);
 }
 c.globalAlpha=1;
 
 return center()
}
}
function prismArt({c,bg,points,mouse,threshold,clamp,lerp,PI,TAU,rgb}){
 let W,H,S,rest,opt,time,blend,angle,flash=0,particles=[],previousX=120,clock=0
 let spread=0,sweep=0;
 let tilt=0,spin=0,rotation=.32;
let seed=472;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function mix(a,b,t=blend){
 return 'rgb('+[16,8,0].map(k=>Math.round(lerp(a>>k&255,b>>k&255,t))).join(',')+')';
}
const stars=Array.from({length:145},()=>({x:random(),y:random(),r:random()*1.15+.2,p:random()*TAU}));
const dust=Array.from({length:36},()=>({x:random(),y:random(),r:random()*1.1+.3,p:random()*TAU}));
const colors=['#ff7c99','#ffb080','#ffe995','#8bf5be','#72d9ff','#9d98ff','#db9aff'];
function pos(p){return{x:W/2+(p.x-120)*S,y:p.y*S}}
function center(){
 const e=pos(points[8]);
 return{x:e.x-Math.sin(tilt)*65*S*opt.size,y:e.y+Math.cos(tilt)*65*S*opt.size};
}
function circle(ctx,x,y,r,col){
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill();
}
function glow(ctx,x,y,r,col){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,'rgba(140,160,255,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function star(ctx,x,y,r,col){
 ctx.save();ctx.translate(x,y);
 ctx.beginPath();
 ctx.moveTo(0,-r);
 ctx.quadraticCurveTo(r*.08,-r*.08,r,0);
 ctx.quadraticCurveTo(r*.08,r*.08,0,r);
 ctx.quadraticCurveTo(-r*.08,r*.08,-r,0);
 ctx.quadraticCurveTo(-r*.08,-r*.08,0,-r);
 ctx.fillStyle=col;ctx.fill();ctx.restore();
}
function background(surfaceDark){
 const p=center();
 bg.fillStyle=surfaceDark?opt.night:opt.light;bg.fillRect(0,0,W,H);
 for(const a of stars.slice(0,Math.ceil(stars.length*opt.stars/100))){
  bg.globalAlpha=blend*(.3+.45*Math.sin(time*.9+a.p)**2);
  circle(bg,a.x*W,a.y*H,a.r,'#e4e2ff');
  if(a.r>1.2)star(bg,a.x*W,a.y*H,3,'#dedfff');
 }
 bg.globalAlpha=1;
 const rainbowAngle=.23+Math.sin(rotation)*.12+tilt*.6+sweep*.32;
 bg.save();
 bg.translate(p.x,p.y);
 bg.rotate(rainbowAngle);
 const len=Math.max(W,H)*.85;
 for(let i=0;i<7;i++){
  const angle=(i-3)*(.049+.055*spread)+.032*spread*Math.sin(rotation*4-i*.65);
  const beam=bg.createLinearGradient(0,0,len,0);
  beam.addColorStop(0,colors[i]+'00');
  beam.addColorStop(.11,colors[i]+'a0');
  beam.addColorStop(.65,colors[i]+'32');
  beam.addColorStop(1,colors[i]+'00');
  bg.save();bg.rotate(angle);
  bg.globalAlpha=.22+.14*blend+spread*.39;
  bg.beginPath();bg.moveTo(0,-2);
  bg.lineTo(len,-len*.039);
  bg.lineTo(len,len*.039);
  bg.lineTo(0,2);bg.closePath();
  bg.fillStyle=beam;bg.fill();
  const d=(42+spread*(33+14*Math.sin(rotation*3-i*.56))+i*2)*S*opt.size;
  bg.globalAlpha=.4+spread*.5;
  star(bg,d,0,(1.3+spread*2)*S,colors[i]);
  bg.restore();
 }
 const incoming=bg.createLinearGradient(-len,0,0,0);
 incoming.addColorStop(0,'#ffffff00');
 incoming.addColorStop(1,'#ffffff');
 bg.globalAlpha=.18+.1*blend;
 bg.beginPath();bg.moveTo(-len,-42);bg.lineTo(0,-5);
 bg.lineTo(0,5);bg.lineTo(-len,16);bg.closePath();
 bg.fillStyle=incoming;bg.fill();
 bg.restore();
 for(const a of dust.slice(0,Math.ceil(dust.length*opt.stars/100))){
  const x=a.x*W+Math.sin(time*.3+a.p)*15;
  const y=a.y*H+Math.cos(time*.4+a.p)*12;
  bg.globalAlpha=.12+.3*Math.sin(time+a.p)**2;
  circle(bg,x,y,a.r,mix(0x9c96ac,0xe0d5ff));
 }
 bg.globalAlpha=1;
 glow(bg,p.x,p.y,150*S,'rgba(148,170,255,'+(.10+.13*blend)+')');
}
function drawCord(){
 c.lineCap='round';c.lineJoin='round';
 const path=new Path2D();path.moveTo(W/2,0);
 points.forEach(p=>{const q=pos(p);path.lineTo(q.x,q.y)});
 c.lineWidth=1.45*S;c.strokeStyle=mix(0x82818a,0x9294ad);c.stroke(path);
 c.save();c.translate(-.3*S,0);
 c.lineWidth=.5*S;c.strokeStyle='#ffffffcc';c.stroke(path);c.restore();
 for(let i=0;i<points.length-1;i++){
  const a=pos(points[i]),b=pos(points[i+1]);
  const len=Math.hypot(b.x-a.x,b.y-a.y);
  c.save();c.translate(a.x,a.y);
  c.rotate(Math.atan2(b.y-a.y,b.x-a.x)-PI/2);
  for(let j=0;j<len;j+=4.5*S){
   c.beginPath();c.ellipse(0,j,1.05*S,1.8*S,0,0,TAU);
   c.strokeStyle=mix(0x8e8c96,0xadafc6);c.lineWidth=.45*S*opt.width;c.stroke();
  }
  c.restore();
 }
 const g=c.createLinearGradient(W/2-17*S,0,W/2+17*S,0);
 ['#575763','#b4b3be','#f7f7fa','#7e7e8c','#cacbd1','#555562'].forEach((v,i)=>g.addColorStop(i/5,v));
 c.fillStyle=g;c.beginPath();c.roundRect(W/2-17*S,-5*S,34*S,13*S,4*S);c.fill();
 c.beginPath();c.ellipse(W/2,8*S,16*S,2.8*S,0,0,TAU);
 c.fillStyle='#747481';c.fill();
 circle(c,W/2,9*S,2.6*S,'#c5c6d0');
}
function drawCrystal(){
 const e=pos(points[8]);
 c.save();c.translate(e.x,e.y);c.rotate(tilt);c.scale(S*opt.size,S*opt.size);
 const metal=c.createLinearGradient(-8,0,8,0);
 ['#494956','#c7c8d5','#fafafa','#838591','#eceef0','#494957'].forEach((v,i)=>metal.addColorStop(i/5,v));
 c.beginPath();c.ellipse(0,5,4,6,0,0,TAU);
 c.strokeStyle=metal;c.lineWidth=1.7;c.stroke();
 c.fillStyle=metal;
 c.beginPath();c.roundRect(-6,10,12,7,2);c.fill();

 const rings=[
  {y:16,r:5},
  {y:35,r:27},
  {y:51,r:36},
  {y:82,r:29},
  {y:126,r:0}
 ];
 const count=8;
 const vertices=[];
 for(let j=0;j<rings.length;j++){
  const ring=rings[j],row=[];
  for(let i=0;i<count;i++){
   // Counter-rotate the upper and lower facet belts around the spindle.
   const torsion=spread*.33*Math.sin(PI*blend*2+j*1.35);
   const a=rotation+i*TAU/count+(j===2?PI/8:0)+torsion;
   const radius=ring.r*(1+.14*spread*Math.sin(j*1.7-blend*6));
   const x=Math.cos(a)*radius;
   const z=Math.sin(a)*radius;
   const perspective=320/(320-z);
   row.push({x:x*perspective,y:(ring.y-64)*perspective+64+z*.078,z});
  }
  vertices.push(row);
 }
 const faces=[];
 function add(a,b,d,k){
  const u={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z};
  const v={x:d.x-a.x,y:d.y-a.y,z:d.z-a.z};
  const nx=u.y*v.z-u.z*v.y,ny=u.z*v.x-u.x*v.z,nz=u.x*v.y-u.y*v.x;
  const l=Math.hypot(nx,ny,nz)||1;
  faces.push({a,b,d,z:(a.z+b.z+d.z)/3,nx:nx/l,ny:ny/l,nz:nz/l,k});
 }
 for(let j=0;j<rings.length-1;j++){
  for(let i=0;i<count;i++){
   const k=(i+1)%count;
   const a=vertices[j][i],b=vertices[j][k],d=vertices[j+1][i],f=vertices[j+1][k];
   if(j===3)add(a,b,d,i+j);
   else if((i+j)%2){
    add(a,b,d,i+j);add(b,f,d,i+j+2);
   }else{
    add(a,b,f,i+j);add(a,f,d,i+j+3);
   }
  }
 }
 faces.sort((a,b)=>a.z-b.z);
 glow(c,0,62,83,'rgba(158,179,255,'+(.13+.22*blend)+')');
 // A narrow internal reflection passes through the cut as it turns.
 const caustic=c.createLinearGradient(-26,30,24,108);
 const key=(opt.lightAngle??33)*PI/180-tilt;
 const lx=-.83*Math.cos(key),ly=-.83*Math.sin(key);
 const u=.5+.43*Math.sin(rotation*2+sweep*1.7-key);
 caustic.addColorStop(u-.065,'#ffffff00');
 caustic.addColorStop(u,'#edffffa0');
 caustic.addColorStop(u+.065,'#ffc4fe00');
 for(const face of faces){
  const {a,b,d,nx,ny,nz,k}=face;
  const brightness=clamp(Math.abs(nx*lx+ny*ly+nz*.55),0,1);
  const spec=Math.pow(Math.abs(nx*lx*.6+ny*ly*.6+nz*.867),16);
  const hue=244+54*Math.sin(k*1.14+rotation*.85);
  const lightness=lerp(52+brightness*32,28+brightness*48,blend);
  const sat=lerp(56,67,blend);
  const g=c.createLinearGradient(a.x,a.y,d.x+.1,d.y+.1);
  g.addColorStop(0,'hsla('+hue+','+sat+'%,'+lightness+'%,.78)');
  g.addColorStop(.55,'hsla('+(hue+20)+','+(sat+10)+'%,'+Math.min(98,lightness+13)+'%,.65)');
  g.addColorStop(1,'hsla('+(hue-35)+','+sat+'%,'+Math.max(20,lightness-15)+'%,.86)');
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(d.x,d.y);c.closePath();
  c.fillStyle=g;c.fill();
  if(face.z>0){
   c.fillStyle=caustic;c.fill();
  }
  if(spec>.04){
   c.fillStyle='rgba(255,255,255,'+Math.min(.85,spec*.92)+')';c.fill();
  }
  c.strokeStyle='rgba(255,255,255,'+(.35+.33*brightness)+')';
  c.lineWidth=.5;c.stroke();
 }
 c.save();
 c.globalCompositeOperation='screen';
 for(let i=0;i<count;i++){
  const a=vertices[2][i],b=vertices[3][i];
  const intensity=Math.pow(Math.max(0,Math.cos(rotation+i*TAU/count-.8)),12);
  if(intensity<.03)continue;
  c.globalAlpha=intensity*.8;
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
  const split=c.createLinearGradient(a.x,a.y,b.x,b.y);
  split.addColorStop(0,'#afffff');split.addColorStop(.46,'#ffffff');
  split.addColorStop(1,'#d298ff');c.strokeStyle=split;c.lineWidth=1.5;c.stroke();
  glow(c,a.x,a.y,12,'#ffffffbb');
  star(c,a.x,a.y,8+3*Math.sin(time*2),'#ffffff');
 }
 c.restore();
 const top=vertices[1][2];
 const shine=.5+.5*Math.sin(time*1.6);
 c.globalAlpha=.3+.7*shine;
 star(c,top.x,top.y,3+shine*6,'#ffffff');
 c.globalAlpha=1;
 glow(c,0,125,9,'rgba(182,212,255,.65)');
 star(c,0,125,3.8,'#ffffff');
 c.restore();


}

function burst(now,dark){
 particles.length=0
 spin=dark?.078:-.078;
 for(let i=0;i<(opt.quality?14:35);i++){
  const a=(opt.lightAngle??33)*PI/180+Math.floor(i/7)*TAU/5+(i%7-3)*.058;
  particles.push({a,life:1,r:Math.random()*2+1,col:colors[i%7]});
 }

}
return function paint(frame){
 ;({W,H,S,rest,opt,blend,angle}=frame)
 time=frame.time*opt.orbit
 const {now,dark,energy,reduced}=frame
 const dt=frame.dt*1000
 flash=energy
 const end=points[8],dx=end.x-previousX
 previousX=end.x
 if(frame.switched&&!reduced)burst(now,dark)
 if(reduced)particles.length=0
 const tension=reduced?0:clamp((end.y-rest)/threshold,-.4,1)
 spread=clamp(.7*tension+flash+Math.abs(angle)*.68,0,1)
 sweep=(dark?1:-1)*(flash-.6*tension)+angle*.8
 if(reduced)spin=tilt=clock=0
 else{
  spin=clamp(spin+dx*.0017,-.085,.085)
  clock+=frame.dt
 }
 while(clock>=1/60){
  clock-=1/60
  tilt=angle;
  spin=clamp((spin+angle*.002)*.958,-.085,.085);
  if(!reduced)rotation+=spin+.0018*opt.orbit+tension*(dark?-.016:.016);
 }
 
 
 background(frame.dark);
 const focus=center()
 bg.save();bg.globalAlpha=.13+.16*blend+.18*flash
 glow(bg,focus.x,focus.y,105*S,opt.glow)
 bg.restore()
 c.clearRect(0,0,W,H);
 drawCord();
 drawCrystal();
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];
  p.life=Math.max(0,p.life-frame.dt*1.28);
  const d=dark?1-p.life:p.life,r=S*(15+96*d*(2-d)),a=p.a+.13*d;
  c.globalAlpha=Math.sin(PI*p.life);
  star(c,focus.x+r*Math.cos(a),focus.y+r*Math.sin(a),p.r*S,p.col);
  if(p.life<=0)particles.splice(i,1);
 }
 c.globalAlpha=1;
 
 return center()
}
}

function eclipseArt({c,bg,points,mouse,threshold,clamp,lerp,PI,TAU,rgb:hex}){
 let W,H,S,rest,opt,time,blend
 let transit=0,axis=0,flare=0;
 let phase=0,R,sparks=[];
let seed=8801;
function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const stars=Array.from({length:260},()=>({x:rnd(),y:rnd(),r:.25+rnd()*1.18,p:rnd()*TAU}));
const rays=Array.from({length:190},()=>({a:rnd()*TAU,l:.05+rnd()*.62,w:.2+rnd()*1.5,p:rnd()*TAU}));
const surface=Array.from({length:2200},()=>{
 const a=rnd()*TAU,r=Math.sqrt(rnd());
 return{x:Math.cos(a)*r,y:Math.sin(a)*r,r:.002+rnd()*.024,o:rnd()*.2};
});
const dust=Array.from({length:35},()=>({x:rnd(),y:rnd(),p:rnd()*TAU,r:rnd()*1.1+.3}));
function mix(a,b,t){
 return 'rgb('+[16,8,0].map(k=>Math.round(lerp(a>>k&255,b>>k&255,t))).join(',')+')';
}
function circle(ctx,x,y,r,fill){
 ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,TAU);ctx.fillStyle=fill;ctx.fill();
}
function glow(ctx,x,y,r,col){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,'rgba(255,169,45,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function pos(p){
 return{x:W/2+(p.x-120)*S,y:p.y*S};
}
function sunPos(){
 const p=pos(points[8]);
 return{x:p.x,y:p.y+R+7*S};
}
function background(surfaceDark){
 const x=W/2,y=H*.4;
 bg.fillStyle=surfaceDark?opt.night:opt.light;bg.fillRect(0,0,W,H);
 for(const a of stars.slice(0,Math.ceil(stars.length*opt.stars/100))){
  bg.globalAlpha=phase*(.48+.35*Math.sin(time*1.3+a.p));
  circle(bg,a.x*W,a.y*H,a.r,'#ede9d9');
  if(a.r>1.28){
   bg.strokeStyle='#fbf5e2';bg.lineWidth=.55;
   bg.beginPath();bg.moveTo(a.x*W-3,a.y*H);bg.lineTo(a.x*W+3,a.y*H);
   bg.moveTo(a.x*W,a.y*H-3);bg.lineTo(a.x*W,a.y*H+3);bg.stroke();
  }
 }
 bg.globalAlpha=1;
 for(let i=0;i<3;i++){
  bg.beginPath();
  bg.arc(W/2,rest*S+R+7*S, R*(2.2+i*.95),0,TAU);
  bg.strokeStyle=phase>.5?'#d5bd8e12':'#9e774b15';
  bg.lineWidth=.7;bg.stroke();
 }
 for(const p of dust.slice(0,Math.ceil(dust.length*opt.stars/100))){
  bg.globalAlpha=(.12+.15*Math.sin(p.p+time*.6)**2)*(1-phase*.7);
  circle(bg,p.x*W+12*Math.sin(time*.3+p.p),p.y*H+10*Math.cos(time*.4+p.p),p.r,'#d6a14c');
 }
 bg.globalAlpha=1;
}
function drawCord(){
 const end=pos(points[8]);
 c.lineCap='round';c.lineJoin='round';
 const path=new Path2D();
 path.moveTo(W/2,0);
 points.forEach(p=>{const q=pos(p);path.lineTo(q.x,q.y)});
 c.strokeStyle=mix(0x73512c,0x897049,phase);c.lineWidth=2.1*S*opt.width;c.stroke(path);
 c.save();c.translate(-.45*S,0);
 c.strokeStyle=mix(0xf0d5a0,0xe4bd79,phase);c.lineWidth=.68*S*opt.width;c.stroke(path);c.restore();
 const metal=c.createLinearGradient(W/2-19*S,0,W/2+19*S,0);
 ['#69401d','#d4a65d','#fff0ba','#9a692f','#4e331b','#b78949','#ebc581'].forEach((v,i)=>metal.addColorStop(i/6,v));
 c.fillStyle=metal;c.beginPath();c.roundRect(W/2-19*S,-5*S,38*S,13*S,4*S);c.fill();
 c.fillStyle='#76502b';c.beginPath();c.ellipse(W/2,7*S,18*S,3.7*S,0,0,TAU);c.fill();
 circle(c,W/2,8*S,3*S,'#c1995a');
 c.strokeStyle='#ae803f';c.lineWidth=1.6*S;
 c.beginPath();c.arc(end.x,end.y+3*S,4*S,0,TAU);c.stroke();
 c.fillStyle='#be914d';c.beginPath();c.roundRect(end.x-4*S,end.y+5*S,8*S,6*S,2*S);c.fill();
}
function drawSun(){
 const {x,y}=sunPos();
 const r=R;
 const corona=.46+transit*.56+flare*.75;
 c.save();
 c.translate(x,y);
 glow(c,0,0,r*3.6,'rgba(255,173,43,'+(.16+.18*phase)+')');
 glow(c,0,0,r*1.9,'rgba(255,185,55,'+(.4+.18*phase)+')');
 c.save();
 // Magnetic loops rise from the moving edge of the shadow.
 if(flare>.01){
  c.save();c.rotate(axis+PI+1.4*(phase-.5));
  c.globalAlpha=Math.min(.88,flare*.82);
  for(let i=-1;i<=1;i++){
   c.save();c.rotate(i*.62);
   const h=r*(1+flare*(.76+.22*Math.cos(i*2+phase*9)));
   c.beginPath();c.moveTo(.95*r,-.19*r);
   c.bezierCurveTo(h,-.61*r,h,.46*r,.95*r,.18*r);
   c.strokeStyle='#ff851b';c.lineWidth=.092*r;c.stroke();
   c.strokeStyle='#fff2b5';c.lineWidth=.027*r;c.stroke();
   c.restore();
  }
  c.restore();
 }
 c.rotate(time*.018);
 for(let j=0;j<rays.length;j+=opt.quality?3:1){
  const a=rays[j];
  const u=a.a;
  const len=r*(1.04+a.l*corona*(.8+.2*Math.sin(time*1.5+a.p)));
  const sx=Math.cos(u)*r*.95,sy=Math.sin(u)*r*.95;
  const ex=Math.cos(u)*len,ey=Math.sin(u)*len;
  const g=c.createLinearGradient(sx,sy,ex,ey);
  g.addColorStop(0,'rgba(255,209,115,'+(.25+.65*phase)+')');
  g.addColorStop(1,'rgba(255,175,58,0)');
  c.strokeStyle=g;c.lineWidth=a.w;
  c.beginPath();c.moveTo(sx,sy);
  c.quadraticCurveTo((sx+ex)/2+Math.sin(u)*2,(sy+ey)/2-Math.cos(u)*2,ex,ey);
  c.stroke();
 }
 c.restore();
 // Twin arcs of plasma curl back into the limb.
 for(let i=0;i<7;i++){
  c.save();c.rotate(i*2.4+time*.035+axis*.38);
  const h=r*(1.12+.12*Math.sin(i*4+time*.65)+.25*flare);
  for(const offset of [0,.06]){
   c.beginPath();c.moveTo(-r*.18,-r*.95);
   c.bezierCurveTo(-r*.33,-h,r*.24,-h-r*offset,r*.12,-r*.97);
   c.strokeStyle=offset?'#ff9c3a99':'#fff0a5bb';c.lineWidth=r*.024;c.stroke();
  }
  c.restore();
 }
 c.shadowColor='#ffb734';c.shadowBlur=18+phase*12;
 circle(c,0,0,r+1.4,'#ffe2a0');
 c.shadowBlur=0;
 const key=(opt.lightAngle??33)*PI/180;
 const sun=c.createRadialGradient(-r*.52*Math.cos(key),-r*.52*Math.sin(key),r*.02,0,0,r);
 sun.addColorStop(0,'#fff3be');
 sun.addColorStop(.35,'#ffdc82');
 sun.addColorStop(.76,'#f6ae39');
 sun.addColorStop(.94,'#e89020');
 sun.addColorStop(1,'#ffd47e');
 circle(c,0,0,r,sun);
 c.save();
 c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
 for(let j=0;j<surface.length;j+=opt.quality?5:2){
  const p=surface[j];
  c.globalAlpha=p.o;
  circle(c,p.x*r,p.y*r,p.r*r,p.x+p.y>.2?'#ac4a0c':'#fff7cb');
 }
 c.globalAlpha=1;
 const moonX=(1-transit)*r*2.13*Math.cos(axis);
 const moonY=(1-transit)*r*2.13*Math.sin(axis);
 if(transit>0){
  const moon=c.createRadialGradient(moonX-r*.3,moonY-r*.35,0,moonX,moonY,r);
  moon.addColorStop(0,'#24283a');
  moon.addColorStop(.7,'#10121e');
  moon.addColorStop(1,'#070911');
  circle(c,moonX,moonY,r*.975,moon);
  c.save();
  c.beginPath();c.arc(moonX,moonY,r*.97,0,TAU);c.clip();
  for(let i=0;i<100;i++){
   const a=surface[i];
   c.globalAlpha=.035;
   circle(c,moonX+a.x*r,moonY+a.y*r,a.r*r*4,'#adadbd');
  }
  c.restore();
 }
 c.restore();
 c.beginPath();c.arc(0,0,r+.3,0,TAU);
 c.strokeStyle='#ffecb2';c.lineWidth=1.1;c.stroke();
 if(transit>.73){
  const glint=clamp((transit-.73)/.27,0,1)*(.24+.76*Math.exp(-(((transit-.945)/.048)**2)));
  const a=PI+axis-.54*glint;
  const gx=r*Math.cos(a),gy=r*Math.sin(a);
  for(let i=-4;i<=4;i++){
   const t=a+i*.103;
   c.globalAlpha=glint*(1-Math.abs(i)*.18);
   circle(c,r*Math.cos(t),r*Math.sin(t),r*(.026+.021*Math.cos(i*3)),'#fffbe1');
  }
  c.globalAlpha=glint;
  glow(c,gx,gy,r*.52,'rgba(255,220,127,.9)');
  circle(c,gx,gy,2.5,'#fffce8');
  c.strokeStyle='#fff5c9';c.lineWidth=.85;
  c.beginPath();
  c.translate(gx,gy);c.rotate(a);
  const span=7+glint*10;
  c.moveTo(-6,0);c.lineTo(6,0);
  c.moveTo(0,-span);c.lineTo(0,span);c.stroke();
 }
 c.restore();

}

return function paint(frame){
 ;({W,H,S,rest,opt,blend}=frame)
 time=frame.time*opt.orbit
 phase=blend;R=34*S*opt.size;
 const pull=frame.reduced?0:clamp((points[8].y-rest)/threshold,0,1);
 const slide=clamp((points[8].x-120)/46,-1,1);
 const crossing=clamp(Math.max(Math.abs(slide),pull*2.4),0,1);
 transit=lerp(blend,1-blend,.79*crossing*(1-frame.energy));
 axis=-.16+slide*.35+.34*frame.energy+(frame.dark?0:PI);
 flare=frame.energy+.64*crossing;
 const end=pos(points[8])
 const target=sunPos()
 background(frame.dark)
 bg.save()
 bg.globalAlpha=.16+frame.energy*.28
 glow(bg,target.x,target.y,104*S,opt.glow)
 bg.restore()
 c.clearRect(0,0,W,H)
 drawCord();drawSun()
 if(frame.reduced)sparks.length=0
 if(frame.switched&&!frame.reduced){
  sparks.length=0
  for(let i=0;i<(opt.quality?12:26);i++){
   sparks.push({a:axis+PI+.86*Math.sin(i*4.7),life:1});
  }
 }
 for(let i=sparks.length-1;i>=0;i--){
  const p=sparks[i];
  p.life=Math.max(0,p.life-frame.dt*1.35);
  const u=frame.dark?1-p.life:p.life,a=p.a+.52*u;
  const r=R*(1+(.3+.67*Math.sin(i)**2)*Math.sin(PI*u));
  c.globalAlpha=Math.sin(PI*u);
  circle(c,target.x+r*Math.cos(a),target.y+r*Math.sin(a),S*(.6+p.life),i%3?'#ffbc61':'#fff8cb');
  if(p.life<=0)sparks.splice(i,1);
 }
 c.globalAlpha=1;

 return target
}
}

function edisonArt({c,bg,points,mouse,threshold,clamp,lerp,PI,TAU,rgb:hex}){
 let W,H,S,rest,opt,time,blend,swing=0
 let room=1,heat=1,flex=0,charge=0,travel=0;
const mix=lerp;
let seed=131;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const dust=Array.from({length:110},()=>({x:random(),y:random(),r:.2+random()*1.25,p:random()*TAU,v:.15+random()*.5}));
const grain=document.createElement('canvas');
grain.width=grain.height=180;
const gc=grain.getContext('2d');
for(let i=0;i<15000;i++){
 gc.fillStyle=random()>.5?'#ffffff0b':'#0000000b';
 gc.fillRect(random()*180,random()*180,1,1);
}
function rgb(a,b,t){
 return 'rgb('+[16,8,0].map(i=>Math.round(mix(a>>i&255,b>>i&255,t))).join(',')+')';
}
function pos(p){return{x:W/2+(p.x-120)*S,y:p.y*S}}
function circle(ctx,x,y,r,col){
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill();
}
function glow(ctx,x,y,r,col){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);
 g.addColorStop(1,'rgba(255,153,42,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function grad(x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
 return g;
}
function stroke(p,col,width){
 c.lineWidth=width;c.strokeStyle=col;c.stroke(p);
}
function rect(x,y,w,h,r,col){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
}
function line(x1,y1,x2,y2,col,width=1){
 const p=new Path2D();p.moveTo(x1,y1);p.lineTo(x2,y2);stroke(p,col,width);
}
function brass(a,b){
 return grad(a,0,b,0,'#20160d','#694727','#b28952','#f2cf8b','#9a6b34','#533619','#2b1f15','#946732','#d4a968','#51351d');
}
function background(surfaceDark){
 const e=pos(points[8]);
 const x=e.x,y=e.y+89*S*opt.size;
 bg.fillStyle=surfaceDark?opt.night:opt.light;bg.fillRect(0,0,W,H);
 const pool=bg.createRadialGradient(x,y,0,x,y,Math.max(W,H)*.66);
 pool.addColorStop(0,'rgba(255,213,139,'+(.7*room)+')');
 pool.addColorStop(.32,'rgba(228,160,79,'+(.39*room)+')');
 pool.addColorStop(.72,'rgba(160,99,45,'+(.11*room)+')');
 pool.addColorStop(1,'rgba(94,53,24,0)');
 bg.fillStyle=pool;bg.fillRect(0,0,W,H);
 const edge=bg.createRadialGradient(W/2,H*.43,H*.12,W/2,H*.43,Math.max(W,H)*.75);
 edge.addColorStop(0,'#09070600');
 edge.addColorStop(1,'#08060634');
 bg.fillStyle=edge;bg.fillRect(0,0,W,H);
 bg.fillStyle=bg.createPattern(grain,'repeat');
 bg.fillRect(0,0,W,H);
 for(const a of dust.slice(0,Math.ceil(dust.length*opt.stars/100))){
  const px=a.x*W+Math.sin(time*a.v+a.p)*16;
  const py=(a.y*H-time*a.v*8+H*1000)%H;
  const distance=Math.hypot(px-x,py-y);
  bg.globalAlpha=room*clamp(1-distance/(H*.65),0,1)*(.18+.52*Math.sin(time+a.p)**2);
  circle(bg,px,py,a.r,'#fff3ca');
 }
 bg.globalAlpha=1;
}
function drawRope(){
 const p=new Path2D();
 p.moveTo(W/2,0);
 points.forEach(q=>{const a=pos(q);p.lineTo(a.x,a.y)});
 c.lineCap='round';c.lineJoin='round';
 c.save();
 c.translate(2*S,1*S);
 stroke(p,'#120d0844',5.2*S*opt.width);
 c.restore();
 stroke(p,'#100f0d',4.6*S*opt.width);
 stroke(p,'#302820',3.5*S*opt.width);
 for(let i=1;i<points.length;i++){
  const a=pos(points[i-1]),b=pos(points[i]);
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(dy,dx)-PI/2);
  for(let j=0;j<len;j+=3.4*S){
   line(-1.4*S,j,1.4*S,j+2*S,'#67523b',.65*S);
   line(-1.4*S,j+1.2*S,1.4*S,j+3.2*S,'#100f0d',.65*S);
  }
  c.restore();
 }
 c.save();
 c.translate(W/2,0);
 c.scale(S,S);
 c.shadowBlur=10;c.shadowColor='#140c0499';
 rect(-24,-6,48,13,4,brass(-24,24));
 c.shadowBlur=0;
 c.beginPath();c.ellipse(0,7,23,4,0,0,TAU);
 c.fillStyle='#302218';c.fill();
 rect(-6,5,12,8,3,brass(-6,6));
 c.restore();
}
function drawGlass(){
 const e=pos(points[8]);
 c.save();
 c.translate(e.x,e.y);c.rotate(swing);c.scale(S*opt.size,S*opt.size);
 const flicker=heat*(.995+.005*Math.sin(time*13));
 glow(c,0,94,153,'rgba(255,160,48,'+(.37*flicker)+')');
 glow(c,0,94,90,'rgba(255,191,75,'+(.38*flicker)+')');

 const body=new Path2D();
 body.moveTo(-15,40);
 body.bezierCurveTo(-14,58,-19,61,-26,72);
 body.bezierCurveTo(-37,87,-38,112,-25,126);
 body.bezierCurveTo(-13,141,13,141,25,126);
 body.bezierCurveTo(38,112,37,87,26,72);
 body.bezierCurveTo(19,61,14,58,15,40);
 body.closePath();

 c.save();c.clip(body);
 const rake=Math.sin((opt.lightAngle??33)*PI/180-swing);
 const glass=grad(-35-7*rake,0,35-7*rake,0,'#f3dec14d','#b9b4aa22','#ffffff08','#ffffff05','#fff8df08','#e6dbbd22','#fff5d74d');
 c.fillStyle=glass;c.fillRect(-42,32,84,114);
 const tint=c.createLinearGradient(0,42,0,141);
 tint.addColorStop(0,'rgba(170,124,66,.32)');
 tint.addColorStop(.45,'rgba(255,184,66,'+(.12*heat)+')');
 tint.addColorStop(1,'rgba(194,148,87,.21)');
 c.fillStyle=tint;c.fillRect(-45,34,90,115);

 rect(-5,40,10,21,3,'#bfb6a56b');
 rect(-3,42,2,16,1,'#fff6da80');
 line(0,56,0,111,'#9c8777',1.6);
 line(-.45,56,-.45,110,'#fcead3aa',.5);
 rect(-4,61,8,4,1.5,'#ae9c7a');
 rect(-3,108,6,4,1.5,'#ab8f68');

 for(const sign of [-1,1]){
  const support=new Path2D();
  support.moveTo(sign*3,47);
  support.quadraticCurveTo(sign*6,52,sign*7,67);
  support.lineTo(sign*15,79);
  support.lineTo(sign*17,109);
  support.lineTo(sign*3,112);
  stroke(support,'#674e34',.8);
  line(sign*2,63,sign*15,77,'#95806a',.55);
 }

 const filament=new Path2D(),hot=charge>.001?new Path2D():null;
 const front=travel*6;
 const anchors=[[-15,77],[-11,112],[-6,78],[0,113],[6,78],[11,112],[15,77]];
 filament.moveTo(anchors[0][0],anchors[0][1]);
 for(let j=1;j<anchors.length;j++){
  const a=anchors[j-1],b=anchors[j];
  if(hot)hot.moveTo(a[0],a[1]);
  for(let k=1;k<=45;k++){
   const u=k/45;
   const xx=mix(a[0],b[0],u)+Math.sin(u*PI*22)*.38+flex*Math.sin(u*PI)*(j%2?1:-1);
   const yy=mix(a[1],b[1],u)+charge*Math.sin(PI*u)*(1.4+.9*Math.sin(j*2-time*21));
   filament.lineTo(xx,yy);
   if(!hot)continue;
   if(Math.abs(j-1+u-front)<.79)hot.lineTo(xx,yy);
   else hot.moveTo(xx,yy);
  }
 }
 stroke(filament,'#6e4e2e',1.05);
 if(flicker>.001){
  c.save();
  c.globalAlpha=flicker*.84;
  c.globalCompositeOperation='lighter';
  c.shadowColor='#ff7215';
  c.shadowBlur=opt.quality?0:26;
  stroke(filament,'#ff721566',5);
  c.shadowColor='#ff9b23';
  c.shadowBlur=opt.quality?0:13;
  stroke(filament,'#ffa52b',2.8);
  c.shadowColor='#ffe38a';
  c.shadowBlur=5;
  stroke(filament,'#ffed9a',1.5);
  stroke(filament,'#fffce3',.75);
  c.restore();
 }
 if(hot){
  c.save();c.globalAlpha=charge;
  c.shadowColor='#ff5908';c.shadowBlur=12;
  stroke(hot,'#ff7f24',3.2);stroke(hot,'#fff7cb',1.38);
  c.restore();
 }
 for(const a of anchors){
  circle(c,a[0],a[1],.9,heat>.4?'#fff6ba':'#7f6850');
 }
 // Reflected coils along the curved sidewalls.
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);c.globalAlpha=.26+.46*heat;
  c.beginPath();c.ellipse(24+sign*flex,97,1.5,15,-.105,0,TAU);
  c.fillStyle=grad(22,80,26,111,'#fffbea00','#fff1af','#ffb64100');c.fill();
  c.restore();
 }
 // The hot coil leaves a second, inverted image in the curved glass.
 if(charge>.01){
  c.save();c.globalAlpha=.54*charge;
  for(let i=0;i<6;i++){
   const u=(travel*1.6-i*.1);
   if(u<0||u>1)continue;
   const x=(i%2?1:-1)*(17+13*Math.sin(PI*u));
   glow(c,x,122-54*u,4+3*charge,'#ffb744');
   circle(c,x,122-54*u,1.12,'#fff3c6');
  }
  c.restore();
 }
 c.save();c.translate(-4*rake+flex,0);
 const reflection=new Path2D();
 reflection.moveTo(-16,60);
 reflection.bezierCurveTo(-20,73,-35,84,-29,106);
 stroke(reflection,'#fff6db77',2.2);
 const reflection2=new Path2D();
 reflection2.moveTo(-17,68);
 reflection2.bezierCurveTo(-27,81,-29,90,-28,95);
 stroke(reflection2,'#fffdeab0',.8);
 const reflection3=new Path2D();
 reflection3.moveTo(23,76);
 reflection3.bezierCurveTo(34,92,31,111,24,120);
 stroke(reflection3,'#fff5d65c',1.45);
 c.restore();
 const bottom=new Path2D();
 bottom.moveTo(-19,126);bottom.quadraticCurveTo(-9,136,4,134);
 stroke(bottom,'#fff6db7a',1.1);
 c.beginPath();c.ellipse(flex,130,12,2.2,0,0,TAU);
 c.fillStyle='rgba(255,201,97,'+(.42*heat)+')';c.fill();
 c.restore();
 stroke(body,'#fff6db80',.9);
 c.save();
 c.translate(0,-.8);
 stroke(body,'#65442385',1.05);
 c.restore();

 rect(-6,-2,12,9,2,brass(-6,6));
 rect(-10,4,20,7,2,brass(-10,10));
 rect(-15,9,30,26,4,brass(-15,15));
 rect(-16,12,32,3,1.5,brass(-16,16));
 rect(-16,28,32,3,1.5,brass(-16,16));
 for(let i=0;i<16;i++){
  const x=-13.5+i*1.8;
  line(x,16,x,26,'#24170c55',.48);
 }
 rect(-14,32,28,5,1.3,'#272019');
 for(let i=0;i<4;i++){
  rect(-15,34+i*2.2,30,2.1,1,grad(-15,0,15,0,'#5a452f','#bea579','#eee1b1','#846949','#453627','#b59b6d'));
 }
 line(-12,10,-12,28,'#fff1c499',.7);
 circle(c,9,21,1.8,'#472d14');
 line(8,21,10,21,'#c8a066',.55);


 c.restore();
}

return function paint(frame){
 ;({W,H,S,rest,opt,blend}=frame)
 time=frame.time*opt.orbit
 room=1-blend;
 const kick=frame.reduced?0:frame.energy*Math.sin(PI*5*blend);
 swing=frame.angle*.72+kick*.17;
 const tension=frame.reduced?0:clamp((points[8].y-rest)/29,0,1);
 charge=frame.reduced?0:clamp(frame.energy*1.35+tension*.72,0,1);
 travel=clamp(room+(frame.dark?.22:-.22)*tension,0,1);
 flex=clamp((120-points[8].x)*.045,-1,1)+charge*Math.sin(blend*PI*5)*1.2;
 heat=clamp((frame.dark?room**2:1-blend**2)+tension*(frame.dark?.18:-.28),0,1);
 const end=pos(points[8])
 const target={x:end.x-Math.sin(swing)*94*S*opt.size,y:end.y+Math.cos(swing)*94*S*opt.size}
 background(frame.dark)
 bg.save()
 bg.globalAlpha=.16+frame.energy*.28
 glow(bg,target.x,target.y,104*S,opt.glow)
 bg.restore()
 c.clearRect(0,0,W,H)
 drawRope();drawGlass()
 // Cooling sparks fold into the coil, hot sparks escape along curved paths.
 if(!frame.reduced&&frame.energy>.01){
  c.save();c.translate(target.x,target.y);c.scale(S*opt.size,S*opt.size);
  c.globalAlpha=frame.energy;c.lineCap='round';
  for(let i=0;i<(opt.quality?7:12);i++){
   const a=i*2.4+room*.48,d=18+room*(48+18*Math.sin(i*7));
   const x=d*Math.cos(a),y=d*Math.sin(a)+room*room*19;
   line(x,y,x-10*Math.cos(a+.34),y-10*Math.sin(a+.34)-room*4,'#e59032',1.6);
   circle(c,x,y,1.65,'#fff6bb');
  }
  c.restore();
 }
 
 return target
}
}

function bioluminescenceArt({c,bg,points,mouse,main,schedule,reduce,threshold,clamp,lerp,PI,TAU,rgb:hex}){
 let W,H,S,rest,opt,time,blend
 let surge=0,signal=0,flow=0,jet=0,compression=0;
 let tentacles=[],particles=[],clock=0,posed=false;
let seed=71;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function mix(a,b,t=blend){
 return 'rgb('+[16,8,0].map(k=>Math.round(lerp(a>>k&255,b>>k&255,t))).join(',')+')';
}
const motes=Array.from({length:155},()=>({
 x:random(),y:random(),r:.2+random()*1.55,p:random()*TAU,v:random()*.7+.15
}));
const bubbles=Array.from({length:25},()=>({
 x:random(),y:random(),r:random()*3.7+1,v:random()*13+5,p:random()*TAU
}));
const specks=Array.from({length:95},()=>{
 const a=random()*PI,r=Math.sqrt(random());
 return{x:Math.cos(a)*r*39,y:39-Math.sin(a)*r*36,r:random()*1.1+.22,p:random()*TAU};
});
for(let i=0;i<15;i++){
 const u=(i-7)/7;
 const length=72+random()*40-22*Math.abs(u);
 const count=17;
 tentacles.push({
  u,length,count,phase:random()*TAU,width:i%3===0?2.5:.65+random()*.8,
  nodes:Array.from({length:count},(_,j)=>{
   const x=120+u*34,y=193+j*length/(count-1);
   return{x,y,ox:x,oy:y};
  })
 });
}
function pulse(){
 // Snap the skirt inward, then reopen slowly as the wake descends.
 const cycle=(time*2.05/TAU+.75)%1;
 const beat=cycle<.24?cycle/.24:(1-cycle)/.76;
 return beat*beat*(3-2*beat)+surge;
}
// Anchor the resting silhouette even on the first frame or with physics paused.
function poseTentacles(){
 const end=points[8],beat=pulse();
 for(const tent of tentacles){
  const root=tent.u*33*(1-.09*beat);
  for(let i=0;i<tent.count;i++){
   const node=tent.nodes[i],f=i/(tent.count-1);
   node.ox=node.x=end.x+opt.size*(root+f*(6*tent.u+5*Math.sin(tent.phase-5*f)));
   node.oy=node.y=end.y+opt.size*(40+3.6*beat+tent.length*f);
  }
 }
 posed=true;
}
function tentaclePhysics(){
 const end=points[8],beat=pulse();
 for(const tent of tentacles){
  const nodes=tent.nodes;
  nodes[0].x=end.x+tent.u*33*(1-.09*beat)*opt.size;
  nodes[0].y=end.y+(40+3.6*beat)*opt.size;
  const seg=tent.length*opt.size/(tent.count-1);
  for(let i=1;i<nodes.length;i++){
   const p=nodes[i],f=i/(nodes.length-1);
   const vx=(p.x-p.ox)*.936,vy=(p.y-p.oy)*.95;
   p.ox=p.x;p.oy=p.y;
   const current=Math.sin(time*1.25+tent.phase-f*5)*.045+
    Math.sin(time*.62-f*3)*.027+Math.sin(1.73*time+tent.phase-8*f)*.014*f;
   const wave=Math.exp(-(((f-signal)*5)**2));
   const wake=jet*Math.sin(PI*f)*Math.sin(7*f-jet*6+tent.phase*.25);
   // The wake bends the tips after the bell has finished contracting.
   p.x+=flow*Math.sin(9*f-10*signal+tent.u)*f*.39;
   p.x+=vx+current*(.4+f)+tent.u*(.006+flow*wave*.32+wake*.47);
   p.y+=vy+.105+jet*.14*(1-f);
   if(tide){
    const drift=Math.sin(PI*tide.p)**2
    const target=end.y+(40+tent.length*f)*opt.size
    p.y+=(target-p.y)*.042*drift
    p.x+=(end.x+tent.u*(33+12*f)*opt.size-p.x)*.012*drift
   }
  }
  for(let k=0;k<9;k++){
   for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i];
    const dx=b.x-a.x,dy=b.y-a.y;
    const d=Math.hypot(dx,dy)||.001;
    const delta=(d-seg)/d;
    const factor=i===1?1:.5;
    if(i>1){a.x+=dx*delta*.5;a.y+=dy*delta*.5}
    b.x-=dx*delta*factor;b.y-=dy*delta*factor;
   }
  }
 }
}
function pos(p){return{x:W/2+(p.x-120)*S,y:p.y*S}}
function circle(ctx,x,y,r,col){
 ctx.beginPath();ctx.arc(x,y,Math.max(r,0),0,TAU);ctx.fillStyle=col;ctx.fill();
}
function glow(ctx,x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,'rgba(38,199,255,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function stroke(path,col,width){
 c.lineWidth=width;c.strokeStyle=col;c.stroke(path);
}
function background(surfaceDark){
 bg.fillStyle=surfaceDark?opt.night:opt.light;bg.fillRect(0,0,W,H);

 bg.save();
 for(let i=0;i<8;i++){
  const x=W*(i/7-.08)+Math.sin(time*.24+i)*22;
  const width=W*(.032+.018*Math.sin(i*2)**2);
  const beam=bg.createLinearGradient(x,0,x,H*.78);
  beam.addColorStop(0,'rgba(207,253,255,'+(.13-blend*.085)+')');
  beam.addColorStop(1,'rgba(160,234,255,0)');
  bg.fillStyle=beam;
  bg.beginPath();bg.moveTo(x,0);bg.lineTo(x+width,0);
  bg.lineTo(x+W*.22+width*2.5,H*.82);
  bg.lineTo(x+W*.16,H*.82);bg.closePath();bg.fill();
 }
 bg.restore();

 for(const a of motes.slice(0,Math.ceil(motes.length*opt.stars/100))){
  const x=a.x*W+Math.sin(time*a.v+a.p)*15;
  const y=(a.y*H-time*a.v*6+H*1000)%H;
  bg.globalAlpha=.1+.35*Math.sin(time*a.v+a.p)**2;
  circle(bg,x,y,a.r,mix(0xffffff,0x95efff));
 }
 bg.globalAlpha=1;
 for(const a of bubbles.slice(0,Math.ceil(bubbles.length*opt.stars/100))){
  const y=(a.y*H-time*a.v+H*1000)%H;
  const x=a.x*W+Math.sin(time*.5+a.p)*14;
  bg.beginPath();bg.arc(x,y,a.r,0,TAU);
  bg.strokeStyle='rgba(195,248,255,'+(.24+.09*blend)+')';
  bg.lineWidth=.65;bg.stroke();
  bg.beginPath();bg.arc(x,y,a.r*.72,3.8,5.1);
  bg.strokeStyle='#ffffff88';bg.stroke();
 }
 const e=pos(points[8]);
 glow(bg,e.x,e.y+55*S,190*S,'rgba(60,213,248,'+(.04+.18*blend)+')');
}
function drawCord(){
 const path=new Path2D();path.moveTo(W/2,0);
 points.forEach(p=>{const a=pos(p);path.lineTo(a.x,a.y)});
 c.lineCap='round';c.lineJoin='round';
 stroke(path,mix(0x789da3,0x4296ae),1.35*S*opt.width);
 c.save();c.translate(-.35*S,0);
 stroke(path,mix(0xf3ffff,0xa1f7ff),.48*S*opt.width);c.restore();
 for(let i=1;i<points.length;i++){
  const p=pos(points[i]);
  const a=.3+.7*Math.sin(time*1.8-i*.55)**2;
  c.globalAlpha=a;
  if(blend>.01)glow(c,p.x,p.y,5*S,'rgba(109,246,255,'+blend*.55+')');
  circle(c,p.x,p.y,1.15*S,mix(0xe2ffff,0xbaffff));
 }
 c.globalAlpha=1;
 const g=c.createLinearGradient(W/2-16*S,0,W/2+16*S,0);
 g.addColorStop(0,mix(0x6e9095,0x1e4c62));
 g.addColorStop(.35,mix(0xe7ffff,0x7dd4e9));
 g.addColorStop(.65,mix(0xa0c3c9,0x326b83));
 g.addColorStop(1,mix(0x789da3,0x132e43));
 c.fillStyle=g;c.beginPath();c.roundRect(W/2-15*S,-4*S,30*S,11*S,4*S);c.fill();
 circle(c,W/2,8*S,3*S,mix(0xa8c5cb,0x87e4fa));
}
function drawTentacles(){
 for(const tent of tentacles){
  const nodes=tent.nodes;
  const p=new Path2D();
  let a=pos(nodes[0]);p.moveTo(a.x,a.y);
  for(let i=1;i<nodes.length-1;i++){
   const q=pos(nodes[i]),r=pos(nodes[i+1]);
   p.quadraticCurveTo(q.x,q.y,(q.x+r.x)/2,(q.y+r.y)/2);
  }
  const end=pos(nodes.at(-1));
  p.lineTo(end.x,end.y);
  const g=c.createLinearGradient(a.x,a.y,end.x,end.y);
  g.addColorStop(0,mix(0x5599b0,0x87ffff));
  g.addColorStop(.5,mix(0x749fbc,0x71b7ff));
  g.addColorStop(1,mix(0x8c95c4,0xb597ff));
  c.save();
  c.globalAlpha=tent.width>2?.75:.58;
  c.shadowColor='rgba(80,226,255,'+blend*.8+')';
  c.shadowBlur=blend*9;
  stroke(p,g,tent.width*S*opt.size);
  c.shadowBlur=0;
  if(tent.width>2){
   c.globalAlpha=.62;
   // A translucent ribbon tapers along each of the five oral arms.
   c.beginPath();c.moveTo(a.x,a.y);
   for(let i=1;i<nodes.length;i++){
    const q=pos(nodes[i]),f=i/(nodes.length-1);
    const fold=(1-f)*(3+2*Math.sin(time*1.6+tent.phase-12*f));
    c.lineTo(q.x+fold*S*opt.size,q.y);
   }
   for(let i=nodes.length-2;i>=0;i--){
    const q=pos(nodes[i]);c.lineTo(q.x,q.y);
   }
   c.fillStyle=g;c.globalAlpha=.26+.14*blend;c.fill();
   c.globalAlpha=.74;
   stroke(p,'#e4ffff',.5*S);
   for(let i=2;i<nodes.length;i+=2){
    const q=pos(nodes[i]);
    const alpha=.35+.65*Math.sin(time*2-i*.5+tent.phase)**2;
    c.globalAlpha=alpha;
    circle(c,q.x,q.y,1.3*S,mix(0xb0d9e1,0xbefcff));
   }
  }
  c.restore();
  if(Math.abs(flow)>.01){
   const delay=.16*Math.abs(tent.u);
   const j=clamp((signal-delay)/(1-delay),0,1)*(nodes.length-1),i=Math.min(nodes.length-2,Math.floor(j));
   const q=pos(nodes[i]),r=pos(nodes[i+1]);
   const x=lerp(q.x,r.x,j-i),y=lerp(q.y,r.y,j-i);
   c.globalAlpha=Math.abs(flow);
   glow(c,x,y,10*S,flow>0?'#47faff':'#ac83ff');
   circle(c,x,y,1.8*S,'#edffff');c.globalAlpha=1;
  }
  if(blend>.01){
   const k=(time*.44+tent.phase)%1;
   const index=Math.min(nodes.length-2,Math.floor(k*(nodes.length-1)));
   const f=k*(nodes.length-1)-index;
   const q=pos(nodes[index]),r=pos(nodes[index+1]);
   const x=lerp(q.x,r.x,f),y=lerp(q.y,r.y,f);
   c.globalAlpha=blend*.85;
   glow(c,x,y,6*S,'#58e7ff99');
   circle(c,x,y,.95*S,'#d1ffff');
   c.globalAlpha=1;
  }
 }
}
function drawJelly(){
 const end=pos(points[8]);
 const beat=pulse();
 c.save();
 c.translate(end.x,end.y);
 c.scale(S*opt.size*(1-.09*beat),S*opt.size*(1+.09*beat));
 const intensity=.8+.2*beat;
 glow(c,0,28,82,'rgba(74,225,255,'+(.06+blend*.3*intensity)+')');
 const bell=new Path2D();
 bell.moveTo(-41,40);
 bell.bezierCurveTo(-41,18,-26,1,0,1);
 bell.bezierCurveTo(26,1,41,18,41,40);
 for(let i=0;i<8;i++){
  const x=41-i*10.25;
  bell.quadraticCurveTo(x-5.125,47+Math.sin(time*1.8+i)*1.5+flow*5*Math.cos(i*1.6-9*signal),x-10.25,40);
 }
 bell.closePath();
 const key=(opt.lightAngle??33)*PI/180+.09*beat;
 const glass=c.createRadialGradient(-18*Math.cos(key),23-16*Math.sin(key),1,0,28,46);
 glass.addColorStop(0,mix(0xf1ffff,0xbaffff));
 glass.addColorStop(.28,mix(0xa9e2e5,0x46cde7));
 glass.addColorStop(.67,mix(0x74b9c8,0x416bbd));
 glass.addColorStop(1,mix(0x9896ca,0x9869dc));
 c.globalAlpha=.74+.12*blend;
 c.fillStyle=glass;c.fill(bell);
 c.globalAlpha=1;
 c.save();c.clip(bell);
 for(let i=-4;i<=4;i++){
  const p=new Path2D();
  p.moveTo(0,1);
  p.bezierCurveTo(i*5,8,i*12,19,i*10,43);
  c.globalAlpha=.28+.15*blend;
  stroke(p,mix(0xffffff,0x99ffff),.7);
  // Follow the cubic canal from crown to skirt with a delayed pulse.
  const u=(time*2.05/TAU+.75-.025*Math.abs(i))%1,v=1-u;
  const x=i*u*(15*v*v+36*u*v+10*u*u);
  const y=v*v*v+u*(24*v*v+57*u*v+43*u*u);
  c.globalAlpha=Math.sin(PI*u)**2*(.55+.4*blend);
  glow(c,x,y,7+2*beat,'#67fffed9');
  circle(c,x,y,1.18,'#f4ffff');
 }
 c.globalAlpha=1;
 // A translucent folded skirt beneath the radial canals.
 for(let i=0;i<8;i++){
  const x=-41+i*10.25,y=34+2*Math.sin(time*2+i*.8)+surge*2;
  c.beginPath();c.moveTo(x,41);c.quadraticCurveTo(x+5,y-6,x+10.25,41);
  c.lineTo(x+10.25,46);c.lineTo(x,46);c.closePath();
  c.fillStyle=mix(0x427da5,0x6054ca);c.globalAlpha=.52;c.fill();
  c.strokeStyle='#e1ffff';c.lineWidth=.9;c.stroke();
  c.globalAlpha=1;
 }
 for(let j=0;j<4;j++){
  c.save();
  c.translate(0,29);c.rotate(j*PI/2+time*.08);
  c.beginPath();c.ellipse(0,-6,4,7,0,0,TAU);
  c.fillStyle='rgba(190,236,255,'+(.25+.38*blend)+')';c.fill();
  c.strokeStyle='rgba(236,255,255,.75)';c.lineWidth=.65;c.stroke();
  c.restore();
 }
 // Light refracts along the inner lip of the bell.
 const lip=c.createLinearGradient(-40,0,40,0);
 lip.addColorStop(0,'#ab88ff44');lip.addColorStop(.32,'#87fffbcc');
 lip.addColorStop(.56,'#f5ffff');lip.addColorStop(1,'#948aff55');
 c.beginPath();c.ellipse(0,39,40,6+beat*.7,0,PI,TAU);
 c.strokeStyle=lip;c.lineWidth=1.25;c.stroke();
 // Excitation runs down the radial canals and retracts on release.
 if(Math.abs(flow)>.01){
  const u=signal,y=5+34*u;
  c.globalAlpha=Math.min(1,Math.abs(flow));
  for(let i=-3;i<=3;i++){
   const x=i*11.5*Math.sqrt(u);
   if(!opt.quality)glow(c,x,y,7,'#87ffffaa');
   circle(c,x,y,1.15+.54*beat,'#efffff');
  }
  c.globalAlpha=1;
 }
 const core=clamp(.22+.46*beat,.08,1);
 c.globalAlpha=core;
 glow(c,0,29,20,'#9cfffad9');
 for(const p of specks){
  const z=.5+.5*Math.cos(p.p+time*.42);
  const wave=(.5+.5*Math.sin(time*2.05-p.y*.135+p.p*.22))**4;
  c.globalAlpha=.16+.36*z+.46*wave;
  circle(c,p.x+1.7*z*Math.sin(time+p.p),p.y-z*beat*1.6,p.r*(.62+z*.54+wave*.42),z>.45?'#efffff':'#a3d9ff');
 }
 c.globalAlpha=1;
 const shine=new Path2D();
 shine.moveTo(-32,24);
 shine.bezierCurveTo(-28,12,-16,7,-8,6);
 stroke(shine,'#ffffffa8',2.4);
 const shine2=new Path2D();
 shine2.moveTo(-29,20);shine2.quadraticCurveTo(-23,12,-18,12);
 stroke(shine2,'#ffffffb8',.75);
 c.restore();
 c.shadowColor='#56efff';
 c.shadowBlur=blend*15;
 stroke(bell,mix(0x478fa9,0x92faff),1.15);
 c.shadowBlur=0;
 for(let i=0;i<=8;i++){
  const x=-41+i*10.25;
  const flash=(.5+.5*Math.cos(time*2.05-.55*Math.abs(i-4)))**4;
  if(blend>.1)glow(c,x,40,4+4*flash,'rgba(110,247,255,'+blend*(.38+.5*flash)+')');
  circle(c,x,40,1.15+.68*flash,mix(0xd2f8ff,0xc7ffff));
 }
 c.restore();


}

function paint(frame){
 ;({W,H,S,rest,opt,blend}=frame)
 time=frame.time*opt.orbit
 const tension=frame.reduced?0:clamp((points[8].y-rest)/threshold,-.5,1);
 signal=blend;
 flow=(frame.dark?1:-1)*frame.energy;
 if(tide){
  const k=ease(tide.p/.88)
  signal=tide.old?1-k:k
  flow=(tide.old?-1:1)*Math.sin(PI*k)**2
  blend=tide.old?1-ease(tide.p/.55):ease(tide.p/.55)
 }
 const squeeze=Math.max(0,tension);
 jet=frame.reduced?0:clamp(jet*Math.exp(-3.9*frame.dt)+Math.max(0,compression-squeeze)*1.65,0,1);
 compression=squeeze;
 surge=clamp(tension*.94+flow*1.28+jet*.72,-1.25,2);
 if(!tide&&jet>.01){
  signal=1-jet;
  flow=(frame.dark?1:-1)*Math.max(Math.abs(flow),Math.sin(PI*jet));
 }
 if(!posed||frame.reduced)poseTentacles();
 clock=frame.reduced?0:clock+frame.dt;
 while(clock>=1/60){tentaclePhysics();clock-=1/60}
 const end=pos(points[8])
 const target={x:end.x,y:end.y+27*S*opt.size}
 background(frame.dark)
 bg.save()
 bg.globalAlpha=.16+frame.energy*.28
 glow(bg,target.x,target.y,104*S,opt.glow)
 bg.restore()
 c.clearRect(0,0,W,H)
 drawCord();drawTentacles();drawJelly()
 const thrust=frame.reduced?0:Math.max(jet,Math.abs(flow));
 if(thrust>.02){
  c.save();c.strokeStyle=flow<0?'#967edf':'#55dbea';
  for(let i=0;i<2;i++){
   const u=jet>Math.abs(flow)?1-jet:signal;
   const radius=(29+36*u+i*6)*S*opt.size;
   c.globalAlpha=thrust*(.64-i*.27);c.lineWidth=S*(2-i);
   c.beginPath();c.ellipse(target.x,target.y+(16+47*u+i*9)*S*opt.size,radius,radius*.21,0,.15,PI-.15);c.stroke();
  }
  c.restore();
 }
 if(frame.reduced)particles.length=0
 if(frame.switched&&!frame.reduced){
  particles.length=0
  for(let i=0;i<(opt.quality?16:38);i++){
   particles.push({a:i*2.4,life:1,r:.4+Math.random()*1.5});
  }
 }
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];
  p.life=Math.max(0,p.life-frame.dt*(.7+.23*Math.sin(i)**2));
  const u=frame.dark?1-p.life:p.life,a=p.a+u*2;
  const x=target.x+S*(34+41*u)*Math.cos(a);
  const y=target.y+S*(14+u*(92-36*u)+Math.sin(a)*(6+u*14));
  c.globalAlpha=Math.sin(PI*u)*(.67+.33*Math.cos(a));
  if(!opt.quality)glow(c,x,y,7*S,'#63f5ff88');
  circle(c,x,y,p.r*S,'#c9ffff');
  if(p.life<=0)particles.splice(i,1);
 }
 c.globalAlpha=1;

 anchor=target
 return target
}
 // Keep the original pendant live above the current as it crosses the page.
 let tide=null,anchor
 const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)}
 paint.activate=(toggle,old,settings)=>{
  if(tide)return
  if(reduce.matches||!anchor)return toggle()
  const rect=main.getBoundingClientRect(),x=rect.left+anchor.x,y=rect.top+anchor.y
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2200000/(w*h)))
  const reach=Math.hypot(Math.max(x,w-x),Math.max(y,h-y)),unit=Math.min(w,h)
  const layer=document.createElement('canvas'),ink=layer.getContext('2d')
  if(!ink)return toggle()
  layer.dataset.cordWave='bioluminescence'
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:none'
  layer.width=Math.ceil(w*d);layer.height=Math.ceil(h*d);ink.scale(d,d)
  ;(document.fullscreenElement||document.body).append(layer)
  const start=performance.now(),sign=old?-1:1,accent=settings.glow
  const field=Array.from({length:Math.round((w<600?170:410)*settings.stars/100)},()=>({
   x:random()*w,y:random()*h,s:random()**3,a:random()*TAU
  }))
  let raf,applied=false
  tide={p:0,old}
  function commit(){
   if(applied)return
   applied=true
   if(document.documentElement.classList.contains('dark')===old)toggle()
  }
  function finish(){
   if(!tide)return
   cancelAnimationFrame(raf)
   window.removeEventListener('resize',finish)
   window.removeEventListener('hashchange',finish)
   document.removeEventListener('visibilitychange',finish)
   reduce.removeEventListener('change',finish)
   tide=null;paint.cancel=null;layer.remove();commit();schedule()
  }
  paint.cancel=finish
  window.addEventListener('resize',finish)
  window.addEventListener('hashchange',finish)
  document.addEventListener('visibilitychange',finish)
  reduce.addEventListener('change',finish)
  // Each swimmer contracts first, coasts, then lets its filaments catch up.
  const shoal=[[.77,.43,.046,.4],[.12,.67,.032,2.6],[.58,.73,.022,4.4],
   [.89,.23,.017,1.7],[.69,.31,.013,3.4],[.23,.22,.015,4.9],[.93,.65,.023,.8]]
  function swim([u,v,size,phase],p,strength){
   const {sin,cos}=Math
   const t=phase+p*10.6,beat=(.5+.5*sin(t))**2
   const r=unit*size
   const X=w*u+unit*(.045*sin(t*.39)+sign*(p-.5)*.07)
   const Y=h*v-unit*((p-.5)*(.32+size*8)-.019*cos(t))
   const opacity=strength*ease((p-.075-phase*.026)/.25)*(.35+size*9)*ease((Math.hypot(X-x,Y-y)-r*1.4)/(unit*.15))
   if(opacity<.003)return
   ink.save()
   ink.globalCompositeOperation='source-over'
   ink.translate(X,Y);ink.rotate(.31*cos(t*.47)+.16*sign)
   ink.scale(r/30,r/30)
   const rim=old?'#427aaf':phase<2?accent:'#a19fff'
   ink.globalAlpha=opacity*.54
   glow(ink,0,0,73,rim+'88')
   const tail=ink.createLinearGradient(0,2,0,92)
   tail.addColorStop(0,old?'#1874a6':'#ceffff')
   tail.addColorStop(.46,rim);tail.addColorStop(1,rim+'00')
   for(let i=-6;i<=6;i++){
    const f=i/6,len=57+26*cos(i*2.48)+9*sin(t*.7+i)
    ink.beginPath()
    for(let j=0;j<=22;j++){
     const q=j/22
     const bend=q*(16*sin(t*.67-q*4.7)+6*cos(i*1.62+t-q*8))
     ink.lineTo(f*(21-4*beat)*(1-.48*q)+bend,3+q*len)
    }
    ink.globalAlpha=opacity*(i%3?.72:.43)
    ink.lineWidth=i%3?.84:2.6;ink.strokeStyle=tail;ink.stroke()
   }
   ink.scale(1-.16*beat,1+.13*beat)
   const cap=new Path2D('M-30 5 C-30 -31 27 -34 30 5 Q26 11 20 6 Q15 12 10 6 Q5 11 0 6 Q-5 11 -10 6 Q-15 12 -20 6 Q-26 11 -30 5Z')
   const glass=ink.createRadialGradient(-8,-17,0,0,4,33)
   glass.addColorStop(0,'#f6ffff');glass.addColorStop(.47,rim+'aa')
   glass.addColorStop(.79,rim+'41');glass.addColorStop(1,old?'#568cb6':'#92edff')
   ink.fillStyle=glass;ink.globalAlpha=opacity;ink.fill(cap)
   ink.strokeStyle=old?'#5588b4':'#ceffff';ink.lineWidth=1;ink.stroke(cap)
   for(let j=-3;j<=3;j++){
    ink.beginPath();ink.moveTo(0,-22);ink.quadraticCurveTo(j*9,-14,j*7,6)
    ink.globalAlpha=opacity*.47;ink.stroke()
    ink.globalAlpha=opacity;circle(ink,j*7,6,1.2,'#efffff')
   }
   ink.restore()
  }
  function current(now){
   const p=tide.p=clamp((now-start)/(settings.duration*1000),0,1)
   if(p>=1)return finish()
   const rise=ease(p/.58),fade=1-ease((p-.55)/.45)
   const radius=reach*1.55*rise+1
   const strength=ease(p/.29)*fade
   ink.clearRect(0,0,w,h)
   // The water is light falling on the page, with no opaque ocean layer.
   ink.globalAlpha=strength*.27
   glow(ink,x,rect.top+anchor.y,unit*(.12+rise*.54),old?'#ffffffe6':'#009fba82')
   ink.globalAlpha=strength*.22
   glow(ink,w*(.75-p*.18),-h*.08,unit*.87,old?'#ffffff':'#5ceceba1')
   ink.save()
   ink.globalCompositeOperation=old?'source-over':'lighter'
   // Light refracted by a moving surface, split into long tapering shafts.
   for(let j=0;j<12;j++){
    const a=w*(j/11+.06*Math.sin(j*9+p*3)),b=a+(x-w*.5)*.25-h*.24
    const width=unit*(.06+.12*Math.sin(j*4.6)**2)
    ink.save()
    ink.translate(a,0);ink.transform(1,0,(b-a)/h,1,0,0)
    const ray=ink.createLinearGradient(-width,0,width,0)
    const light=old?'#ffffff':accent
    ray.addColorStop(0,light+'00');ray.addColorStop(.48,light)
    ray.addColorStop(.62,light+'8a');ray.addColorStop(1,light+'00')
    ink.globalAlpha=strength*rise*(.024+.04*Math.cos(j*4+p)**2)
    ink.fillStyle=ray;ink.fillRect(-width,0,width*2,h);ink.restore()
   }
   // Two fans of trailing threads drift out of phase with the bell.
   for(const side of [-1,1]){
    const span=(side<0?x:w-x)+unit*.18
    const length=span*ease((p-.06)/.63)
    const color=ink.createLinearGradient(x,y,x+side*Math.max(1,length),y)
    color.addColorStop(0,accent+'00');color.addColorStop(.14,old?'#348cb2':accent)
    color.addColorStop(.42,old?'#4d9bba':'#67ffe1');color.addColorStop(.79,old?'#7695d7':'#6587fc')
    color.addColorStop(1,accent+'00')
    ink.strokeStyle=color
    for(let j=0;j<38;j++){
     const f=(j/37)**1.55
     ink.beginPath()
     for(let k=0;k<=68;k++){
      const u=k/68,s=u*(4.1+.64*side)+side*.86-sign*p*3.8
      const wave=.113*Math.sin(s+f*2.1)+.047*Math.sin(s*1.62-f*3+p*2)
      const depth=(.21+.32*f)*u+.115*Math.sin(f*PI+side*p)*Math.sin(u*PI)
      const py=rect.top+anchor.y+unit*(depth+wave*Math.sin(u*2.5)+.09*u*side)
      ink.lineTo(x+side*u*length,py)
     }
     ink.globalAlpha=strength*(old?.066:.082)*(.4+.6*Math.cos(f*PI*1.5+p)**2)
     ink.lineWidth=j%9===0?2.4:.8;ink.stroke()
    }
   }
   for(const dot of field){
    const z=dot.s,drift=p*(.09+.23*z)*unit
    const X=dot.x+Math.sin(dot.a+sign*p*4)*drift*.24,Y=dot.y+unit*.1-drift
    const lit=ease((radius-Math.hypot(X-x,Y-y))/(unit*.36))
    ink.globalAlpha=strength*lit*(.28+.67*Math.sin(dot.a+p*5)**2)
    if(z>.65)glow(ink,X,Y,4+z*7,old?'#49bbd455':accent+'42')
    circle(ink,X,Y,.38+z*1.6,old?'#4085a299':'#adfff8')
   }
   ink.restore()
   for(const fish of shoal)swim(fish,p,strength)
   if(p>=.16)commit()
   schedule();raf=requestAnimationFrame(current)
  }
  raf=requestAnimationFrame(current)
 }
 return paint
}
function ferrofluidArt({c,bg,points,mouse,main,schedule,reduce}){
 let ctx=c,r,cx,cy,dpr,mx=-500,my=-500,phase=0,opt,burst=null,position
let release=0,lastLoad=0,field=0,bearing=0,polarity=1,keyAngle=0
const {PI,sin,cos,exp,hypot,sqrt,atan2,min,max,abs}=Math,T=PI*2
const clamp=x=>min(1,max(x,0)), smooth=x=>clamp(x)**2*(3-2*clamp(x))
// Bake studio reflections into a directional atlas of tapered liquid peaks.
const N=40,M=96,A=48,D=9
function bakeAtlas(){
const atlas=document.createElement('canvas')
atlas.width=N*A;atlas.height=M*D
const ac=atlas.getContext('2d'),im=ac.createImageData(atlas.width,atlas.height)
for(let k=0;k<D;k++)for(let j=0;j<A;j++){
 const a=j*T/A,z=k/D,s=sqrt(1-z*z),ca=cos(a),sa=sin(a)
 for(let row=0;row<M;row++){
 const t=row/M,b=(.08+.92*t**1.36)*sqrt(clamp(t*20)), slope=.08+.54*t**.65+.8*exp(-t*65)
 const l=hypot(1,slope)
 for(let col=0;col<N;col++){
 const u=((col+.5)*2/N-1)/b
 if(abs(u)>1)continue
 const v=sqrt(1-u*u),p=(slope*s-v*z)/l
 const X=p*ca-u*sa/l,Y=p*sa+u*ca/l,Z=(v*s+slope*z)/l
 const fx=2*X*Z,fy=2*Y*Z,fz=2*Z*Z-1
 const key=exp(-((fx+.5)**2*24+(fy+.63)**2*10))*smooth(fz+.8)
 const strip=exp(-((fx-.74)**2*150+(fy+.1)**2*2))
 const rim=exp(-((fz+.86)**2*100))
 // A narrow warm softbox opposite the cool reflected floor.
 const soft=exp(-((fx+.78-.18*fy)**2*330+fy*fy*4))*smooth(fz+.73)*(1-t)
 const shine=clamp((.075+.14*max(0,-Y)+key*1.65+strip*.86+rim*.57)*(.95-.81*t))
 const i=4*((k*M+row)*atlas.width+j*N+col)
 const bounce=exp(-((fy-.68)**2*72+(fx+.28)**2*4))*(1-t)
 // Violet grazing light separates the dark flanks from neighboring peaks.
 const edge=(1-v)**3*(1-t)*(.5+.5*X)
 im.data[i]=3+shine*244+23*bounce+182*soft+61*edge
 im.data[i+1]=5+shine*249+42*bounce+152*soft+48*edge
 im.data[i+2]=8+shine*265+72*bounce+123*soft+115*edge
 im.data[i+3]=255*clamp((1-abs(u))*18)*clamp((1-t)*6)
 }
 }
}
ac.putImageData(im,0,0)
return atlas
}
const atlas=ferrofluidArt.atlas ||= bakeAtlas()
const spikes=Array.from({length:2400},(_,i)=>{
 const z=(i+.5)/2400,a=i*2.39996323,s=sqrt(1-z*z)
 return {z,a,s,big:false,seed:i*73.65,scale:.82+.32*sin(i*11.3)**2}
})
for(let i=0;i<162;i++){
 const z=(i+.5)/162,a=i*2.39996323+1.4
 spikes.push({z,a,s:sqrt(1-z*z),big:true,seed:i*2.73,scale:.72+.49*sin(i*42)**2})
}
function gradient(x1,y1,x2,y2,stops){
 const g=ctx.createLinearGradient(x1,y1,x2,y2)
 stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g
}
function drop(X,Y,R){
 if(R<.2)return
 const g=ctx.createRadialGradient(X-R*.58*cos(keyAngle),Y-R*.58*sin(keyAngle),0,X,Y,R)
 ;['#fff',opt.glow,'#293039','#090a0e','#020204','#151921','#68717b'].forEach((c,i)=>g.addColorStop([0,.1,.22,.41,.79,.93,1][i],c))
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y,R,0,T);ctx.fill()
}
function mass(X,Y,R,stretch,t){
 if(R<1)return
 const dist=hypot(mx-X,my-Y),pull=reduce.matches?0:clamp(1-dist/(r*3.4))*smooth(dist/(.7*r))
 const angle=atan2(my-Y,mx-X),rot=.085*sin(t*.67)+field*.15,base=ctx.getTransform()
 const squash=1/sqrt(stretch),sx=dpr*squash,sy=dpr*stretch
 ctx.translate(X,Y);ctx.scale(squash,stretch)
 ctx.fillStyle='#06070a';ctx.beginPath();ctx.arc(0,0,R*.91,0,T);ctx.fill()

 // Delay the disturbance toward the pole. Adjacent peaks lean together.
 const lightShift=keyAngle-.58+.09*field;
 for(let i=0;i<spikes.length;i++){
 if(opt.quality&&i<2400&&i%3)continue
 const {z,a,s,big,seed,scale}=spikes[i]
 const swell=sin(4*a-2.1*t+5*z+field*2)
 const lean=field*.19*sin(bearing-a)*(1-z)
 const b=a+rot+.028*swell+lean,dx=cos(b),dy=sin(b),near=pull?exp(9*(cos(b-angle)-1))*pull:0
 // A traveling ridge of peaks wraps around the pull axis.
 const ridge=field?cos(3*(b-bearing)-field*3.8+z*3):0
 const q=scale*(1+field*(.32*ridge+.19*cos(b-bearing))+.105*swell+.08*sin(seed+t*2.2+field*cos(3*b-bearing))+.1*cos(7*b+t*1.6)+near*1.38)
 const len=big?R*(.26+.35*s*q):R*(.06+.14*s*q),width=big?R*(.43+.15*z):R*.11
 const tip=R*s*((big?.87:.86)+(big?.39:.15)*q+.027*sin(5*b+t))
 const col=Math.round(((b-lightShift+.08*swell+(near?.12*near*sin(angle-b):0))%T)*A/T+A)%A,row=Math.floor(z*D)
 ctx.setTransform(-sx*dy,sy*dx,-sx*dx,-sy*dy,dpr*X+sx*dx*tip,dpr*Y+sy*dy*tip)
 ctx.drawImage(atlas,col*N,row*M,N,M,-width/2,0,width,len)
 }
 ctx.setTransform(base)
}
const steel=['#15161a','#525862','#fdfefe','#acb6c3','#373c43','#121418','#050609','#646b74','#14171d']
function suspension(X,Y,R,stretch,link){
 const H=max(r*.26,cy-r*1.54),W=r*.36
 ctx.fillStyle=gradient(cx-opt.width,0,cx+opt.width,0,steel)
 ctx.fillRect(cx-opt.width,0,2*opt.width,H)
 ctx.fillStyle=gradient(cx-W/2,0,cx+W/2,0,steel)
 ctx.beginPath();ctx.roundRect(cx-W/2,H-W*.56,W,W*.65,3);ctx.fill()
 ctx.fillStyle='#08090c';ctx.fillRect(cx-W/2,H,W,2)
 if(link<=0)return
 ctx.save();ctx.translate(cx,H+1);ctx.rotate(-atan2(X-cx,Y-H))
 const L=hypot(X-cx,Y-H),B=min(W*.45,R*.22),end=L-R*stretch*.65
 ctx.fillStyle=gradient(-B,0,B,0,['#424754','#0e1016','#555e69','#09090b','#020305','#05070a','#2c3239'])
 // Pull the meniscus into a fine waist with a continuous reflected strip.
 const neck=B*link,waist=neck*.17*link,foot=neck*2.95
 ctx.beginPath();ctx.moveTo(-neck,0)
 ctx.bezierCurveTo(-waist,end*.12,-waist,end*.23,-waist,end*.46)
 ctx.bezierCurveTo(-waist,end*.78,-foot*.42,end*.88,-foot,end)
 ctx.lineTo(foot,end)
 ctx.bezierCurveTo(foot*.42,end*.88,waist,end*.78,waist,end*.46)
 ctx.bezierCurveTo(waist,end*.23,waist,end*.12,neck,0)
 ctx.closePath();ctx.fill()
 ctx.clip()
 ctx.beginPath();ctx.moveTo(-neck*.62,0)
 ctx.bezierCurveTo(-waist*.5,end*.15,-waist*.5,end*.24,-waist*.5,end*.46)
 ctx.quadraticCurveTo(-waist*.5,end*.86,-foot*.6,end)
 ctx.strokeStyle='#cfebffab';ctx.lineWidth=max(.35,B*.084)*link;ctx.stroke()
 ctx.restore()
}
function flood(p,X,Y,old,w,h){
 const u=clamp((p-.065)/.635),maxR=hypot(max(X,w-X),max(Y,h-Y)),radius=maxR*1.45*u**1.61
 const ink=old?opt.light:opt.night
 const wave=theta=>{
 const a=theta+polarity*.34*u+field*.18
 return 1+.095*sin(5*a+u*3)+.06*cos(8*a-u*2)+.045*sin(13*a)+.16*max(0,cos(17*a+u))**8+.026*cos(23*a)
 }
 for(let i=0;i<Math.round(opt.stars*.38);i++){
 const a=i*2.4-polarity*u*.52,d=r*smooth(p*5)*(.85+sin(i*98)*.18)+radius*(1.1+.28*cos(i*76))
 drop(X+cos(a)*d,Y+sin(a)*d,r*(.15+.095*cos(i*4))*smooth(p*12))
 }
 if(!u)return
 ctx.beginPath()
 for(let i=0;i<=720;i++){
 const a=i*T/720,d=radius*wave(a)
 ctx.lineTo(X+cos(a)*d,Y+sin(a)*d)
 }
 ctx.closePath()
 ctx.lineJoin='round'
 const edge=min(r*.26,r*u*3)
 for(const [k,c] of [[1,'#08090d'],[.85,'#313743'],[.68,'#a7afb9'],[.61,'#474d55'],[.39,'#15171b']]){
 ctx.strokeStyle=k===.68?gradient(X-radius,Y-radius,X+radius,Y+radius,['#191c22','#ffffff','#414851','#111217','#bfc6d2','#282e36']):c;ctx.lineWidth=edge*k;ctx.stroke()
 }
 ctx.save();ctx.globalAlpha*=.09;ctx.fillStyle=ink;ctx.fill();ctx.restore()
}

 function paint({W,H,S,rest,opt:settings,blend,dt,reduced}){
  opt=settings
  keyAngle=(opt.lightAngle??33)*PI/180
  dpr=c.getTransform().a
  cx=W/2;cy=rest*S;r=60*S*opt.size
  if(!reduced)phase+=dt*opt.orbit
  const t=phase
  bg.fillStyle=opt.light;bg.fillRect(0,0,W,H)
  bg.globalAlpha=burst?Math.round(blend):blend
  bg.fillStyle=opt.night;bg.fillRect(0,0,W,H);bg.globalAlpha=1
  c.clearRect(0,0,W,H)
  const x=(points[8].x-120)*S,y=(points[8].y-rest)*S
  const start=burst,p=start?.progress||0
 if(!start){
  polarity=blend>.5?-1:1
  bearing=atan2(y+r*.38,x)
 }
 field=reduced?0:polarity*(start?cos(p*PI)*(.62+.38*cos(p*T))*(1-smooth((p-.8)*5)):smooth(hypot(x,y)/r))

 // A departing magnetic field sends a damped pulse through the poles.
 const load=smooth(hypot(x,y)/r)
 release=reduced||start?0:min(1,release*exp(-4*dt)+max(0,lastLoad-load)*1.8)
 lastLoad=load
 const rebound=release*sin(9*release)
 field+=polarity*.62*rebound
 let X=cx+x,Y=cy+y+.024*r*sin(t*1.9),R=r,stretch=max(.72,min(1.48,1+.26*y/r-.21*rebound)),link=1
 if(start){
 const ox=cx+start.x,oy=cy+start.y
 if(p<.7){
 X=ox;Y=oy;stretch=max(.72,min(1.48,1+.26*start.y/r))
 // Keep a liquid nucleus visible between the outgoing and returning waves.
 R=r*(1-.78*smooth(p*3.75));link=1-.8*smooth(p*7)
 }else{

 const q=(p-.7)/.3
 R=r*(.22+.78*smooth(q*1.55)+.12*sin((q-.58)*12)*smooth(q*2)*(1-q)*3)
 link=.2+.8*smooth(q*2);Y-=r*.39*sin(PI*q)*(1-q)
 for(let i=0;i<(opt.quality?10:20);i++){
 const u=smooth(q*1.45-.27*sin(i*8)**2)
 const a=i*2.4+polarity*(u*2.2+.24*sin(PI*u)),d=r*(1-u)*(2.4+sin(i*8))
 drop(X+cos(a)*d,Y+sin(a)*d*stretch,r*(.08+.035*cos(i))*(1-u))
 }
 }
 }
 suspension(X,Y,R,stretch,link)
 function satellites(front){
 if(start||reduce.matches)return
 for(let i=0;i<Math.round(opt.stars*.106);i++){
 const a=i*2.4+t*.09+field*.54,d=r*(1.55+.14*sin(t*1.4+i*13)+field*.16*cos(a*3-bearing))
 const depth=sin(t*.87+i*3.7),lift=.5+.5*depth
 if((depth>0)!==front)continue
 const pole=abs(field)*max(0,cos(a-bearing))**4
 const orbit=d*(1-.32*depth*depth)+r*(pole*.44+.32*rebound*cos(3*a))
 const size=r*(.034+.022*cos(i*3))*(.52+lift)*smooth((sin(a)+1)*12)
 const az=a+.38*field*sin(bearing-a)
 drop(X+cos(az)*orbit,Y+sin(az)*orbit*stretch,size*(1+pole*.66))
 }
 }
 satellites(false)
 mass(X,Y,R,stretch,t)
 satellites(true)

  position={x:X,y:Y}
  return position
 }
 paint.track=e=>{
  if(reduce.matches||burst)return
  const b=main.getBoundingClientRect()
  mx=e?e.clientX-b.left:-500;my=e?e.clientY-b.top:-500
  schedule()
 }
 paint.activate=(toggle,old)=>{
  if(burst||document.querySelector('[data-fluid-wave]'))return
  if(!position||reduce.matches)return toggle()
  const b=main.getBoundingClientRect(),X=b.left+position.x,Y=b.top+position.y
  const wave=document.createElement('canvas')
  wave.dataset.fluidWave=''
  wave.setAttribute('aria-hidden','true')
  wave.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:none'
  const w=innerWidth,h=innerHeight,d=min(devicePixelRatio,2)
  wave.width=w*d;wave.height=h*d
  const ink=wave.getContext('2d')
  ink.scale(d,d)
  ;(document.fullscreenElement||document.body).append(wave)
  const begin=performance.now(),duration=opt.duration*1000
  burst={x:position.x-cx,y:position.y-cy,progress:0}
  let applied=false,frame
  function finish(){
   cancelAnimationFrame(frame)
   wave.remove();burst=null;paint.cancel=null
   document.removeEventListener('visibilitychange',finish)
   if(!applied)toggle()
   schedule()
  }
  paint.cancel=finish
  function ripple(now){
   const p=burst.progress=clamp((now-begin)/duration)
   if(p===1||reduce.matches)return finish()
   ink.clearRect(0,0,w,h)
   ink.globalAlpha=1-smooth((p-.7)/.22)
   ctx=ink
   flood(p,X,Y,old,w,h)
   ctx=c
   if(p>=.14&&!applied){applied=true;toggle()}
   schedule()
   frame=requestAnimationFrame(ripple)
  }
  document.addEventListener('visibilitychange',finish)
  frame=requestAnimationFrame(ripple)
 }
 return paint
}
const cordArt={ferrofluid:ferrofluidArt,eclipse:eclipseArt,edison:edisonArt,bioluminescence:bioluminescenceArt,hourglass:hourglassArt,feather:featherArt,lantern:lanternArt,saturn:saturnArt,prism:prismArt}
