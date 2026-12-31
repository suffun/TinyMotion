// One history entry per committed edit. Playback alone never adds a step.
const editPast=[],editFuture=[]
let editCheckpoint=''
function saveEdit(){
 const hash=studioHash()
 if(editCheckpoint&&hash!==editCheckpoint){
  editPast.push(editCheckpoint)
  if(editPast.length>50)editPast.shift()
  editFuture.length=0
  editCheckpoint=hash
  replaceRoute(hash)
  pageIdentity("studio",current.id)
 }
 $('#undoEdit').disabled=!editPast.length
 $('#redoEdit').disabled=!editFuture.length
}
function recallEdit(from,to){
 if(!from.length)return
 to.push(editCheckpoint)
 editCheckpoint=from.pop()
 const [path,query]=editCheckpoint.split('?')
 current=effects.find(item=>item.id===path.split('/')[1])
 effect.value=current.id
 if(chosen!==current)bind(current)
 restoreEdit(query)
 replaceRoute(editCheckpoint)
 pageIdentity("studio",current.id)
 update($('#editToggle').hidden)
}
$('#undoEdit').onclick=()=>recallEdit(editPast,editFuture)
$('#redoEdit').onclick=()=>recallEdit(editFuture,editPast)
document.addEventListener('keydown',e=>{
 if($('#studio').hidden||e.defaultPrevented||document.querySelector('dialog[open]')||e.target.matches('input,textarea,[contenteditable]'))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault()
  $(e.shiftKey?'#redoEdit':'#undoEdit').click()
 }
})
const bloomLooks={
 'Void Bloom':[62,72,54,46,64,58,70,100,100],
 Obsidian:[92,32,34,12,100,25,52,78,90],
 Parasite:[32,94,95,96,52,94,96,126,135],
 Silhouette:[44,48,14,8,5,23,25,82,80]
}
const bloomDefaults=bloomLooks['Void Bloom']
const bloomInputs=['Viscosity','Elasticity','Tendril density','Branching','Reflectivity','Organic movement','Page attraction','Spread speed','Retraction speed'].map((name,i)=>{
 const label=document.createElement('label')
 const id='bloom'+i
 label.htmlFor=id
 label.innerHTML=name+' <output for="'+id+'"></output><input type="range" id="'+id+'" min="'+(i<7?0:50)+'" max="'+(i<7?100:160)+'" value="'+bloomDefaults[i]+'">'
 $('#bloomSliders').append(label)
 const input=label.querySelector('input')
 input.setAttribute('aria-label',name)
 input.oninput=syncSettings
 input.onchange=()=>{
  if(i>=7)direction.selectedIndex=i-7
  replay()
 }
 return input
})
function bloomValues(){return bloomInputs.map(input=>Number(input.value))}
function loadBloom(values){
 bloomInputs.forEach((input,i)=>input.value=Number.isFinite(values[i])?values[i]:bloomDefaults[i])
}
for(const [name,values] of Object.entries(bloomLooks)){
 const button=document.createElement('button')
 button.textContent=name
 button.onclick=()=>{loadBloom(values);replay()}
 $('#bloomPresets').append(button)
}
function syncBloom(){
 const available=current.id==='symbiote'
 $('#bloomTab').hidden=!available
 if(!available){
  if(!$('#editBloom').hidden)editTabs[0].click()
  return
 }
 const values=bloomValues()
 for(const button of $('#bloomPresets').children){
  button.setAttribute('aria-pressed',bloomLooks[button.textContent].every((v,i)=>values[i]===v))
 }
 bloomInputs.forEach((input,i)=>{
  const text=i<7?values[i]+'%':(values[i]/100).toFixed(2)+'×'
  input.previousElementSibling.textContent=text
  input.setAttribute('aria-valuetext',text)
  input.style.setProperty('--fill',100*(values[i]-input.min)/(input.max-input.min)+'%')
 })
}
function playbackMs(){
 const scale=current.id==='symbiote'?bloomValues()[7+direction.selectedIndex]/100:1
 return Math.round(options().duration/scale)
}
let advancedMode=false
function setStudioMode(advanced){
 advancedMode=advanced
 $('#studio').classList.toggle('simpleMode',!advanced)
 all('.studioMode button').forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===advanced)))
 if(!advanced&&!$('#editBloom').hidden)editTabs[0].click()
 try{localStorage.setItem('tm-advanced',String(advanced))}catch{}
}
const editTabs=all('.editTabs button')
for(const tab of editTabs)tab.onclick=()=>{
 for(const other of editTabs){
  other.setAttribute('aria-pressed',other===tab)
  document.getElementById(other.getAttribute('aria-controls')).hidden=other!==tab
 }
}
all('.quickSet button').forEach((button,i)=>{
 button.onclick=()=>{
  duration.value=current.ms
  speed.selectedIndex=[0,1,2][i]
  intensity.selectedIndex=i
  easing.selectedIndex=[3,0,2][i]
  replay()
 }
})
for(const [name,a,b] of [
 ['Iris','#3956ed','#a05af0'],['Lagoon','#036985','#42dfc1'],
 ['Sunset','#fc9240','#e53968'],['Petal','#eb75bb','#773478'],
 ['Forest','#23694a','#b5dc67'],['Silver','#2c3545','#d5e1ef']
]){
 const button=document.createElement('button')
 button.title=name
 button.setAttribute('aria-label',name+' palette')
 button.innerHTML='<i style="background:'+a+'"></i><i style="background:'+b+'"></i>'
 button.onclick=()=>{start.value=a;end.value=b;if(!+tint.value)tint.value=65;replay()}
 $('#colorPairs').append(button)
}
for(const [hex,picker] of [[$('#hexA'),start],[$('#hexB'),end]]){
 hex.onchange=()=>{
  const raw=hex.value.trim().replace(/^#/,'')
  if(!/^[0-9a-f]{6}$/i.test(raw)){
   hex.value=picker.value.toUpperCase()
   notice('Use six hexadecimal digits')
   return
  }
  picker.value='#'+raw
  if(!+tint.value)tint.value=55
  replay()
 }
 hex.onkeydown=e=>{if(e.key==='Enter')hex.blur()}
}
$('#flipColors').onclick=()=>{
 const a=start.value
 start.value=end.value;end.value=a
 if(!+tint.value)tint.value=55
 replay()
}
switchSize.oninput=()=>{
 syncSettings()
 const opts=options()
 preview.contentWindow.postMessage({kind:'tm-button',size:opts.buttonSize,radius:opts.radius},'*')
}
switchSize.onchange=switchShape.onchange=position.onchange=()=>update(false)

const layerChoice = $('#overlayEffect')
const strength = $('#mixStrength')
const revealPoint = $('#revealPoint')
const detailDensity=$('#detailDensity')
const early = $('#early'), late = $('#late')
for (const item of effects) {
  if (['neural-network','pixel-dissolve','butterfly-aurora'].includes(item.id))
    layerChoice.add(new Option(item.name,item.id))
}
function composition(){
  return {
    tuning:readFine(),layer: layerChoice.value, particleScale: detailDensity.value/100,
    blend: Number(strength.value)/100,
    origin: revealPoint.selectedIndex===6?[originX.value/100,originY.value/100]:positions[revealPoint.selectedIndex-1] || null,
    curve: [early.value/100,late.value/100]
  }
}
function restoreComposition(params){
  renderFine(params.get("fine"))
  layerChoice.value=params.get('layer') || ''
  if(layerChoice.selectedIndex<0 || layerChoice.value===current.id) layerChoice.selectedIndex=0
  detailDensity.value=params.get('detail')??100
  strength.value=params.get('mix') ?? 50
  early.value=params.get('c1') ?? 0
  late.value=params.get('c2') ?? 100
  originX.value=params.get("x")??50
  originY.value=params.get("y")??50
  revealPoint.selectedIndex=Math.min(6,Math.max(0,parseInt(params.get('from'),10)||0))
  $('#composer').open=Boolean(layerChoice.value || revealPoint.selectedIndex)
}
function displayComposition(){
  drawCurve()
  $("#originControls").hidden=revealPoint.selectedIndex!==6
  for(const option of layerChoice.options) option.disabled=option.value===current.id
  $('#mixAmount').hidden=!layerChoice.value
  $('#mixValue').textContent=strength.value+'%'
  $('#curvePanel').hidden=easing.value!=='custom'
  $('#detailLabel').hidden=['liquid-metal','symbiote'].includes(current.id)&&!layerChoice.value
  $('#densityValue').textContent=detailDensity.value+'%'
  for(const slider of [originX,originY,detailDensity,strength,early,late])
    slider.style.setProperty('--fill',100*(slider.value-slider.min)/(slider.max-slider.min)+'%')
  if(easing.value==='custom')
    easeGraph.innerHTML='<path d="M2 20 C17 '+(20-early.value*.18)+' 31 '+(20-late.value*.18)+' 46 2"/>'
}
for(const control of [layerChoice,detailDensity,strength,revealPoint,early,late]){
  control.onchange=replay
  if(control.type==='range') control.oninput=displayComposition
}

const inspectFrame=$('#inspectFrame')
function showFrameValue(){
  $('#framePercent').textContent=inspectFrame.value+'%'
  inspectFrame.style.setProperty('--fill',inspectFrame.value+'%')
}
inspectFrame.oninput=()=>{
  showFrameValue()
  preview.contentWindow.postMessage({kind:'tm-inspect',fraction:inspectFrame.value/100},'*')
}

// Numeric values are shared by the live preview, URL presets and exports.
const fineLabels = {
  'silk-unfold': ['Fabric width','Fold density','Silk sheen','Wind','Gravity'],
  'peacock-bloom': ['Feather count','Fan rotation','Iridescence','Plume bend','Opening delay'],
  'liquid-glass': ['Lens thickness','Refraction','Highlight speed','Surface tension','Droplet size'],
  'sakura-drift': ['Blossom size','Breeze','Petal rotation','Fall speed','Focus depth'],
  kintsugi: ['Fragment count','Gold thickness','Gold dust spread','Fracture detail','Gold flow'],
  'jellyfish-ballet': ['Bell size', 'Jellyfish count', 'Pulse speed', 'Tentacle length', 'Luminescence'],
  'feather-waltz': ['Feather size', 'Feather count', 'Breeze', 'Roll', 'Drift spread'],
  'autumn-serenade': ['Leaf size', 'Leaf count', 'Gust', 'Tumble', 'Sunlight'],
  'dandelion-wishes': ['Seed size', 'Seed count', 'Lift speed', 'Turbulence', 'Updraft'],
  'koi-symphony': ['Koi size', 'Orbit speed', 'Tail beat', 'Orbit radius', 'Ripples'],
  'firefly-meadow': ['Firefly count', 'Light radius', 'Flight speed', 'Swarm spread', 'Grass height'],
  'van-gogh': ['Brush size','Swirl radius','Stroke length','Paint relief','Starlight'],
  'neural-network': ['Connectivity','Pulse speed','Pulse size'],
  eclipse: ['Sun size','Corona strength','Orbital speed'],
  'liquid-metal': ['Viscosity','Reflection width','Turbulence'],
  'black-hole': ['Core size','Lens distortion','Orbital speed'],
  'glass-shatter': ['Refraction','Tumble','Gravity'],
  'ink-bleed': ['Flow speed','Branching','Absorption time'],
  'pixel-dissolve': ['Horizontal drift','Vertical drift','Depth']
}
// Slot six is optional, so existing five-slider links keep their original look.
const artLooks={
 'silk-unfold':[['Midnight Satin','#192269'],['Champagne Silk','#eac58c'],['Burgundy Velvet','#7e183b']],
 'peacock-bloom':[['Mor Pankh','#047e71'],['Chandni','#e1edf5'],['Raj Mahal','#33396f']],
 'liquid-glass':[['Crystal','#c9def9'],['Ocean Pearl','#1bb2bc'],['Iridescent','#bb93fa']],
 'sakura-drift':[['Spring Morning','#ffb3c4'],['Moonlit Sakura','#ab90ee'],['Autumn Breeze','#dd6522'],['Winter Blossom','#a4dbff'],['Golden Hour','#ff9570'],['Sakura Rain','#718cc0']],
 kintsugi:[['Japanese Gold','#e8b033'],['Silver Obsidian','#8495b4'],['Rose Porcelain','#ec997e']],
 'jellyfish-ballet':[['Moon Jelly', '#94f6ff'], ['Coral Reef', '#f675af'], ['Sea Glass', '#39bbc0']],
 'feather-waltz':[['Ivory', '#fffdfa'], ['Rose Gold', '#efb088'], ['Periwinkle', '#bfb9fa']],
 'autumn-serenade':[['Kyoto Sunset', '#ce401b'], ['November Rain', '#b36a47'], ['Golden Ginkgo', '#e5ad25']],
 'dandelion-wishes':[['Golden Whisper', '#ffe2a1'], ['Rose Dawn', '#f5afbe'], ['Moonlit Wishes', '#add4ff']],
 'koi-symphony':[['Vermilion', '#e43d1a'], ['Plum Blossom', '#e15c85'], ['Antique Gold', '#ca5716']],
 'firefly-meadow':[['Midsummer', '#ffd65b'], ['Blue Marsh', '#8cffe4'], ['Last Light', '#ffad86']],
 'van-gogh':[['Starry Night','#234495'],['Golden Harvest','#edac16'],['Mediterranean Blue','#118baf']]
}
// Keep material in slot 5 for links saved before the weather controls.
const weatherControls=[
 ['Turbulence',0,180,100],['Lingering petals',0,180,100],
 ['Lighting',0,160,100],['Cursor response',0,180,100]
]
function readFine(){
  const tuning=Array.from(document.querySelectorAll('#fineMotion input'),input=>input.value/100)
  if(artLooks[current.id])tuning.splice(5,0,Number($('#artLooks').dataset.artPreset))
  if(current.id==='sakura-drift')tuning.push(Number($('#sakuraWind').value))
  return tuning
}
function renderFine(saved){
  const panel=$('#fineMotion')
  const sakura=current.id==='sakura-drift'
  const names=fineLabels[current.id]
  const looks=artLooks[current.id],group=$('#artLooks')
  group.hidden=!looks
  group.replaceChildren()
  if(looks){
    const savedIndex=Number(saved?.split(',')[5])
    const select=index=>{
      group.dataset.artPreset=index
      Array.from(group.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
    }
    looks.forEach(([name,color],index)=>{
      const button=document.createElement('button')
      button.type='button'
      button.style.setProperty('--swatch',color)
      button.textContent=name
      button.onclick=()=>{select(index);replay()}
      group.append(button)
    })
    select(looks[savedIndex]?savedIndex:0)
  }
  panel.replaceChildren()
  panel.hidden=!names
  if(!names)return
  const heading=document.createElement('summary')
  heading.textContent=current.name+' settings'
  panel.append(heading)
  if(sakura){
    const wind=document.createElement('label')
    wind.textContent='Wind direction'
    const menu=document.createElement('select')
    menu.id='sakuraWind'
    for(const name of ['Automatic','Left to right','Right to left'])menu.add(new Option(name,menu.length))
    menu.selectedIndex=[1,2].includes(Number(saved?.split(',')[10]))?Number(saved.split(',')[10]):0
    menu.onchange=replay
    wind.append(menu);panel.append(wind)
  }
  const controls=names.map(name=>[name,60,140,100])
  if(sakura)controls.push(...weatherControls)
  controls.forEach(([name,low,high,initial],i)=>{
    const label=document.createElement('label')
    label.innerHTML=name+' <output></output><input type="range" min="60" max="140" step="5">'
    const slider=label.querySelector('input')
    slider.min=low;slider.max=high
    const value=Number(saved?.split(',')[i>=5?i+1:i])
    slider.value=Number.isFinite(value)?value*100:initial
    slider.oninput=()=>{
      slider.style.setProperty('--fill',(slider.value-low)/(high-low)*100+'%')
      label.querySelector('output').textContent=slider.value+'%'
    }
    slider.oninput()
    slider.onchange=replay
    panel.append(label)
  })
}

// Store normalized coordinates so the same origin works at any viewport size.
const originX=$('#originX'), originY=$('#originY'), originPad=$('#originPad')
let draftPoint
function closePlacement(){
  originPad.hidden=true
  draftPoint=null
}
function positionMarker(){
  originPad.style.setProperty('--ox',draftPoint[0]+'%')
  originPad.style.setProperty('--oy',draftPoint[1]+'%')
}
function applyPoint(){
  if(!draftPoint)return
  originX.value=draftPoint[0]
  originY.value=draftPoint[1]
  revealPoint.selectedIndex=6
  closePlacement()
  $('#placeOrigin').focus({preventScroll:true})
  replay()
}
$('#placeOrigin').onclick=()=>{
  draftPoint=(composition().origin||positions[position.selectedIndex]).map(n=>Math.round(n*100))
  const area=preview.getBoundingClientRect()
  const stage=box.getBoundingClientRect()
  Object.assign(originPad.style,{left:area.left-stage.left+'px',top:area.top-stage.top+'px',width:area.width+'px',height:area.height+'px'})
  positionMarker()
  originPad.hidden=false
  originPad.focus()
}
function movePoint(event){
  if(!originPad.hasPointerCapture(event.pointerId))return
  const rect=originPad.getBoundingClientRect()
  draftPoint=[(event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height].map(n=>Math.max(0,Math.min(100,Math.round(n*100))))
  positionMarker()
}
originPad.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  originPad.setPointerCapture(e.pointerId)
  movePoint(e)
}
originPad.onpointermove=movePoint
originPad.onpointerup=e=>{if(originPad.hasPointerCapture(e.pointerId))applyPoint()}
originPad.onpointercancel=closePlacement
originPad.onkeydown=e=>{
  if(e.key==='Escape'){closePlacement();$('#placeOrigin').focus();return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();applyPoint();return}
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(!delta)return
  e.preventDefault()
  draftPoint=draftPoint.map((n,i)=>Math.max(0,Math.min(100,n+delta[i]*(e.shiftKey?10:1))))
  positionMarker()
}
window.addEventListener('resize',closePlacement)
const curvePad=$('#curvePad')
function drawCurve(){
  const a=116-early.value*1.04,b=116-late.value*1.04
  $('#paceLine').setAttribute('d','M12 116 C84 '+a+' 156 '+b+' 228 12')
  $('#handles').setAttribute('d','M12 116 L84 '+a+' M156 '+b+' L228 12')
  curvePad.querySelectorAll('circle').forEach((c,i)=>c.setAttribute('cy',i?b:a))
}
let activePace
curvePad.onpointerdown=e=>{
  if(!e.isPrimary)return
  curvePad.setPointerCapture(e.pointerId)
  const r=curvePad.getBoundingClientRect()
  activePace=e.clientX-r.left<r.width/2?early:late
  curvePad.onpointermove(e)
}
curvePad.onpointermove=e=>{
  if(!curvePad.hasPointerCapture(e.pointerId))return
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(curvePad.getScreenCTM().inverse())
  activePace.value=(116-p.y)*100/104
  displayComposition()
}
curvePad.onpointerup=e=>{if(curvePad.hasPointerCapture(e.pointerId))replay()}
curvePad.onpointercancel=()=>update()

for(const axis of [originX,originY]){axis.oninput=displayComposition;axis.onchange=replay}

all('.studioMode button').forEach((button,i)=>button.onclick=()=>setStudioMode(i===1))
try{advancedMode=localStorage.getItem('tm-advanced')==='true'}catch{}
setStudioMode(advancedMode)
