// Stable IDs are used in deep links and in the standalone HTML generator.
const scenes=[
 ['nimbu','Nimbu Mirchi','Crochet','Objects','#fff8e9','#0a2824','#ed9a2e'],
 ['mirror','The Mirror Dimension','Glass','Objects','#efe9df','#141423','#c49347'],
 ['portal','The Portal','Tunnel','Cosmos','#e5edf8','#090d21','#1f9cff'],
 ['storm','Thunderstorm','Lightning','Nature','#e8ebf8','#111329','#9385ff'],
 ['dragon','Sleeping Dragon','Fire','Creatures','#f6e9da','#102529','#40c99a'],
 ['water','Water Universe','Tide','Nature','#e1f3f7','#061e35','#2ca8ea'],
 ['eye','Cosmic Eye','Iris','Machines','#ede9e2','#0f1823','#49dace'],
 ['galaxy','Pocket Universe','Spiral','Cosmos','#eeeaf8','#0b0c20','#a878ff'],
 ['spider','Mechanical Spider','Web','Creatures','#e5e8ed','#101625','#ff704b'],
 ['frost','Frozen Time','Crystal','Nature','#e3f1fa','#0c2137','#79d9ff'],
 ['magnetic','Magnetic Core','Orbit','Machines','#e9e8e6','#0d1219','#42e8ff'],
 ['butterfly','Butterfly Effect','Glass','Creatures','#f1eaf7','#17112b','#506df3'],
 ['glitch','Reality Glitch','RGB','Machines','#ebeef3','#10101a','#51d9fc'],
 ['bubble','Soap Bubble','Ripple','Nature','#f0edf9','#16172e','#f58bd5'],
 ['gravity','Gravity Reversal','Drift','Cosmos','#ebecf2','#131327','#efa94f'],
 ['candle','Ghost Candle','Ember','Objects','#f3ede4','#18141d','#75e8c7'],
 ['dna','Living DNA','Helix','Nature','#e5f4f4','#0a1b28','#31dfb7'],
 ['whale','Sky Whale','Clouds','Creatures','#deedfa','#0e1933','#6ab5f7']
].map(([id,name,feel,group,light,night,glow])=>({
 id,name,feel,group,settings:{...cordDefaults,art:id,scene:true,name,light,night,glow,extent:99,
 day:'Light mode',nightLabel:'Dark mode',lightTitle:name,darkTitle:name,stars:85,duration:2.4,
 ...(id==='nimbu'?{expression:0,lemon:'#ffce09',upperChilli:'#08682d',lowerChilli:'#cd1916',
  wind:1,rangoli:2,duration:2.6,stars:72}:{})}
}))
const sceneFactories={
 nimbu:nimbuScene,mirror:mirrorScene,portal:portalScene,
 storm:stormScene,dragon:dragonScene,water:waterScene,eye:eyeScene,
 galaxy:galaxyScene,spider:spiderScene,frost:frostScene,magnetic:magneticScene,
 butterfly:butterflyScene,glitch:glitchScene,bubble:bubbleScene,gravity:gravityScene,
 candle:candleScene,dna:dnaScene,whale:whaleScene
}
