import {cutGeometry} from './section.js'
import {surfaces,defaults,morph,handle,homePoint,editable} from './sculpt.js'
const flags={ghost:false,cut:false,ruler:false,shape:false}
const panes={ghost:'transPane',cut:'cutPane',ruler:'rulerPane',shape:'shapePane'}
let notice,needCaps=false,needShape=false,cutAxis=0,cutSign=-1,shell=1,pointIndex=9,axisLock='free',adding=false,holding=false,drag=null,hoverKeys=[]
let variant=1,multi=true
let style=defaults(),past=[],future=[],before=null
let dims=[],pin=null
const overlay=$('#marks'),caps=new T.Group(),plane=new T.Plane(),clipList=[plane]
const storage=()=> 'minitv.v16.'+SKU+'.form.'+variant
scene.add(caps)
renderer.localClippingEnabled=true
const meshes=parts.map(p=>p.children[0]),isShell=i=>surfaces.includes(i)
const baseColor=meshes.map(m=>m.material.color.clone())
const mainBox=new T.Box3(),mid=V(),span=V(),units=['X','Y','Z']
const format=n=>n.toFixed(2)
const toast=msg=>{clearTimeout(notice);$('#toast').textContent=msg;$('#toast').hidden=false;notice=setTimeout(()=>$('#toast').hidden=true,2600)}
const expose=()=>{showPanel(true);$('aside').scrollTop=0}
const current=()=>style[pointIndex]
function dimensions(){
 mainBox.makeEmpty()
 root.updateMatrixWorld(true)
 meshes.forEach(m=>{
  const a=m.geometry.attributes.position
  const p=V(),mx=new T.Matrix4().multiplyMatrices(root.matrix,m.matrix)
  for(let j=0;j<a.count;j++)mainBox.expandByPoint(p.fromBufferAttribute(a,j).applyMatrix4(mx))
 })
 mainBox.getCenter(mid);mainBox.getSize(span)
 $('#extents').textContent=span.toArray().map(v=>v.toFixed(1)).join(' × ')+' mm'
}
function paint(){
 meshes.forEach((m,i)=>{
  const mat=m.material
  let t=flags.ghost&&(isShell(i)||($('#glass').checked&&[9,10,11,24,25].includes(i)))
  const alpha=t?Number($('#alpha').value)*.01:1
  const side=flags.cut&&!t?T.DoubleSide:T.FrontSide
  if(t!==mat.transparent||mat.side!==side||!!mat.clippingPlanes!==flags.cut)mat.needsUpdate=true
  mat.transparent=t;mat.depthWrite=!t;mat.opacity=alpha;mat.side=side
  mat.clippingPlanes=flags.cut?clipList:null
  mat.color.copy(t&&selected!==i?new T.Color('#c4e1ec'):baseColor[i])
  if(selected===i)mat.color.set('#6ad5d8')
  m.renderOrder=t?2:0
 })
 $('#alphaVal').textContent=$('#alpha').value+'%'
 needCaps=true;mark()
}
function clearCaps(){
 for(const obj of [...caps.children]){caps.remove(obj);obj.geometry.dispose();obj.material.dispose()}
}
function section(){
 needCaps=false;clearCaps()
 if(!flags.cut)return
 root.updateMatrixWorld(true)
 meshes.forEach((m,i)=>{
  if(!parts[i].visible||m.material.opacity===0)return
  const poly=cutGeometry(m,plane,cutAxis)
  if(!poly)return
  const col=isShell(i)?0xf59e54:baseColor[i].clone().lerp(new T.Color(0xffffff),.20)
  for(const fill of [true,false]){
   const arr=fill?poly.faces:poly.lines
   if(!arr.length)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(arr,3))
   const obj=fill?new T.Mesh(g,new T.MeshBasicMaterial({color:col,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})):new T.LineSegments(g,new T.LineBasicMaterial({color:isShell(i)?0xc25e22:0x203d4e}))
   obj.userData.id=i;caps.add(obj)
  }
 })
}
function movePlane(){
 const v=+$('#offset').value
 plane.normal.set(0,0,0).setComponent(cutAxis,cutSign)
 plane.constant=-(mid.getComponent(cutAxis)+v+.00043)*cutSign
 $('#cutVal').textContent=units[cutAxis]+'  '+(v>0?'+':'')+v.toFixed(1)+' mm'
 needCaps=true;mark()
}
function resetPlane(zero=true){
 const m=Math.ceil(span.getComponent(cutAxis)*.5)
 const r=$('#offset')
 r.min=-m;r.max=m;if(zero)r.value=0
 $$('#planes button').forEach((b,i)=>b.classList.toggle('on',i===cutAxis));movePlane()
}
$('#offset').oninput=movePlane
$('#zeroCut').onclick=()=>resetPlane()
$('#alpha').oninput=$('#glass').onchange=paint
$('#flip').onclick=()=>{cutSign*=-1;movePlane();if(preset==='cutView')$('#alignCut').click()}
$$('#planes button').forEach((b,i)=>b.onclick=()=>{cutAxis=i;resetPlane();if(preset==='cutView')$('#alignCut').click()})
$('#alignCut').onclick=()=>{
 views.cutView=([[[90,0],[-90,0]],[[0,89.99],[0,-89.99]],[[0,0],[180,0]]])[cutAxis][cutSign===-1?0:1]
 view('cutView');mobileClose()
}
function sync(){
 for(const key in flags){
  $('#'+key).classList.toggle('on',flags[key])
  $('#'+key).setAttribute('aria-pressed',flags[key])
  $('#'+panes[key]).hidden=!flags[key]
 }
 $('#hint').textContent=multi?'拖动同步旋转　 ·　 点击模型单独查看':flags.shape?'拖动彩点塑形　·　拖空白处旋转　·　Ctrl + Z 撤销':flags.ruler?'单击两点测距　·　拖动旋转　·　Esc 取消起点':flags.cut?'移动截面滑块　·　正对截面可查看剖面':'拖动旋转　·　滚轮或双指缩放　·　点击零件查看'
 canvas.style.cursor=flags.ruler||adding?'crosshair':'grab'
 if(!flags.shape){stripes.value=0;$('#curvesToggle').classList.remove('on');adding=false;holding=false}
 paint()
}
function toggleTool(key){
 const enabled=!flags[key]
 if(enabled&&(key==='ruler'||key==='shape')){
  flags[key==='ruler'?'shape':'ruler']=false
  pin=null;adding=false
 }
 if(enabled&&key==='shape'){
  if(mode!=='whole'||focus>=0){amount=0;switchMode('whole')}
  flags.cut=false;flags.ghost=false
  parts.forEach(p=>p.visible=true);selected=-1;update();about()
  view(shell?'angle':'iso');showPoint()
 }
 if(enabled&&key==='cut'){
  flags.shape=false;resetPlane()
  if(mode==='explode'||mode==='joint'){amount=0;switchMode('whole')}
  if(cutAxis===0&&preset==='iso'&&cutSign===-1)cutSign=1
  movePlane()
 }
 if(enabled&&key==='ghost'&&flags.shape){stripes.value=0;$('#curvesToggle').classList.remove('on')}
 flags[key]=enabled
 if(key==='ruler'){pin=null;renderDims()}
 if(!enabled&&key==='shape')needShape=true
 if(enabled){spinning(false);expose()}
 sync()
 if(enabled&&innerWidth<=930)$('#'+panes[key]).scrollIntoView({block:'nearest'})
}
for(const k in flags)$('#'+k).onclick=()=>toggleTool(k)
function disableTools(){
 for(const k in flags)flags[k]=false
 pin=null;drag=null;needShape=true;sync()
}
function rayAt(x,y){
 const cam=activeCamera()
 cam.updateMatrixWorld(true)
 ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},cam)
 return ray
}
function hits(x,y,filter=()=>true){
 const r=rayAt(x,y)
 const all=meshes.filter((m,i)=>parts[i].visible&&filter(i)&&m.material.opacity>0&&!(flags.ruler&&$('#through').checked&&m.material.transparent))
 const a=r.intersectObjects(all,false).filter(t=>!flags.cut||plane.distanceToPoint(t.point)>=-.001)
 if(flags.cut)for(const hit of r.intersectObjects(caps.children.filter(t=>t.isMesh),false)){
  if(filter(hit.object.userData.id)&&!(flags.ruler&&$('#through').checked&&meshes[hit.object.userData.id].material.transparent))a.push(hit)
 }
 return a.sort((a,b)=>a.distance-b.distance)
}
function hitId(hit){return hit.object.userData.id??hit.object.parent.userData.part}
function choose(x,y){
 if(flags.shape&&adding){
  const hit=hits(x,y,i=>i===shell)[0]
  if(!hit||hit.object.parent===caps){toast('请点击选中壳体的外表面');return}
  const p=homePoint(hit,shell)
  if(!editable(p)){toast('屏幕、脚根和天线座附近已保护，请换个位置');return}
  if(style.length>=44){toast('最多添加 30 个自选点');return}
  remember()
  pointIndex=style.length;style.push({p,part:shell,d:[0,0,0],name:'自选点 '+(style.length-13),r:21,custom:true})
  adding=false;commit();sync();showPoint();mark();return
 }
 if(flags.shape)return
 const hit=hits(x,y)[0]
 if(flags.ruler){
  if(!hit){toast('请点击可见零件的表面');return}
  const j=hitId(hit),p={j,local:parts[j].worldToLocal(hit.point.clone())}
  if(!pin)pin=p
  else{
   if(world(pin).distanceTo(world(p))<.01){toast('两点太近，请重新取终点');return}
   dims.unshift([pin,p]);if(dims.length>12)dims.pop();pin=null
  }
  renderDims();mark()
  if(dims.length&&!pin)toast('两点距离  '+lengthText(dims[0]))
  return
 }
 select(hit?hitId(hit):-1)
 if(hit)expose()
}
const world=p=>parts[p.j].localToWorld(p.local.clone())
const lengthText=([a,b])=>format(world(a).distanceTo(world(b)))+' mm'
function renderDims(){
 $('#pickmsg').textContent=pin?'已选 '+specs[pin.j][0]+'，请点终点':'在零件表面点击两点，可连续测量'
 $('#readout').textContent=dims.length?lengthText(dims[0]):'— mm'
 $('#dims').innerHTML=dims.map((pair,i)=>{
  const d=world(pair[1]).sub(world(pair[0]))
  return '<div class="dim"><div class="row"><b>'+(dims.length-i)+'  ·  '+lengthText(pair)+'</b><button class="mini" data-del="'+i+'">删除</button></div><div>'+units.map((s,k)=>'Δ'+s+' '+format(d.getComponent(k))).join('　')+'</div><div class="sub">'+pair.map(p=>specs[p.j][0]).join(' → ')+'</div></div>'
 }).join('')
 $$('#dims button').forEach(b=>b.onclick=()=>{dims.splice(+b.dataset.del,1);renderDims();mark()})
}
function resetDims(){dims=[];pin=null;renderDims();mark()}
$('#clearDim').onclick=resetDims
function project(p,cam){
 const a=p.clone().project(cam);return {x:w*(1+a.x)/2,y:h*(1-a.y)/2,z:a.z}
}
const line=(a,b,color,dash='')=>'<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" stroke="'+color+'" stroke-width="2" stroke-dasharray="'+dash+'"/>'
const dot=(p,r,color,fill='white',stroke=2)=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="'+r+'" stroke="'+color+'" stroke-width="'+stroke+'" fill="'+fill+'"/>'
function tag(x,y,str,bg='#193f49'){
 const l=Math.max(42,Array.from(str).reduce((n,c)=>n+(c.charCodeAt(0)>127?14:7.5),20));x=T.MathUtils.clamp(x,l/2+4,w-l/2-4);y=T.MathUtils.clamp(y,16,h-16)
 return '<g transform="translate('+x+' '+y+')"><rect x="'+(-l/2)+'" y="-13" width="'+l+'" height="26" rx="7" fill="'+bg+'"/><text font-size="13" font-weight="600" fill="white" stroke="none" text-anchor="middle" y="4.5">'+str+'</text></g>'
}
function drawMarks(cam){
 let out=''
 hoverKeys=[]
 if(flags.ruler){
  if(pin)out+=dot(project(world(pin),cam),6,'#e98828')
  dims.forEach((pair,i)=>{
   const [a,b]=pair.map(p=>project(world(p),cam)),col=i?'#286c80':'#c65c0e'
   out+=line(a,b,col)+dot(a,4,col)+dot(b,4,col)+tag((a.x+b.x)/2,(a.y+b.y)/2-17,(dims.length-i)+' · '+lengthText(pair),col)
  })
 }
 if(flags.shape&&!holding){
  const dots=[]
  style.forEach((p,i)=>{
   if(p.part!==shell)return
   const active=pointIndex===i
   const pair=[]
   for(const sign of p.p[0]?[1,-1]:[1]){
    const pos=handle(p,sign),q=project(pos,cam)
    if(q.z>1||q.z< -1||flags.cut&&plane.distanceToPoint(pos)<-.01)continue
    const first=hits(q.x,q.y,j=>isShell(j))[0]
    const hidden=first&&first.point.distanceTo(pos)>3.5
    if(hidden&&!active)continue
    pair.push(q)
    const color=active?'#d56b1b':'#0b7a7a'
    const str=dot(q,active?8:6,'white',color,2.1)+dot(q,active?2.7:1.8,color,'white',0)
    dots.push({active,el:hidden?'<g opacity=".33">'+str+'</g>':str})
    if(!hidden||active)hoverKeys.push({...q,i,sign,pos,hidden})
   }
   if(active&&pair.length===2)out+=line(pair[0],pair[1],'#d56b1b99','4 6')
   if(active&&pair.length){
    const a=pair[0]
    if(drag){
     const ctr=project(handle(p,drag.sign),cam)
     const rad=project(handle(p,drag.sign).add(V(1,0,0).applyQuaternion(cam.quaternion).multiplyScalar(p.r)),cam).x-ctr.x
     out+=dot(ctr,Math.abs(rad),'#e89852ba','#ffae3220',1.3)
    }
    out+=tag(a.x,a.y-25,p.name,'#9d4d14')
   }
  })
  out+=dots.sort((a,b)=>Number(a.active)-Number(b.active)).map(t=>t.el).join('')
 }
 overlay.innerHTML=out
}
