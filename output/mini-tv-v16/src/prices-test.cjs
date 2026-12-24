const {chromium}=require('C:/Users/ws/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
;(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1420,height:900}});p.on('pageerror',e=>console.log(e))
 await p.goto(require('url').pathToFileURL(require('path').resolve('../kit/电池选型.html')).href)
 for(let [i,m] of [[1,18],[2,8],[3,4]]){await p.click('[data-v="'+i+'"]');let n=await p.locator('tbody tr').count();console.log(n);if(n!==m)throw Error('data');if(i===2)await p.screenshot({path:'prices.png'})}
 await p.selectOption('#scope','all');console.log(await p.locator('tbody tr').count());await p.fill('#query','603048');console.log(await p.locator('tbody').innerText())
}finally{await b.close()}})()
