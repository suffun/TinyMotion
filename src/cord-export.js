// The snippet and component exports use the same player and renderer as the standalone demo.
function cordPackage(config,format,selector=''){
 if(format==='demo')return cordHTML(config)
 const side=config.side===1?'left':'right'
 const offset=Number.isFinite(config.offset)?config.offset:16
 const top=Number.isFinite(config.top)?config.top:0
 const width=Number.isFinite(config.span)&&config.span>0?config.span:144
 const anchored=config.anchorX>=0&&config.anchorY>=0
 const xy=anchored?'left:'+config.anchorX+'%;top:'+config.anchorY+'%;transform:translate(-'+config.anchorX+'%,-'+config.anchorY+'%)':side+':'+offset+'px;top:'+top+'px'
 const anchorStyle=anchored?"left:'"+config.anchorX+"%',top:'"+config.anchorY+"%',transform:'translate(-"+config.anchorX+"%,-"+config.anchorY+"%)'":''
 const engine=cordHTML(config).split('<script>')[1].split('\nconst root=document.documentElement\ntry{')[0]
 const template='<style>'+cordStyles+`
 .orbit{width:100%;height:100%;background:none;pointer-events:none}
 .orbitText,.orbit .sky{display:none}
 .handle{pointer-events:auto;color:inherit}
 </style>`+cordMarkup.replace('class="orbit"','class="orbit" data-hanging')
 const shared=engine+'\n'+`
function install(host,onThemeChange){
 const shadow=host.shadowRoot||host.attachShadow({mode:'open'})
 shadow.innerHTML=${JSON.stringify(template)}
 const root=document.documentElement
 function readTheme(){
  const theme=root.dataset.theme
  if(theme==='light'||theme==='dark')root.classList.toggle('dark',theme==='dark')
 }
 readTheme()
 const provider=new MutationObserver(readTheme)
 provider.observe(root,{attributes:true,attributeFilter:['data-theme']})
 const instance=mountCord(shadow.querySelector('.orbit'),()=>{
  const dark=root.classList.toggle('dark')
  root.dataset.theme=dark?'dark':'light'
  onThemeChange?.(root.dataset.theme)
 },${JSON.stringify(config)},true)
 ${selector?`function trigger(event){
  const button=event.target.closest?.(${cordScriptValue(selector)})
  if(button?.matches('button:enabled')&&!event.defaultPrevented){
   event.preventDefault()
   instance.test()
  }
 }
 document.addEventListener('click',trigger)
 `:''}return ()=>{${selector?"document.removeEventListener('click',trigger);":''}provider.disconnect();instance.destroy();shadow.replaceChildren()}
}`
 if(format==='react')return `'use client'
import {createElement, useEffect, useRef} from 'react'

export default function PullCord({side='${side}',top=${top},offset=${offset},width=${width},onThemeChange}){
 const host=useRef(null)
 const notify=useRef(onThemeChange)
 useEffect(()=>{notify.current=onThemeChange},[onThemeChange])
 useEffect(()=>install(host.current,value=>notify.current?.(value)),[])
 return createElement('div',{ref:host,style:{
  position:'fixed',${anchorStyle||"top,[side==='left'?'left':'right']:offset"},width,
  height:width*1.55,pointerEvents:'none',zIndex:1000
 }})
}

`+shared
 if(format==='vue')return `<script setup>
import {ref, onMounted, onBeforeUnmount} from 'vue'

const props=defineProps({
 side:{type:String,default:'${side}'},
 top:{type:Number,default:${top}},
 offset:{type:Number,default:${offset}},
 width:{type:Number,default:${width}}
})
const emit=defineEmits(['theme-change'])
const host=ref(null)
let dispose
onMounted(()=>{dispose=install(host.value,value=>emit('theme-change',value))})
onBeforeUnmount(()=>dispose?.())

${shared}
</script>

<template>
 <div ref="host" :style="{
  position:'fixed',${anchorStyle||"top:props.top+'px',[props.side==='left'?'left':'right']:props.offset+'px'"},
  width:props.width+'px',height:props.width*1.55+'px',pointerEvents:'none',zIndex:1000
 }"></div>
</template>
`
 return `<div style="position:fixed;${xy};width:${width}px;height:${Number((width*1.55).toFixed(2))}px;pointer-events:none;z-index:1000"></div>
<script>
(()=>{
${shared}
install(document.currentScript.previousElementSibling)
})()
</script>`
}
function cordScriptValue(value){
 return JSON.stringify(value).replaceAll('<','\\u003c')
}

