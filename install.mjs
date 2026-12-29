// Local generator. No network, package installation or changes to project configuration.
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {basename,dirname,join} from 'node:path'
import {cordSource} from './cord-source.mjs'

const {items,cordPackage,cordInstall,cordFiles}=new Function(cordSource+`
 return {cordPackage,cordInstall,cordFiles,items:[
  ...scenes,...newCords,{id:'mercury',settings:mercuryDefaults},{id:'ember',settings:cordDefaults}
 ]}
`)()
const handles=items.map(item=>item.id).join(' ')
const usage=`node install.mjs <handle> [react|next|vue|html|demo] [output file] [--dry-run]
  --dir <folder>  Create the default filename in this folder instead of specifying a file
  --dry-run       Preview the destination and integration without writing
  --list          Show preset handles
  --help          Show this guide

Run from TinyMotion with Node.js. React is the default. Missing folders are created.
Existing files are never replaced. For editor changes, use Download or Copy code.

node install.mjs butterfly react --dir ../my-app/src
node install.mjs dragon next --dir ../my-app/app
node install.mjs water vue ./src/Water.vue
node install.mjs mirror html
node install.mjs ember demo

Handles
${handles}`

function install(args){
 if(args.includes('--help')||args.includes('-h'))return console.log(usage)
 if(args.length===1&&args[0]==='--list')return console.log(handles)
 const positional=[]
 let folder,dry=false
 for(let i=0;i<args.length;i++){
  const arg=args[i]
  if(arg==='--dry-run')dry=true
  else if(arg==='--dir'){
   if(folder||!args[i+1]||args[i+1].startsWith('-'))throw Error('Supply one folder after --dir.')
   folder=args[++i]
  }else if(arg.startsWith('-'))throw Error('Unknown option '+arg+'. See --help.')
  else positional.push(arg)
 }
 const [name,target='react',output]=positional
 if(!name)throw Error(usage)
 const item=items.find(p=>p.id===name)
 if(!item)throw Error('Unknown handle '+name+'. Use --list to see available handles.')
 if(!cordFiles.has(target))throw Error('Choose react, next, vue, html or demo.')
 if(positional.length>3||folder&&output!==undefined)throw Error('Choose one output file or --dir <folder>.')
 const path=output??join(folder||'.',cordFiles.get(target))
 if(!path||path.endsWith('/'))throw Error('Specify a filename or use --dir <folder>.')
 const info=cordInstall(target,item.settings,basename(path))
 if(dry){
  if(existsSync(path))throw Error(path+' already exists. Choose another destination.')
  console.log('Would create '+path)
 }else{
  const source=cordPackage(item.settings,info.format)
  mkdirSync(dirname(path),{recursive:true})
  writeFileSync(path,source,{flag:'wx'})
  console.log('Created '+path)
 }
 console.log([info.help,info.sample,info.note].filter(Boolean).join('\n\n'))
}
try{install(process.argv.slice(2))}catch(err){
 console.error(err.code==='EEXIST'?err.path+' already exists. Choose another destination.':err.message)
 process.exitCode=1
}
