const fs=require('fs')
const {chromium}=require('C:/Users/ws/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
require('child_process').execFileSync('./package/esbuild.exe',['plate.js','--bundle','--minify','--outfile=plateBundle.js'])
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:1580,height:1210}})
p.on('pageerror',e=>console.log(e))
await p.setContent(`<meta charset="utf-8"><style>
body{margin:0;background:#f6f8f7;color:#233745;font:21px "Microsoft YaHei UI";}header{padding:0 55px;display:flex;align-items:center;height:80px;background:white;border-bottom:1px solid #dde2e3}b{font-size:26px;margin-right:auto}i{display:inline-block;width:17px;height:17px;border-radius:4px;margin:0 10px 0 32px}img{display:block;width:1580px;height:525px}</style>
<header><b>V12　前壳与后壳的打印摆放</b>左侧为前壳　 /　右侧为后壳　 ·　 接合面朝下</header><img id="img0">
<header><b>从平台下方查看</b><i style="background:#1f8e83"></i>接合面<i style="background:#f78335"></i>向下超过 45° 的悬垂面，需在切片时检查支撑</header><img id="img1">`)
await p.addScriptTag({content:'const files='+JSON.stringify(['front','back'].map(k=>fs.readFileSync('../kit/V12-'+k+'.stl').toString('base64')))+';'+fs.readFileSync('plateBundle.js','utf8')})
await p.waitForTimeout(600)
await p.screenshot({path:'../kit/V12-print.png'})
}finally{await b.close()}})()
