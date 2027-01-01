import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=p=>fs.readFileSync(p,'utf8')
const folder='src/'
const font=fs.readFileSync(folder+'geist.woff2').toString('base64')
const serif=fs.readFileSync(folder+'mono.woff2').toString('base64')
const mark=read(folder+'mark.svg').trim()
fs.writeFileSync('assets/brand/TinyMotion.svg',mark)
for(const [mode,color] of [['light','#141414'],['dark','#ededed']]){
 const lockup=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 278 56" width="556" height="112" role="img" aria-label="TinyMotion">
 <style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font});font-weight:200 800}</style>
 ${mark.replace('#2432A8',mode==='light'?'#2432A8':'#8C9BFF')}
 <text x="76" y="40" fill="${color}" font-family="Geist,Arial,sans-serif" font-size="39" letter-spacing="-2.15" font-weight="740">tinymotion</text>
</svg>`
 fs.writeFileSync('assets/brand/TinyMotion-'+mode+'.svg',lockup)
}
const ref=read('src/effects/Eclipse.html')
const engineLicense=ref.match(/<!-- (MIT License[\s\S]*?)-->/)[1].trim()
const license='TinyMotion and original animations\nCopyright (c) 2026 Sufiyan Khan\n\nThird-party code — Symbiote animation engine\n'+engineLicense+'\n'
// A secondary renderer contributes artwork only. One wash controls page contrast.
const core=ref.slice(ref.indexOf('function symbiote('),ref.indexOf('// Draw contours'))
.replace("const ink = layer('ink')", "const ink = layer('ink')\n    let accent, drawAccent")
.replace('const events = new AbortController()', 'const events = new AbortController(); ink.playbackSignal=events.signal')
.replace('document.body.append(wash, ink)', `document.body.append(wash, ink)
      const syncControls=options.trackWash?.(wash,events.signal)
      if (overlay) {
        accent = layer('accent')
        const field = overlay(button,{fieldOnly:true,particleScale})
        drawAccent = field(accent,document.createElement('canvas'),rect.left+rect.width/2,rect.top+rect.height/2,dark,mobile,makeWash)
        document.body.append(accent)
      }`)
.replace('ink.remove()', 'ink.remove(); accent?.remove()')
// Textured strokes can incur a cold rasterization delay. Keep the original
// timeout and visibility guards but avoid skipping the first brush pass.
.replace('if (elapsed > 250) return finish()', 'if (elapsed > 250 && !render.limitFrameGap) return finish()')
.replace('(state.dark ? elapsed : -elapsed) / ms', '(state.dark ? 1 : -1) * Math.min(elapsed,render.limitFrameGap || Infinity) / ms')
.replace('if (elapsed >= 15)', 'if (elapsed > 0)')
.replace('render(progress)',`const t=dark?progress:1-progress
            const eased=easing==='custom'?3*t*(1-t)*((1-t)*curve[0]+t*curve[1])+t*t*t:easing==='ease-in'?t*t:easing==='ease-out'?1-(1-t)**2:easing==='ease-in-out'?t*t*(3-2*t):t
            render(dark?eased:1-eased)
            syncControls?.()
            if(drawAccent){
              accent.style.opacity=String(blend*Math.sin(Math.PI*t)**0.65)
              drawAccent(dark?eased:1-eased)
            }
            if(tint>0){
              const ctx=ink.getContext('2d')
              ctx.save()
              ctx.resetTransform()
              ctx.globalCompositeOperation='source-atop'
              ctx.globalAlpha=Math.min(tint,1)
              const gradient=ctx.createLinearGradient(0,ink.height,ink.width,0)
              gradient.addColorStop(0,startColor)
              gradient.addColorStop(1,endColor)
              ctx.fillStyle=gradient
              ctx.fillRect(0,0,ink.width,ink.height)
              ctx.restore()
            }`)
.replace('options.createField ?? makeField','options.createField')
.replace('const rect = button.getBoundingClientRect()',`const actual=button.getBoundingClientRect()
    const rect = origin ? {left:origin[0]*innerWidth,top:origin[1]*innerHeight,width:0,height:0} : actual.bottom<0||actual.top>innerHeight ? {left:innerWidth-42,top:42,width:0,height:0} : actual`)
.replace('const ink = layer(\'ink\')',`const ink = layer('ink')
    ink.style.opacity = intensity==='Subtle'?'.62':'1'
    if(intensity==='Extreme') ink.style.filter='saturate(1.55) contrast(1.16)'`)
.replace('const holes = []', `const holes = []
  // Follow the silhouettes of marked SVG artwork without cutting a rectangular
  // hole through the revealed page. Read transforms again as the artwork tilts.
  const artwork = []
  for (const group of document.querySelectorAll('[data-symbiote-art]')) {
    const r = group.getBoundingClientRect()
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= h) continue
    const matrix = group.getScreenCTM?.()
    if (!matrix) continue
    const inverse = matrix.inverse()
    const path = new Path2D()
    for (const el of group.querySelectorAll('path[d]')) {
      const local = el.getScreenCTM()
      if (local) path.addPath(new Path2D(el.getAttribute('d')), inverse.multiply(local))
    }
    artwork.push({el:group, path})
  }`)
.replace('img,video,canvas,[data-symbiote-ignore]','img,video,canvas,[data-symbiote-ignore],iframe')
.replace('holes.push([r.left, r.top, r.width, r.height])',`const holder=el.parentElement
    // The panoramic artwork already excludes the entire viewport below the header.
    // Merge its identical canvas rectangles and avoid clearing them on every frame.
    if(holder?.classList.contains('almanac')&&r.left<=0&&r.right>=w&&r.bottom>=h){
     if(holes.some(hole=>hole.panorama))continue
     holes.push({r:holder.parentElement.getBoundingClientRect(),radius:0,panorama:true})
     continue
    }
    // The poster zooms on hover. Its visible area stays inside the
    // frame's padding edge, leaving the border in the theme reveal.
    if(holder?.matches('#library #cards .art')){
      if(holes.some(hole=>hole.frame===holder))continue
      const frame=holder.getBoundingClientRect()
      const style=getComputedStyle(holder)
      const inset=parseFloat(style.borderLeftWidth)
      holes.push({frame:holder,r:{
        left:frame.left+inset,top:frame.top+inset,
        width:frame.width-2*inset,height:frame.height-2*inset
      },radius:Math.max(0,parseFloat(style.borderTopLeftRadius)-inset)})
      continue
    }
    const radius=parseFloat(getComputedStyle(el).borderTopLeftRadius)||(holder && getComputedStyle(holder).overflow==='hidden' ? parseFloat(getComputedStyle(holder).borderTopLeftRadius):0)
    holes.push({r, radius, transparent:el.matches('canvas[data-transparent]')?el:null})`)
.replace('return (boundary) => {',`const panorama=holes.find(hole=>hole.panorama)
  if(panorama){
    ctx.beginPath();ctx.rect(0,0,w,Math.max(0,panorama.r.top));ctx.clip()
    holes.splice(holes.indexOf(panorama),1)
  }
  const paintScene=revealScene?.(spreading)
  return (boundary) => {
    paintScene?.(boundary)`)
.replace('for (const hole of holes) ctx.clearRect(...hole)',`canvas.trackPreviews?.(boundary)
    if(artwork.length){
      const shape=new Path2D()
      for(const {el,path} of artwork){
        const matrix=el.getScreenCTM()
        if(matrix)shape.addPath(path,matrix)
      }
      ctx.save()
      ctx.globalCompositeOperation='destination-out'
      ctx.fill(shape)
      ctx.restore()
    }
    for(const {r,radius,transparent} of holes){
      const box=[r.left,r.top,r.width,r.height]
      if(transparent){
        ctx.save()
        ctx.globalCompositeOperation='destination-out'
        ctx.drawImage(transparent,...box)
        ctx.restore()
      }else if(radius && ctx.roundRect){
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(...box,radius)
        ctx.clip()
        ctx.clearRect(...box)
        ctx.restore()
      }else ctx.clearRect(...box)
    }`)
.replace('catch {\n            return lost()', 'catch (error) {\n            console.warn(error);return lost()')
.replace('catch {\n      lost()', 'catch (error) {\n      console.warn(error);lost()')
// The gallery shares the runtime. Standalone exports inline the same source.
const runtimeArgs='intensity,easing,tint,startColor,endColor,origin,overlay,blend,curve,particleScale,revealScene'
const runtime=`function transitionRuntime(${runtimeArgs}){
${core}
return {symbiote,layer,makeWash,min,max,hypot,sin,cos,PI,tau,clamp,smooth}
}`
const collection=[
 ['Silk-Unfold','Material',2450],['Peacock-Bloom','Organic',2600],
 ['Liquid-Glass','Material',1850],['Sakura-Drift','Organic',2400],
 ['Kintsugi','Material',2150],['Van-Gogh','Organic',2300],
 ['Jellyfish-Ballet','Organic',2750],
 ['Feather-Waltz','Organic',2750],
 ['Autumn-Serenade','Organic',2800],
 ['Dandelion-Wishes','Organic',3100],
 ['Koi-Symphony','Organic',2850],
 ['Firefly-Meadow','Organic',2500]
]
const items=[
 ['Neural-Network','Digital'],['Eclipse','Cosmic'],['Liquid-Metal','Material'],
 ['Pixel-Dissolve','Digital'],['Black-Hole','Cosmic'],['Glass-Shatter','Material'],
 ['Ink-Bleed','Material'],['Butterfly-Aurora','Organic'],['Symbiote','Organic','Void Bloom'],
 ...collection.map(([file,group])=>[file,group])]
const effects=items.map(([file,group,name=file.replaceAll('-',' ')])=>{
 const sym=file==='Symbiote'
 const neural=file==='Neural-Network'
 const custom=collection.find(([key])=>file===key)
 const src=sym||neural||custom?ref:read('src/effects/'+file+'.html')
 const field=custom?'studioField':neural?'network':sym?'makeField':src.match(/createField: (\w+)/)[1]
 const ms=custom?custom[2]:neural?2050:sym?2200:Number(src.match(/duration: (\d+)/)[1])
 let body=custom?read('src/transitions/field.js').replace('/* ARTWORK */',()=>read('src/transitions/'+file.toLowerCase()+'.js')):neural?read('src/neural.js'):sym?read('src/symbiote.js'):src.slice(src.indexOf('\n}',src.indexOf('function attachTheme'))+2,src.indexOf('function portfolioWash'))
 body=body.replace(/\/\/ Only invert[\s\S]*/,'').replaceAll("document.querySelector('main')","(document.querySelector('main:not([hidden])')||document.querySelector('section.panel:not([hidden])')||document.body)")
 // On the illustrated homepage limit the combined footprint of the two
 // extra viewport canvases. Standalone exports keep full resolution.
 if(!sym&&file!=='Butterfly-Aurora'){
  body=body.replace(/Math.sqrt\(((?:1600000|2[0246]00000))\/\(w\*h\)\)/g,'Math.sqrt((budget||$1)/(w*h))')
 }
 if(file==='Eclipse'){
  body=body.replace('let solarCache;',`let solarCache=pool?.solar
if(warm){if(pool)pool.solar=eclipseAssets();return}`).replace('solarCache={sun,corona};','solarCache={sun,corona};if(pool)pool.solar=solarCache;')
 }
 if(file==='Liquid-Metal'){
  body=body.replace('let metalSurface;',`let metalSurface=pool?.metal
if(warm){
 try{if(pool&&!pool.metal)pool.metal=buildMetal()}catch{}
 return
}`).replace('const gpu=metalSurface','if(pool)pool.metal=metalSurface;const gpu=metalSurface')
 }
 // Scale particle counts independently of the canvas resolution.
 body=body.replace(/length:(mobile\s*\?\s*(?:86:158|92:156|95:185|180 : 320))/g,'length:Math.round(($1)*particleScale)')
   .replace('length:Math.min(mobile?148:340,Math.ceil(w/s/4))','length:Math.round(particleScale*Math.min(mobile?148:340,Math.ceil(w/s/4)))')
   .replace('w*h/(mobile?14500:30000)','w*h/((mobile?14500:30000)*particleScale)')
   .replace('const count=mobile?27:39;', 'const count=Math.round((mobile?27:39)*particleScale);')
   .replace('const count=mobile?1100:1900;', 'const count=Math.round((mobile?1100:1900)*particleScale);')
   .replace('Math.sqrt(w*h/320)','Math.sqrt(w*h/(320*particleScale))')
 const clean=src.match(/release\w+\?\.\(\);\s+release\w+=null;/)?.[0]||''
 const factory=`function mount(button, {duration=${ms},intensity='Medium',easing='linear',tint=0,startColor='#3155ff',endColor='#a954ff',origin=null,tuning=[],particleScale=1,overlay=null,fieldOnly=false,blend=0.5,curve=[0,1],storageKey='tiny-theme',budget=0,revealScene,trackWash,onChange${sym?',bloom=[]':''}${['Eclipse','Liquid-Metal'].includes(file)?',pool,warm=false':''}}={}) {
const root=document.documentElement;
${sym?core.replace("const ms = duration ?? (mobile ? (dark ? 1280 : 1140) : dark ? 1780 : 1620)", "const ms = duration / Math.min(1.6,Math.max(.5,(Number(bloom[dark?7:8])||100)/100))"):`const {symbiote,layer,makeWash,min,max,hypot,sin,cos,PI,tau,clamp,smooth}=transitionRuntime(${runtimeArgs})`}
${body}
if(fieldOnly)return ${field}
return symbiote(button,{duration,trackWash,storageKey,darkClass:'dark',createField:(...args)=>${field}(...args,tuning),onApply(dark){
${clean}
onChange?.(dark)
}})
}`
 return `{name:'${name}',id:'${file.toLowerCase()}',group:'${group}',ms:${ms},get mount(){
 const renderer=${factory}
 Object.defineProperty(this,'mount',{value:renderer})
 return renderer
}}`
})
const art=['lettering','sculpture','console'].map(name=>read('src/'+name+'.js')).join('\n')
import {cordSource as cord} from './cord-source.mjs'
const {cordStyles,cordHTML,cordPackage,cordDefaults,mercuryDefaults,newCords,scenes}=new Function(cord+'\nreturn {cordStyles,cordHTML,cordPackage,cordDefaults,mercuryDefaults,newCords,scenes}')()
for(const item of [...scenes,...newCords])fs.writeFileSync('examples/pull-cords/Pull-Cord-'+item.name.replaceAll(' ','-')+'.html',cordHTML(item.settings))
fs.writeFileSync('examples/pull-cords/Pull-Cord.html',cordHTML())
fs.writeFileSync('examples/pull-cords/Pull-Cord-Mercury.html',cordHTML(mercuryDefaults))
fs.mkdirSync('packages/vue',{recursive:true})
fs.mkdirSync('packages/react',{recursive:true})
for(const item of [...scenes,...newCords,{name:'Mercury',settings:mercuryDefaults},{name:'Ember',settings:cordDefaults}]){
 const filename=item.name.replaceAll(' ','')+'.jsx'
 fs.writeFileSync('packages/vue/'+filename.replace('.jsx','.vue'),cordPackage(item.settings,'vue'))
 fs.writeFileSync('packages/react/'+filename,cordPackage(item.settings,'react'))
}
const {mixRecipes,recipeValues}=new Function(cord+';return {mixRecipes,recipeValues}')()
fs.mkdirSync('examples/mixes',{recursive:true})
for(const recipe of mixRecipes){
 const item=[...scenes,...newCords].find(p=>p.id===recipe[1])
 const settings={...item.settings,...recipeValues(recipe)}
 const filename='examples/mixes/'+recipe[0].replaceAll(' ','-')
 for(const [format,ext] of [['demo','html'],['react','jsx'],['vue','vue']]){
  fs.writeFileSync(filename+'.'+ext,cordPackage(settings,format))
 }
}
// Locally rendered frames keep the gallery independent of iframe startup.
const posters=Object.fromEntries(items.map(([file])=>{
 const id=file.toLowerCase()
 return [id,'data:image/webp;base64,'+fs.readFileSync(folder+'posters/'+id+'.webp').toString('base64')]
}))
const js='const posters='+JSON.stringify(posters)+';\nconst license='+JSON.stringify(license)+';\n'+runtime+'\nconst effects=['+effects.join(',\n')+'];\n'+art+'\n'+cord+'\n'+read('src/editor.js')+'\n'+read('src/saved.js')+'\n'+read('src/lake.js')+'\n'+read('src/gallery.js')+'\n'+read('src/garden.js')+'\n'+read('src/journey.js')+'\n'+read('src/story.js')+'\n'+read('src/navigation.js')+'\n'+read('src/docs.js')+'\n'+read('src/app.js').replace('/*TRANSITION_EXPORT*/',()=>read('src/transition-export.js')).replace('/*EDIT_TOOLS*/',()=>['transition-tools','motion-match','studio-layout'].map(name=>read('src/'+name+'.js')).join('\n'))
new Function(js)
// A deployed build can supply an absolute URL for social crawlers.
const site=process.env.TINYMOTION_PUBLIC_URL||(process.env.NETLIFY==='true'?process.env.URL:undefined)
const socialImage=site?new URL('src/posters/eclipse.webp',site).href:'src/posters/eclipse.webp'
const html=read('src/page.html')
 .replace('SOCIAL_IMAGE',socialImage)
 .replace('MARK_INLINE',mark)
 .replace('MARK_URI','data:image/svg+xml;base64,'+Buffer.from(mark).toString('base64'))
 .replace('/*CSS*/',()=>read('src/style.css').replace('FONT_DATA',font).replace('MONO_DATA',serif)+read('src/studio.css')+read('src/motion.css')+read('src/identity.css')+read('src/collection.css')+read('src/hero.css')+cordStyles+read('src/cord.css')+read('src/timeline.css')+read('src/backdrop.css')+read('src/atelier.css')+read('src/refine.css')+read('src/export.css')+read('src/mixer.css')+read('src/dna.css')+read('src/exhibition.css')+read('src/modes.css')+read('src/capture.css')+read('src/gallery.css')+read('src/lake.css')+read('src/story.css')+read('src/garden.css')+read('src/transition-tools.css')+read('src/studio-layout.css')+read('src/design.css'))
 .replace('/*APP*/',()=>js.replaceAll('</script','<\\/script'))
 .replace('LICENSES',()=>engineLicense)
 .replace('GEIST_LICENSE',()=>read(folder+'geist-license.txt'))
 .replace('MONO_LICENSE',()=>read(folder+'mono-license.txt'))
fs.writeFileSync('index.html',html)
console.log(html.length)
if(process.argv.includes('--site')){
 const {publish}=await import('./publish.mjs')
 const butterfly=scenes.find(item=>item.id==='butterfly').settings
 publish({html,items,site,posters,butterfly,example:cordHTML(butterfly),cords:[...scenes,...newCords,{id:'mercury',name:'Mercury'},{id:'ember',name:'Ember'}]})
}
