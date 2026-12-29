import {build} from 'esbuild'
import {render,langs,path,pages} from './src/render.mjs'
import fs from 'node:fs'
const c=JSON.parse(fs.readFileSync('config/site.json','utf8'))
await build({entryPoints:['src/app.ts'],bundle:true,minify:true,outfile:'public/app.js'})
fs.cpSync('public','dist',{recursive:true})
for(const l of langs)for(const p of pages(c))fs.writeFileSync('dist/'+path(l,p),render(c,l,p))
fs.writeFileSync('dist/index.html',render(c,c.language,'home'))
if(fs.existsSync('src/editor.tsx')){
await build({entryPoints:['src/editor.tsx'],bundle:true,minify:true,outfile:'editor/editor.js'})
fs.writeFileSync('editor/files.json',JSON.stringify(fs.readdirSync('public')))
}
