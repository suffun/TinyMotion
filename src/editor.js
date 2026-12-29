function setupEditor(){
 const find=id=>document.getElementById(id)
 const source=find('source'),gutter=find('numbers'),highlight=find('highlight')
 const drafts=new Map(),panel=source.closest('.editor')
 let generated=''
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const tokens=/(\/\*[\s\S]*?\*\/|\/\/[^\n]*|<!--[\s\S]*?-->)|("(?:\\.|[^"\n\\])*"|'(?:\\.|[^'\n\\])*'|\x60(?:\\.|[^\x60\\])*\x60)|(\b(?:const|var|let|return|new|for|of|in|if|else|switch|case|default|true|false|function|export|import|from|throw|try|catch|typeof|instanceof|null|undefined|async|await|class)\b)|(\b\d+(?:\.\d+)?\b)|(<?\/?[a-zA-Z_$][\w$-]*(?=\s*\(|[ >]?\s*>)|<\/?[a-zA-Z]+)|([{}[\]()])/g
 function sync(){
  highlight.scrollTop=gutter.scrollTop=source.scrollTop
  highlight.scrollLeft=source.scrollLeft
 }
 function cursor(){
  const start=source.selectionStart,prev=source.value.slice(0,start)
  find('caret').textContent='Ln '+prev.split('\n').length+'   Col '+(start-prev.lastIndexOf('\n'))
 }
 function paint(){
  const value=source.value,lines=value.split('\n').length
  let html='',index=0
  for(const match of value.matchAll(tokens)){
   html+=escape(value.slice(index,match.index))+'<span class="tok'+match.slice(1).findIndex(Boolean)+'">'+escape(match[0])+'</span>'
   index=match.index+match[0].length
  }
  highlight.innerHTML=html+escape(value.slice(index))+'\n'
  gutter.textContent=Array.from({length:lines},(_,i)=>i+1).join('\n')+'\n'
  find('stats').textContent=lines+' lines   ·   '+(new Blob([value]).size/1024).toFixed(1)+' KB'
  find('restore').disabled=value===generated
  find('dirty').textContent=value!==generated?'Modified':''
  sync();cursor()
 }
 source.onscroll=sync
 source.addEventListener('selectionchange',cursor)
 source.onkeyup=source.onclick=cursor
 source.oninput=()=>{
  if(source.value!==generated)drafts.set(generated,source.value)
  else drafts.delete(generated)
  paint()
 }
 find('restore').onclick=()=>{source.value=generated;source.oninput()}
 function expand(on){
  panel.classList.toggle('wide',on)
  document.body.classList.toggle('editing',on)
  find('expand').setAttribute('aria-label',on?'Collapse editor':'Expand editor')
  sync()
 }
 find('expand').onclick=()=>expand(!panel.classList.contains('wide'))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('wide')){e.preventDefault();expand(false)}})
 window.addEventListener('hashchange',()=>expand(false))
 return (value,file)=>{
  if(generated===value)return
  generated=value
  find('file').textContent=file
  source.value=drafts.get(value)??value
  source.setSelectionRange(0,0)
  source.scrollTop=source.scrollLeft=0
  paint()
 }
}
function segmentControl(select){
 const group=document.createElement('div')
 const label=select.parentElement, title=label.firstChild.textContent
 const wrapper=document.createElement('div')
 wrapper.className='field'
 wrapper.textContent=title
 group.setAttribute('role','group')
 group.setAttribute('aria-label',title)
 group.className='seg '+select.id
 label.replaceWith(wrapper)
 select.hidden=true
 wrapper.append(select,group)
 const buttons=Array.from(select.options,(option,i)=>{
  const b=document.createElement('button')
  b.textContent=option.textContent
  if(select.id==='position'){
   b.title=option.textContent
   b.setAttribute('aria-label',b.title)
   b.textContent=''
   b.innerHTML='<span></span>'
  }
  b.onclick=()=>{select.selectedIndex=i;sync();select.dispatchEvent(new Event('change'))}
  group.append(b);return b
 })
 function sync(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',select.selectedIndex===i))}
 sync()
 return sync
}
