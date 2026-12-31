import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
const manifest='v2/bundles.sha256'
const inputs=['app.ts','experiences.ts','interact.ts','motion.ts','render.mjs','special.mjs','screen.mjs','cms/ui.tsx','app.js','cms/ui.js']
function digest(){
 const hash=createHash('sha256')
 for(const file of inputs)hash.update(file+'\0'+fs.readFileSync('v2/'+file,'utf8').replaceAll('\r\n','\n')+'\0')
 return hash.digest('hex')
}
export function verify(){
 if(!fs.existsSync(manifest)||fs.readFileSync(manifest,'utf8').trim()!==digest())throw Error('Browser bundles are out of date. Run npm run compile and commit both bundles and '+manifest+'.')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)fs.writeFileSync(manifest,digest()+'\n')
