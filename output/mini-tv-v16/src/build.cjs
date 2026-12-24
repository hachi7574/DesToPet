const fs = require('fs')
const {sku,label,html} = require('./variant.cjs')
const read = file => fs.readFileSync(file,'utf8')
const source = read('app.js').replace('/*studio*/', () =>
  ['studio.js','uiShape.js','multi.js'].map(read).join('\n'))
const result = require('esbuild').buildSync({
  stdin: {contents:source, resolveDir:process.cwd()},
  alias: {'assembly-data':'./model-'+sku+'.json'},
  define: {SKU:JSON.stringify(sku), LABEL:JSON.stringify(label), FDM:String(sku==='FDM')},
  bundle:true, minify:true, write:false, legalComments:'none'
})
const js = '/* '+read('node_modules/three/LICENSE')+' */\n'+result.outputFiles[0].text
fs.writeFileSync(html, read('index.html').replaceAll('{{sku}}',sku).replaceAll('{{label}}',label)
  .replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
