import * as T from 'three'
export const plans=[
 {id:'V11',name:'等高脚',x:16.5,d:5.95,r:10.94,pad:2.8,back:32.42,note:'前后脚均为 5.4 mm，面板内倾 20°。'},
 {id:'V16-'+SKU,name:LABEL,x:16.5,d:5.95,r:10.94,pad:2.8,back:32.42,note:'64 mm 机深 · 803048 电池。'+(FDM?'双螺钉合壳，双螺钉装板。后仓查看热铆压梁。':'四处加宽弹臂，圆角过渡，长圆凸点。')}
]
const rear={r:9.92,pad:2.38},lowRear={r:8.7,pad:2.10}
const c=Math.cos(Math.PI/9),s=Math.sin(Math.PI/9)
function sm(v){return v<=0?0:v>=1?1:v*v*(3-2*v)}
function foot(r,plan){
 if(r<=plan.pad)return 5.4
 if(r>=plan.r)return 0
 // Variable span, fixed drop. Analytical bottom sphere, quintic join to flat skin.
 const R=7.65*(plan.r/9.92)**2,a=plan.pad,b=5.62*plan.r/9.92
 const u=5.4-Math.sqrt(R*R-a*a)
 if(r<=b)return u+Math.sqrt(R*R-r*r)
 const y=Math.sqrt(R*R-b*b),g=-b/y,k=-R*R/(y*y*y)
 const dr=plan.r-b,A=u+y,B=A+g*dr/5,C=A+2*g*dr/5+k*dr*dr/20
 const t=(r-b)/dr,v=1-t
 return v*v*v*(A*v*v+5*B*t*v+10*C*t*t)
}
function surface(x,y,z,out,i,j,rawZ){
 const isNew=i===1
 const p=plans[i],X=Math.abs(x),Y=Math.abs(y),sign=x<0?-1:1
 const h=29.8+c*y+s*z,d=s*y-c*z
 let dx=0,dy=0,dz=0,f=0
 if(j===0&&h<8&&d<16.61){
  const R=Math.hypot(X-p.x,d-p.d)
  f=(foot(R,p)+Math.max(h-5.4,0)*sm((p.pad+.42-R)/.42))*sm((16.61-d)/2.05)*sm((8-h)/2.3)
  
 }
 if(j===1&&h<8.02&&d>16.61){
  const R=Math.hypot(X-13.9,d-p.back)
  f=foot(R,isNew?lowRear:rear)*sm((8.02-h)/2.52)
 }
 i=0
 // Broad meridional sweep. Side gain is continuous in desk height.
 if(z>-52&&h>5.4001){
  const u=(h-28)/27
  const bulge=[.05-.55*u*u,1.25-1.95*u-4.1*u*u,3.45-1.2*u-5.25*u*u][i]
  const amount=sm((z+52)/32)*(1-Math.exp(-z*z/95))
  const flank=sm((X-16)/22)
  const t=sm((h-5.4001)/22)
  const ax=Math.max(X-30.05,0),ay=Math.max(Y-(y>0?20.7:18.86),0)
  const roll=Math.exp(-z*z/87)
  const mask=sm((Math.hypot(X-10,y-29.84,z+12.3)-4.45)/6.8)
  dx=sign*(bulge*flank*amount*t -sm(ax/7.4)*[.6,.85,-.16][i]*roll*sm((h-5.4)/12))
  dy=-Math.sign(y)*sm((h-5.4)/12)*sm(ay/8)*[.3,.3,-.1][i]*roll*mask
  dz=-sm((h-5.4)/10)*roll*mask*([.03,.037,.048][i]*ax*ax+[.01,.014,.015][i]*ay*ay)
 }
 if(isNew){
  // Physical lower reference slope in assembled (desk) coordinates. Both contact discs stay horizontal.
  const k=2/28.15, fall=sm((19.5-h)/12.7)
  const drop=(d-5.95)*k*fall
  const rr=j===1?Math.hypot(X-13.9,d-34.1):Math.hypot(X-p.x,d-p.d)
  const plateau=sm(((j===1?5.1:6.2)-rr)/3)
  const centerDrop=j===1?2:0
  const disp=drop+(5.4-centerDrop)*f/5.4+(centerDrop-drop)*plateau*sm((8.05-h)/2.6)
  const axial=dz-s*disp
  const blend=sm(Math.abs(rawZ+23.96)/5)
  const znew=rawZ+(z+axial-rawZ)*blend
  // Correct axial offset without changing the height, keeping both rims planar.
  out.set(x+dx,y+dy-c*disp+(z+axial-znew)*s/c,znew)
 }else out.set(x+dx,y+dy-c*f,z+dz-s*f)
}
export function prep(parts,initial){
 return plans.map((plan,i)=>[0,1].map(j=>{
  const src=parts[j].children[0].geometry,g=src.clone(),p=g.attributes.position,n=g.attributes.normal
  const v=new T.Vector3(),a=v.clone(),b=v.clone(),q=v.clone(),norm=v.clone(),bc=v.clone(),ca=v.clone(),ab=v.clone(),e=.002
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
   const rz=initial[j][k]
   surface(x,y,z,v,i,j,rz)
   if(x===v.x&&y===v.y&&z===v.z)continue
   surface(x+e,y,z,a,i,j,rz);surface(x,y+e,z,b,i,j,rz);surface(x,y,z+e,q,i,j,rz+e)
   a.sub(v);b.sub(v);q.sub(v)
   norm.copy(bc.crossVectors(b,q)).multiplyScalar(n.getX(k)).addScaledVector(ca.crossVectors(q,a),n.getY(k)).addScaledVector(ab.crossVectors(a,b),n.getZ(k)).normalize()
   p.setXYZ(k,v.x,v.y,v.z);n.setXYZ(k,norm.x,norm.y,norm.z)
  }
  g.computeBoundingBox();g.computeBoundingSphere()
  return g
 }))
}
