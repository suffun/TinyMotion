// Sample a small copy only. Use linear luminance for contrast, and quantize
// RGB before counting so anti-aliased edges don't dominate the palette.
function analyzeScreen(source){
  const sample=document.createElement('canvas')
  sample.width=sample.height=96
  const ctx=sample.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,96,96)
  ctx.drawImage(source,0,0,96,96)
  const pixels=ctx.getImageData(0,0,96,96).data
  const bins=new Map(), light=[]
  const linear=n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4
  for(let i=0;i<pixels.length;i+=4){
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
    light.push(.2126*linear(r)+.7152*linear(g)+.0722*linear(b))
    const key=(r>>5)*64+(g>>5)*8+(b>>5)
    const bin=bins.get(key)||[0,0,0,0]
    bin[0]+=r;bin[1]+=g;bin[2]+=b;bin[3]++
    bins.set(key,bin)
  }
  // Neighbor contrast distinguishes dense interfaces from large open areas.
  let edges=0
  for(let i=96;i<light.length;i++){
    if(i%96&&(Math.abs(light[i]-light[i-1])>.12||Math.abs(light[i]-light[i-96])>.12))edges++
  }
  const busy=edges/light.length>.12
  light.sort((a,b)=>a-b)
  const brightness=light.reduce((a,b)=>a+b)/light.length
  const contrast=(light[Math.floor(light.length*.98)]+.05)/(light[Math.floor(light.length*.02)]+.05)
  const palette=[]
  for(const bin of [...bins.values()].sort((a,b)=>b[3]-a[3])){
    const rgb=bin.slice(0,3).map(v=>Math.round(v/bin[3]))
    if(palette.every(c=>Math.hypot(...c.map((v,i)=>v-rgb[i]))>42))palette.push(rgb)
    if(palette.length===6)break
  }
  const saturation=c=>Math.max(...c)-Math.min(...c)
  const accent=palette.slice().sort((a,b)=>saturation(b)-saturation(a))[0]
  const dark=brightness<.36, neutral=saturation(accent)<32
  const warm=accent[0]>accent[2]+18
  const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')
  const choices=neutral?['liquid-metal','ink-bleed']:warm?['eclipse','ink-bleed']:dark?['neural-network','black-hole']:['butterfly-aurora','pixel-dissolve']
  choices.push(neutral?'glass-shatter':warm?'liquid-metal':dark?'eclipse':'neural-network')
  if(busy)choices.sort((a,b)=>Number(['pixel-dissolve','neural-network'].includes(a))-Number(['pixel-dissolve','neural-network'].includes(b)))
  const cords=neutral?[['mercury','Mercury'],['hourglass','Hourglass']]:warm?[['lantern','Japanese Lantern'],['ember','Ember']]:dark?[['galaxy','Pocket Universe'],['bioluminescence','Bioluminescence']]:[['water','Water Universe'],['butterfly','Butterfly Effect']]
  // Rotate chroma by 180 degrees while keeping the original lightness.
  const sum=Math.min(...accent)+Math.max(...accent)
  const pair=neutral?['#5369aa','#d19e68']:[hex(accent),hex(accent.map(n=>sum-n))]
  return {busy,brightness,contrast,palette:palette.map(hex),pair,choices,cords,dark,
    intensity:busy||contrast>6?'Subtle':'Medium',ms:busy||contrast>6?1250:dark?1900:1600,
    tone:neutral?'neutral':warm?'warm':'cool'}
}

function showMatch(result){
  const panel=$('#matchResult')
  panel.hidden=!result
  panel.replaceChildren()
  if(!result)return
  const {brightness,contrast,palette,pair,choices,cords,dark,intensity:level,ms,tone}=result
  function add(tag,text,parent=panel){
    const el=document.createElement(tag)
    el.textContent=text
    parent.append(el)
    return el
  }
  add('strong',(result.busy?'Detailed':'Open')+' · '+(dark?'Dark':'Light')+' · '+tone)
  add('p',Math.round(brightness*100)+'% luminance · '+contrast.toFixed(1)+':1 tonal range')
  add('p','Sampled colors · Select a color to set the starting tint.')
  const colors=add('div','')
  for(const color of palette){
    const swatch=add('button','',colors)
    swatch.style.background=color
    swatch.title=color
    swatch.setAttribute('aria-label','Use '+color+' as starting tint')
    swatch.onclick=()=>{start.value=color;tint.value=45;replay()}
  }
  add('p','For this '+(dark?'dark':'light')+', '+tone+' palette, try '+level.toLowerCase()+' motion over '+(ms/1000)+' s.')
  const tintRow=add('div','')
  for(const color of pair){
    const chip=add('span',color,tintRow)
    chip.style.setProperty('--chip',color)
  }
  const reasons={
    'liquid-metal':'Reflective edges pick up the palette without adding a busy pattern.',
    'glass-shatter':'Angular fragments give restrained colors a sharper rhythm.',
    'ink-bleed':'Soft branching brings texture to flat areas.',
    eclipse:'A gradual shadow keeps the shift between themes gentle.',
    'black-hole':'A compact lens lets the dark background frame the movement.',
    'neural-network':'Fine pulses echo the cool highlights in your image.',
    'butterfly-aurora':'Translucent wings keep a bright layout feeling light.',
    'pixel-dissolve':'Small fragments carry the accent color across the page.'
  }
  add('strong','Try a recommended preset')
  const actions=add('div','')
  for(const id of choices){
    const item=effects.find(entry=>entry.id===id)
    const suggestion=add('section','',actions)
    add('p',reasons[id],suggestion)
    add('button','Preview '+item.name,suggestion).onclick=()=>{
      current=item
      effect.value=id
      restoreEdit('')
      duration.value=ms
      direction.selectedIndex=Number(dark)
      intensity.value=level
      start.value=pair[0];end.value=pair[1];tint.value=45
      renderFine()
      bind(current)
      if(matchMedia('(max-width:960px)').matches){
        $('#studio .stage').scrollIntoView({block:'start',behavior:'instant'})
      }
      replay()
    }
  }
  const compare=add('button','Compare on screenshot')
  compare.className='btn'
  compare.onclick=()=>compareMatches(result)
  add('strong','Matching pull cords')
  const links=add('div','')
  for(const [id,name] of cords)add('a',name+' ↗',links).href='#cord/'+id
}