// Runs inside the opaque preview only. Rebuild a small subset of HTML so
// edited markup cannot introduce scripts, navigation or resource elements.
function renderCordExample(markup){
 const template=document.createElement('template')
 template.innerHTML=markup
 function append(parent,node){
  if(node.nodeType===3)return parent.append(node.data)
  if(!['div','section','main','p','h1','h2','span','strong','button','style'].includes(node.localName))return
  const el=document.createElement(node.localName)
  for(const {name,value} of node.attributes){
   if(/^(id|class|title|type|name|value|role|style|aria-.+|data-.+)$/.test(name))el.setAttribute(name,value)
  }
  if(node.localName==='style')el.textContent=node.textContent
  else for(const child of node.childNodes)append(el,child)
  parent.append(el)
 }
 for(const node of template.content.childNodes)append(document.body,node)
}

function cordPerformance(config,format){
 const tips=[config.quality?'Performance mode is on. It caps canvas resolution at 1×.':'On slower phones, try Performance mode to cap canvas resolution at 1×.']
 if(config.stars>60)tips.push('Reduce density from '+config.stars+'% to 50% to draw fewer particles.')
 if(config.aFx&&config.bFx)tips.push('Try disabling one mixer layer to reduce work during the reveal.')
 if(format==='demo')tips.push('For a site header, use the HTML snippet to avoid a full-page canvas.')
 else if(config.span>144)tips.push('Reduce cord width from '+config.span+'px to 144px to shrink the canvas.')
 else if(format==='react'||format==='vue')tips.push('Mount one cord in the shared layout so navigation keeps the same player.')
 return tips.join(' ')
}

// Shared by the export dialog and the offline CLI.
function cordInstall(target,config,file){
 const theme='The cord toggles html.dark and sets data-theme on <html>. Style html.dark in your global CSS for a visible change.'
 const path=JSON.stringify('./'+file)
 switch(target){
  case 'html':return {
   format:'embed',
   help:'Paste the contents of '+file+' before </body>. Add these rules to your stylesheet.',
   sample:`html { background: ${config.light}; color: #141414; }
html.dark { background: ${config.night}; color: #ededed; }`,
   note:theme
  }
  case 'react':return {
   format:'react',
   help:'Place '+file+' beside App.jsx. Import it and render one cord inside your app.',
   sample:`import PullCord from ${path}

export default function App() {
  return <PullCord onThemeChange={theme => console.log(theme)} />
}`,
   note:theme+' onThemeChange receives “light” or “dark”.'
  }
  case 'next':return {
   format:'react',
   help:'Place '+file+' beside app/layout.jsx. Keep “use client” in the cord file. Add the import and cord to your root layout.',
   sample:`import PullCord from ${path}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <PullCord />
      </body>
    </html>
  )
}`,
   note:theme+' Pass callbacks only from a client component.'
  }
  case 'vue':return {
   format:'vue',
   help:'Place '+file+' beside App.vue in Vue 3. Merge the import and component into your existing blocks.',
   sample:`<script setup>
import PullCord from ${path}
const onTheme = theme => console.log(theme)
</script>

<template>
  <PullCord @theme-change="onTheme" />
</template>`,
   note:theme+' The theme-change event emits “light” or “dark”.'
  }
  case 'demo':return {
   format:'demo',help:'Open '+file+' directly in your browser. The complete page works offline.',
   sample:'',note:'The demo centers the cord and includes both themes.'
  }
 }
}

const cordFiles=new Map([['html','pull-cord-snippet.html'],['react','PullCord.jsx'],['next','PullCord.jsx'],['vue','PullCord.vue'],['demo','Pull-Cord.html']])

