import {plans} from './forms.js'
import {forms,setPlan} from './sculpt.js'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {root,specs,parts,spread,state,stripes} from './model.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],V=(...a)=>new T.Vector3(...a)

const paths={ghost:'M12 2 22 7 12 12 2 7Z M2 12l10 5 10-5 M2 17l10 5 10-5',shape:'M3 3h4v4H3z M17 17h4v4h-4z M5 7c0 7 5 12 12 12 M17 3h4v4h-4z M7 5h10m2 2v10',ruler:'M2 16L16 2l6 6L8 22z M6 12l3 3M10 8l2 2M14 4l3 3',cut:'M3 5h7v14H3z M14 5h7v14h-7 M12 2v20',focus:'M4 4h16v16H4zM8 8h8v8H8z',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',sliders:'M3 7h4m4 0h10M9 5a2 2 0 1 1 0 4 2 2 0 1 1 0-4M3 17h10m4 0h4m-6-2a2 2 0 1 1 0 4 2 2 0 1 1 0-4',close:'M6 6l12 12M6 18 18 6',box:'M12 2 3 7v10l9 5 9-5V10ZM3 7l9 5 9-5M12 12v10',layers:'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',play:'M8 4v16l12-8Z',pause:'M8 5v14m8-14v14',plus:'M12 4v16M4 12h16',minus:'M4 12h16',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',off:'M3 3l18 18M6 7Q3 9 2 12Q8 21 16 18M10 5q7-1 12 7l-2 3'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
$$('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
document.getElementById("status").textContent='正在初始化 3D 画面。如无法载入，请使用支持 WebGL 2 的 Chrome 或 Edge 打开。'
const stage=$('#stage'),canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(23,1,.5,2500)
scene.add(root)
scene.add(new T.HemisphereLight(0xffffff,0xd6cec5,1.95))
const light=new T.DirectionalLight(0xffffff,1.8);light.position.set(-.6,1,.8);scene.add(light)


const controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.enableZoom=false;controls.rotateSpeed=.78;controls.autoRotateSpeed=1.45
controls.touches.TWO=T.TOUCH.DOLLY_ROTATE
const shadow=new T.Mesh(new T.PlaneGeometry(188,142),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{fade:{value:1},rearR:{value:1},rearD:{value:17.475},stance:{value:new T.Vector3(18.5,11,1.2)}},vertexShader:'varying vec2 q;void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform float fade;uniform vec3 stance;uniform float rearD; uniform float rearR;
void main(){vec2 p=q*vec2(280.,220.);
float c=pow(pow(abs(p.x/52.),3.6)+pow(abs((p.y+1.)/38.),3.6),1./3.6);
float a=.39*exp(-pow(c,6.))+.22*exp(-pow(length((p+vec2(5.,2.))/vec2(70.,37.)),2.))+.08*exp(-pow(length((p-vec2(24.,19.))/vec2(67.,43.)),2.));
vec3 st=q.y<0.?stance:vec3(13.9,rearD,rearR);vec2 foot=(abs(q*vec2(188.,142.))-st.xy)/(5.9*st.z);
a+=.35*exp(-dot(foot,foot))+.12*exp(-.28*dot(foot,foot));
gl_FragColor=vec4(.118,.092,.079,a*fade);
#include <colorspace_fragment>
}`}))
shadow.rotation.x=-Math.PI/2;shadow.position.set(0,-.04,0);scene.add(shadow)
let selected=-1,eyes=true,amount=0,goal=0,zoom=1,mode='whole',preset='iso',focus=-1,spin=false,dirty=true,flying=null,w=1,h=1
const views={joint:[-14,19],iso:[-16,9],feet:[-24,-48],bottom:[0,-89.999],angle:[132,18],keys:[113,-12],board:[0,20],inside:[-5,10],bare:[8,6],mounted:[167,-12],empty:[-169,-12],screen:[0,25],front:[0,0],rear:[180,0],side:[-90,0],top:[0,89.95],explode:[61,18]}
const sideCam=new T.OrthographicCamera(-1,1,1,-1,.5,2500)
function activeCamera(){
 if(!["front","side","top","bottom","rear","cutView"].includes(preset)||flying||spin)return camera
 const t=camera.position.distanceTo(controls.target)*Math.tan(camera.fov*Math.PI/360),r=t*camera.aspect
 Object.assign(sideCam,{top:t,bottom:-t,right:r,left:-r})
 sideCam.position.copy(camera.position);sideCam.quaternion.copy(camera.quaternion);sideCam.updateProjectionMatrix();sideCam.updateMatrixWorld();return sideCam
}
const mark=()=>{dirty=true}
controls.addEventListener('change',mark)
function highlight(){for(const b of $$('[data-v]'))b.classList.toggle('on',b.dataset.v===preset)}
function spinning(v){
 spin=v;controls.autoRotate=v;$('#spin').classList.toggle('on',v);$('#spin').innerHTML=icon(v?'pause':'play')+(v?'暂停旋转':'自动旋转')
 if(v){preset='';flying=null;highlight()}
}
function manual(){if(spin)spinning(false);preset='';flying=null;highlight()}
let turning=false
controls.addEventListener('start',()=>{turning=true;if(spin)spinning(false);flying=null})
controls.addEventListener('change',()=>{if(turning)manual()})
controls.addEventListener('end',()=>{turning=false})
const bounds=new T.Box3(),size=V()
function reframe(){
 const dir=camera.position.clone().sub(controls.target).normalize()
 let span=94+amount*70,across=100+amount*180
 const target=V(0,33-amount*13,-5-amount*41);if(preset==="top"||preset==="bottom")span=82;if(mode==="inside"||mode==="bare")target.set(0,24.6,-21),span=70,across=96;if(mode==="mounted"||mode==="empty")target.set(0,31,9),span=83,across=100;if(mode==="keys")target.set(23.65,33,8),span=40,across=53;if(mode==="board"){target.set(0,32.6,11);span=78;across=107}
 if(mode==='joint'){target.set(0,59.7+amount*4,-4);span=35+amount*10;across=55+amount*10}
 if(mode==='feet'){target.set(0,16,-1.25);span=76;across=108}
 if(focus>=0){
  bounds.setFromObject(parts[focus]);bounds.getCenter(target);bounds.getSize(size)
  span=across=Math.max(10,size.length()*1.29);
 }
 if(multi){across=mode==="feet"?99:95;span=mode==="feet"?75:89;}
 const room=multi?stacked()?.97:Math.max(.4,(h-(h<=575?118:214))/h):Math.max(.45,(h-(h<=500?92:147))/h)
 const distance=Math.max(span/room,across/camera.aspect)/(.812*zoom)*2
 controls.target.copy(target);camera.position.copy(target).addScaledVector(dir,distance);controls.update();mark()
}
function resize(){
 w=stage.clientWidth;h=stage.clientHeight;if(!w||!h)return
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio*1.4));renderer.setSize(w,h,false);document.body.classList.toggle("stack",stacked());camera.aspect=stacked()?w*.66*2/(h-84):w/h/(multi?2:1);camera.updateProjectionMatrix();reframe()
}
function view(k,instant=false){
 spinning(false);preset=k;highlight()
 const [a,b]=views[k],deg=Math.PI/180
 const start=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
 const end=a*deg,diff=Math.atan2(Math.sin(end-start.theta),Math.cos(end-start.theta))
 flying={theta:start.theta,phi:start.phi,diff,dy:(90-b)*deg-start.phi,t:performance.now()-(instant?550:0)}
 zoom=1;reframe();if(instant)animateView(performance.now())
}
function animateView(t){
 const {theta,phi,diff,dy,t:start}=flying
 const u=T.MathUtils.clamp((t-start)/490,0,1),k=u*u*(3-2*u)
 camera.position.setFromSphericalCoords(camera.position.distanceTo(controls.target),phi+dy*k,theta+diff*k).add(controls.target);controls.update()
 if(u>=1){flying=null;mark()}
}
function showPanel(v){$('aside').hidden=!v;$('#panel').classList.toggle('on',v)}
showPanel(innerWidth>930)
$('#panel').onclick=()=>showPanel($('aside').hidden);$('#close').onclick=()=>showPanel(false)
function mobileClose(){if(innerWidth<=930)showPanel(false)}
for(const b of $$('[data-v]'))b.onclick=()=>{
 if(b.dataset.v==='joint'||b.dataset.v==='feet'){switchMode(b.dataset.v);return}
 if(b.dataset.v==='bottom'){if(mode!=='feet')switchMode('feet');view('bottom');return}
 if(mode==='joint'||mode==='feet')switchMode('whole')
 view(b.dataset.v)
}

$('#spin').onclick=()=>spinning(!spin)
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
function zoomBy(f){zoom=T.MathUtils.clamp(zoom*f,.48,3.6);reframe()}
$('#minus').onclick=()=>zoomBy(1/1.15);$('#plus').onclick=()=>zoomBy(1.15)
canvas.addEventListener('wheel',e=>{e.preventDefault();if(flags.shape&&(drag||e.altKey)){if(!drag)remember();current().r=T.MathUtils.clamp(current().r-Math.sign(e.deltaY)*2,10,65);limit(current());showPoint();changed();if(!drag)commit();return}zoomBy(Math.exp(-Math.sign(e.deltaY)*.105))},{passive:false})
const pointers=new Map(),ray=new T.Raycaster()
let click=null
canvas.addEventListener('pointerdown',e=>{
 mobileClose();pointers.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));click=pointers.size===1?pointers.get(e.pointerId).clone():null
})
canvas.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return
 if(click&&click.distanceTo(p)>4)click=null
 const [a,b]=pointers.values(),before=b?a.distanceTo(b):0
 p.set(e.clientX,e.clientY);if(before>1)zoomBy(a.distanceTo(b)/before)
})
canvas.addEventListener('pointercancel',e=>{click=null;pointers.delete(e.pointerId)})
canvas.addEventListener('pointerup',e=>{
 pointers.delete(e.pointerId)
 if(!click||click.distanceTo(new T.Vector2(e.clientX,e.clientY))>4)return
 if(multi){const j=Math.max(0,Math.min(1,Math.floor(stacked()?(xy(e)[1]-56)*2/(h-84):2*xy(e)[0]/w)));openPlan(j);return}
 choose(...xy(e))
})
function update(){
 if(mode==='joint'){
  spread(0)
  for(let i of [6,7]){
   const a=(i===6?-25:31)*Math.PI/180,b=17*Math.PI/180
   parts[i].position.set(Math.sin(a),Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b)).multiplyScalar(10*amount)
  }
  root.updateMatrixWorld(true)
  state(selected,eyes,0)
  }else if(mode==='keys'){
  spread(0)
  for(const [i,d] of [[3,10],[4,10],[29,2],[30,2],[28,-3],[14,-10]])parts[i].position.z=amount*d
  root.updateMatrixWorld(true);state(selected,eyes,amount)
 }else{spread(amount);state(selected,eyes,amount)}shadow.visible=parts[0].visible&&focus<0
 shadow.material.uniforms.fade.value=1-.6*amount
 paint()
 mark()
}
function about(){
 $('#label').textContent=selected<0?({feet:'一体式圆脚',joint:'天线与斜孔',keys:'双键 · 回弹与限位',board:'主板正面',inside:'后壳内部',bare:'后壳安装位',mounted:'主板固定 · 背视',empty:'前壳内部',whole:'白色小电视',explode:'爆炸图'}[mode]):specs[selected][0]
 if(selected<0&&focus>=0){document.querySelector("#label").textContent=specs[focus][0];document.querySelector("#desc").textContent=specs[focus][1]}else if(selected<0){
  $('#desc').textContent={feet:'下段为球面，脚根逐渐展宽并平滑融入底壳。前脚 5.4 mm，后脚 '+(variant?'3.4':'5.4')+' mm。',joint:'沿杆轴拔出两根天线，查看 Ø4 插脚和斜孔。两侧均以 Ø6.1 端面贴合。',whole:plans[variant].note+'样机尺寸待试装。',keys:'拖动分解距离可合拢双键。青色为发泡硅胶环，压板外圈限位 0.41 mm。',board:'板厚 1.4 mm，'+(FDM?'两颗 ST2×6 固定':'四个卡扣固定')+'。左侧为 18P 下接候选座，需试插验证。',inside:'Type-C 固定板与喇叭沿后壳中线排列，'+(FDM?'接口双柱热铆，喇叭用独立压梁热铆':'双柱定位，压圈点胶')+'。',bare:''+(FDM?'左右沉孔用于合壳。此处为热铆后柱身，打印文件保留柱头余量。':'四根凸点弹臂扣入前壳凹口。中央承台有两个接口定位柱，下方为声孔与限位框。')+'',mounted:'主板用'+(FDM?'两颗螺钉':'四个边扣')+'固定，电池贴在主板背部平整禁布区，右侧保留易拉胶拉耳。',empty:'四个支点托住主板。'+(FDM?'两侧螺柱配合后壳沉孔，上缘槽用于定位':'两侧的四个内凹座配合后壳弹臂')+'。',explode:'调整滑杆查看装配关系。位移仅用于分解展示。'}[mode]
 }else $('#desc').textContent=specs[selected][1]
 $('#actions').hidden=selected<0
 $$('.part').forEach((row,i)=>{
  row.classList.toggle('active',i===selected);row.classList.toggle('off',!parts[i].visible)
  const b=row.lastChild;b.innerHTML=icon(parts[i].visible?'eye':'off');b.title=(parts[i].visible?'隐藏':'显示')+specs[i][0]
 })
}
function select(i){selected=i===selected?-1:i;update();about()}
function all(){

 for(const p of parts)p.visible=true
 selected=-1;focus=-1;zoom=1;update();reframe();about()
}
specs.forEach(([name,_,color],i)=>{
 const row=document.createElement('div');row.className='part'
 row.innerHTML='<button class="name">'+name+'</button><button class="eye"></button>'
 if(color)row.style.setProperty('--sw',color)
 row.firstChild.onclick=()=>{if(!parts[i].visible){if(focus>=0)all();parts[i].visible=true}select(i);$('aside').scrollTop=0}
 row.lastChild.onclick=()=>{
 if(focus>=0)all()
 parts[i].visible=!parts[i].visible;if(!parts[i].visible&&selected===i)selected=-1
 update();about()
 }
 $('.parts').append(row)
})
$('#all').onclick=()=>switchMode('whole');$('#clear').onclick=()=>select(-1)
$('#only').onclick=()=>{

 focus=selected;parts.forEach((p,i)=>p.visible=i===focus);selected=-1;zoom=1;update();reframe();about();mobileClose()
 $('#label').textContent=specs[focus][0];$('#desc').textContent=specs[focus][1]
}
const modes=['whole','board','inside','empty','bare','mounted','keys','explode']
function switchMode(m){
 if(flags.shape&&m!=='whole')toggleTool('shape')
 if(m!==mode){resetDims();if(flags.cut&&m==='explode')toggleTool('cut')}
 if(mode==='keys'||mode==='joint'||m==='joint'||m==='feet')amount=0
 mode=m;all();const apart=m==='explode'||m==='keys';goal=apart?1:0
 $('#gap').hidden=!(apart||m==='joint')
 $('#gap h2').textContent=m==='joint'?'天线拔出距离':'分解距离'
 for(const k of modes)$('#'+k).classList.toggle('on',m===k)
 $('#pct').textContent=m==='joint'?'0 mm':'100%';$('#dist').value=m==='joint'?0:100
 const show={board:[8,12,13,14,15,16,17,31,32,...(FDM?[35]:[])],inside:[1,2,18,19,22,23,26,27,33,34,...(FDM?[37,38]:[])],keys:[3,4,14,28,29,30],empty:[0],bare:[1],mounted:[0,3,4,5,8,9,10,11,12,13,14,15,16,17,20,21,24,25,28,29,30,31,32,...(FDM?[35]:[])]}[mode]
 if(show){amount=0;parts.forEach((p,i)=>p.visible=show.includes(i))}
 update();view(m==='whole'?'iso':m);about();mobileClose()
}
for(const m of modes)$('#'+m).onclick=()=>switchMode(m)
$('#dist').oninput=e=>{goal=e.target.value/100;$('#pct').textContent=mode==='joint'?(goal*10).toFixed(1)+' mm':e.target.value+'%'}
$('#eyes').onclick=()=>{eyes=!eyes;$('#eyes').classList.toggle('on',eyes);$('#eyes').setAttribute('aria-pressed',eyes);update()}
$('#reset').onclick=()=>{disableTools();resetDims();if(!eyes)$('#eyes').click();switchMode('whole')}
$('#save').onclick=async()=>{
 if(needShape)refresh()
 if(flags.cut)toast('截面仅用于查看，GLB 导出完整可见部件')
 const copy=root.clone();copy.position.multiplyScalar(.001);copy.scale.setScalar(.001);copy.updateMatrixWorld(true)
 const buf=await new GLTFExporter().parseAsync(copy,{binary:true,onlyVisible:true})
 const url=URL.createObjectURL(new Blob([buf],{type:'model/gltf-binary'})),a=document.createElement('a')
 a.href=url;a.download='TV-A-'+plans[variant].id+'-'+mode+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
/*studio*/
camera.position.set(0,54,410);controls.target.set(0,54,0);resize();view('iso',true);update();about();openPlan(1,true)
new ResizeObserver(resize).observe(stage)
let prev=performance.now()
function frame(t){
 const dt=Math.min(.08,(t-prev)/1000);prev=t
 if(goal!==amount){
 amount+=Math.sign(goal-amount)*Math.min(Math.abs(goal-amount),dt*1.65)
 if(Math.abs(amount-goal)<.0001)amount=goal
 update();reframe();if(amount===goal)about()
 }
 if(flying)animateView(t)
 if(needShape)refresh()
 if(needCaps)section()
 if(spin)controls.update(dt)
 if(dirty){const y=(camera.position.y-controls.target.y)/camera.position.distanceTo(controls.target);shadow.visible=parts[0].visible&&focus<0&&!flags.cut&&y>.01&&(mode==='whole'||mode==='feet');const active=activeCamera();if(multi)renderPair(active);else{renderer.render(scene,active);drawMarks(active)}dirty=false}
 requestAnimationFrame(frame)
}
$('#status').hidden=true;requestAnimationFrame(frame)
