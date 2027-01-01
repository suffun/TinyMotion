function setupBackdrop(stage, player, placement) {
 const orbit = stage.querySelector('.orbit')
 const foot = stage.querySelector('.cordFoot')
 const handle = orbit.querySelector('.handle')
 const original = orbit.getAttribute('data-hanging')
 const panel = document.createElement('details')
 panel.className = 'cordBackdrop'
 panel.innerHTML = `
  <summary>Preview on your site <span>Local only</span></summary>
  <div class="cbTools">
   <button type="button" class="cbToggle" aria-pressed="false">Free placement</button>
   <div class="cbZoom" role="group" aria-label="Canvas zoom" hidden>
    <button type="button" aria-label="Zoom out">−</button>
    <button type="button" title="Fit and center canvas">Fit</button>
    <button type="button" aria-label="Zoom in">+</button>
   </div>
  </div>
  <div class="cbDevices" role="group" aria-label="Canvas frame">
   <button type="button" aria-pressed="true">Desktop <span>1440 × 900</span></button>
   <button type="button" aria-pressed="false">Mobile <span>390 × 844</span></button>
  </div>
  <div class="cbSlots"></div>
  <div class="cbHelp">
   <span>Open free placement or choose a screenshot. One image works for both themes.</span>
   <button type="button" hidden>Reset position</button>
  </div>
  <div role="status"></div>`
 foot.after(panel)
 const summary = panel.querySelector('summary span')
 const help = panel.querySelector('.cbHelp span')
 const reset = panel.querySelector('.cbHelp button')
 const status = panel.querySelector('[role=status]')
 const frame = document.createElement('div')
 frame.className = 'cbFrame'
 frame.innerHTML = `<div class="cbPhoto">
  <button type="button" class="cbGrip" title="Move cord · Arrow keys · Shift for larger steps">
   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>
   </svg>
  </button>
  <button type="button" class="cbResize" title="Resize cord · Arrow keys · Shift for larger steps">⤢</button></div>`
 const photo = frame.firstElementChild
 const grip = photo.firstElementChild
 const sizing = photo.lastElementChild
 const toggle = panel.querySelector('.cbToggle')
 const zoomBar = panel.querySelector('.cbZoom')
 const [minus,fit,plus] = zoomBar.children
 frame.tabIndex = 0
 frame.setAttribute('role','group')
 frame.setAttribute('aria-label','Canvas. Arrow keys pan, plus and minus zoom, zero fits.')
 let active = false, manual = false, zoom = 1, panX = 0, panY = 0
 const slots = []
 let current = null, drag = null, disposed = false
 const devices = panel.querySelectorAll('.cbDevices button')
 const sizes = [[1440,900],[390,844]]
 let device = 0, chosen = false
 let x = 0, y = 0, rangeX = 0, rangeY = 0, scale = 1
 const clamp = value => Math.max(0, Math.min(1, value))

 function selectDevice(index) {
  stop()
  zoom = 1
  panX = panY = 0
  device = index
  devices.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)))
  sync()
 }
 devices.forEach((button,i) => button.onclick = () => {
  chosen = true
  selectDevice(i)
 })

 function place() {
  photo.style.setProperty('--cb-left', x * rangeX * scale + 'px')
  photo.style.setProperty('--cb-top', y * rangeY * scale + 'px')
  grip.setAttribute('aria-label', `Move cord with arrow keys. ${Math.round(x*100)}% across, ${Math.round(y*100)}% down. Shift for larger steps.`)
 }

 // Camera offsets stay in screen pixels and never enter the export settings.
 function pan(left,top) {
  const [w,h] = sizes[device]
  const limit = (value,size,viewport) => {
   const edge = Math.max(0,(size*scale-viewport)/2)
   return Math.max(-edge,Math.min(edge,value))
  }
  panX = limit(left,w,frame.clientWidth)
  panY = limit(top,h,frame.clientHeight)
  photo.style.transform = `translate(${panX}px,${panY}px)`
 }
 function magnify(value,cx=0,cy=0) {
  if (drag || grip.inert) return
  const next = Math.min(6,Math.max(1,value))
  panX = cx+(panX-cx)*next/zoom
  panY = cy+(panY-cy)*next/zoom
  zoom = next
  sync()
 }
 function zoomCord(factor) {
  const box = photo.getBoundingClientRect()
  const size = (placement.get().span || 144)*scale
  magnify(zoom*factor,panX-box.width/2+x*rangeX*scale+size/2,
   panY-box.height/2+y*rangeY*scale+size*.775)
 }
 plus.onclick = () => zoomCord(1.25)
 minus.onclick = () => zoomCord(.8)
 fit.onclick = () => magnify(1)
 frame.onwheel = event => {
  if (grip.inert || drag || !event.deltaY || event.ctrlKey || event.metaKey) return
  if (zoom === 1 && event.deltaY > 0) return
  event.preventDefault()
  const box = frame.getBoundingClientRect()
  magnify(zoom*(event.deltaY<0 ? 1.12 : 1/1.12),
   event.clientX-box.left-box.width/2,event.clientY-box.top-box.height/2)
 }
 frame.onkeydown = event => {
  if (event.target !== frame || drag || grip.inert || event.ctrlKey || event.metaKey || event.altKey) return
  const step = event.shiftKey ? 100 : 25
  switch(event.key) {
   case '+': case '=': zoomCord(1.25); break
   case '-': zoomCord(.8); break
   case '0': magnify(1); break
   case 'ArrowLeft': pan(panX+step,panY); break
   case 'ArrowRight': pan(panX-step,panY); break
   case 'ArrowUp': pan(panX,panY+step); break
   case 'ArrowDown': pan(panX,panY-step); break
   default: return
  }
  event.preventDefault()
 }
 function sync() {
  if (disposed || !active || !frame.clientWidth || !frame.clientHeight) return
  const [width,height] = sizes[device]
  const {side=0, offset=16, top=0, span=144, anchorX=-1, anchorY=-1} = placement.get()
  fit.textContent = zoom === 1 ? 'Fit' : Math.round(zoom*100)+'%'
  fit.setAttribute('aria-label',`Fit canvas. Zoom ${Math.round(zoom*100)} percent`)
  minus.disabled = zoom === 1
  plus.disabled = zoom === 6
  frame.classList.toggle('cbMagnified',zoom>1)
  photo.style.backgroundColor = handle.getAttribute('aria-checked') === 'true' ? placement.get().night : placement.get().light
  scale = zoom*Math.min(frame.clientWidth/width, frame.clientHeight/height)
  photo.style.width = width*scale+'px'
  photo.style.height = height*scale+'px'
  pan(panX,panY)
  sizing.setAttribute('aria-label',`Resize cord, ${span} pixels. Use arrow keys, Shift for larger steps.`)
  const size = span*scale+'px'
  const resized = photo.style.getPropertyValue('--cb-size') !== size
  photo.style.setProperty('--cb-size', size)
  // Placement is expressed in viewport pixels before scaling the preview.
  rangeX = width-span
  rangeY = height-span*1.55
  x = clamp(anchorX >= 0 ? anchorX/100 : side ? offset/rangeX : 1-offset/rangeX)
  y = clamp(anchorY >= 0 ? anchorY/100 : top/rangeY)
  if (!drag) sizing.classList.toggle("cbWest",x>.5)
  place()
  if (resized) player.resize()
 }

 function stop() {
  if (!drag) return
  const {id,patch,target} = drag
  drag = null
  if (target.hasPointerCapture(id)) target.releasePointerCapture(id)
  if (patch && !disposed) { placement.change(patch); sync() }
 }

 function refresh() {
  const dark = handle.getAttribute('aria-checked') === 'true'
  const slot = slots[Number(dark)].image ? slots[Number(dark)] : slots[Number(!dark)]
  const next = slot.image
  summary.textContent = next ? slot.name+' · Local only' : 'Local only'
  if (next !== current) {
   current?.remove()
   current = next
   if (current) photo.prepend(current)
  }
  if (active) sync()
 }

 function workspace(enabled) {
  stop()
  active = enabled
  toggle.setAttribute('aria-pressed',String(active))
  reset.hidden = zoomBar.hidden = !active
  if (!active) {
   photo.style.removeProperty('--cb-size')
   frame.replaceWith(orbit)
   if (original === null) orbit.removeAttribute('data-hanging')
   else orbit.setAttribute('data-hanging', original)
   help.textContent = 'Open free placement or choose a screenshot. One image works for both themes.'
   player.resize()
   return
  }
  orbit.replaceWith(frame)
  orbit.setAttribute('data-hanging', '')
  photo.insertBefore(orbit, grip)
  help.textContent = 'Drag the top grip to move or the corner to resize. Use arrows for precision. Zoom in and drag the background to pan.'
  selectDevice(device)
 }
 toggle.onclick = () => {
  manual = !active
  workspace(manual)
 }

 for (const name of ['Light','Dark']) {
  const row = document.createElement('div')
  row.innerHTML = `<input hidden type="file" accept="image/png,image/jpeg,image/webp,image/avif">
   <button type="button" aria-label="Choose ${name.toLowerCase()} screenshot">
    <b aria-hidden="true">+</b><span>${name} image</span>
   </button>
   <button type="button" aria-label="Remove ${name.toLowerCase()} screenshot" hidden>×</button>`
  panel.querySelector('.cbSlots').append(row)
  const [input, choose, remove] = row.children
  const slot = {name, image:null, pending:null}
  slots.push(slot)
  choose.onclick = () => input.click()
  function cancel() {
   if (slot.pending) URL.revokeObjectURL(slot.pending.src)
   slot.pending = null
   row.removeAttribute('aria-busy')
  }
  slot.clear = () => {
   cancel()
   if (slot.image) URL.revokeObjectURL(slot.image.src)
   slot.image = null
   choose.firstElementChild.style.backgroundImage = ''
   choose.firstElementChild.textContent = '+'
   choose.removeAttribute('title')
   remove.hidden = true
  }
  remove.onclick = () => {
   slot.clear()
   status.textContent = ''
   refresh()
   if (active && !current && !manual) workspace(false)
   choose.focus()
  }
  input.onchange = async () => {
   const file = input.files[0]
   if (!file) return
   input.value = ''
   cancel()
   status.textContent = ''
   if (!/^image\/(png|jpeg|webp|avif)$/i.test(file.type)) {
    status.textContent = 'Choose a PNG, JPEG, WebP or AVIF screenshot.'
    return
   }
   const image = new Image()
   image.alt = name+' screenshot'
   image.draggable = false
   slot.pending = image
   row.setAttribute('aria-busy','true')
   image.src = URL.createObjectURL(file)
   try {
    await image.decode()
   } catch {
    if (slot.pending !== image) return
    cancel()
    status.textContent = 'Couldn’t open that image. Try another screenshot.'
    return
   }
   if (slot.pending !== image || disposed) return
   slot.pending = null
   slot.clear()
   if (!chosen && !current) selectDevice(Number(image.naturalHeight > image.naturalWidth))
   slot.image = image
   choose.firstElementChild.textContent = ''
   choose.firstElementChild.style.backgroundImage = 'url("'+image.src+'")'
   choose.title = file.name
   remove.hidden = false
   refresh()
   if (!active) workspace(true)
  }
 }

 // The inspector and A/B preview borrow decoded images. Only this panel
 // owns the object URLs, including when free placement is switched off.
 frame.imageForTheme = dark => slots[Number(dark)].image
 panel.previewBackdrop = () => ({
  light:slots[0].image, dark:slots[1].image,
  width:sizes[device][0], height:sizes[device][1]
 })
 function anchors(left,down) {
  return {anchorX:Math.round(clamp(left)*10000)/100, anchorY:Math.round(clamp(down)*10000)/100}
 }
 // Keep the opposite corner fixed, then normalize against the new travel.
 function resizedPatch(start,delta) {
  const span = Math.max(80,Math.min(216,Math.round(start.span+delta)))
  const left = start.left + (start.west ? start.span-span : 0)
  const [w,h] = sizes[device]
  return {span,...anchors(left/(w-span),start.top/(h-span*1.55))}
 }
 function geometry() {
  return {span:placement.get().span || 144,left:x*rangeX,top:y*rangeY,west:sizing.classList.contains('cbWest')}
 }
 frame.onpointerdown = event => {
  if (drag || grip.inert || event.button !== 0 || handle.contains(event.target)) return
  const target = event.target.closest('.cbGrip,.cbResize') || frame
  if (target === frame && zoom === 1) return
  target.setPointerCapture(event.pointerId)
  drag = {target,id:event.pointerId,cx:event.clientX,cy:event.clientY,panX,panY,...geometry()}
 }
 frame.onpointermove = event => {
  if (drag?.id !== event.pointerId) return
  const dx = event.clientX-drag.cx, dy = event.clientY-drag.cy
  if (drag.target === frame) return pan(drag.panX+dx,drag.panY+dy)
  if (!drag.patch && !dx && !dy) return
  drag.patch = drag.target === sizing
   ? resizedPatch(drag,(drag.west ? -dx : dx)/scale)
   : anchors((drag.left+dx/scale)/rangeX,(drag.top+dy/scale)/rangeY)
  placement.preview(drag.patch)
  sync()
 }
 frame.onpointerup = frame.onpointercancel = frame.onlostpointercapture = event => {
  if (event.pointerId === drag?.id) stop()
 }
 grip.onkeydown = sizing.onkeydown = event => {
  if (drag || grip.inert || event.metaKey || event.altKey || event.ctrlKey) return
  const step = event.shiftKey ? 10 : 1
  let dx = 0, dy = 0
  switch (event.key) {
   case 'ArrowLeft': dx = -step; break
   case 'ArrowRight': dx = step; break
   case 'ArrowUp': dy = -step; break
   case 'ArrowDown': dy = step; break
   default: return
  }
  event.preventDefault()
  event.stopPropagation()
  placement.change(event.currentTarget === sizing ? resizedPatch(geometry(),dx-dy)
   : anchors(x+dx/rangeX,y+dy/rangeY))
  sync()
 }
 reset.onclick = () => {
  stop()
  placement.change({anchorX:-1,anchorY:-1})
  sync()
 }
 const resize = new ResizeObserver(sync)
 resize.observe(frame)
 const theme = new MutationObserver(refresh)
 theme.observe(handle, {attributes:true, attributeFilter:['aria-checked']})
 function cleanup() {
  if (disposed) return
  disposed = true
  stop()
  resize.disconnect()
  theme.disconnect()
  delete panel.previewBackdrop
  if (active) workspace(false)
  panel.remove()
  for (const slot of slots) slot.clear()
  refresh()
 }
 return {sync,cleanup}
}
