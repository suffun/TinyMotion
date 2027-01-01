const mixRecipes=[
 ['Night garden','butterfly',4,1,2],['Storm window','storm',7,3,4],
 ['Passing orbit','saturn',20,7,5],['Fire dance','dragon',6,8,6],
 ['Butterfly + Aurora','butterfly',1,1,9,{aIn:12,aOut:94,bIn:0,bPeak:46,bGain:66}],
 ['Lightning + Glass Shatter','storm',3,3,13,{aPeak:22,aOut:52,bIn:13,bPeak:34,bGain:92}],
 ['Eclipse + Firestorm','eclipse',20,12,8,{aOut:94,aPeak:52,bIn:24,bBlend:1}],
 ['Ripples + Liquid Metal','ferrofluid',5,5,11,{aOut:100,aPeak:43,bIn:18,bPeak:48}]
]
function recipeValues([name,handle,reveal,aFx,bFx,tuning]){
 return {reveal,aFx,bFx,aIn:0,aPeak:35,aOut:67,aGain:88,bIn:32,bPeak:54,bOut:100,bGain:80,aBack:0,bBack:0,aBlend:0,bBlend:0,...tuning}
}
function setupMixer({studio,stage,fields,limits,refresh,get}){
 const panel=document.createElement('details')
 panel.className='mixer'
 studio.querySelector('.mix').after(panel)
 panel.innerHTML=`<summary>Motion Mixer <span></span></summary>
 <div class="mixBody"><p>Layer two accents over the reveal. Drag a line to shift a layer. Move the diamond to set peak intensity. Use arrow keys for fine adjustments.</p>
 <label>Recipe<select><option value="">Custom</option>${mixRecipes.map(([name])=>'<option>'+name+'</option>').join('')}<option>Clear layers</option></select></label>
 <div class="mixRuler"><span>0 s</span><span>Reveal</span><span></span></div>
 <div class="mixTracks"></div><div class="mixTools"><button>Inspect mix</button><button>Save recipe</button></div></div>`
 const types=['None','Butterflies','Plankton','Lightning','Fractures','Ripples','Petals','Orbit rings','Sparks','Aurora',null,'Liquid Metal','Firestorm','Glass Shatter']
 const recipes=mixRecipes
 const recipe=panel.querySelector('select')
 recipe.onchange=()=>{
  if(!recipe.selectedIndex)return
  const combo=recipes[recipe.selectedIndex-1]
  Object.assign(get(),combo?recipeValues(combo):{aFx:0,bFx:0,aBack:0,bBack:0,aBlend:0,bBlend:0})
  refresh()
 }
 const [inspect,save]=panel.querySelectorAll('button')
 inspect.onclick=()=>{
  leave()
  const bar=stage.querySelector('.cordTimeline')
  delete bar.dataset.autoplay
  bar.open=true
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!bar.open)return
   const slider=bar.querySelector('input')
   slider.value=500;slider.oninput();slider.focus({preventScroll:true})
   if(innerWidth<=800)stage.scrollIntoView({block:'center'})
  }))
 }
 save.onclick=()=>$('#cordPresets').click()
 const head=panel.querySelector('summary span')
 fields.push(()=>{
  const o=get(),n=Number(!!o.aFx)+Number(!!o.bFx)
  o.aBlend??=0;o.bBlend??=0
  const match=recipes.findIndex(r=>Object.entries(recipeValues(r)).every(([k,v])=>o[k]===v))
  recipe.selectedIndex=match+1
  head.textContent=n?n+(n===1?' layer':' layers'):'Off'
  panel.querySelector('.mixRuler span:last-child').textContent=(o.duration*(o.scene||['ferrofluid','bioluminescence'].includes(o.art)?.73:.94)).toFixed(2)+' s'
 })
 const inspectBar=stage.querySelector('.cordTimeline')
 const clock=inspectBar.querySelector('input')
 panel.addEventListener('input',e=>{
  if(!inspectBar.open||!e.target.matches('[role=slider]'))return
  clock.value=10*Number(e.target.getAttribute('aria-valuenow'))
  clock.oninput()
 })
 for(const key of ['a','b']){
  const row=document.createElement('div'),name='Layer '+key.toUpperCase()
  row.innerHTML=`<label>${name}<select></select></label><div class="mixEdit">
   <div class="mixRail"><i></i></div><div class="mixTimes"></div>
   <label>Intensity<output></output><input type="range" min="0" max="100" step="1" aria-label="${name} intensity"></label>
   <label>Blend<select aria-label="${name} blend"><option value="0">Normal</option><option value="1">Screen</option><option value="2">Multiply</option><option value="3">Add</option></select></label>
   <label>Direction<select data-mix-direction aria-label="${name} direction"><option value="0">Forward</option><option value="1">Reverse</option></select></label></div>`
  panel.querySelector('.mixTracks').append(row)
  const pick=row.querySelector('select'),gain=row.querySelector('input'),rail=row.querySelector('.mixRail')
  const blend=row.querySelector('.mixEdit select')
  const direction=row.querySelector('[data-mix-direction]')
  direction.onchange=()=>{get()[key+'Back']=+direction.value;refresh()}
  blend.onchange=()=>{get()[key+'Blend']=+blend.value;refresh()}
  // Keep the retired layer ID vacant for bookmarked configurations.
  types.forEach((type,i)=>{if(type)pick.add(new Option(type,i))})
  for(const [field,min,max] of [['Fx',0,types.length-1],['Back',0,1],['Blend',0,3],['In',0,90],['Peak',5,95],['Out',10,100],['Gain',0,100]])limits.set(key+field,{min,max,step:1})
  pick.onchange=()=>{get()[key+'Fx']=+pick.value;refresh()}
  gain.oninput=()=>{get()[key+'Gain']=+gain.value;fill();if(inspectBar.open)clock.oninput()}
  gain.onchange=refresh
  const dots=['Start','Peak','End'].map((label,i)=>{
   const dot=document.createElement('button')
   dot.type='button';dot.setAttribute('role','slider');dot.setAttribute('aria-label',name+' '+label)
   rail.append(dot)
   const change=x=>{
    const o=get(),start=o[key+'In'],end=o[key+'Out']
    x=Math.round(x)
    if(i===0)o[key+'In']=Math.max(0,Math.min(end-10,x))
    if(i===2)o[key+'Out']=Math.min(100,Math.max(start+10,x))
    if(i===1)o[key+'Peak']=Math.max(5,Math.min(95,Math.round((x-start)*100/(end-start))))
    fill()
   }
   dot.onkeydown=e=>{
    const n=+dot.getAttribute('aria-valuenow'),step=e.shiftKey?5:1
    const x={ArrowLeft:n-step,ArrowRight:n+step,ArrowUp:n+step,ArrowDown:n-step,Home:0,End:100}[e.key]
    if(typeof x==='number'){e.preventDefault();change(x);refresh();dot.dispatchEvent(new Event('input',{bubbles:true}))}
   }
   dot.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    const rect=rail.getBoundingClientRect()
    dot.setPointerCapture(e.pointerId)
    dot.onpointermove=m=>{
     if(m.pointerId!==e.pointerId)return
     change((m.clientX-rect.left)*100/rect.width)
     dot.dispatchEvent(new Event('input',{bubbles:true}))
    }
    dot.onlostpointercapture=()=>{dot.onpointermove=null;refresh()}
   }
   return dot
  })
  const envelope=document.createElement('span')
  envelope.setAttribute('aria-hidden','true');rail.append(envelope)
  const bar=rail.firstChild
  bar.tabIndex=0;bar.setAttribute('role','slider')
  bar.setAttribute('aria-label','Move '+name)
  bar.title='Drag to shift the layer · Arrow keys for small adjustments'
  function shift(x){
   const o=get(),width=o[key+'Out']-o[key+'In']
   const left=Math.max(0,Math.min(100-width,Math.round(x)))
   o[key+'In']=left;o[key+'Out']=left+width
   fill();bar.dispatchEvent(new Event('input',{bubbles:true}))
  }
  bar.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   const start=get()[key+'In'],w=rail.clientWidth
   bar.setPointerCapture(e.pointerId)
   bar.onpointermove=m=>{if(m.pointerId===e.pointerId)shift(start+(m.clientX-e.clientX)*100/w)}
   bar.onlostpointercapture=()=>{bar.onpointermove=null;refresh()}
  }
  bar.onkeydown=e=>{
   const n=get()[key+'In'],step=e.shiftKey?5:1
   const x={ArrowLeft:n-step,ArrowRight:n+step,Home:0,End:100}[e.key]
   if(x!==undefined){e.preventDefault();shift(x);refresh()}
  }
  const duplicate=document.createElement('button')
  duplicate.type='button';duplicate.className='mixClone'
  duplicate.textContent='Copy to layer '+(key==='a'?'B':'A')
  duplicate.onclick=()=>{
   const o=get()
   for(const suffix of ['Fx','In','Peak','Out','Gain','Blend','Back'])o[(key==='a'?'b':'a')+suffix]=o[key+suffix]
   refresh()
  }
  row.querySelector('.mixEdit').append(duplicate)
  function fill(){
   const o=get(),start=o[key+'In'],end=o[key+'Out'],peak=start+(end-start)*o[key+'Peak']/100
   pick.value=o[key+'Fx'];row.querySelector('.mixEdit').hidden=pick.value==='0'
   direction.value=o[key+'Back']??0
   blend.value=o[key+'Blend']??0
   // Sample the same sine-squared envelope used by the exported renderer.
   const curve=['0% 100%']
   for(let i=0;i<=24;i++){
    const k=o[key+'Peak']/100,q=i<=12?k*i/12:k+(1-k)*(i-12)/12
    const level=Math.sin(Math.PI*.5*(q<k?q/k:(1-q)/(1-k)))**2
    curve.push((q*100)+'% '+(100-level*o[key+'Gain'])+'%')
   }
   envelope.style.left=start+'%';envelope.style.width=(end-start)+'%'
   envelope.style.clipPath='polygon('+curve.join(',')+',100% 100%)'
   bar.setAttribute('aria-valuemin',0)
   bar.setAttribute('aria-valuenow',start)
   bar.setAttribute('aria-valuemax',100-end+start)
   bar.setAttribute('aria-valuetext',start+'% to '+end+'%')
   rail.firstChild.style.cssText='left:'+start+'%;width:'+(end-start)+'%'
   const points=[start,peak,end]
   dots.forEach((dot,i)=>{
    dot.style.left=points[i]+'%'
    dot.setAttribute('aria-valuenow',points[i])
    dot.setAttribute('aria-valuetext',Math.round(points[i])+'%')
    dot.setAttribute('aria-valuemin',[0,start+(end-start)*.05,start+10][i])
    dot.setAttribute('aria-valuemax',[end-10,start+(end-start)*.95,100][i])
   })
   row.querySelector('.mixTimes').textContent=points.map((p,i)=>['In ','Peak ','Out '][i]+Math.round(p)+'%').join('   ')
   gain.value=o[key+'Gain'];gain.style.setProperty('--level',gain.value+'%')
   row.querySelector('output').textContent=gain.value+'%'
  }
  fields.push(fill)
 }
 const layout=studio.querySelector('.cordLayout'),aside=layout.querySelector('aside')
 const focus=document.createElement('button')
 focus.textContent='Focus';focus.className='mixFocus';focus.title='Focus mode'
 stage.querySelector('.cordFoot').insertBefore(focus,$('#cordFull'))
 const dock=document.createElement('div')
 dock.className='mixDock';dock.hidden=true
 dock.innerHTML='<button>Test pull</button><button aria-expanded="false">Settings</button><button>Exit focus</button>'
 layout.append(dock)
 const [play,settings,exit]=dock.children
 const hide=()=>{
  settings.textContent='Settings';layout.classList.remove('editing');settings.setAttribute('aria-expanded','false')
  aside.inert=layout.classList.contains('focused')
 }
 function leave(){
  if(dock.hidden)return
  dock.hidden=true;layout.classList.remove('focused');hide()
  document.body.classList.remove('tmFocus')
  for(const node of locked)node.inert=false
  locked=[];stage.inert=false;focus.focus({preventScroll:true})
 }
 let locked=[]
 focus.onclick=()=>{
  for(const d of stage.querySelectorAll('details'))d.open=false
  dock.hidden=false;layout.classList.add('focused');document.body.classList.add('tmFocus')
  for(let parent=layout;parent!==document.body;parent=parent.parentElement){
   for(const node of parent.parentElement.children)if(node!==parent&&!node.inert&&!node.matches('dialog,script,style')){
    locked.push(node);node.inert=true
   }
  }
  hide();play.focus({preventScroll:true})
 }
 settings.onclick=()=>{
  if(layout.classList.contains('editing'))return hide()
  settings.textContent='Done';layout.classList.add('editing');aside.inert=false;settings.setAttribute('aria-expanded','true')
 }
 play.onclick=()=>{hide();stage.querySelector('.cordTimeline').open=false;requestAnimationFrame(()=>$('#cordTest').click())}
 exit.onclick=leave
 document.addEventListener('keydown',e=>{
  if(!dock.hidden&&e.key==='Escape'&&!document.querySelector('dialog[open]')){
   if(layout.classList.contains('editing')){hide();settings.focus()}else leave()
  }
 })
 window.addEventListener('hashchange',leave)
}
