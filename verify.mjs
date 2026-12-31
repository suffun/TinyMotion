// Smoke-check every generated module and the player-specific renderer variants.
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const html=readFileSync('index.html','utf8')
const src=readFileSync('src/app.js','utf8')
const factories=html.slice(html.indexOf('const license='),html.indexOf('function titleArt('))
const templates=readFileSync('src/transition-export.js','utf8')
const {effects,sample,posterScene,sculpture,quietStage,moduleCode}=new Function(
 factories+readFileSync('src/lettering.js','utf8')+
 readFileSync('src/sculpture.js','utf8')+readFileSync('src/console.js','utf8')+
 'const document={querySelector:()=>({textContent:""})},position={selectedIndex:0},direction=position,places=["top:20px;right:20px"],picture="",previewId=1,options=()=>({duration:900,intensity:"Medium"}),icon=()=>"";'+templates+
 ';return {effects,sample,posterScene,sculpture,quietStage,moduleCode}')()
assert.equal(effects.length,21)
// The editor, share URL and standalone runtime use the same parameter order.
const controls=readFileSync('src/transition-tools.js','utf8')
const {labels,looks}=new Function(controls.slice(controls.indexOf('const fineLabels'),controls.indexOf('function readFine'))+';return {labels:fineLabels,looks:artLooks}')()
for(const id of ['silk-unfold','peacock-bloom','liquid-glass','sakura-drift','kintsugi','van-gogh','jellyfish-ballet', 'feather-waltz', 'autumn-serenade', 'dandelion-wishes', 'koi-symphony', 'firefly-meadow']){
 const item=effects.find(entry=>entry.id===id)
 assert.equal(labels[id].length,5,id)
 assert.equal(looks[id].length,id==='sakura-drift'?6:3,id)
 for(const material of looks[id].keys()){
  const tuning=[.7,1.05,1.3,.85,1.2,material]
  if(id==='sakura-drift')tuning.push(.7,0,1.3,0,2)
  const custom=moduleCode(item,{duration:item.ms,tuning})
  assert(custom.includes('tuning='+JSON.stringify(tuning)),id)
  new Function(custom)
 }
}
const butterfly=effects.find(item=>item.id==='butterfly-aurora')
assert.equal(butterfly.ms,1650)
const auroraExport=moduleCode(butterfly,{duration:1650})
assert(auroraExport.includes('const flock=Array.from({length:5}'))
new Function(auroraExport)
console.log('Verified the original Butterfly Aurora renderer and timing.')
const voidBloom=effects.find(e=>e.id==='symbiote')
assert.equal(voidBloom.name,'Void Bloom')
const tuning=[50,35,70,10,80,25,40,115,65]
const tunedBloom=moduleCode(voidBloom,{duration:1900,bloom:tuning})
assert(tunedBloom.includes('bloom='+JSON.stringify(tuning)))
assert(tunedBloom.includes('bloom[dark?7:8]'))
new Function(tunedBloom)
console.log('Verified Void Bloom controls in exported code.')
const posters=JSON.parse(html.match(/const posters=(\{[^\n]+\});/)[1])
for(const {id} of effects){
 const bytes=readFileSync('src/posters/'+id+'.webp')
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 assert.equal(posters[id],'data:image/webp;base64,'+bytes.toString('base64'))
}
console.log('Verified embedded gallery images for all effects.')
assert(!effects.some(e=>e.id==='smoke'))
for(const [w,h] of [[360,540],[768,700],[1216,690],[1440,390]]){
 const scene=posterScene(w,h)
 assert(!/NaN|undefined/.test(scene))
 for(const bend of [-1,0,1]){
  const art=sculpture(1200,1200*h/w,1200*h/w>=1000,bend)
  assert(art.includes('<path')&&!/NaN|undefined/.test(art))
 }
}
for(const item of effects){
 assert(!quietStage().includes('<text'))
 // Exercise the copy path with custom timing, a manual origin and a second renderer.
 const layer=item.id==='neural-network'?'pixel-dissolve':'neural-network'
 const mixed=moduleCode(item,{duration:1370,intensity:'Subtle',layer,origin:[.19,.74],
  tuning:[.8,1.2,1],curve:[.22,.76],easing:'custom',blend:.35})
 assert(mixed.includes('origin=[0.19,0.74]') && mixed.includes('curve=[0.22,0.76]'),item.id)
 assert(mixed.includes('overlay=function mount') && mixed.includes('duration=1370'),item.id)
 new Function(mixed)
 const moduleText=moduleCode(item,{duration:item.ms,intensity:'Medium'})
 assert(!moduleText.includes('transitionRuntime('))
 assert(moduleText.includes('render(dark?eased:1-eased)'))
 const mod=await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(moduleText+'\nexport default mount'))
 assert.equal(typeof mod.default,'function')
 for(const mode of ['timeline','rewind','still','copy','hover','hero','demo']){
  const example=sample(item,mode)
  const script=example.split('<script type="module">')[1].split('</script>')[0]
  new Function('return (async()=>{'+script+'})')
  assert.equal(script.includes('window.seekFrame='),['timeline','rewind'].includes(mode))
  assert.equal(script.includes('paintDeck('),mode!=='copy')
  assert.equal(script.includes('reduced.matches ||'),mode!=='still')
  if(mode==='still'){
   assert(!script.includes('frame = requestAnimationFrame(paint)'))
   assert(script.includes('function stillRandom()'))
  }else assert(!script.includes('function stillRandom()'))
  if(mode==='demo'){
   assert(!script.includes('image.decode()'))
   assert(!example.includes('class="seal"'))
   assert(example.includes('class="tmSwitch" role="switch"'))
   assert(example.includes('<main></main>'))
  }
  if(mode==='copy')assert(script.includes("easing='linear'"))
 }
}
console.log('Verified 21 effects × 7 generated templates and 4 poster sizes.')

