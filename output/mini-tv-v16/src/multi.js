const memories=new Map()
const stance=i=>{shadow.material.uniforms.rearR.value=i?.88:1;shadow.material.uniforms.rearD.value=plans[i].back-16.625;shadow.material.uniforms.stance.value.set(plans[i].x,16.625-plans[i].d,plans[i].r/9.92)}
function stacked(){return multi&&w<830&&h>w*.85&&h>465}
function renderPair(cam){
 const g0=meshes[0].geometry,g1=meshes[1].geometry
 renderer.setScissorTest(true)
 const portrait=stacked(),width=portrait?w*.66:w/2
 const height=portrait?(h-84)/2:h
 if(portrait){renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true)}
 for(let i=0;i<2;i++){
  meshes[0].geometry=forms[i][0];meshes[1].geometry=forms[i][1]
  stance(i)
  const left=portrait?w-width:i*width,bottom=portrait?28+(1-i)*height:0
  renderer.setViewport(left,bottom,width,height)
  renderer.setScissor(left,bottom,width,height)
  renderer.render(scene,cam)
 }
 renderer.setScissorTest(false);renderer.setViewport(0,0,w,h)
 meshes[0].geometry=g0;meshes[1].geometry=g1;stance(variant)
}
$('#legends').innerHTML=plans.map((p,i)=>'<button data-plan="'+i+'"><strong><i>'+p.id+'</i>'+p.name+'<em>↗</em></strong><span>'+(i?'机身 4.06° ＋ 面板 15.94°':'机身 0° ＋ 面板 20°')+'</span><small>'+(i?'后脚 3.4 mm':'后脚 5.4 mm')+'</small></button>').join('')
function openPlan(i,initial=false){
 if(!initial&&((i<0&&multi)||(!multi&&variant===i)))return
 const keepMode=['whole','feet'].includes(mode)&&focus<0
 const dir=camera.position.clone().sub(controls.target).normalize(),v=keepMode?preset:'iso',saveZoom=keepMode?zoom:1
 const old=mode
 if(!multi)memories.set(variant,{style,past,future})
 disableTools();resetDims();spinning(false);flying=null;before=null;holding=false
 multi=i<0
 document.body.classList.toggle('multi',multi)
 if(!multi){
  spread(0);variant=i
  setPlan(i)
  let st=memories.get(i)
  if(!st){
   st={style:defaults(),past:[],future:[]}
   try{const raw=localStorage.getItem(storage());if(raw)st.style=readStyle(JSON.parse(raw))}catch{}
  }
  style=st.style;past=st.past;future=st.future
  shell=0;pointIndex=0
  persist();showPoint();refresh()
 }
 const p=plans[variant];stance(variant)
 $('#sku').textContent=p.id+' · '+p.name
 $('#spacing').textContent=variant?'5.4 / 3.4 mm':'5.4 / 5.4 mm'
 $('#tilt').textContent=variant?'4.06° + 15.94°':'0° + 20°'
 $$('#chooser button').forEach(b=>b.classList.toggle('on',+b.dataset.plan===i))
 overlay.innerHTML=''
 amount=goal=0;mode=keepMode?old:'whole';selected=focus=-1
 for(const part of parts)part.visible=true
 if(!eyes)$('#eyes').click()
 for(const k of modes)$('#'+k).classList.toggle('on',mode===k)
 $('#gap').hidden=true
 showPanel(!multi&&innerWidth>930)
 update();about();sync()
 if(multi)$('#hint').textContent='拖动任意一侧同步旋转　 ·　 滚轮缩放　 ·　 点击模型单独查看'
 preset=v;zoom=saveZoom
 if(keepMode)camera.position.copy(controls.target).addScaledVector(dir,300)
 resize()
 if(!keepMode)view('iso',true)
 highlight();mark()
}
