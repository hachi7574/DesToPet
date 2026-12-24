const {chromium}=require('playwright')
const {sku,html}=require('./variant.cjs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:1376,height:830}})
p.on('pageerror',x=>{console.error(x);process.exitCode=1});p.on('console',x=>console.log(x.text().slice(0,1400)))
await p.goto(require('url').pathToFileURL(require('path').resolve(html)).href)
const shot=async n=>{await p.waitForTimeout(1050);await p.screenshot({path:sku+'-'+n+'.png'})}


const click=s=>p.locator(s).click({timeout:5500})
await shot('iso')
const dl=p.waitForEvent('download',{timeout:25000});await click('#save');await (await dl).saveAs('../kit/'+sku+'/V16-'+sku+'.glb')
await click('[data-v=rear]');await shot('rear')
for(const m of ['inside','bare','empty','mounted','board','keys','explode','whole']){await click('#'+m);await shot(m)}
await click('#cut');await click('#alignCut');await shot('cut');await click('#cut');await click('#ghost');await shot('ghost');await click('#ghost');await click('#ruler');await shot('ruler');await click('#ruler');await click('#shape');await shot('shape')
}finally{await b.close()}})()
