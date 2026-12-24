const {chromium}=require('C:/Users/ws/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:1376,height:830}})
p.on('pageerror',x=>console.log('ERROR',x));p.on('console',x=>console.log(x.text().slice(0,1400)))
await p.goto(require('url').pathToFileURL(require('path').resolve('../kit/FDM/白色小电视-V16-FDM-FDM螺钉版.html')).href)
const shot=async n=>{await p.waitForTimeout(1050);await p.screenshot({path:'FDM-'+n+'.png'})}


const click=s=>p.locator(s).click({timeout:5500})
await shot('iso')
const dl=p.waitForEvent('download',{timeout:25000});await click('#save');await (await dl).saveAs('../kit/FDM/V16-FDM.glb')
await click('[data-v=rear]');await shot('rear')
for(const m of ['inside','bare','empty','mounted','board','keys','explode','whole']){await click('#'+m);await shot(m)}
await click('#cut');await click('#alignCut');await shot('cut');await click('#cut');await click('#ghost');await shot('ghost');await click('#ghost');await click('#ruler');await shot('ruler');await click('#ruler');await click('#shape');await shot('shape')
}finally{await b.close()}})()
