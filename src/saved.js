// Shared local collection for transition and cord studios. Only validated control values enter exports.
function localList(key){
 try{
  const value=JSON.parse(localStorage.getItem('tm.'+key)||'[]')
  return Array.isArray(value)?value:[]
 }catch{return []}
}
function storeList(key,value){
 try{localStorage.setItem('tm.'+key,JSON.stringify(value));return true}
 catch{notice('Storage unavailable. Copy a link to keep your settings.');return false}
}
const favorites=new Set(localList('favorites').filter(id=>typeof id==='string'&&id!=='transition:smoke'))
const savedCreations=new Map()
let personalCollections=localList('collections').filter(item=>
 item&&typeof item.name==='string'&&item.name.trim()&&Array.isArray(item.ids)
).map(item=>({name:item.name,ids:[...new Set(item.ids.filter(id=>favorites.has(id)))]}))

function favoriteButton(id,name,changed){
 const button=document.createElement('button')
 button.className='favorite'
 button.type='button'
 button.setAttribute('aria-label','Favorite '+name)
 button.setAttribute('aria-pressed',favorites.has(id))
 button.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 21 3.6 12.4C-2 6.5 6.3-.5 12 6.1 17.7-.5 26 6.5 20.4 12.4Z"/></svg>'
 savedCreations.set(id,name)
 button.onclick=()=>{
  const next=new Set(favorites)
  const removing=next.has(id)
  const groups=personalCollections.filter(group=>group.ids.includes(id))
  if(groups.length&&!confirm('Remove '+name+' from Favorites and '+groups.length+' personal collection'+(groups.length===1?'':'s')+'?'))return
  if(removing)next.delete(id)
  else next.add(id)
  if(!storeList('favorites',[...next]))return
  if(groups.length){
   for(const group of groups)group.ids=group.ids.filter(key=>key!==id)
   storeList('collections',personalCollections)
  }
  if(removing)favorites.delete(id)
  else favorites.add(id)
  button.setAttribute('aria-pressed',favorites.has(id))
  changed()
  refreshCollectionBars()
  if(button.closest('article')?.hidden){
   button.closest('#library, #cordGallery')?.querySelector('.openCollections')?.focus()
  }
 }
 return button
}
function presetDialog(title,hash,apply){
 const dialog=$('#savedDialog'),form=dialog.querySelector('form'),field=form.querySelector('input')
 const entries=$('#savedEntries'),label=$('#savedState')
 const key=hash.split('?')[0]
 let records=localList('presets').filter(v=>v&&typeof v.name==='string'&&typeof v.hash==='string'&&/^#(studio|cord)\/[a-z0-9-]+\?/.test(v.hash))
 function render(){
  entries.replaceChildren()
  const matching=records.filter(v=>v.hash.split('?')[0]===key).sort((a,b)=>Number(!!b.star)-Number(!!a.star))
  label.textContent=matching.length?'Saved on this device':'No presets saved for '+title+' yet.'
  for(const item of matching){
   const row=document.createElement('div'),load=document.createElement('button'),remove=document.createElement('button')
   load.textContent=item.name;load.title='Apply '+item.name
   const poster=posters[key.replace('#studio/','')]
   if(key.startsWith('#studio/') && poster){
    const thumb=new Image()
    thumb.src=poster
    thumb.alt=''
    thumb.className='presetThumb'
    const params=new URLSearchParams(item.hash.split('?')[1])
    const meta=document.createElement('small')
    meta.textContent=Number(params.get('ms'))+' ms'
    load.prepend(thumb)
    load.append(meta)
   }
   load.onclick=()=>{dialog.close();apply(item.hash);notice('Applied '+item.name)}
   remove.className='icon';remove.innerHTML=icon('remove')
   remove.setAttribute('aria-label','Delete '+item.name)
   remove.onclick=()=>{
    const next=records.filter(record=>record!==item)
    if(!storeList('presets',next))return
    records=next;render();field.focus()
   }
   const star=document.createElement('button')
   star.className='icon'
   star.textContent=item.star?'★':'☆'
   star.setAttribute('aria-label','Favorite '+item.name)
   star.setAttribute('aria-pressed',String(!!item.star))
   star.onclick=()=>{
    const next=records.map(v=>v===item?{...v,star:!v.star}:v)
    if(!storeList('presets',next))return
    records=next;render()
    Array.from(entries.querySelectorAll('[aria-pressed]')).find(b=>b.getAttribute('aria-label')===star.getAttribute('aria-label'))?.focus()
   }
   row.append(load,star,remove);entries.append(row)
  }
 }
 $('#savedTitle').textContent=title+' presets'
 field.value=''
 form.onsubmit=e=>{
  e.preventDefault()
  const name=field.value.trim()
  if(!name)return field.focus()
  if(records.some(v=>v.name===name&&v.hash.split('?')[0]===key)){
   label.textContent='That name is taken. Choose another name.';field.select();return
  }
  const next=[{name,hash},...records]
  if(!storeList('presets',next)){label.textContent='Storage unavailable. Use Copy link instead.';return}
  records=next;field.value='';render();label.textContent='Saved '+name+' on this device.'
 }
 $('#closeSaved').onclick=()=>dialog.close()
 render();dialog.showModal();field.focus()
}

// Install after both galleries register their cards and the offline template is captured.
function refreshCollectionBars(){
 for(const bar of document.querySelectorAll('.personalBar')){
  bar.querySelector('span').textContent=favorites.size+' favorite'+(favorites.size===1?'':'s')
  const chips=bar.querySelector('div')
  chips.replaceChildren()
  for(const group of personalCollections){
   const chip=document.createElement('button')
   chip.type='button'
   chip.textContent=group.name+' · '+group.ids.length
   chip.setAttribute('aria-haspopup','dialog')
   chip.onclick=()=>openPersonalCollections(group)
   chips.append(chip)
  }
 }
}
queueMicrotask(()=>{
 for(const cards of document.querySelectorAll('#cards, #cordCards')){
  const bar=document.createElement('div')
  bar.className='personalBar'
  bar.innerHTML='<button type="button" class="openCollections" aria-haspopup="dialog"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M2 5h8l2 3h10v12H2z"/></svg>My collections</button><span></span><div></div>'
  bar.querySelector('button').onclick=()=>openPersonalCollections()
  if(cards.id==='cards')document.querySelector('.collection-meta').append(bar);else {
   bar.append(document.querySelector('#randomCord'))
   cards.before(bar)
  }
 }
 refreshCollectionBars()
})

function openPersonalCollections(group){
 const opener=document.activeElement
 const dialog=document.createElement('dialog')
 dialog.id='personalCollections'
 dialog.setAttribute('aria-labelledby','personalTitle')
 dialog.innerHTML=`
  <div class="personalRow"><h2 id="personalTitle">My collections</h2><button type="button" aria-label="Close collections">Close</button></div>
  <p>Heart cords and transitions to organize them here. Saved in this browser.</p>
  <div class="personalRow"><select aria-label="View collection"></select><button type="button">New collection</button></div>
  <div class="personalRow" id="personalTools"></div>
  <form hidden><input required maxlength="40" aria-label="Collection name" placeholder="Collection name"><button type="submit"></button><button type="button">Cancel</button></form>
  <p role="status"></p><ul></ul>`
 document.body.append(dialog)
 const select=dialog.querySelector('select'),form=dialog.querySelector('form')
 const [field,submit,cancel]=form.elements
 const [close,create]=dialog.querySelectorAll('.personalRow button')
 const tools=dialog.querySelector('#personalTools'),status=dialog.querySelector('[role=status]'),list=dialog.querySelector('ul')
 let editing=false,dirty=false
 dialog.onkeydown=e=>e.stopPropagation()
 close.onclick=()=>dialog.close()
 dialog.onclose=()=>{
  dialog.remove()
  if(dirty){
   const bar=opener.closest('.personalBar')
   refreshCollectionBars()
   if(bar&&!opener.isConnected)bar.querySelector('button').focus({preventScroll:true})
  }
 }
 function save(next){
  if(!storeList('collections',next)){
   status.textContent='Could not save changes. Check browser storage.'
   return false
  }
  personalCollections=next
  dirty=true
  return true
 }
 function action(label,handler){
  const button=document.createElement('button')
  button.type='button'
  button.textContent=label
  button.onclick=handler
  tools.append(button)
  return button
 }
 function nameForm(rename){
  form.hidden=false
  field.value=rename?group.name:''
  submit.textContent=rename?'Rename':'Create'
  select.disabled=create.disabled=tools.hidden=true
  status.textContent=''
  field.focus()
  field.select()
  form.onsubmit=e=>{
   e.preventDefault()
   const name=field.value.trim()
   if(!name||personalCollections.some(item=>(!rename||item!==group)&&item.name.toLowerCase()===name.toLowerCase())){
    status.textContent=name?'That collection already exists. Choose another name.':'Enter a collection name.'
    field.select()
    return
   }
   const next={name,ids:rename?group.ids:[]}
   if(!save(rename?personalCollections.map(item=>item===group?next:item):[...personalCollections,next]))return
   group=next
   editing=!rename
   render()
   select.focus()
  }
 }
 create.onclick=()=>nameForm(false)
 cancel.onclick=()=>{render();select.focus()}
 select.onchange=()=>{
  group=personalCollections[select.selectedIndex-1]
  editing=false
  render()
 }
 function render(){
  form.hidden=true
  select.disabled=create.disabled=tools.hidden=false
  select.replaceChildren(new Option('All favorites'))
  for(const item of personalCollections)select.add(new Option(item.name))
  select.selectedIndex=personalCollections.indexOf(group)+1
  tools.replaceChildren()
  if(group){
   action(editing?'Done':'Edit favorites',()=>{
    editing=!editing
    render()
    tools.firstChild.focus()
   })
   if(!editing){
    action('Rename',()=>nameForm(true))
    action('Delete',()=>{
     if(!confirm('Delete “'+group.name+'”? Your favorites will stay saved.'))return
     if(!save(personalCollections.filter(item=>item!==group)))return
     group=null
     render()
     select.focus()
    })
   }
  }
  list.replaceChildren()
  const ids=[...favorites].filter(id=>savedCreations.has(id)&&(!group||editing||group.ids.includes(id)))
  function summary(){
   if(!ids.length)return favorites.size?'Empty collection. Choose Edit favorites to add creations.':'No favorites yet. Tap a heart on any card to get started.'
   if(editing)return group.ids.length+' selected · Changes save automatically'
   return ids.length+(ids.length===1?' creation':' creations')
  }
  status.textContent=summary()
  for(const id of ids){
   const row=document.createElement('li'),entry=document.createElement(editing?'label':'a')
   const [type,slug]=id.split(':')
   const kind=document.createElement('small')
   kind.textContent=type==='cord'?'Cord':'Transition'
   if(editing){
    const check=document.createElement('input')
    check.type='checkbox'
    check.checked=group.ids.includes(id)
    check.onchange=()=>{
     const next={name:group.name,ids:check.checked?[...group.ids,id]:group.ids.filter(key=>key!==id)}
     if(!save(personalCollections.map(item=>item===group?next:item))){
      check.checked=!check.checked
      return
     }
     group=next
     status.textContent=summary()
    }
    entry.append(check)
   }else{
    entry.href=(type==='cord'?'#cord/':'#studio/')+slug
    entry.onclick=()=>dialog.close()
   }
   entry.append(savedCreations.get(id),kind)
   row.append(entry)
   list.append(row)
  }
 }
 render()
 dialog.showModal()
 select.focus()
}
