const snapshot=()=>JSON.stringify(style)
function remember(){if(!before)before=snapshot()}
function persist(){
 try{localStorage.setItem(storage(),snapshot())}catch{}
 $('#undo').disabled=!past.length;$('#redo').disabled=!future.length
}
function commit(){
 if(before&&snapshot()!==before){past.push(before);if(past.length>60)past.shift();future=[]}
 before=null;persist()
}
function changed(clear=true){
 if(clear&&(dims.length||pin))resetDims()
 needShape=true;mark()
}
function fitId(){
 if(!style[pointIndex]||style[pointIndex].part!==shell)pointIndex=style.findIndex(t=>t.part===shell)
}
function undo(redo){
 const a=redo?future:past,b=redo?past:future
 if(!a.length||drag)return
 b.push(snapshot());style=JSON.parse(a.pop());before=null;fitId();showPoint();changed();persist()
}
function readStyle(input){
 if(!Array.isArray(input)||input.length<defaults().length||input.length>44)throw Error()
 return input.map((a,i)=>{
  const template=defaults()[i]
  if(!a||![0,1].includes(a.part)||!Array.isArray(a.p)||a.p.length!==3||!a.p.every(x=>Number.isFinite(x)&&Math.abs(x)<90)||!Array.isArray(a.d)||a.d.length!==3||!a.d.every(x=>Number.isFinite(x)&&Math.abs(x)<=10)||!Number.isFinite(a.r)||a.r<10||a.r>65)throw Error()
  const p=template||{part:a.part,name:'自选点 '+(i-13),p:a.p,custom:true}
  p.r=a.r;p.d=a.d;return p
 })
}
function refresh(){
 needShape=false
 morph(holding?[]:style)
 dimensions();resetPlane(false);mark()
}
function showPoint(){
 fitId()
 const p=current()
 $$('#target button').forEach((b,i)=>b.classList.toggle('on',shell===i))
 $('#handleName').textContent=p.name
 $('#delpt').hidden=!p.custom
 $('#freepoint').classList.toggle('on',adding)
 $('#guide').textContent=adding?'在所选壳体表面点击，添加一组镜像控制点。':'拖动一侧，另一侧同步。Shift 微调，Alt + 滚轮调半径。'
 for(let i=0;i<4;i++){
  const a=$('#edit'+i),v=i===3?p.r:p.d[i]
  a.value=v;a.disabled=i===0&&!p.p[0]
  $('#val'+i).textContent=(i<3&&v>0?'+':'')+v.toFixed(1)+' mm'
 }
}
$('#editing').innerHTML=['X　向外','Y　向上','Z　向前','影响半径'].map((name,i)=>'<label><div class="row">'+name+'<output id="val'+i+'"></output></div><input id="edit'+i+'" type="range" min="'+(i===3?10:-10)+'" max="'+(i===3?65:10)+'" step="'+(i===3?1:.1)+'"></label>').join('')
function limit(p){
 const len=Math.hypot(...p.d),max=Math.min(12,p.r*.34)
 if(len>max)p.d=p.d.map(d=>d*max/len)
 if(!p.p[0])p.d[0]=0
}
$$('#editing input').forEach((el,i)=>{
 el.oninput=()=>{
  remember();const p=current()
  if(i===3)p.r=+el.value;else p.d[i]=+el.value
  limit(p);showPoint();changed()
 }
 el.onchange=commit
})
$$('#axes button').forEach(b=>b.onclick=()=>{
 axisLock=b.dataset.lock;$$('#axes button').forEach(q=>q.classList.toggle('on',q===b))
})
$$('#target button').forEach((b,i)=>b.onclick=()=>{
 shell=i;pointIndex=i?9:0;adding=false;showPoint();view(i?'angle':'iso');sync();mobileClose()
})
$('#freepoint').onclick=()=>{adding=!adding;showPoint();sync();if(adding)mobileClose()}
$('#delpt').onclick=()=>{if(!current().custom)return;remember();style.splice(pointIndex,1);pointIndex=shell?9:0;commit();showPoint();changed()}
$('#clearpt').onclick=()=>{remember();current().d=[0,0,0];current().r=defaults()[pointIndex]?.r||21;commit();showPoint();changed()}
$('#undo').onclick=()=>undo(false);$('#redo').onclick=()=>undo(true)
$('#resetShape').onclick=()=>{remember();style=defaults();pointIndex=shell?9:0;adding=false;commit();changed();showPoint();sync()}
$('#curvesToggle').onclick=()=>{
 stripes.value=1-stripes.value;$('#curvesToggle').classList.toggle('on',!!stripes.value)
 if(stripes.value)flags.ghost=false
 sync()
}
$('#compare').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);holding=true;changed(false)}
$('#compare').onlostpointercapture=()=>{holding=false;changed(false)}
$('#saveStyle').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'mini-tv-12-'+variant,points:style},null,2)],{type:'application/json'}))
 a.download='小电视-A-'+plans[variant].id+'-造型.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('#loadStyle').onclick=()=>$('#styleFile').click()
