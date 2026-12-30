// Only the hosted root starts here. Direct editor links bypass this entry.
function startLanding(asset,settings,markup){
 const root=document.documentElement
 const $=selector=>document.querySelector(selector)
 const theme=$('#theme')
 const signals=new AbortController()
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal:signals.signal})
 const state=window.tmLanding={}
 const library=()=>{
  if(state.loading)return state.loading
  state.loading=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src=asset
   script.onload=resolve
   script.onerror=()=>{state.loading=null;reject(Error('Unable to load the library'))}
   document.head.append(script)
  }).catch(error=>{
   const retry=document.createElement('button')
   retry.className='btn black'
   retry.style.cssText='position:fixed;bottom:16px;left:16px;z-index:9999'
   retry.textContent='Unable to load TinyMotion. Reload'
   retry.onclick=()=>location.reload()
   document.body.append(retry)
   throw error
  })
  return state.loading
 }
 if(location.hash&&location.hash!=='#home'||location.search.includes('cord=')){library();return}
 const home=$('#home')
 home.dataset.chapter='0'
 root.style.setProperty('--header-height',$('header').offsetHeight+'px')
 $('#compare').hidden=true
 $('.storyTour button').hidden=true
 $('.storyTour button:last-child').textContent='Transitions ↓'
 $('nav a').classList.add('active')
 $('nav a').setAttribute('aria-current','page')
 $('#dial').append(theme)
 function refresh(){
  const dark=root.classList.contains('dark')
  theme.innerHTML=lakeDial(dark)
  theme.setAttribute('aria-label',dark?'Try light mode':'Try dark mode')
  $('#homeSwitch').setAttribute('aria-checked',String(dark))
 }
 function toggle(){
  if(state.toggle)return state.toggle()
  const dark=root.classList.toggle('dark')
  try{localStorage.setItem('tinymotion-theme',dark?'dark':'light')}catch{}
  refresh()
 }
 refresh()
 state.travel=setupLake(toggle)
 on($('#homeSwitch'),'click',()=>theme.click())
 const live=$('#liveCord')
 live.innerHTML=markup.replaceAll('cordHint','liveHint')
 const orbit=live.querySelector('.orbit')
 orbit.dataset.hanging=''
 const pendant=mountCord(orbit,toggle,settings,true)
 on($('#pullHint'),'click',pendant.test)
 const garden=document.createElement('button')
 garden.id='visitGarden'
 garden.textContent='Motion Garden'
 $('.storyTour').after(garden)
 const actions=['[data-jump]','#tryCord','#storySaved','.storyTour button:last-child','#visitGarden','#openKeys','#endSaved','#endTop']
 for(const selector of actions)on($(selector),'click',()=>library().then(()=>$(selector)?.click()))
 on(window,'hashchange',library)
 on(window,'scroll',()=>{if(scrollY>0)library()})
 on(window,'keydown',event=>{
  if(event.key==='?')library().then(()=>$('#openKeys').click())
 })
 on(window,'resize',()=>root.style.setProperty('--header-height',$('header').offsetHeight+'px'))
 setTimeout(()=>root.removeAttribute('data-intro'),1200)
 state.release=()=>{
  signals.abort()
  garden.remove()
  pendant.destroy()
  live.replaceChildren()
  state.scroll=scrollY
 }
}
