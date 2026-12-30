import fs from 'node:fs'
// Reuse the standalone renderer so the first pull has no network dependency.
export function landing(asset,example,settings){
 const player=example.split('<script>')[1].split('const root=document.documentElement\ntry{')[0]
 const markup=example.split('<body>')[1].split('<script>')[0]
 const source=file=>fs.readFileSync('src/'+file+'.js','utf8')
 const code=`(()=>{
 const $=selector=>document.querySelector(selector),theme=$('#theme')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const icon=name=>name==='pause'?'Ⅱ':'▶'
 ${player}
 ${source('lake')}
 ${source('landing')}
 startLanding(${JSON.stringify('/'+asset)},${JSON.stringify(settings)},${JSON.stringify(markup)})
 })()`
 new Function(code)
 return code
}
