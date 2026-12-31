// Regression snapshots of the visible masks, independent of screen DPI and font rendering.
import {cordSource} from './cord-source.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {choreography,cordDefaults}=new Function(cordSource+';return {choreography,cordDefaults}')()
const baseline=new URL('./reveal-snapshots.json',import.meta.url)
const frames={}
for(const name of choreography(null).filter(Boolean)){
 for(const [w,h] of [[360,760],[1280,800]])for(const dark of [false,true]){
  const reveal=choreography(name,w,h,w*.76,h*.22,dark,cordDefaults)
  const key=[name,w,dark?'light':'dark'].join('/')
  frames[key]=[.25,.5,.75].map(f=>{
   const shapes=reveal.frames[Math.round(f*(reveal.frames.length-1))]
   const rows=[]
   for(let r=0;r<20;r++){
    const y=(r+.5)*h/20
    let row=0
    for(const points of shapes){
     let mask=0
     for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i],[c,d]=points[j]
      if((b>y)===(d>y))continue
      const x=a+(y-b)*(c-a)/(d-b)
      const count=Math.min(32,Math.max(0,Math.round(32*x/w)))
      mask^=2**count-1
     }
     row|=mask
    }
    rows.push((row>>>0).toString(36))
   }
   return rows.join('.')
  })
 }
}
if(process.argv.includes('--record'))writeFileSync(baseline,JSON.stringify(frames,null,2)+'\n')
const expected=JSON.parse(readFileSync(baseline))
for(const key in frames)assert.deepEqual(frames[key],expected[key],key+' reveal shape changed')
assert.equal(Object.keys(frames).length,Object.keys(expected).length)
console.log('Passed '+Object.keys(frames).length*3+' reveal mask snapshots')
