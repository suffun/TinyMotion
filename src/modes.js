// Modes change the controls on display. The draft stays in the cord editor.
function setupModes({studio,stage,fields,refresh,player,current}){
 const aside=studio.querySelector('aside')
 const bar=document.createElement('div')
 bar.className='cordModes'
 bar.innerHTML=`<div role="group" aria-label="Editor mode">
  <button type="button" title="Essential controls">Simple</button>
  <button type="button" title="All controls, layers and curves">Studio</button>
 </div>
 <button type="button" class="cordSurprise" title="Try a new palette, strand, motion and reveal">
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4Q9 11 15 12Q9 13 8 19Q7 13 1 12Q7 11 8 4ZM15 1Q15.5 5 19 5.5Q15.5 6 15 10Q14.5 6 11 5.5Q14.5 5 15 1Z"/></svg>
  Surprise me
 </button>`
 aside.querySelector('.cordHead').after(bar)
 const [simple,full,surprise]=bar.querySelectorAll('button')
 function setMode(advanced){
  aside.dataset.cordMode=advanced?'studio':'simple'
  simple.setAttribute('aria-pressed',String(!advanced))
  full.setAttribute('aria-pressed',String(advanced))
 }
 simple.onclick=()=>setMode(false)
 full.onclick=()=>setMode(true)
 setMode(false)

 // Only swap the renderer's input. Exports, links and history read the draft.
 const compare=document.createElement('button')
 compare.type='button'
 compare.className='cordCompare'
 compare.setAttribute('aria-label','Preview original cord')
 compare.innerHTML=`<svg viewBox="0 0 18 18" aria-hidden="true"><rect x="2" y="3" width="14" height="12" rx="3"/><path d="M9 1v16"/></svg>Original<span aria-hidden="true">×</span>`
 stage.append(compare)
 const timeline=stage.querySelector('.cordTimeline')
 function markOriginal(active){
  compare.setAttribute('aria-pressed',String(active))
  compare.title=active?'Viewing original · Return to edits (Esc)':'Preview the original cord'
 }
 function showEdits(){
  if(compare.getAttribute('aria-pressed')!=='true')return
  markOriginal(false)
  const {options}=current()
  if(options)player.change(options)
 }
 compare.onclick=()=>{
  if(compare.getAttribute('aria-pressed')==='true')return showEdits()
  const {preset}=current()
  if(!preset)return
  timeline.open=false
  markOriginal(true)
  player.change(preset.settings)
 }
 // refresh() updates the player immediately after running the field callbacks.
 fields.push(()=>markOriginal(false))
 markOriginal(false)
 aside.addEventListener('input',showEdits,true)
 timeline.addEventListener('toggle',()=>{if(timeline.open)showEdits()})
 window.addEventListener('hashchange',showEdits)
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape')showEdits()
 })

 // Pair existing mixer recipes with DNA profiles and day/night palettes.
 const looks=[
  ['Night garden','Organic',1,'#36e4ce','#e3f5ef','#042630'],
  ['Storm window','Electric',5,'#86ceff','#eaf5fc','#101d36'],
  ['Passing orbit','Dream',4,'#ce98ff','#f4eefe','#201338'],
  ['Fire dance','Gravity',3,'#ffb547','#fff1da','#281726']
 ].map(([name,style,material,glow,light,night])=>({
  name,style,values:{
   ...recipeValues(mixRecipes.find(recipe=>recipe[0]===name)),
   ...dnaProfiles.find(profile=>profile.name===style).values,
   material,glow,light,night
  }
 }))
 const result=document.createElement('div')
 result.className='cordLook'
 result.setAttribute('role','status')
 bar.after(result)
 function describeLook(){
  const {options}=current()
  const look=looks.find(({values})=>Object.keys(values).every(key=>values[key]===options[key]))
  const label=look?look.name+' · '+look.style+' motion':''
  if(result.textContent!==label)result.textContent=label
 }
 fields.push(describeLook)
 aside.addEventListener('input',describeLook)
 surprise.onclick=()=>{
  const {options}=current()
  const pool=looks.filter(look=>look.values.reveal!==options.reveal)
  timeline.open=false
  Object.assign(options,pool[Math.floor(Math.random()*pool.length)].values)
  refresh()
  player.preview()
 }
}
