// The editor shares its validated settings with presets, links and every export.
function setupAtelier({studio,stage,presets,limits,fields,control,player,refresh,hash,current}){
 const aside=studio.querySelector('aside'),tabs=aside.querySelector('.cordTabs')
 aside.querySelector('h2').textContent='Atelier'
 tabs.insertAdjacentHTML('beforebegin',`<div class="mix">
 <label>Handle<select id="mixHandle"></select></label>
 <label>Reveal<select id="mixReveal"></select></label>
 <button id="mixShuffle" type="button">Shuffle pairing <span aria-hidden="true">↝</span></button>
 </div>`)
 const handle=$('#mixHandle'),reveal=$('#mixReveal')
 const ids=choreography(null)
 for(const item of presets)handle.add(new Option(item.name,item.id))
 reveal.add(new Option('Original',0))
 for(const item of [...presets].sort((a,b)=>a.name.localeCompare(b.name)))reveal.add(new Option(item.name,ids.indexOf(item.id)))
 limits.set('reveal',{min:0,max:ids.length-1,step:1})
 function changeHandle(id){
  const query=new URLSearchParams(hash().split('?')[1])
  for(const key of ['light','night','glow','duration'])if(current().options[key]===current().preset.settings[key])query.delete(key)
  location.hash='cord/'+id+'?'+query
 }
 handle.onchange=()=>changeHandle(handle.value)
 // Saved versions belong to the same session and handle as the editor drafts.
 // Only Restore writes to options, through the normal history checkpoint.
 const versions=new Map()
 let previewing=''
 const comparison=document.createElement('details')
 comparison.className='atelierCompare'
 comparison.innerHTML=`<summary>Compare A/B <span></span></summary>
  <div class="abBody">
   <p>Save your edits to A, make changes, then save B.</p>
   <div class="abSave" role="group" aria-label="Save current settings">
    <button type="button">Save A</button><button type="button">Save B</button>
   </div>
   <div class="abPick" role="group" aria-label="Preview settings">
    <button type="button" data-version="A" aria-label="Preview A">A</button>
    <button type="button" data-version="" aria-label="Preview my edits">My edits</button>
    <button type="button" data-version="B" aria-label="Preview B">B</button>
   </div>
   <button type="button" class="abOpen" aria-haspopup="dialog" disabled>View side by side</button>
   <p role="status"></p>
   <button type="button" class="abRestore" hidden>Restore</button>
   <details class="abDiff"><summary></summary><table aria-label="Settings that differ"></table></details>
  </div>`
 aside.querySelector('.mix').before(comparison)
 const badge=comparison.querySelector('summary span')
 const status=comparison.querySelector('[role=status]')
 const restoreVersion=comparison.querySelector('.abRestore')
 const diff=comparison.querySelector('.abDiff'),table=diff.querySelector('table')
 const saveButtons=[...comparison.querySelectorAll('.abSave button')]
 const picks=[...comparison.querySelectorAll('[data-version]')]
 const edits=picks[1],timeline=stage.querySelector('.cordTimeline')
 const slots=['A','B']
 const openLive=comparison.querySelector('.abOpen')
 let live=null
 function saved(){
  const id=current().preset.id
  if(!versions.has(id))versions.set(id,{})
  return versions.get(id)
 }
 const names={scale:'Cord size',material:'Strand',quality:'Performance mode',
  reveal:'Reveal',side:'Hang from',anchorX:'Anchor X',anchorY:'Anchor Y',bendIn:'Curve start',bendOut:'Curve finish'}
 function settingName(key){
  const layer=/^([ab])(Fx|Gain|In|Out|Peak|Blend|Back)$/.exec(key)
  if(layer)return 'Layer '+layer[1].toUpperCase()+' '+({Blend:'blend',Back:'direction',Fx:'effect',Gain:'intensity',In:'start',Out:'end',Peak:'peak'})[layer[2]]
  return names[key]||aside.querySelector('[data-key="'+key+'"] span')?.textContent||key
 }
 function settingValue(key,value){
  if(key==='reveal')return reveal.querySelector('option[value="'+value+'"]')?.text||'Original'
  if(key==='material')return strand.options[value]?.text
  if(key==='scale')return ['Small','Medium','Large'][value]
  if(key==='side')return value?'Left':'Right'
  if(key==='quality')return value?'On':'Off'
  if(key==='anchorX'||key==='anchorY')return value<0?'Auto':value+'%'
  if(/^[ab]Back$/.test(key))return value?'Reverse':'Forward'
  if(/^[ab]Blend$/.test(key))return ['Normal','Screen','Multiply','Add'][value]
  if(key==='aFx'||key==='bFx')return aside.querySelector('.mixTracks select option[value="'+value+'"]')?.text??value
  return value
 }
 function differences(){
  if(!comparison.open||!current().preset)return
  const pair=saved(),columns=slots.filter(s=>pair[s])
  diff.hidden=!columns.length
  if(diff.hidden)return
  const values=[...columns.map(s=>pair[s]),current().options]
  const changed=[...limits.keys()].filter(key=>values.some(v=>v[key]!==values[0][key]))
  diff.querySelector('summary').textContent=changed.length===1?'1 difference':changed.length+' differences'
  if(!diff.open)return
  table.replaceChildren()
  const row=table.insertRow()
  for(const title of ['Setting',...columns,'Edits']){
   const th=document.createElement('th')
   th.scope='col';th.textContent=title;row.append(th)
  }
  for(const key of changed){
   const row=table.insertRow(),label=document.createElement('th')
   label.scope='row';label.textContent=settingName(key);row.append(label)
   for(const v of values){
    const cell=row.insertCell()
    cell.textContent=settingValue(key,v[key])
    if(limits.get(key).color)cell.style.setProperty('--sample',v[key])
   }
  }
 }
 function syncComparison(message=''){
  if(!current().preset)return
  const pair=saved()
  openLive.disabled=!pair.A&&!pair.B
  openLive.textContent=pair.A&&pair.B?'View A and B side by side':pair.A||pair.B?'Compare '+(pair.A?'A':'B')+' with my edits':'View side by side'
  badge.textContent=previewing?'Viewing '+previewing:slots.filter(s=>pair[s]).join(' + ')
  slots.forEach((s,i)=>{
   saveButtons[i].textContent=(pair[s]?'Replace ':'Save ')+s
   saveButtons[i].disabled=!!previewing
  })
  for(const button of picks){
   const s=button.dataset.version
   button.disabled=!!s&&!pair[s]
   button.setAttribute('aria-pressed',String(previewing===s))
  }
  restoreVersion.hidden=!previewing
  restoreVersion.textContent='Restore '+previewing
  const copy=message||(previewing?'Previewing '+previewing+'. Controls and exports still use your edits. Press Esc to return.':'Saved versions stay with this handle for this session.')
  if(status.textContent!==copy)status.textContent=copy
  differences()
 }
 function endPreview(){
  if(!previewing)return
  previewing=''
  if(current().preset)player.change(current().options)
  syncComparison()
 }
 saveButtons.forEach((button,i)=>button.onclick=()=>{
  stage.querySelector('.cordCompare[aria-pressed=true]')?.click()
  const s=slots[i]
  saved()[s]={...current().options}
  syncComparison('Current edits saved to '+s+'.')
 })
 comparison.querySelector('.abPick').onkeydown=event=>{
  if(!['ArrowLeft','ArrowRight'].includes(event.key)||event.altKey||event.metaKey||event.ctrlKey)return
  const available=picks.filter(button=>!button.disabled)
  const step=event.key==='ArrowRight'?1:-1
  const next=available[(available.indexOf(event.target)+step+available.length)%available.length]
  event.preventDefault()
  next.focus({preventScroll:true})
  next.click()
 }
 for(const button of picks)button.onclick=()=>{
  const s=button.dataset.version
  const original=stage.querySelector('.cordCompare[aria-pressed=true]')
  original?.click()
  timeline.open=false
  previewing=s
  player.change(s?saved()[s]:current().options)
  syncComparison()
  if(s&&!reduced.matches)player.preview()
 }
 function restoreSaved(s){
  if(!s)return
  Object.assign(current().options,saved()[s])
  refresh()
  edits.focus({preventScroll:true})
  syncComparison('Restored '+s+'. Your saved versions are unchanged.')
 }
 restoreVersion.onclick=()=>restoreSaved(previewing)

 // Each player needs its own document for theme state, reveal layers and
 // view transitions. Load only the shared engine, without demo storage.
 function livePlayer(frame,options,backdrop,close){
  const doc=frame.contentDocument,root=doc.documentElement
  const script=doc.createElement('script')
  const source=cordHTML(options).split('<script>')[1]
  const end=source.indexOf('\nconst root=document.documentElement\ntry{')
  if(end<0)throw new Error('Could not isolate the cord player')
  script.textContent=source.slice(0,end)
  doc.head.append(script)
  const style=doc.createElement('style')
  style.textContent=cordStyles+`
   html,body{margin:0;height:100%;overflow:hidden}
   body{display:grid;place-items:center;font-family:system-ui,sans-serif}
   main{position:relative;width:100%;height:100%;background-size:100% 100%}
   .orbit{width:100%;height:100%;background:transparent}
   .orbitText{top:96%;bottom:auto;height:1px;overflow:hidden;clip-path:inset(50%)}
   .orbit[data-hanging]{position:absolute;overflow:visible}
   .orbit[data-hanging] .sky{display:none}
   .orbit .handle:focus-visible{outline:3px solid white;outline-offset:-4px;box-shadow:inset 0 0 0 6px #202028}
   @media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`
  doc.head.append(style)
  doc.body.innerHTML='<main>'+cordMarkup+'</main>'
  const page=doc.querySelector('main'),orbit=page.firstElementChild
  const mode=frame.previousElementSibling.querySelector('span')
  let picture=!!backdrop
  function theme(dark){
   root.classList.toggle('dark',dark)
   root.dataset.theme=dark?'dark':'light'
   mode.textContent=dark?'Dark':'Light'
   page.style.backgroundColor=dark?options.night:options.light
   const image=picture&&(dark?backdrop.dark||backdrop.light:backdrop.light||backdrop.dark)
   page.style.backgroundImage=image?'url("'+image.src+'")':'none'
   const tint=dark?'#08091088':'#ffffff30'
   page.style.boxShadow=image&&(!backdrop.light||!backdrop.dark)?'inset 0 0 0 100vmax '+tint:'none'
  }
  function layout(){
   page.removeAttribute('style')
   orbit.toggleAttribute('data-hanging',picture)
   if(picture){
    const {width,height}=backdrop
    const {span,side,offset,top,anchorX,anchorY}=options
    const free=width-span,down=height-1.55*span
    const x=anchorX>=0?free*anchorX/100:side?offset:free-offset
    const y=anchorY>=0?down*anchorY/100:top
    page.style.width='min(100vw,'+100*width/height+'vh)'
    page.style.height='min(100vh,'+100*height/width+'vw)'
    orbit.style.cssText='width:'+100*span/width+'%;height:'+155*span/height+'%;left:'+100*Math.max(0,Math.min(free,x))/width+'%;top:'+100*Math.min(down,y)/height+'%'
   }else orbit.removeAttribute('style')
   theme(root.classList.contains('dark'))
  }
  root.classList.toggle('dark',document.documentElement.classList.contains('dark'))
  layout()
  const instance=frame.contentWindow.mountCord(orbit,()=>theme(!root.classList.contains('dark')),options)
  doc.addEventListener('keydown',event=>{
   if(event.key==='Escape'){event.preventDefault();close()}
  })
  return {test:instance.test,destroy:instance.destroy,showImage(value){
   picture=value;layout();instance.resize();instance.change(options)
  }}
 }
 function closeLive(){
  if(!live)return
  const {dialog,players}=live
  live=null
  for(const instance of players)instance.destroy()
  dialog.close()
  dialog.remove()
 }
 openLive.onclick=()=>{
  if(live||openLive.disabled)return
  const pair=saved(),{preset,options}=current()
  const source=stage.querySelector('.cordBackdrop')?.previewBackdrop?.()
  const backdrop=source?.light||source?.dark?source:null
  const dialog=document.createElement('dialog')
  dialog.className='abLive'
  dialog.setAttribute('aria-labelledby','abLiveTitle')
  dialog.innerHTML=`<div class="abHead"><h2 id="abLiveTitle"></h2><button type="button" autofocus>Close</button></div>
   <p>Drag either cord, tap it or press Enter. Theme changes stay in each preview.</p>
   <div class="abViews"></div>
   <div class="abActions"><button type="button">Pull both</button><button type="button" aria-pressed="true">Screenshot</button></div>`
  dialog.querySelector('h2').textContent=preset.name+' · Compare'
  const views=dialog.querySelector('.abViews'),players=[]
  const [exit,both,image]=dialog.querySelectorAll('button')
  live={dialog,players}
  exit.onclick=closeLive
  dialog.oncancel=event=>{event.preventDefault();closeLive()}
  dialog.onclose=()=>{if(live?.dialog===dialog)closeLive()}
  both.onclick=()=>players.forEach(instance=>instance.test())
  image.hidden=!backdrop
  image.onclick=()=>{
   const show=image.getAttribute('aria-pressed')!=='true'
   image.setAttribute('aria-pressed',String(show))
   players.forEach(instance=>instance.showImage(show))
  }
  studio.append(dialog)
  dialog.showModal()
  try{
   for(const s of slots){
    const opt={...(pair[s]||options)},label=pair[s]?s:'My edits'
    const view=document.createElement('section')
    view.innerHTML='<h3><span aria-live="polite"></span></h3><iframe></iframe><button type="button"></button>'
    const [heading,frame,restore]=view.children
    heading.prepend(label+' · '+opt.duration+' s · ')
    frame.setAttribute('lang','en')
    frame.title=preset.name+' interactive preview '+label
    restore.hidden=!pair[s]
    restore.textContent='Restore '+s
    restore.onclick=()=>{closeLive();restoreSaved(s)}
    views.append(view)
    players.push(livePlayer(frame,opt,backdrop,closeLive))
   }
  }catch(error){
   closeLive()
   status.textContent='Could not open the live previews. Your saved versions are unchanged.'
   console.error(error)
  }
 }
 window.addEventListener('hashchange',closeLive)
 window.addEventListener('pagehide',closeLive)
 fields.push(()=>{closeLive();previewing='';syncComparison()})
 comparison.ontoggle=()=>{
  if(comparison.open)syncComparison()
  else{closeLive();endPreview()}
 }
 diff.ontoggle=differences
 aside.addEventListener('input',endPreview,true)
 aside.addEventListener('input',differences)
 timeline.addEventListener('toggle',()=>{if(timeline.open)endPreview()})
 stage.addEventListener('click',event=>{if(event.target.closest('.cordCompare'))endPreview()},true)
 window.addEventListener('hashchange',endPreview)
 document.addEventListener('keydown',event=>{
  if(!previewing||event.key!=='Escape'||event.defaultPrevented||document.querySelector('dialog[open]'))return
  if(document.activeElement===restoreVersion)edits.focus({preventScroll:true})
  endPreview()
 })
 reveal.onchange=()=>{
  current().options.reveal=Number(reveal.value)
  refresh()
  const inspect=stage.querySelector('.cordTimeline')
  if(!reduced.matches&&!stage.closest('.focused')&&!stage.querySelector('.cbFrame')){
   if(!inspect.open)inspect.dataset.autoplay='true'
   inspect.open=true
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!inspect.open)return
    const slider=inspect.querySelector('input')
    slider.value=0;slider.oninput()
    inspect.querySelector('.ctPlay').click()
   }))
  }
 }
 const pairs=[[4,3,'#46dbed'],[6,2,'#ffa467'],[7,5,'#9574ff'],[12,1,'#64c8ef'],[5,4,'#abcaf8'],[24,1,'#eda95e'],[9,6,'#e49ef6'],[14,4,'#b0abc5']]
 $('#mixShuffle').onclick=()=>{
  const o=current().options,pool=pairs.filter(p=>p[0]!==o.reveal)
  const [reveal,material,glow]=pool[Math.floor(Math.random()*pool.length)]
  Object.assign(o,{reveal,material,glow});refresh();player.nudge();$("#mixReveal").onchange()
 }
 const motion=$('#cordMotion'),appearance=$('#cordColor')
 const curves=document.createElement('details')
 curves.className='curveBox'
 curves.innerHTML=`<summary>Motion curves</summary><div>
  <strong>Reveal timing</strong>
  <svg viewBox="-12 -12 280 120" role="group" aria-label="Reveal timing">
   <polyline/><path/><circle/><circle/>
  </svg>
  <small>Drag either point vertically or use the arrow keys.</small>
  <div class="bendControls"></div>
  <strong>Spring response</strong>
  <svg viewBox="0 0 256 72" role="img" aria-label="Estimated vertical spring motion after release"><path/></svg>
  <small>Drag right for more stiffness, up for more damping. Fine-tune in Advanced physics.</small>
 </div>`
 motion.querySelector('h3').before(curves)
 const [timing,response]=curves.querySelectorAll('svg')
 const spring=response.querySelector('path'),curve=timing.querySelector('path')
 const points=[...timing.querySelectorAll('circle')]
 const bends=['bendIn','bendOut']
 points.forEach((point,i)=>{
  const label=i?'Finish':'Start'
  control(curves.querySelector('.bendControls'),bends[i],label,0,1,.01,'')
  for(const [key,value] of Object.entries({r:6,cx:256*(i+1)/3,role:'slider',tabindex:0,
   'aria-label':'Reveal '+label,'aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':100})){
   point.setAttribute(key,value)
  }
  point.onkeydown=e=>{
   const n=Math.round(current().options[bends[i]]*100)
   const next={ArrowUp:n+1,ArrowRight:n+1,ArrowDown:n-1,ArrowLeft:n-1,Home:0,End:100,PageUp:n+10,PageDown:n-10}[e.key]
   if(typeof next!=='number')return
   e.preventDefault();e.stopPropagation()
   current().options[bends[i]]=Math.max(0,Math.min(100,next))/100
   refresh()
  }
 })
 // Use the existing range inputs for live updates. Commit only on release.
 function draggable(svg,keys){
  const inputs=keys.map(key=>motion.querySelector('[data-key="'+key+'"] input'))
  svg.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||svg.hasPointerCapture(e.pointerId))return
   const inverse=svg.getScreenCTM().inverse()
   const local=event=>new DOMPoint(event.clientX,event.clientY).matrixTransform(inverse)
   const start=local(e),before=inputs.map(input=>+input.value)
   const i=start.x<128?0:1
   const set=(index,value)=>{
    const input=inputs[index]
    input.value=value
    input.dispatchEvent(new Event('input',{bubbles:true}))
   }
   svg.setPointerCapture(e.pointerId)
   if(svg===timing)points[i].focus({preventScroll:true})
   svg.onpointermove=event=>{
    if(event.pointerId!==e.pointerId)return
    const {x,y}=local(event)
    if(svg===timing)set(i,1-y/96)
    else{
     set(0,before[0]+(x-start.x)/160)
     set(1,before[1]+(start.y-y)/48)
    }
   }
   if(svg===timing&&!points.includes(e.target))svg.onpointermove(e)
   svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=event=>{
    if(event.pointerId!==e.pointerId)return
    svg.onpointermove=svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=null
    if(event.type!=='pointerup')before.forEach((value,index)=>set(index,value))
    else if(inputs.some((input,index)=>+input.value!==before[index])){
     refresh()
     if(svg===response&&!reduced.matches)player.preview()
    }
   }
  }
 }
 draggable(timing,bends)
 draggable(response,['spring','damping'])
 function graph(){
  const {options:o}=current()
  if(!o||!curves.open)return
  const f=makeFinish(null,o),k=.014*o.spring*f.stiffness/(f.mass*Math.sqrt(o.size)*o.elasticity)
  let y=1,v=0,a=''
  for(let i=0;i<=256;i++){
   a+=(i?'L':'M')+i+' '+(36-y*31).toFixed(2)
   for(let j=Math.floor(i*o.speed);j<Math.floor((i+1)*o.speed);j++){
    v=(v-k*y-v*Math.sqrt(k)*o.damping*f.loss*(1.15-.16*o.elasticity))*.98;y+=v
   }
  }
  spring.setAttribute('d',a)
  const handles=points.map((point,i)=>{
   const value=o[bends[i]],cy=96*(1-value)
   point.setAttribute('cy',cy)
   point.setAttribute('aria-valuenow',Math.round(value*100))
   point.setAttribute('aria-valuetext',Math.round(value*100)+'%')
   return point.getAttribute('cx')+','+cy
  }).join(' ')
  timing.querySelector('polyline').setAttribute('points','0,96 '+handles+' 256,0')
  curve.setAttribute('d','M0 96 C'+handles+' 256,0')
 }
 curves.ontoggle=graph
 aside.addEventListener('input',graph)
 control(appearance,'metalness','Metallic finish',0,1,.05,'×')
 control(appearance,'roughness','Surface grain',0,2,.05,'×')
 control(appearance,'opacity','Opacity',.4,1,.05,'×')
 function advanced(parent,title,selector){
  const heading=parent.querySelector('h3'),panel=document.createElement('details')
  panel.className='atelierAdvanced'
  panel.innerHTML='<summary>'+title+'</summary><div></div>'
  heading.replaceWith(panel)
  panel.lastChild.append(...parent.querySelectorAll(selector))
 }
 advanced(motion,'Advanced physics',':scope > #feel, :scope > .cordRange:not([data-key="speed"],[data-key="travel"],[data-key="duration"]), :scope > p')
 advanced(appearance,'Advanced appearance',':scope > .cordRange')

 const strand=appearance.querySelector('#strand')
 strand.closest('label').insertAdjacentHTML('afterend',`
  <div class="strandSamples" role="group" aria-label="Strand samples"></div>
  <strong class="paletteTitle"></strong>
  <div class="handlePalettes" role="group" aria-label="Color palettes"></div>`)
 const samples=appearance.querySelector('.strandSamples')
 const palettes=appearance.querySelector('.handlePalettes')
 const path=new Path2D('M-4 16 Q72 58 148 16')
 const strandLabels=[...strand.options].map(option=>option.text)
 const tiles=[...strand.options].map(option=>{
  const tile=document.createElement('button')
  tile.type='button'
  tile.innerHTML='<canvas width="144" height="64" aria-hidden="true"></canvas>'+option.text
  tile.onclick=()=>{
   strand.value=option.value
   strand.dispatchEvent(new Event('change',{bubbles:true}))
  }
  samples.append(tile)
  return tile
 })
 const inks=[
  ['Lagoon','#36e4ce','#e3f5ef','#042630'],
  ['Honey','#ffb547','#fff1da','#281726'],
  ['Orchid','#ce98ff','#f4eefe','#201338'],
  ['Glacier','#86ceff','#eaf5fc','#101d36'],
  ['Coral','#ff7868','#ffeae4','#321724'],
  ['Moss','#b6dc74','#eff2dd','#142822']
 ]
 const pairings={
  mirror:[2,1],portal:[0,2],storm:[3,2],dragon:[4,5],water:[0,3],eye:[1,2],
  galaxy:[2,3],spider:[4,2],frost:[3,0],magnetic:[4,3],butterfly:[2,5],glitch:[0,4],
  bubble:[4,0],gravity:[2,1],candle:[1,4],dna:[0,5],nimbu:[1,4],whale:[3,0],ferrofluid:[3,5],
  eclipse:[1,2],edison:[1,5],bioluminescence:[0,2],hourglass:[1,3],feather:[5,1],
  lantern:[4,1],saturn:[1,3],mercury:[3,4],ember:[4,1]
 }
 const colors=['glow','light','night']
 let lastPreset,lastSample
 function syncAppearance(){
  const {options:o,preset}=current()
  if(!preset||!o)return
  if(lastPreset!==preset){
   lastPreset=preset
   const labels=preset.id==='nimbu'?['Gold','Cotton','Sacred red thread','Brass','Silver','Neon','Elastic']:strandLabels
   labels.forEach((text,i)=>{
    strand.options[i].text=text
    tiles[i].lastChild.textContent=text
   })
   appearance.querySelector('.paletteTitle').textContent=preset.name+' palettes'
   const base=preset.settings
   const choices=pairings[base.art||preset.id]||[0,1]
   palettes.replaceChildren()
   for(const [name,...values] of [['Original',...colors.map(key=>base[key])],...choices.map(i=>inks[i])]){
    const tile=document.createElement('button')
    tile.type='button'
    tile.textContent=name
    const settings={}
    colors.forEach((key,i)=>{
     settings[key]=values[i]
     tile.style.setProperty('--'+key,values[i])
    })
    tile.title=values.join(' · ')
    tile.onclick=()=>{Object.assign(current().options,settings);refresh()}
    palettes.append(tile)
   }
   tiles[0].title='Original · '+makeFinish(null,base).material
  }
  for(const tile of palettes.children){
   tile.setAttribute('aria-pressed',colors.every(key=>tile.style.getPropertyValue('--'+key).trim().toLowerCase()===o[key].toLowerCase()))
  }
  const stamp=[preset.id,o.glow,o.night,o.width,o.opacity].join()
  tiles.forEach((tile,material)=>{
   tile.setAttribute('aria-pressed',material===o.material)
   if(lastSample===stamp)return
   const ctx=tile.firstChild.getContext('2d')
   ctx.fillStyle=o.night
   ctx.fillRect(0,0,144,64)
   const opt={...o,material}
   makeFinish(ctx,opt).strand(path,3,opt,true,0,0)
   tile.firstChild.style.opacity=o.opacity
  })
  lastSample=stamp
 }
 fields.push(syncAppearance)
 appearance.addEventListener('input',syncAppearance)
 tabs.insertAdjacentHTML('beforeend','<button aria-pressed="false" aria-controls="placement">Position</button>')
 aside.insertAdjacentHTML('beforeend',`<div id="placement" hidden>
 <div class="placeMap" aria-hidden="true"><i></i></div>
 <label class="cordSetting">Hang from<select id="mixSide"><option value="0">Right</option><option value="1">Left</option></select></label>
 </div>`)
 const place=$('#placement'),side=$('#mixSide')
 limits.set('side',{min:0,max:1,step:1})
 side.onchange=()=>{current().options.side=+side.value;refresh()}
 control(place,'offset','Side inset',0,144,1,' px')
 control(place,'top','Top inset',0,144,1,' px')
 control(place,'span','Embed width',80,216,1,' px')
 place.insertAdjacentHTML('beforeend','<p>Preview at 360 px wide. Placement applies to floating embeds. The full demo stays centered.</p>')
 function position(){
  const o=current().options
  if(!o)return
  const pin=place.querySelector('i')
  pin.style.width=o.span/3.6+'%'
  pin.style.left=(o.side?o.offset:360-o.offset-o.span)/3.6+'%'
  pin.style.top=o.top/3.6+'%'
 }
 place.addEventListener('input',position)
 motion.insertAdjacentHTML('beforeend','<label class="cordSetting"><input type="checkbox" id="economy">Performance mode</label>')
 limits.set('quality',{min:0,max:1,step:1})
 const eco=$('#economy')
 eco.onchange=()=>{current().options.quality=+eco.checked;refresh()}
 fields.push(()=>{
  const {options:o,preset}=current()
  if(!ids[o.reveal])o.reveal=0
  handle.value=preset.id;reveal.value=o.reveal;side.value=o.side;eco.checked=!!o.quality
  graph();position()
 })
}
