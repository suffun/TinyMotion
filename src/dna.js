// Presets are ordinary editor values. Sharing never requires a separate lookup.
const dnaProfiles=[
 ['Silk','Glides into place with a soft finish.',.85,.74,1.15,.75,1.25,.85,2.15,.16,.88,.85,.7,50,.2],
 ['Gravity','A weighted drop with a firm return.',1.05,1.28,.85,1.8,.8,.55,1.84,.08,.78,1.15,.85,65,.65],
 ['Dream','A slow drift with a long, floating return.',.65,.55,.85,.5,1.6,1.25,2.95,.18,.82,.75,.55,80,.1],
 ['Electric','A short, sharp pull and a bright edge.',1.65,1.85,1.05,1.4,.6,.45,.92,.64,.98,1.65,1.65,95,.8],
 ['Organic','Loose movement with a varied swing.',.95,.85,.7,.9,1.4,1.4,2.45,.31,.9,1.05,1.1,75,.25],
 ['Luxury','A measured glide with restrained reflections.',.8,1.12,1.4,1.1,.9,.35,2.24,.12,.92,1.25,.6,35,.55]
].map(([name,hint,speed,spring,damping,gravity,elasticity,swing,duration,bendIn,bendOut,lightLevel,orbit,stars,metalness])=>({
 name,hint,values:{speed,spring,damping,gravity,elasticity,swing,duration,bendIn,bendOut,lightLevel,orbit,stars,metalness}
}))
function setupDNA({studio,player,refresh,fields,current,historyState,restore}){
 const group=document.createElement('section')
 group.className='dna'
 group.innerHTML='<div><strong>Motion DNA</strong><button type="button">Original</button></div><div role="group" aria-label="Motion DNA"></div><p role="status"></p>'
 const feel=studio.querySelector('#feel')
 feel.before(group)
 const quick=document.createElement('details')
 quick.className='dnaQuick'
 quick.innerHTML='<summary>Quick spring settings</summary>'
 group.after(quick);quick.append(feel)
 const hint=group.querySelector('p'),original=group.querySelector('button')
 const keys=Object.keys(dnaProfiles[0].values)
 function use(values){
  const {options:o}=current()
  for(const key of keys)o[key]=values[key]
  refresh();player.preview()
 }
 original.onclick=()=>use(current().preset.settings)
 const tiles=dnaProfiles.map(({name,hint,values:v})=>{
  const button=document.createElement('button')
  button.type='button';button.title=hint
  let pos=1,vel=0,line=''
  const k=.014*v.spring/v.elasticity
  for(let i=0;i<94;i++){
   line+=(i?'L':'M')+(i*.82).toFixed(1)+' '+(16-13*pos).toFixed(2)
   for(let j=Math.round(i*v.speed);j<Math.round((i+1)*v.speed);j++){
    vel=(vel-pos*k-vel*Math.sqrt(k)*v.damping)*.98;pos+=vel
   }
  }
  button.innerHTML='<svg viewBox="0 0 78 30" aria-hidden="true"><path d="'+line+'"/></svg>'+name
  button.onclick=()=>use(v)
  group.querySelector('[role=group]').append(button)
  return button
 })
 function matches(o,v){return keys.every(k=>Math.abs(o[k]-v[k])<.0001)}
 function paint(){
  const {options:o,preset}=current()
  if(!preset)return
  const index=dnaProfiles.findIndex(d=>matches(o,d.values)),base=matches(o,preset.settings)
  tiles.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)))
  original.disabled=base
  const copy=index>=0?dnaProfiles[index].hint:base?'Choose a style to try its movement.':'Custom motion · '+o.duration+' s'
  if(hint.textContent!==copy)hint.textContent=copy
 }
 fields.push(paint)
 studio.querySelector('aside').addEventListener('input',paint)
 const open=document.createElement('button')
 open.textContent='History';open.type='button'
 studio.querySelector('.cordHistory').prepend(open)
 const dialog=document.createElement('dialog')
 dialog.className='dnaHistory'
 dialog.innerHTML='<div><strong>Edit history</strong><button>Close</button></div><p></p><section></section>'
 dialog.setAttribute('aria-label','Edit history')
 studio.append(dialog)
 dialog.querySelector('button').onclick=()=>dialog.close()
 open.onclick=()=>{
  const {past,checkpoint,future}=historyState()
  const list=[...past,checkpoint,...future.slice().reverse()],where=past.length
  const section=dialog.querySelector('section')
  section.replaceChildren()
  dialog.querySelector('p').textContent=current().preset.name+' · '+(list.length===1?'Your first edit will appear here.':'Select a version to restore it.')
  const names={bendIn:'Start curve',bendOut:'End curve',span:'Embed width',aFx:'Layer A',bFx:'Layer B',lightLevel:'Reflections',anchorX:'Placement',anchorY:'Placement'}
  for(let i=list.length-1;i>=0;i--){
   const entry=list[i],v=new URLSearchParams(entry.split('?')[1]),before=new URLSearchParams(list[i-1]?.split('?')[1])
   const changed=[...new Set([...v.keys(),...before.keys()])].filter(k=>v.get(k)!==before.get(k))
   const style=dnaProfiles.find(p=>matches(Object.fromEntries(v),p.values))
   const btn=document.createElement('button')
   btn.type='button';btn.disabled=i===where
   const chip=document.createElement('i')
   chip.style.background='#'+v.get('glow')
   const label=document.createElement('span')
   const k=changed[0]||'motion'
   const title=names[k]||k[0].toUpperCase()+k.slice(1)
   label.textContent=i===0?'Initial settings':style&&changed.length>4?style.name:changed.length>2?'Edited '+changed.length+' settings':title+' · '+(v.get(k)??'Default')
   btn.append(chip,label,i===where?'Current':'#'+(i+1))
   btn.onclick=()=>{
    while(past.length>i){future.push(historyState().checkpoint);restore(past.pop())}
    while(past.length<i){past.push(historyState().checkpoint);restore(future.pop())}
    dialog.close();refresh();player.preview()
   }
   section.append(btn)
  }
  dialog.showModal()
  section.querySelector('[disabled]')?.scrollIntoView({block:'nearest'})
 }
}
