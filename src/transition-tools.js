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
  history.replaceState(null,'',hash)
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
 history.replaceState(null,'',editCheckpoint)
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