const cord=readFileSync('examples/pull-cords/Pull-Cord.html','utf8')
assert(html.includes('href="#cord"') && html.includes('id="cord"'))
assert(cord.includes('role="switch"') && cord.includes('prefers-reduced-motion'))
new Function(cord.split('<script>')[1].split('</script>')[0])
console.log('Verified Pull Cord route and standalone script.')

const makeCord=new Function(cordSource+';return values=>cordHTML({...cordDefaults,...values})')()
const custom=makeCord({speed:2,travel:90,glow:'#20fe71',damping:.45})
assert(custom.includes('"speed":2,"travel":90')&&custom.includes('"glow":"#20fe71"')&&custom.includes('"damping":0.45'))
assert.equal(makeCord({}),cord)
new Function(custom.split('<script>')[1].split('</script>')[0])
console.log('Verified customized cord exports and default settings.')

const mercury=readFileSync('examples/pull-cords/Pull-Cord-Mercury.html','utf8')
assert.equal(mercury,new Function(cordSource+';return cordHTML(mercuryDefaults)')())
assert(mercury.includes('"metal":true')&&!cord.includes('"metal":true'))
new Function(mercury.split('<script>')[1].split('</script>')[0])
console.log('Verified Mercury and Ember downloads.')

import {cordSource} from './cord-source.mjs'
const designs=new Function(cordSource+';return {makeFinish,choreography,newCords,scenes,cordHTML,cordPackage,cordDefaults,mercuryDefaults}')()
// Motion Garden renders the butterfly without mounting a pull cord.
{
 const gardenButterfly=new Function('Path2D',cordSource+';return butterflyScene()')(class{ellipse(){}})
 let fills=0
 const c=new Proxy({globalAlpha:1,fill(){fills++},createLinearGradient(){return {addColorStop(){}}}},
  {get:(obj,key)=>obj[key]??(()=>{})})
 gardenButterfly.draw({c,t:2,p:0,accent:'#55ffeb',density:0,dark:true,pull:0,angle:0})
 assert(fills>0,'Motion Garden butterfly should paint without player settings')
 // The same route drives both the travelling sprite and the theme mask.
 c.createRadialGradient=c.createLinearGradient
 for(const [w,h] of [[360,780],[1280,800]]){
  let lastX
  for(let i=0;i<12;i++){
   const x=w-66,y=142,origin={left:0,top:0}
   const args={c,w,h,x,y,p:.48,dark:i%2===0,accent:'#506df3',density:.85,
    origin,home:{x,y},scale:.38,opt:{duration:2.4,variation:i*.49}}
   const route=gardenButterfly.burst(args)
   const [u,v]=route(.48)
   if(i)assert(Math.abs(u-lastX)>.11*w,'Repeated butterfly destination')
   lastX=u
   assert.deepEqual(gardenButterfly.burst({...args,p:.55})(.48),[u,v])
   for(let frame=0;frame<=100;frame++){
    const [a,b]=route(frame/100)
    assert(a>=0&&a<=w&&b>=0&&b<=h,'Flight left the screen')
   }
   assert.deepEqual(route(1).map(Math.round),[x,y],'Butterfly misses the cord')
  }
 }
}
const collection=[...designs.scenes,...designs.newCords]
assert.equal(designs.scenes.length,18)
assert.equal(new Set(collection.map(a=>a.id)).size,26)
// Exercise the same tap previews used by keyboard and pointer activation.
const gestures=new Set()
for(const settings of [...collection.map(item=>item.settings),designs.cordDefaults,designs.mercuryDefaults]){
 const {gesture,tempo}=designs.makeFinish(null,settings)
 const trace=[]
 for(let i=0;i<=40;i++){
  const sample=sign=>{
   let dx,dy
   const angle=gesture(i/40,sign,(x,y)=>{dx=x;dy=y})
   assert([dx,dy,angle].every(Number.isFinite))
   assert(dy>=0&&dy<=1.5)
   return [dx,dy,angle]
  }
  const [x,y,a]=sample(1),[rx,ry,ra]=sample(-1)
  assert(x===-rx&&y===ry&&a===-ra)
  trace.push([x,y,a])
 }
 assert(tempo>0&&tempo<1.5)
 gestures.add(JSON.stringify(trace))
}
assert.equal(gestures.size,28)
console.log('Verified 28 distinct pull gestures in both directions.')
for(const {name,id,settings} of collection){
 const file=readFileSync('examples/pull-cords/Pull-Cord-'+name.replaceAll(' ','-')+'.html','utf8')
 assert.equal(file,designs.cordHTML(settings))
 assert(file.includes('function '+id+(settings.scene?'Scene(':'Art(')))
 assert(html.includes(name))
 new Function(file.split('<script>')[1].split('</script>')[0])
 if(settings.scene){
  assert.equal(file.match(/function \w+Scene\(/g).length,1)
  const variant=designs.cordHTML({...settings,duration:1.23,glow:'#fa17ce'})
  assert(variant.includes('"duration":1.23')&&variant.includes('"glow":"#fa17ce"'))
 }
}
console.log('Verified all 28 cords including 18 cinematic scenes.')

const playbackAPI=/AudioContext|createOscillator|new Audio\(|<audio\b/i
assert.doesNotMatch(html,playbackAPI)
for(const {name,settings} of [...collection,{name:'Ember',settings:designs.cordDefaults},{name:'Mercury',settings:designs.mercuryDefaults}]){
 for(const scale of [0,1,2])for(const format of ['embed','react','demo','vue']){
  const edits={reveal:4,bendIn:.6,top:38,span:168,side:1,gravity:1.35,elasticity:.7,lightAngle:-42,material:3}
  const customized=designs.cordPackage({...settings,scale,...edits},format)
  assert.doesNotMatch(customized,playbackAPI)
  for(const [key,value] of Object.entries(edits))assert(customized.includes('"'+key+'":'+value),name+' '+key+' in '+format)
  assert(!customized.includes('setupBackdrop(')&&!customized.includes('setupTimeline('))
  assert(customized.includes('"scale":'+scale+','),name+' size in '+format)
 }
 const react=readFileSync('packages/react/'+name.replaceAll(' ','')+'.jsx','utf8')
 assert.equal(react,designs.cordPackage(settings,'react'))
 assert(react.includes('instance.destroy()')&&react.includes('onThemeChange'))
 new Function(react.replace(/^import .*$/m,'').replace('export default ',''))
 const embed=designs.cordPackage(settings,'embed')
 new Function(embed.split('<script>')[1].split('</script>')[0])
}
console.log('Verified all React components and floating HTML snippet syntax.')

function contains(shape,x,y){
 let inside=false
 for(let i=0,j=shape.length-1;i<shape.length;j=i++){
  const [a,b]=shape[i],[c,d]=shape[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside
 }
 return inside
}
const ids=[...collection.map(item=>item.id),'mercury','ember']
const seen=new Set()
for(const id of ids){
 let holes=0,start=0
 for(const [w,h] of [[360,780],[1440,850],[850,670]])for(const reverse of [false,true]){
 const z=designs.choreography(id,w,h,w*(reverse?.5:.93),h*.19,reverse,{glow:'#fff'})
 if(/NaN|Infinity/.test(z.css))throw Error(id)
 if(w===1440&&!reverse)seen.add(z.css)
 const topology=z.frames[0].map(points=>points.length)
 for(const frame of z.frames)assert.deepEqual(frame.map(points=>points.length),topology,id+' interpolation')
 for(let j=0;j<=20;j++)for(let i=0;i<=20;i++){
  const x=.25+(w-.5)*i/20,y=.25+(h-.5)*j/20
  if(!z.frames.at(-1).some(s=>contains(s,x,y)))holes++
  if(z.frames[0].some(s=>contains(s,x,y)))start++
 }
 }
 assert.equal(holes,0,id+' must reach all corners')
 assert.equal(start,0,id+' must start clear')
}
// Opposite winding punched holes through the new theme on a crossing flight.
for(const reverse of [false,true]){
 const flight=t=>[640+400*Math.sin(12*t),360+230*Math.sin(24*t)]
 const result=designs.choreography('butterfly',1280,800,640,160,reverse,{flight,glow:'#ffffff'})
 for(const frame of result.frames)for(const row of frame){
  const twiceArea=row.reduce((sum,[x,y],i)=>{
   const [a,b]=row[(i+1)%row.length]
   return sum+x*b-a*y
  },0)
  assert(twiceArea>=-1e-5,'Butterfly trail must keep consistent winding')
 }
}
assert.equal(seen.size,ids.length)
console.log('Verified 28 unique reveal paths at 3 viewport sizes in both directions.')
const revealNames=designs.choreography(null)
assert.deepEqual(revealNames.filter(Boolean).sort(),[...ids].sort())
for(const id of ids){
 const reveal=revealNames.indexOf(id)
 for(const reverse of [true,false]){
  const mix=designs.choreography('butterfly',360,760,90,145,reverse,{...designs.cordDefaults,reveal,bendIn:.65,bendOut:.35})
  assert.equal(mix.id,id)
  assert(!/NaN|Infinity/.test(mix.css))
  assert(mix.frames.at(-1).some(row=>contains(row,359,759)))
 }
}
console.log('Verified Atelier reveal mapping in both directions.')
for(const format of ['react','vue','embed']){
 const anchored=designs.cordPackage({...collection[0].settings,anchorX:72.4,anchorY:32},format)
 assert(anchored.includes('translate(-72.4%,-32%)'))
 assert(!anchored.includes('function drawBlackHole('))
 assert(!anchored.includes('imageForTheme'))
}
console.log('Verified floating placement and removal of unrelated renderers.')
const {mixRecipes,recipeValues}=new Function(cordSource+';return {mixRecipes,recipeValues}')()
for(const recipe of mixRecipes){
 const item=collection.find(p=>p.id===recipe[1])
 const settings={...item.settings,...recipeValues(recipe)}
 for(const format of ['demo','embed','react','vue']){
  const out=designs.cordPackage(settings,format)
  assert(out.includes('function mixPaint('))
  if(format==='embed'||format==='demo')new Function(out.split('<script>')[1].split('</script>')[0])
  if(format==='react')new Function(out.replace(/^import .*$/m,'').replace('export default ',''))
 }
 for(const reverse of [false,true]){
  const fx=designs.choreography(item.id,390,844,193,114,reverse,settings)
  assert.equal(fx.id,designs.choreography(null)[settings.reveal])
 }
}
assert(!designs.cordPackage(collection[0].settings,'react').includes('function mixPaint('))
console.log('Verified eight Motion Mixer recipes in both directions and all export formats.')

// Exercise edge paint as well as the mask geometry, including the no-pattern option.
{
 const render=new Function('Path2D',cordSource+';return choreography')(class{moveTo(){} lineTo(){} closePath(){}})
 const base=collection.find(item=>item.id==='nimbu').settings
 const custom={expression:2,lemon:'#fedc38',upperChilli:'#008543',lowerChilli:'#ff4b32',wind:1.4,rangoli:3,material:2}
 for(const format of ['embed','react','vue','demo']){
  const source=designs.cordPackage({...base,...custom},format)
  for(const [key,value] of Object.entries(custom))assert(source.includes('"'+key+'":'+JSON.stringify(value)))
 }
 for(const reverse of [false,true])for(const rangoli of [0,1,2,3])for(const variation of [0,1,2,3,4,5]){
  let petals=0,depth=0
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
   bezierCurveTo(){petals++},save(){depth++},restore(){depth--}
  },{get:(target,key)=>target[key]??(()=>{})})
  const floral=render('nimbu',360,740,180,120,reverse,{...base,rangoli,variation})
  for(const time of [.08,.26,.5,.77,.97])floral.paint(ctx,time)
  for(let i=1;i<floral.frames.length;i++){
   const before=floral.frames[i-1][0]
   floral.frames[i][0].forEach(([x,y],j)=>{
    assert(Math.hypot(x-180,y-120)>=Math.hypot(before[j][0]-180,before[j][1]-120),'Nimbu reveal reversed')
   })
  }
  assert.equal(depth,0)
  assert.equal(petals>0,rangoli>0)
 }
}
// Every accent should draw inside its active interval and leave the canvas state intact.
const mixPaint=new Function(cordSource+';return mixPaint')()
for(let mode=1;mode<=13;mode++)for(const reverse of [true,false]){
 let depth=0,marks=0
 const context=new Proxy({globalAlpha:1},{
  get(_,key){if(key in _)return _[key]
   return (...args)=>{
    if(key==='save')depth++
    if(key==='restore')depth--
    if(key==='createLinearGradient')return {addColorStop(){}}
    if(key==='fill'||key==='stroke')marks++
    for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg))
   }
  },
  set(_,key,value){
   if(key==="globalAlpha"){assert(value>=0&&value<=1);_[key]=value}
   return true
  }
 })
 const settings={...designs.cordDefaults,aFx:mode,aIn:15,aOut:85}
 const sample=t=>mixPaint(context,t,settings,360,760,180,100,reverse)
 sample(.1);sample(.92);assert.equal(marks,0)
 sample(.46);assert(mode===10?marks===0:marks>0);assert.equal(depth,0)
}
console.log('Verified timing and canvas state for all twelve mixer accents and the retired ID.')
const styles=new Function(cordSource+';return dnaProfiles')()
assert.equal(styles.length,6)
for(const {values} of styles){
 for(const [key,value] of Object.entries(values)){
  assert(key in designs.cordDefaults)
  assert(Number.isFinite(value))
 }
 const snippet=designs.cordPackage({...collection[0].settings,...values},'embed','#theme-toggle')
 assert(snippet.includes('"metalness":'+values.metalness))
 new Function(snippet.split('<script>')[1].split('</script>')[0])
}
console.log('Verified six Motion DNA embeds with button integration.')
