function setupStudioLayout(){
  const layout=$('#studio .studio'),stage=layout.querySelector('.stage')
  const move=$('#movePanel'),resize=$('#resizePanel')
  const compare=$('#compareThemes'),split=$('#splitThemes'),after=$('#afterTheme')
  const wide=matchMedia('(min-width:961px)')
  function dock(right){
    layout.classList.toggle('previewRight',right)
    move.setAttribute('aria-pressed',right)
    move.title=right?'Move preview left':'Move preview right'
  }
  function resizePanel(value){
    const width=Math.round(Math.max(46,Math.min(72,value)))
    layout.style.setProperty('--previewWidth',width+'%')
    resize.setAttribute('aria-valuenow',width)
    resize.setAttribute('aria-valuetext',width+' percent')
  }
  function drag(handle,change){
    let start,dragged=false
    handle.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      dragged=false
      start=e.clientX
      handle.setPointerCapture(e.pointerId)
      closePlacement()
    }
    handle.onpointermove=e=>{
      if(!handle.hasPointerCapture(e.pointerId)||Math.abs(e.clientX-start)<5)return
      dragged=true
      const rect=layout.getBoundingClientRect()
      change(100*(e.clientX-rect.left)/rect.width)
    }
    if(handle===move)handle.onclick=e=>{if(!dragged||!e.detail)dock(!layout.classList.contains('previewRight'))}
  }
  drag(move,value=>dock(value>50))
  move.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();dock(e.key==='ArrowRight')
    }
  }

  drag(resize,n=>resizePanel(layout.classList.contains('previewRight')?100-n:n))
  resize.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    const step=(e.key==='ArrowRight'?2:-2)*(layout.classList.contains('previewRight')?-1:1)
    resizePanel(e.key==='Home'?46:e.key==='End'?72:Number(resize.getAttribute('aria-valuenow'))+step)
  }
  $('#restoreLayout').onclick=()=>{
    dock(false);layout.style.removeProperty('--previewWidth')
    resize.setAttribute('aria-valuenow',Math.round(100*stage.offsetWidth/layout.clientWidth))
    resize.removeAttribute('aria-valuetext')
  }
  function divide(){
    after.style.clipPath='inset(0 0 0 '+split.value+'%)'
    split.style.setProperty('--cut',split.value+'%')
    split.setAttribute('aria-valuetext',split.value+' percent before')
  }
  split.oninput=divide
  function endComparison(){
    after.hidden=split.hidden=true
    after.removeAttribute('srcdoc')
    compare.setAttribute('aria-pressed','false')
    compare.textContent='Before / after'
  }
  compare.onclick=()=>{
    if(!after.hidden)return endComparison()
    closePlacement()
    update(false)
    after.style.width=preview.style.width
    after.onload=()=>{
      if(after.hidden)return
      const root=after.contentDocument.documentElement
      root.classList.toggle('dark',direction.selectedIndex===0)
    }
    after.srcdoc=sample(current,'demo')
    after.hidden=split.hidden=false
    compare.setAttribute('aria-pressed','true')
    compare.textContent='End comparison'
    divide()
    split.focus({preventScroll:true})
  }
  split.onkeydown=e=>{if(e.key==='Escape'){endComparison();compare.focus()}}
  wide.onchange=closePlacement
  return ()=>{if(!after.hidden)endComparison()}
}
const endComparison=setupStudioLayout()
