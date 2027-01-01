function setupGuide(){
  $('#tryCord').onclick=()=>{location.hash='cord/butterfly'}
  const mark=$('#signature')
  mark.onpointermove=e=>{
    const box=mark.getBoundingClientRect()
    mark.style.setProperty('--split',100*(e.clientX-box.left)/box.width+'%')
  }
  mark.onpointerleave=()=>mark.style.removeProperty('--split')

  const root=$('#docs'),side=document.createElement('aside'),body=document.createElement('div')
  side.innerHTML='<input type="text" placeholder="Search docs" aria-label="Search documentation"><div role="navigation" aria-label="Documentation"></div><p role="status" hidden>No matching sections</p>'
  let section=body
  for(const node of [...root.children]){
    if(node.tagName==='H2'){
      section=document.createElement('section')
      section.id='guide-'+node.textContent.toLowerCase().replace(/[^a-z0-9]+/g,'-')
      body.append(section)
    }
    section.append(node)
  }
  root.append(side,body)
  const vue=document.createElement('section')
  vue.id='guide-vue'
  vue.innerHTML='<h2>Vue</h2><p>Save the Vue export as ThemeToggle.vue beside your parent component.</p>'
  $('#guide-react').after(vue)
  for(const format of ['React','Vue']){
    const pre=document.createElement('pre')
    pre.textContent=usageExamples[format]
    $('#guide-'+format.toLowerCase()).append(pre)
  }
  const demo=document.createElement('button')
  demo.className='btn blue'
  demo.textContent='Try Eclipse on this page'
  demo.onclick=()=>play(effects.find(item=>item.id==='eclipse'))
  $('#guide-get-started').append(demo)
  const entries=[...body.querySelectorAll(':scope > section')].map(block=>{
    const link=document.createElement('a')
    link.href='#docs/'+block.id.slice(6)
    link.textContent=block.firstElementChild.textContent
    side.querySelector('div').append(link)
    return {block,link,text:block.textContent.toLowerCase()}
  })
  // Compact screens use a native topic picker with the same filtered sections.
  const topics=document.createElement('select')
  topics.setAttribute('aria-label','Jump to a topic')
  topics.add(new Option('Jump to a topic',''))
  topics.onchange=()=>{
    if(topics.value)location.hash=topics.value
    topics.value=''
  }
  side.append(topics)
  const search=side.querySelector('input')
  search.oninput=()=>{
    const query=search.value.trim().toLowerCase()
    topics.length=1
    for(const {block,link,text} of entries){
      block.hidden=link.hidden=!text.includes(query)
      if(!block.hidden)topics.add(new Option(link.textContent,link.hash))
    }
    topics.disabled=topics.length===1
    side.querySelector('p').hidden=!topics.disabled
  }
  for(const pre of body.querySelectorAll('pre')){
    if(pre.closest('details'))continue
    const source=pre.textContent,button=document.createElement('button')
    button.className='btn'
    button.textContent='Copy code'
    button.onclick=()=>copy(source,button)
    pre.before(button)
    pre.replaceChildren()
    for(const token of source.split(/(\b(?:import|from|const|function|export|default|return)\b|'[^'\n]*')/g)){
      const span=document.createElement('span')
      span.textContent=token
      pre.append(span)
    }
  }
}
function showGuide(id){
  const input=$('#docs aside input')
  input.value=''
  input.oninput()
  for(const link of all('#docs aside a'))link.classList.toggle('current',link.hash==='#docs/'+id)
  if(id)document.getElementById('guide-'+id)?.scrollIntoView({behavior:'instant'})
}
