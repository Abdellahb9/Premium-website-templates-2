import fs from 'node:fs'
import sharp from 'sharp'
const read=f=>fs.readFileSync(f,'utf8').trim(),write=fs.writeFileSync,copy=fs.copyFileSync
const swap={1:['1-1','1-0'],3:[,,,'3-0'],5:['e1116035','5-1','e129544','20-3'],11:['e3802510','11-0','e358070'],14:['e291762'],18:[,'e6621462',,'e3764568'],22:['e210243'],24:['e5582597',,'24-0'],26:[,,'26-0'],28:['e1402787'],29:['29-1'],34:[,,'e3184460','0-3'],35:['e939328'],36:[,,'36-0'],37:[,,,'37-0'],38:['38-2'],39:[,'30-1'],40:[,,,'12-2']}
let sites=read('brands.txt').split(/\r?\n/).map((s,id)=>{
let [name,sector,title,list,mode,palette,...items]=s.split('|'),[bg,ink,accent,font,layout]=palette.split(' ')
let slug=String(id).padStart(2,'0')+'-'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-')
return {id,slug,name,sector,title,list,mode,bg:'#'+bg,ink:'#'+ink,accent:'#'+accent,font:+font,layout:+layout,style:[8,11,12,15,17,22,28,29,36,40].includes(id)?2:[1,3,6,7,10,13,14,18,23,26,27,30,31,35,39].includes(id)?1:0,items:items.map(t=>({name:t.slice(0,t.lastIndexOf(':')),price:+t.split(':').pop()})),currency:'USD',language:'en',email:'',phone:'',whatsapp:'',address:'',hours:'',description:'',logo:'',scale:100,action:'',url:'',photos:['0.webp','1.webp','2.webp','3.webp']}
})
sites[0].items=sites.slice(1).map(({name,sector,style,slug,title,id})=>({name,sector,style,slug,title,id,url:'../'+slug+'/'}))
write('sites.json',JSON.stringify(sites,null,2))
const fonts=['manrope','playfair-display','space-grotesk','oswald','bodoni-moda','lora','bodoni-moda','dm-sans','noto-sans-arabic']
for(let c of sites){
let root=c.slug+'/',p=root+'public/'
for(let f of ['public','config','src/pages','editor'])fs.mkdirSync(root+f,{recursive:true})
if(!fs.existsSync(root+'config/site.json'))write(root+'config/site.json',JSON.stringify(c,null,2))
for(let n of new Set([0,c.font,8])){
let family=fonts[n],dir='node_modules/@fontsource'+(n===5?'':'-variable')+'/'+family+'/'
copy(dir+'files/'+family+'-'+(n===8?'arabic':'latin')+'-'+(n===5?'400':'wght')+'-normal.woff2',p+({0:'body',8:'arabic'}[n]||'display')+'.woff2')
copy(dir+'LICENSE',p+family+'-LICENSE.txt')
}
if(!c.font)copy(p+'body.woff2',p+'display.woff2')
let notes=['Pexels • https://www.pexels.com/license/','Photos illustrate fictional businesses. No affiliation or endorsement implied. Review third-party rights before publication.']
for(let j=0;j<4;j++){
let file='stock/'+(swap[c.id]?.[j]||c.id+'-'+j)
if(!fs.existsSync(p+j+'.webp'))await sharp(file+'.jpg').resize({width:j?980:1760,height:1450,fit:'inside',withoutEnlargement:true}).webp({quality:83}).toFile(p+j+'.webp')
notes.push(j+'.webp '+read(file+'.txt'))
}
write(p+'credits.txt',notes.join('\n'))
console.log(c.slug)
}