function setupCordExport(get){
 const dialog=$('#cordExport'),formats=$('#cordFormats')
 formats.setAttribute('role','group')
 formats.setAttribute('aria-label','Installation target')
 $('#exportTitle').textContent='Install your cord'
 formats.insertAdjacentHTML('beforebegin','<h3>1. Choose a framework or HTML</h3>')
 formats.insertAdjacentHTML('afterend',`
  <h3>2. Get the file</h3>
  <p id="installFile"></p>
  <details class="cordGuide" id="localInstall">
   <summary>Install the original preset with Node.js</summary>
   <p>Run from the extracted TinyMotion folder. This creates one file here and keeps existing files intact. Editor changes and button connections apply only to Download and Copy code.</p>
   <pre><code id="installCommand"></code></pre>
   <button type="button" id="copyCommand">Copy command</button>
   <p id="installHint"></p>
  </details>
  <h3 id="installStep"></h3>`)
 formats.querySelector('[data-format="demo"]').insertAdjacentHTML('beforebegin',
  '<button type="button" data-format="next" aria-pressed="false">Next.js</button><button type="button" data-format="vue" aria-pressed="false">Vue</button>')
 const buttons=all('#cordFormats button')
 $('#exportNote').insertAdjacentHTML('afterend',`
  <div id="cordConnect">
   <label><input type="checkbox" id="connectButton"> Connect an existing HTML button</label>
   <div id="selectorFields" hidden>
    <label for="cordSelector">CSS selector</label>
    <input id="cordSelector" value="#theme-toggle" spellcheck="false" aria-describedby="selectorHint">
    <small id="selectorHint" role="status"></small>
   </div>
  </div>
  <details class="cordGuide" id="providerGuide">
   <summary>Theme providers</summary>
   <p id="providerText"></p>
  </details>
  <details class="cordGuide" id="cordPlay">
   <summary>HTML playground</summary>
   <p>Edit the sample HTML and CSS around your cord. Run to preview locally. Scripts and external resources are blocked. Edits stay in the preview.</p>
   <textarea id="cordSnippet" aria-label="Sample HTML and CSS" rows="8" spellcheck="false"></textarea>
   <div class="playActions">
    <button type="button" id="runCord">Run</button>
    <button type="button" id="resetCord">Reset</button>
    <button type="button" id="copyExample">Copy sample</button>
   </div>
   <iframe title="Interactive cord preview" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>
  </details>
  <details class="cordGuide">
   <summary>Performance tips</summary>
   <p id="cordPerformance"></p>
  </details>
  <details id="exportChecks">
   <summary>Accessibility checks</summary>
   <label><input type="checkbox">Tab to the cord and check the focus ring in both themes.</label>
   <label><input type="checkbox">Press Enter or Space. Check that a screen reader announces the switch state.</label>
   <label><input type="checkbox">Enable reduced motion and verify the theme changes without a sweeping animation.</label>
  </details>
  <output id="exportSize" aria-live="polite" aria-atomic="true"></output>`)
 const step=$('#installStep'),sample=$('#exportSample').parentElement
 step.before($('#cordConnect'),$('#exportSize'),$('#exportSave').parentElement,$('#localInstall'))
 sample.insertAdjacentHTML('afterend','<button type="button" id="copyInstallSample">Copy example</button>')
 $('#exportNote').insertAdjacentHTML('beforebegin','<h3>4. Test the switch</h3>')
 $('#copyCommand').onclick=e=>copy($('#installCommand').textContent,e.currentTarget)
 $('#copyInstallSample').onclick=e=>copy($('#exportSample').textContent,e.currentTarget)
 const connect=$('#connectButton'),field=$('#cordSelector'),play=$('#cordPlay')
 const frame=play.querySelector('iframe'),editor=$('#cordSnippet')
 let selected='embed',format='embed',source,filename,example,selector='',config
 function run(){
  if(!play.open||!dialog.open||field.getAttribute('aria-invalid')==='true')return
  const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'"
  frame.srcdoc=`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}">
<body><script>(${renderCordExample.toString()})(${cordScriptValue(editor.value)})</script>
${cordPackage(config,'embed',selector)}`
 }
 function reset(){
  editor.value=example
  run()
 }
 function refresh(){
  selector=connect.checked&&format!=='demo'?field.value.trim():''
  $('#selectorFields').hidden=!connect.checked
  let valid=true
  if(connect.checked&&format!=='demo'){
   try{document.createDocumentFragment().querySelector(selector)}catch{valid=false}
  }
  field.setAttribute('aria-invalid',String(!valid))
  $('#selectorHint').textContent=valid?'Match the button itself. Use type="button" and remove any old theme toggle handler to avoid switching twice.':'Enter a valid CSS selector, such as #theme-toggle.'
  for(const id of ['exportSave','exportCopy','runCord'])$('#'+id).disabled=!valid
  if(!valid){
   $('#exportSize').textContent='Fix the selector to export.'
   frame.removeAttribute('srcdoc')
   return
  }
  source=cordPackage(config,format,selector)
  $('#exportSize').textContent=filename+' · '+new Blob([source]).size+' bytes'
  const simple=/^(?:button)?([.#])([a-zA-Z_][\w-]*)$/.exec(selector)
  const attr=simple?(simple[1]==='#'?'id':'class')+'="'+simple[2]+'"':'id="theme-toggle"'
  example=`<style>
 html { background: ${config.light}; color: #141414 }
 html.dark { background: ${config.night}; color: #ededed }
 body { padding: 16px; font: 16px system-ui }
 button { padding: 8px 12px }
</style>
${selector?(simple||selector==='button'?'':'<p>Adjust the sample to match your selector.</p>\n')+'<button type="button" '+attr+'>Switch theme</button>':'<p>Pull the cord</p>'}`
 }
 connect.onchange=()=>{refresh();reset();if(connect.checked)field.focus()}
 field.oninput=refresh
 field.onchange=reset
 play.ontoggle=()=>{if(play.open)run();else frame.removeAttribute('srcdoc')}
 dialog.addEventListener('close',()=>frame.removeAttribute('srcdoc'))
 $('#runCord').onclick=run
 $('#resetCord').onclick=reset
 $('#copyExample').onclick=e=>copy(editor.value,e.currentTarget)
 function select(value){
  selected=value
  for(const tab of buttons)tab.setAttribute('aria-pressed',tab.dataset.format===value)
  config=get()
  const target=value==='embed'?'html':value
  const handle=config.art||(config.metal?'mercury':'ember')
  filename=target==='demo'?'Pull-Cord-'+$('#cordName').textContent.replaceAll(' ','-')+'.html':cordFiles.get(target)
  const info=cordInstall(target,config,filename)
  format=info.format
  $('#installFile').textContent='Download or copy your current settings as '+filename+'.'
  $('#installCommand').textContent='node install.mjs '+handle+' '+target+(target==='demo'?' '+filename:'')
  $('#installHint').textContent=target==='demo'
   ?'Replace the filename with your preferred output path.'
   :'Append --dir '+(target==='next'?'../my-app/app':target==='html'?'../my-site':'../my-app/src')+' to choose a folder. Replace the path with yours.'
  step.textContent=target==='demo'?'3. Open the demo':'3. Add it to your page'
  sample.hidden=$('#copyInstallSample').hidden=!info.sample
  $('#cordConnect').hidden=$('#providerGuide').hidden=play.hidden=value==='demo'
  if(play.hidden)play.open=false
  const provider={
   react:'With next-themes, set attribute="data-theme" on ThemeProvider. Inside a client component under the provider, get setTheme from useTheme() and render <PullCord onThemeChange={setTheme} />.',
   vue:'With VueUse, bind useColorMode({ selector: "html", attribute: "data-theme" }) to mode and render <PullCord @theme-change="mode = $event" />.',
   embed:'For a class-based theme manager, toggle dark on <html>. For a data-theme provider, observe changes to that attribute to update your stored preference.'
  }
  $('#providerText').textContent=(provider[format]||'')+' Publish resolved light or dark values on <html> so the cord follows external changes.'
  $('#cordPerformance').textContent=cordPerformance(config,format)
  $('#exportHelp').textContent=info.help
  $('#exportSample').textContent=info.sample
  $('#exportNote').textContent='Focus the cord with Tab, then press Space twice to check both themes. '+info.note+(config.anchorX>=0&&value!=='demo'?' Placement follows your screenshot position as a percentage of the available space.':'')
  for(const check of all('#exportChecks input'))check.checked=false
  refresh()
  reset()
 }
 buttons.forEach(b=>b.onclick=()=>select(b.dataset.format))
 $('#cordCopy').onclick=()=>{select(selected);dialog.showModal();dialog.scrollTop=0;run()}
 $('#closeExport').onclick=()=>dialog.close()
 $('#exportCopy').onclick=e=>copy(source,e.currentTarget)
 $('#exportSave').onclick=()=>save(filename,source)
}
