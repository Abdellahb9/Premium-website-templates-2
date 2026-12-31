import fs from 'node:fs'
import {build} from 'esbuild'
import {render,langs,pages,path} from './kit/render.mjs'
const sites=JSON.parse(fs.readFileSync('sites.json'))
const copy=fs.copyFileSync,write=fs.writeFileSync
// Astro is optional and installed only inside legacy standalone sites.
const deps={...JSON.parse(fs.readFileSync('package.json')).devDependencies,astro:'^7.5.4'}
await build({entryPoints:['kit/app.ts'],bundle:true,minify:true,outfile:'kit/app.js'})
if(fs.existsSync('kit/editor.tsx'))await build({entryPoints:['kit/editor.tsx'],bundle:true,minify:true,outfile:'kit/editor.js'})
for(const site of sites){
if(process.argv[2]&&site.id!==+process.argv[2])continue
const d=site.slug+'/',c=JSON.parse(fs.readFileSync(d+'config/site.json'))
for(const f of ['render.mjs','copy.mjs','special.mjs','motion.ts','app.ts','editor.tsx'])if(fs.existsSync('kit/'+f))copy('kit/'+f,d+'src/'+f)
copy('kit/page.astro',d+'src/pages/[...slug].astro')
for(const f of ['build.mjs','serve.mjs'])copy('kit/'+f,d+f)
for(const f of ['app.js','site.css'])copy('kit/'+f,d+'public/'+f)
for(const f of ['editor.js','index.html'])if(fs.existsSync('kit/'+f))copy('kit/'+f,d+'editor/'+f)
write(d+'editor/files.json',JSON.stringify(fs.readdirSync(d+'public')))
write(d+'package.json',JSON.stringify({name:'forma-'+site.id,private:true,type:'module',scripts:{build:'node build.mjs',start:'node serve.mjs --open',astro:'node build.mjs && astro build'},devDependencies:Object.fromEntries(['react','react-dom','esbuild','fflate','astro'].map(x=>[x,deps[x]]))},null,2))
write(d+'astro.config.mjs',"export default {build:{format:'file'},output:'static'}")
write(d+'README.md','# '+c.name+'\n\nEdit config/site.json or open the local editor at /'+site.slug+'/editor/. Run npm install and npm run build for a standalone rebuild. Run npm start for a local preview. The optional npm run astro uses Astro static file output. Upload only dist/. Assets and credits are in public/. '+(site.id?'':'Set each site URL in config/site.json to its deployed directory ending in a slash.'))
fs.mkdirSync(d+'dist',{recursive:true})
for(const f of fs.readdirSync(d+'public'))if(!fs.existsSync(d+'dist/'+f)||['app.js','site.css'].includes(f)||(f.startsWith('shot')||f.startsWith('mini')))copy(d+'public/'+f,d+'dist/'+f)
for(const l of langs)for(const p of pages(c))write(d+'dist/'+path(l,p),render(c,l,p))
write(d+'dist/index.html',render(c,c.language,'home'))
}
console.log('Build complete')

