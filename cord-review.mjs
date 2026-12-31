import {cordSource} from './cord-source.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const notes={
nimbu:[9,9,'The stitched chillies rock independently as the lemon rebounds and marigold petals fall.'],
mirror:[9.2,8.6,'Faceted brass frame and reversing shards. The reflection depends on the host page.'],
portal:[9.3,9.4,'The orbiting moon gives the twisting tunnel a point of focus.'],
storm:[8.9,9.1,'The storm builds in layers. The bolt still has a stylized silhouette.'],
dragon:[8.8,9.2,'The jaw, sail and tail wake in sequence. The enamel figure remains playful.'],
water:[9,9.1,'The waterline lags behind the shell as the drop stretches.'],
eye:[9.1,9,'The pupil follows the swing before the lid snaps shut.'],
galaxy:[9.2,9.3,'Separate orbital speeds give the spiral a convincing sense of depth.'],
spider:[9.1,9.2,'The central jewel anchors the winding gears and leg motion.'],
frost:[8.9,8.9,'The winding dial is precise. Fine ice branches can disappear at small sizes.'],
magnetic:[8.6,9.1,'The poles recoil convincingly. The orbital lines compete with the core.'],
butterfly:[9.5,9.4,'Uneven wingbeats and shifting colors carry through to the returning swarm.'],
glitch:[8.9,9,'The scanning beam and sideways signal tear suit a quick slide.'],
bubble:[8.6,9,'The wobble feels light. The pale film loses contrast against bright pages.'],
gravity:[9,8.6,'The brass dial reads clearly. The inversion depends on page composition.'],
candle:[9.2,9.1,'Wax, smoke and ember light respond at different speeds.'],
dna:[8.7,9.1,'The helix opens in a traveling wave. The small base pairs are dense.'],
whale:[8.9,9.1,'A sideways gesture banks the fins and leads into the breach.'],
ferrofluid:[9.4,9.5,'Ridges follow the magnetic field and reverse as the mass reforms.'],
eclipse:[9.1,9,'Moving the moon reveals points of light along the rim.'],
edison:[8.8,8.8,'The filament heats progressively. Unlit glass is subtle on pale pages.'],
bioluminescence:[8.8,9.3,'The bell contracts before light travels through the trailing strands.'],
hourglass:[9,8.9,'The pivots and grain scatter give the flip weight.'],
feather:[8.8,9.1,'The tip curls after the shaft turns. Fine barbs suit a larger size.'],
lantern:[9.1,8.9,'Light travels through the paper while the tassel swings free.'],
saturn:[9.3,9.2,'The rings tip into the turn while the ice belts accelerate.'],
mercury:[9.1,9.2,'The neck thins while the reflected window bends across the drop.'],
ember:[9.1,9,'Counter-rotating arcs sharpen the silhouette as the disk tilts.']
}
const css=new Function(cordSource+';return cordStyles')()
const font=readFileSync('src/geist.woff2').toString('base64')
writeFileSync('../TinyMotion-cord-review.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TinyMotion · Cord review</title><style>
${css}
@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font})}
*{box-sizing:border-box}
html{background:#fafaf8;color:#141414;--rule:#ddd;--muted:#555;--ink:#2432a8}
html.dark{background:#0e0e10;color:#ededed;--rule:#333;--muted:#bbb;--ink:#8c9bff;color-scheme:dark}
body{font:16px/1.5 Geist,system-ui;margin:0 auto;max-width:1300px;padding:clamp(16px,4vw,56px)}
header,footer,.top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
header{padding-bottom:24px;border-bottom:1px solid var(--rule)}
strong{letter-spacing:-.05em;font-size:22px}
h1{font-size:clamp(38px,6vw,76px);line-height:1.08;letter-spacing:-.056em;font-weight:500;margin:40px 0 16px}
p{margin:8px 0;color:var(--muted);max-width:64ch}
main{margin-top:32px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,318px),1fr));gap:40px 24px}
article{display:flex;flex-direction:column}
.orbit{height:252px;border-radius:8px}
.orbitText{display:none}
h2{font-size:21px;letter-spacing:-.04em;margin:16px 0 4px;font-weight:550}
footer{padding-top:16px;margin-top:auto;color:var(--ink);font-size:15px;font-weight:550;border-bottom:1px solid var(--rule);padding-bottom:16px}
button,select{font:inherit;background:transparent;color:inherit;border:1px solid var(--rule);border-radius:8px;min-height:44px;padding:0 16px;cursor:pointer}
button:hover{color:var(--ink);border-color:currentColor}
</style><body><header><strong>tinymotion</strong><button id="mode">Dark mode</button></header>
<h1>Hanging by a thread.</h1>
<div class="top"><p>Try a gesture or tap a pendant to change the page. Design and motion scores are editorial judgments out of 10.</p>
<select aria-label="Order by"><option>Collection order</option><option>Best design</option><option>Best motion</option><option>Gesture</option></select></div><main></main><script>
${cordSource.replace(/<\/script/gi,'<\\/script')}
const notes=${JSON.stringify(notes)}
const host=document.querySelector('main'),mode=document.querySelector('#mode')
function switchTheme(){mode.textContent=document.documentElement.classList.toggle('dark')?'Light mode':'Dark mode'}
mode.onclick=switchTheme
const cards=[...scenes,...newCords,{id:'mercury',name:'Mercury',settings:mercuryDefaults},{id:'ember',name:'Ember',settings:cordDefaults}].map(({id,name,settings},index)=>{
 const card=document.createElement('article'),[design,motion,copy]=notes[id]
 const {material,verb,latch}=makeFinish(null,settings)
 card.innerHTML=cordMarkup.replaceAll('cordHint','hint'+index)+'<h2>'+name+'</h2><div>'+material+' · '+verb+'</div><p>'+copy+'</p><footer><span>Design '+design.toFixed(1)+'</span><span>Motion '+motion.toFixed(1)+'</span></footer>'
 host.append(card)
 mountCord(card.firstElementChild,switchTheme,{...settings,size:1.18},true)
 return {card,design,motion,latch,index}
})
document.querySelector('select').onchange=e=>{
 const compare=[(a,b)=>a.index-b.index,(a,b)=>b.design-a.design,(a,b)=>b.motion-a.motion,(a,b)=>a.latch.localeCompare(b.latch)]
 for(const {card} of cards.sort(compare[e.target.selectedIndex]))host.append(card)
}
</script></body></html>`)