$('#styleFile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
  if(f.size>100000)throw Error()
  const data=JSON.parse(await f.text())
  if(data.version!=='mini-tv-12-'+variant)throw Error()
  const a=readStyle(data.points)
  remember();style=a;commit();fitId();showPoint();changed();toast('造型已载入，可撤销')
 }catch{toast('请载入当前款式的 V16 造型文件')}
 e.target.value=''
}
const xy=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function closest(x,y){
 let best=null,score=Infinity
 for(const p of hoverKeys){
  const d=Math.hypot(p.x-x,p.y-y)
  if(d<17&&d+(p.hidden?4:0)<score){best=p;score=d+(p.hidden?4:0)}
 }
 return best
}
canvas.addEventListener('pointerdown',e=>{
 if(!flags.shape||e.button!==0||adding||drag||flying)return
 const [x,y]=xy(e),hit=closest(x,y)
 if(!hit)return
 e.preventDefault();e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);spinning(false)
 pointIndex=hit.i;showPoint();mark()
 const cam=activeCamera(),xDir=V(1,0,0).applyQuaternion(cam.quaternion),yDir=V(0,1,0).applyQuaternion(cam.quaternion)
 const scale=cam.isOrthographicCamera?(cam.top-cam.bottom)/h:2*Math.tan(cam.fov*Math.PI/360)*(-hit.pos.clone().applyMatrix4(cam.matrixWorldInverse).z)/h
 drag={id:e.pointerId,x,y,scale,xDir,yDir,sign:hit.sign,initial:current().d.slice(),radius:current().r}
 remember();mobileClose()
},true)
canvas.addEventListener('pointermove',e=>{
 if(!drag){
  if(flags.shape&&!adding)canvas.style.cursor=closest(...xy(e))?'move':'grab'
  return
 }
 if(drag.id!==e.pointerId)return
 e.stopImmediatePropagation()
 const [x,y]=xy(e),p=current(),delta=drag.xDir.clone().multiplyScalar(x-drag.x).addScaledVector(drag.yDir,drag.y-y).multiplyScalar(drag.scale*(e.shiftKey?.2:1))
 if(axisLock!=='free'){
  const k=+axisLock,a=drag.xDir.getComponent(k),b=drag.yDir.getComponent(k),d=a*a+b*b
  const value=d>.09?delta.getComponent(k)/d:(drag.y-y)*drag.scale*(e.shiftKey?.2:1)
  delta.set(0,0,0).setComponent(k,value)
 }
 delta.x*=drag.sign
 p.d=drag.initial.map((d,i)=>T.MathUtils.clamp(d+delta.getComponent(i),-10,10))
 limit(p);showPoint();changed()
},true)
function stopDrag(e){
 if(!drag||e.pointerId!==drag.id)return
 e.stopImmediatePropagation();drag=null;commit();mark()
}
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,stopDrag,true)
window.addEventListener('keydown',e=>{
 if(flags.shape&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['x','y','z'].includes(e.key.toLowerCase())&&!e.repeat){
  const k='xyz'.indexOf(e.key.toLowerCase())+''
  $('#axes [data-lock="'+(axisLock===k?'free':k)+'"]').click()
 }
 if(e.key==='Escape'){
  if(drag){current().d=drag.initial;current().r=drag.radius;drag=null;before=null;changed()}
  adding=false;pin=null;showPoint();renderDims();sync();mark()
 }
 if(flags.shape&&(e.ctrlKey||e.metaKey)&&['y','z'].includes(e.key.toLowerCase())){
  e.preventDefault();undo(e.shiftKey||e.key.toLowerCase()==='y')
 }
})
try{const saved=localStorage.getItem(storage());if(saved)style=readStyle(JSON.parse(saved))}catch{}
persist();showPoint();refresh();sync()
