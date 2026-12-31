import {readFileSync} from 'node:fs'
export const cordSource=['cord-art','finishes','cord','cord-export','scene-player','weather','creatures','science','kinetic','dimensions','nimbu','scene-list','refraction','timeline','backdrop','atelier','mix-effects','mixer','dna','showcase','modes','capture']
 .map(name=>readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8')).join('\n')
