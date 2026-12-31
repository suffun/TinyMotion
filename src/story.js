// The document owns scrolling. Each stop has a stable reading interval.
function setupStory(travel){
 const home=$('#home'),hero=$('.hero'),hanging=$('#hanging')
 const pages=[$('.welcome'),...all('.chapters section')]
 const names=['Introduction','Transitions','Pull cords','Customize','Installation','Midnight']
 const [back,next]=all('.storyTour button')
 const looks=[
  ['Silk',1,0,'506df3','A fine silver thread and a light, floating return.'],
  ['Gravity',3,1,'e5ac52','Warm brass adds weight to the swing.'],
  ['Electric',5,2,'7150ff','A larger butterfly with a violet edge and a quick snap.']
 ]
 const frame=$('.chapters iframe'),formats=all('[data-target-code]')
 const journey=setupJourney(hero,hanging,pages,frame)
 let stop=-1,override=null,look=0,manual=false,frameLook=-1,ticking=false
 const config=()=>{
  const [style,material,scale,color]=looks[look]
  return {...scenes.find(v=>v.id==='butterfly').settings,...dnaProfiles.find(p=>p.name===style).values,material,scale,glow:'#'+color}
 }
 function dress(i){
  look=i
  const [style,material,scale,color,note]=looks[i]
  $('#lookNote').textContent=note
  $('#editLook').href='#cord/butterfly?style='+style.toLowerCase()+'&material='+material+'&scale='+scale+'&glow='+color
  all('#home button[data-look]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  showCord.dress(config())
  if(!reduced.matches&&stop===3)hanging.querySelector('.disk').animate([{filter:'brightness(1.04)',opacity:.95},{filter:'brightness(1)',opacity:1}],{duration:370})
 }
 // Keep the illustrated article visible while the live player starts.
 const paper=document.createElement('div')
 paper.className='samplePaper'
 paper.setAttribute('aria-hidden','true')
 paper.innerHTML='<b>✳ Field notes</b><div>Letters<br>from the lake</div><small>Issue 01 · The last light of summer</small>'
 frame.before(paper)
 frame.classList.add('waiting')
 frame.onload=()=>{if(frame.hasAttribute('srcdoc'))frame.classList.remove('waiting')}
 let discard,loadPage,attach
 function queueSample(){
  clearTimeout(loadPage)
  if(stop===4&&attach)loadPage=setTimeout(attach,135)
 }
 window.addEventListener('scroll',queueSample,{passive:true})
 frame.onfocus=()=>attach?.()
 function sampleSite(landing){
  clearTimeout(discard)
  if(frameLook===look)return
  frameLook=look
  frame.classList.add('waiting')
  attach=()=>{
   if(stop!==4||frameLook!==look||!attach||home.hidden)return
   attach=null
   frame.srcdoc=`<!doctype html><html lang="en"><style>
  html{background:#fff5df;color:#242037;font:15px system-ui}.dark{background:#141735;color:#fcf0cb}
  body{margin:0;padding:7vw}b{font-size:5vw;letter-spacing:-.04em}
  h1{font:normal 13vw/.94 Georgia;letter-spacing:-.06em;margin:10vw 0 4vw}
  p{font-size:4vw;border-top:1px solid;padding-top:3vw}
  body>div{width:min(110px,30vw)!important;height:min(170.5px,46.5vw)!important}
  ${landing?'@keyframes land{from{opacity:0}to{opacity:1}}body>div{animation:land .18s .12s backwards}':''}
  </style><title>Lake journal</title><b>✳ Field notes</b><h1>Letters<br>from the lake</h1><p>Issue 01 &nbsp; · &nbsp; The last light of summer</p>`+cordPackage({...config(),offset:8},'embed')
  }
  queueSample()
 }
 function target(btn){
  formats.forEach(b=>b.setAttribute('aria-pressed',b===btn))
  const format=cordInstall(btn.dataset.targetCode,config(),'PullCord').format
  const copyButton=$('#takeCord')
  copyButton.textContent='Copy '+btn.textContent+' code'
  copyButton.onclick=()=>copy(cordPackage(config(),format),copyButton)
 }
 formats.forEach(b=>b.onclick=()=>target(b))
 target(formats[0])
 $('#storySaved').onclick=()=>openPersonalCollections()
 all('#home button[data-look]').forEach(b=>b.onclick=()=>{manual=true;dress(+b.dataset.look)})
 all('[data-try]').forEach(b=>b.onclick=()=>{
  const rect=b.getBoundingClientRect()
  play(effects.find(e=>e.id===b.dataset.try),{revealScene:travel.reveal,origin:[(rect.left+rect.width/2)/innerWidth,(rect.top+rect.height/2)/innerHeight]})
 })
 let destination=null
 const range=()=>home.offsetHeight-hero.offsetHeight
 function go(i){
  destination=i
  scrollTo({top:range()*i/5,behavior:reduced.matches?'instant':'smooth'})
 }
 next.onclick=()=>go((stop+1)%6)
 back.onclick=()=>go(Math.max(0,stop-1))
 $('[data-jump]').onclick=()=>{next.focus({preventScroll:true});go(1)}
 function enter(i){
  if(stop!==-1&&$('#toast a'))$('#toast').hidden=true
  const focused=document.activeElement
  if(stop!==-1&&(pages[stop].contains(focused)||$('.first-actions').contains(focused)||hanging.contains(focused))){
   if(focused.matches(':focus-visible'))next.focus({preventScroll:true})
   else focused.blur()
  }
  const last=stop
  stop=i;override=null
  home.dataset.chapter=i
  back.hidden=!i
  next.textContent=i===5?'Back to top ↑':names[i+1]+' ↓'
  if(!returning&&!reduced.matches)pages[i].animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'})
  const visible=[0,2,3,5].includes(i)
  hanging.hidden=!visible
  if(!i)showCord.home(new URLSearchParams(routeKey().split('?')[1]).get('cord'))
  if(i===2)showCord.dress(scenes.find(v=>v.id==='butterfly').settings)
  if(i===3)dress(look)
  if(i===4)sampleSite(last===3&&!reduced.matches&&!$('#stillWater').title.startsWith('Resume'))
  if(i===5)showCord.dress(newCords.find(v=>v.id==='lantern').settings)
  if(i!==4&&frameLook!==-1){
   clearTimeout(loadPage)
   if(attach){attach=null;frameLook=-1}
   clearTimeout(discard)
   discard=setTimeout(()=>{frame.classList.add('waiting');frame.removeAttribute('srcdoc');frameLook=-1},3000)
  }
  if(i)$('#pullHint span').textContent=i===5?'Pull to open':'Pull me'
  $('#pullHint').setAttribute('aria-label',i===5?'Pull to open the cord collection':$('#pullHint span').textContent+' to switch themes')
 }
 let previousRange=0,progress=0,returning=true
 function render(){
  ticking=false
  if(home.hidden||hero.parentElement!==home)return
  const length=Math.max(1,range())
  // Keep the same chapter when the viewport height changes.
  if(previousRange&&length!==previousRange){
   scrollTo({top:length*(destination===null?progress:destination/5),behavior:'instant'})
  }
  previousRange=length
  progress=Math.min(1,Math.max(0,scrollY/length))
  const p=5*progress,i=Math.round(p)
  const previous=stop,origin=i!==stop?journey.depart(stop):null
  if(i!==stop)enter(i)
  if(i===3&&!manual&&!reduced.matches){
   const idx=p<2.84?0:p<3.17?1:2
   if(idx!==look)dress(idx)
  }
  const delta=i-p,t=Math.min(1,Math.max(0,(Math.abs(delta)-.28)/.22))
  const fade=t*t*(3-2*t)
  const opacity=reduced.matches?1:1-.34*fade
  for(const [j,el] of pages.entries()){
   el.hidden=i!==j
   if(i===j){el.style.opacity=opacity;el.style.translate=reduced.matches||i===1?'none':'0 '+(delta*42*fade)+'px'}
  }
  $('.first-actions').hidden=i!==0
  $('.first-actions').style.opacity=hanging.style.opacity=opacity
  if(destination===i&&Math.abs(delta)<.02){
   destination=null
   const heading=pages[i].querySelector('h1,h2')
   heading.tabIndex=-1
   heading.focus({preventScroll:true})
  }
  travel(p,override)
  if(returning)journey.settle(i)
  else if(origin)journey.arrive(i,previous,origin,config())
 }
 function schedule(){if(!ticking){ticking=true;requestAnimationFrame(render)}}
 window.addEventListener('scroll',schedule,{passive:true})
 let settleTimer
 window.addEventListener('resize',()=>{
  if(home.hidden)return
  schedule()
  clearTimeout(settleTimer)
  settleTimer=setTimeout(()=>{if(!home.hidden)journey.settle(stop)},100)
 })
 reduced.addEventListener('change',schedule)
 for(const link of all('header a[href="#home"]'))link.addEventListener('click',e=>{
  if(routeKey()==='#home'){e.preventDefault();go(0)}
 })
 // Reset the story only when entering it, after the route has scrolled.
 // A hash change also fires while the outgoing page is still on screen.
 home.addEventListener('story-enter',()=>{
  previousRange=0;stop=-1;destination=null
  returning=true
  try{render()}finally{returning=false}
 })
 new ResizeObserver(schedule).observe(home)
 document.addEventListener('page-effect',()=>{
  if(!home.hidden&&stop>0&&stop<4){
   override=Number(document.documentElement.classList.contains('dark'))
   schedule()
  }
 })
 render()
 returning=false
}
