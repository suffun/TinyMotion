// Finish recipes are embedded with the player so an export has the same response as the editor.
function makeFinish(c,settings){
 // Material, latch, spring response, damping, lateral freedom and torsion.
 const designs={
  nimbu:['Brass','Release',.86,.84,1.18,.93],
  mirror:['Brass','Slide',1.14,1.15,.68,.4],
  portal:['Neon','Wrap',1.16,.85,1.12,1.45],
  storm:['Steel','Tug',1.75,.86,.75,.5],
  dragon:['Rope','Release',.84,.97,1.12,.81],
  water:['Elastic','Release',.68,.74,.88,.55],
  eye:['Brass','Tug',1.48,1.27,.51,.36],
  galaxy:['Silk','Wrap',.74,.92,1.24,1.3],
  spider:['Steel','Pull',1.24,.85,.61,.48],
  frost:['Steel','Tug',1.51,.81,.76,.8],
  magnetic:['Steel','Slide',1.8,.8,.96,.64],
  butterfly:['Silk','Release',.72,.92,1.32,.97],
  glitch:['Neon','Slide',2,.91,.9,.6],
  bubble:['Elastic','Tug',.64,.72,1.2,.75],
  gravity:['Brass','Pull',.76,.81,.76,.69],
  candle:['Brass','Release',1.15,1.26,.76,.42],
  dna:['Neon','Wrap',.84,.86,.85,1.22],
  whale:['Rope','Slide',.61,1.03,1.3,.92],
  ferrofluid:['Steel','Release',1.32,.9,.7,.4],
  eclipse:['Silk','Slide',.94,1.11,.95,.6],
  edison:['Brass','Tug',.94,.72,.87,.69],
  bioluminescence:['Neon','Release',.62,.84,1.13,.81],
  hourglass:['Brass','Wrap',1.15,.95,.95,1.42],
  feather:['Silk','Slide',.61,.8,1.48,1.2],
  lantern:['Rope','Pull',.81,.92,1.02,.72],
  saturn:['Silk','Wrap',.74,.91,1.19,1.12],
  mercury:['Elastic','Pull',.62,.71,.85,.71],
  ember:['Neon','Tug',1.56,1.02,.62,.78]
 }
 const id=settings.art||(settings.metal?'mercury':'ember')
 const [original,latch,stiffness,loss,sway,twist]=designs[id]
 // Time scale, starting curve, catch point, lateral reach, and backswing.
 // Values describe a gesture, independent of the user's spring and speed.
 const [tempo,lean,catchAt,reach,arc]={
  nimbu:[1.07,.87,.81,16,-.68],mirror:[1.08,1.25,.91,62,.46],portal:[.94,.84,.97,54,1],
  storm:[.88,.62,.8,9,-.38],dragon:[1.07,1.24,.82,22,.8],
  water:[.99,.84,.75,7,-.46],eye:[.82,1.34,.85,2,.12],
  galaxy:[1.12,.94,.97,60,.82],spider:[.94,1.41,.94,13,-1.2],
  frost:[1.03,1.62,.88,7,.59],magnetic:[.86,1.39,.76,73,-.36],
  butterfly:[1,.94,.78,13,1],glitch:[.74,1.38,.81,66,.25],
  bubble:[1.19,.77,.88,19,.87],gravity:[1.18,1.54,.95,5,.35],
  candle:[1.06,.91,.86,6,-.36],dna:[1,.99,.99,39,1.12],
  whale:[1.24,.87,.97,80,1.1],ferrofluid:[1.02,1.43,.84,4,.75],
  eclipse:[1.16,1.08,.96,69,.66],edison:[1.04,.85,.71,5,-.44],
  bioluminescence:[1.17,.8,.88,17,-.72],hourglass:[1.04,1.24,.92,48,.74],
  feather:[1.19,.75,.91,72,-.66],lantern:[1.11,1.34,.88,17,.72],
  saturn:[1.08,.91,.95,64,.48],
  mercury:[1.05,1.24,.83,8,.42],ember:[.92,.73,.82,14,1.27]
 }[id]
 function gesture(t,sign,steer){
  const u=Math.min(1,t/catchAt)**lean
  const k=u*u*u*(10+u*(6*u-15)),s=Math.sin(Math.PI*k)
  const drift=sign*reach*s*(1+arc*Math.cos(Math.PI*k))
  if(latch==='Wrap'){
   const theta=2*Math.PI*k
   steer(sign*reach*Math.sin(theta),.51*arc*(1-Math.cos(theta))+.23*k)
   return sign*k*.52*twist
  }
  if(latch==='Slide')steer(sign*reach*k+drift*.16,.6*k+(.34+arc*.2)*s)
  else if(latch==='Tug')steer(drift,Math.sqrt(k))
  else steer(drift,latch==='Release'?Math.min(1,k*1.18):k)
  return sign*.12*s*arc*twist
 }
 const material=[original,'Silk','Rope','Brass','Steel','Neon','Elastic'][settings.material]||original
 const weight={Steel:1.18,Brass:1.14,Elastic:.81,Silk:.9,Rope:1,Neon:.95}
 const gestures={
  ferrofluid:'Pull the spikes down and release',bioluminescence:'Stretch the bell down and release',
  mercury:'Draw the drop down',ember:'Tug the disk down',
  eclipse:'Slide the moon sideways',edison:'Give the bulb a short tug',
  hourglass:'Circle to flip the glass',feather:'Sweep the feather sideways',
  nimbu:'Pull the lemon down and release',lantern:'Pull the lantern down',saturn:'Trace a circle around Saturn'
 }
 const verb=gestures[id]||{Pull:'Pull down',Tug:'Give it a short tug',Slide:'Slide sideways',Wrap:'Drag in a circle',Release:'Stretch and release'}[latch]
 function strand(path,S,opt,dark,t,tension){
  c.save()
  const u=Math.max(.62,S),w=u*opt.width/Math.sqrt(1+tension*(material==="Elastic"?.48:.09))
  c.lineCap='round';c.lineJoin='round'
  const stroke=(width,color,dash=[])=>{
   c.strokeStyle=color;c.lineWidth=width*w;c.setLineDash(dash.map(n=>n*u));c.stroke(path)
  }
  // Leave the hand-drawn links, beads and braids visible under moving glints.
  if(id==='nimbu'&&['Brass','Steel','Silk','Rope'].includes(material)){
   const gold=material==='Brass'
   if(gold||material==='Steel'){
    const edge=gold?'#704018':'#435161',mid=gold?(settings.material?'#c99356':'#e4ae55'):'#adbfce'
    const shine=gold?'#fff1aa':'#f9ffff'
    stroke(1.4,edge)
    for(const phase of [0,5]){
     c.lineDashOffset=u*phase
     const width=phase?2.4:4.6
     stroke(width,edge,[3,7]);stroke(width-.95,mid,[3,7])
     if(!phase)stroke(1.25,dark?'#35211a':'#805126',[2,8])
     c.lineDashOffset+=.7*u
     stroke(1.2,shine,[.5,9.5])
    }
    c.lineDashOffset=-u*(t*9+24*tension)
    stroke(1.75,'#ffffffcc',[2,39])
   }else{
    const red=material==='Rope'
    stroke(4,red?'#860c10':'#947348')
    stroke(3,red?'#e6321e':'#f6e5be')
    stroke(2.3,red?'#ffae36':'#c6aa7e',[1,4])
    stroke(.85,red?'#ffd47e':'#fff8da',[2,3])
   }
  }else if(id==='butterfly'&&(material==='Silk'||material==='Neon')){
   const neon=material==='Neon'
   if(neon){
    c.shadowColor=opt.glow;c.shadowBlur=u*(2+3*tension)
    stroke(2.9,opt.glow);c.shadowBlur=0
   }
   stroke(neon?1.95:2.3,dark?'#909cb7':'#65738f')
   stroke(1.23,dark?'#e0e7fa':'#c7d2e5')
   c.lineDashOffset=-u*(t*14+38*tension)
   stroke(.86,'#ffffff',[8,27])
   stroke(.56,'#ffffffaa',[1,3])
  }else if(gestures[id]&&!opt.scene&&!opt.material){
   const reverse=id==='lantern'||id==='mercury'||id==='feather'
   const spacing=latch==='Tug'?28:latch==='Wrap'?43:58
   c.lineDashOffset=(reverse?1:-1)*(t*19*opt.orbit+tension*spacing*.84)*u
   c.globalAlpha=.38+.6*tension
   stroke(1.65,opt.glow,[5+6*tension,spacing-5-6*tension])
   stroke(.92,'#fffff5',[2,spacing-2])
  }else if(material==='Steel'||material==='Brass'){
   const brass=material==='Brass'
   stroke(1.25,brass?'#725034':'#535969')
   stroke(3.7,brass?'#714624':'#363a4b',[2.8,4.6])
   stroke(2.65,brass?'#dca66a':'#aab8cb',[2.3,5.1])
   stroke(1.35,brass?'#fff1bd':'#f3faff',[.8,6.6])
   c.lineDashOffset=(-4.9+.6*Math.sin(t))*u
   stroke(.95,brass?'#fce2a5':'#ddeafa',[1.3,6.1])
  }else if(material==='Neon'){
   c.shadowColor=opt.glow;c.shadowBlur=(4+tension*6)*u
   stroke(3.2,dark?opt.glow:opt.glow+'c0')
   c.shadowBlur=0;stroke(1.1,dark?'#f6ffff':'#36365299')
   c.lineDashOffset=-t*24*u;stroke(1.6,'#ffffffcc',[5,47])
  }else if(material==='Rope'){
   stroke(4.2,'#553824');stroke(3.3,'#bb8950')
   stroke(3.1,'#785136',[.7,3.8])
   c.lineDashOffset=-u*1.65
   stroke(2,'#ffdc98',[.58,3.92])
  }else if(material==='Elastic'){
   const width=4.7/Math.sqrt(1+tension*.88)
   stroke(width,dark?'#c7dcf7':'#30445f');stroke(width*.76,opt.glow)
   stroke(width*.32,'#ffffffad')
  }else{
   stroke(2.55,dark?'#b6adc9':'#545066');stroke(1.65,opt.glow)
   stroke(.83,'#fff9edcc')
  }
  c.restore()
 }
 const recipes={
  mercury:[1.22,.34,.08],ember:[.89,.19,.06],fluid:[1.22,.17,.07],jelly:[.78,.11,.03],
  metal:[1.22,.28,1],glass:[.93,.24,.6],mineral:[1.14,.31,.83],
  silk:[.73,.105,.15],vapor:[.78,.06,.04],light:[.89,.13,.33],enamel:[1,.17,.56]
 }
 const kinds={
  nimbu:'silk',storm:'vapor',dragon:'enamel',water:'glass',eye:'metal',galaxy:'glass',spider:'metal',frost:'mineral',magnetic:'metal',
  butterfly:'glass',glitch:'enamel',bubble:'glass',gravity:'metal',candle:'silk',dna:'glass',whale:'enamel',
  mirror:'metal',portal:'light',ferrofluid:'fluid',eclipse:'light',edison:'glass',bioluminescence:'jelly',ember:'ember',mercury:'mercury',
  hourglass:'glass',feather:'silk',lantern:'silk',saturn:'mineral'
 }
 const kind=kinds[id]||(settings.metal?'metal':'light')
 const [mass,strength,grain]=recipes[kind]
 let pattern
 function texture(){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=96
  const pen=sheet.getContext('2d'),im=pen.createImageData(96,96)
  let seed=19
  for(let j=0;j<96;j++)for(let i=0;i<96;i++){
   seed=seed*16807%2147483647
   const index=4*(j*96+i),v=seed/2147483647
   const fiber=kind==='metal'?Math.sin(j*3.14/2)*.38:kind==='silk'?Math.cos((i+j)*Math.PI/3)*.32:0
   im.data[index]=im.data[index+1]=im.data[index+2]=v+fiber>.5?255:0
   im.data[index+3]=grain*(settings.roughness??1)*24*Math.abs(v-.5)
  }
  pen.putImageData(im,0,0)
  return c.createPattern(sheet,'repeat')
 }
 function polish({x,y},scale,angle,t,pull,light){
  c.save()
  c.globalCompositeOperation='source-atop'
  c.translate(x,y);c.scale(scale,scale)
  const phase=angle*85+Math.sin(t*.81)*42+pull*21
  if(grain>.1){
   pattern ||= texture()
   c.fillStyle=pattern;c.fillRect(-112,-108,224,216)
  }
  const az=(settings.lightAngle??33)*Math.PI/180
  const dx=Math.cos(az),dy=Math.sin(az)
  const g=c.createLinearGradient((phase-126)*dx,(phase-126)*dy,(phase+126)*dx,(phase+126)*dy)
  if(id==='butterfly'){
   // A broad reflection follows the whole wing without a horizontal chrome stripe.
   const silk=c.createLinearGradient(-100*dx,-100*dy,100*dx,100*dy)
   const center=.5+phase*.002
   silk.addColorStop(0,'#ffffff00')
   silk.addColorStop(Math.max(.01,center-.28),'#fff5da00')
   silk.addColorStop(center,material==='Brass'?'#ffe7a8aa':'#e8eaff99')
   silk.addColorStop(Math.min(.99,center+.28),'#ffffff00')
   silk.addColorStop(1,'#ffffff00')
   c.globalAlpha=Math.min(.62,light*(.07+.12*(settings.metalness??0)))
   c.fillStyle=silk;c.fillRect(-128,-128,256,256)
   c.restore();return
  }
  if(kind==='mercury'||kind==='fluid'){
   // Narrow studio strip and a dark horizon on polished liquid.
   g.addColorStop(0,'#b9dfff00');g.addColorStop(.27,'#cfeaff28')
   g.addColorStop(.32,'#f8ffffed');g.addColorStop(.345,'#c0daff55')
   g.addColorStop(.44,'#17203400');g.addColorStop(.61,'#060919ad')
   g.addColorStop(.69,'#99caff50');g.addColorStop(1,'#aacfff00')
  }else if(kind==='ember'||kind==='jelly'){
   const fire=kind==='ember'
   g.addColorStop(0,'#ffffff00');g.addColorStop(.29,fire?'#ff723688':'#6961ff88')
   g.addColorStop(.39,fire?'#ffebb0cc':'#aeffffde')
   g.addColorStop(.48,'#ffffff00');g.addColorStop(.67,fire?'#ff471550':'#61eaff60')
   g.addColorStop(1,'#ffffff00')
  }else{
  g.addColorStop(0,'#fff9dc00');g.addColorStop(.22,'#fffded80')
  g.addColorStop(.27,'#ffffff08')
  g.addColorStop(.35,kind==='glass'?'#fffaffcc':'#ffffff38')
  g.addColorStop(.43,'#ffffff00');g.addColorStop(.84,'#13133499');g.addColorStop(1,'#13133400')
  }
  c.globalAlpha=Math.min(1,strength*light*(1.55-.55*(settings.roughness??1)));c.fillStyle=g;c.fillRect(-112,-108,224,216)
  if(settings.metalness){
   c.save()
   c.rotate(.26*Math.sin((settings.lightAngle??33)*Math.PI/180)+angle*.6)
   const y=phase*.31
   const band=c.createLinearGradient(0,y-60,0,y+60)
   for(const [at,color] of [[0,'#d9efff00'],[.32,'#b6ddff60'],[.465,'#ffffffdf'],[.5,'#25304eae'],[.64,'#08102755'],[1,'#e7c29300']])band.addColorStop(at,color)
   c.globalAlpha=Math.min(.86,settings.metalness*light*.72)
   c.fillStyle=band;c.fillRect(-130,-130,260,260);c.restore()
  }
  if(kind==='mineral'||kind==='glass'){
   // Cool grazing reflections sit on the lit edge, warm reflections on the reverse face.
   const rim=c.createRadialGradient(0,0,15,0,0,82)
   rim.addColorStop(0,'#acdfff00');rim.addColorStop(.72,'#acf2ff30')
   rim.addColorStop(.92,'#baf4ff92');rim.addColorStop(1,'#fffbed00')
   c.fillStyle=rim;c.fillRect(-85,-85,170,170)
  }
  c.restore()
 }
 // Lateral compliance, wave retention and release recoil, integrated at 120 Hz.
 const [flex,retention,rebound]={
  Silk:[1.45,.855,1.15],Steel:[.52,.73,2.4],Brass:[.62,.78,1.85],
  Rope:[.86,.765,1.6],Elastic:[1.18,.89,3.65],Neon:[1,.82,2.75]
 }[material]
 // Resting impulse follows each handle's gesture and suspension material.
 const idleBeat={
  nimbu:[3.4,.095,-.09],mirror:[5.8,.052,.01],portal:[4,.09,-.04],storm:[3.6,.08,.06],dragon:[3.1,.075,-.13],
  water:[3.7,.052,.16],eye:[4.4,.03,0],galaxy:[4.1,.085,-.04],spider:[5.2,.04,.12],
  frost:[5,.024,.03],magnetic:[4.7,.07,-.08],butterfly:[2.6,.135,-.18],glitch:[6,.03,.04],
  bubble:[2.9,.115,-.2],gravity:[5,.05,-.17],candle:[4.3,.066,.01],dna:[3.6,.077,-.06],
  whale:[3.2,.13,-.12],ferrofluid:[4.1,.045,-.09],eclipse:[6.8,.033,0],edison:[7,.03,.014],
  bioluminescence:[2.8,.075,-.16],hourglass:[6.5,.026,.03],feather:[2.5,.18,-.09],
  lantern:[4.2,.1,-.01],saturn:[5.4,.057,0],mercury:[4.8,.049,.12],ember:[3.8,.07,-.04]
 }[id]
 const label=id==='nimbu'?['Gold','Cotton','Sacred red thread','Brass','Silver'][settings.material]:null
 return {idleBeat,gesture,tempo,flex,retention,rebound,mass:mass*(weight[material]||1),polish,material:label||material,latch,stiffness,loss,sway,twist,verb,strand}
}
