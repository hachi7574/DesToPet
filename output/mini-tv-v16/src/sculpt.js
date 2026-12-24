import {prep} from './forms.js'
import * as T from 'three'
import {parts,root} from './model.js'
const V=(...a)=>new T.Vector3(...a), c=Math.cos(Math.PI/9),s=Math.sin(Math.PI/9)
export const surfaces=[0,1]
export const forms=[0,1].map(()=>surfaces.map(id=>parts[id].children[0].geometry.clone()))
const rest=surfaces.map(id=>{
 const g=parts[id].children[0].geometry
 return {g,p:g.attributes.position.array.slice(),norm:g.attributes.normal.array.slice()}
})
const baseRay=new T.Raycaster()
root.updateMatrixWorld(true)
const seed=[]
function point(part,name,start,dir,r){
 const o=root.localToWorld(V(...start)),d=V(...dir).transformDirection(root.matrixWorld)
 baseRay.set(o,d)
 const hit=baseRay.intersectObject(parts[part],true)[0]
 if(!hit)throw new Error(name)
 const v=root.worldToLocal(hit.point);v.x= Math.abs(v.x)<.25?0:Math.abs(v.x)
 seed.push({part,name,p:v.toArray(),r,d:[0,0,0]})
}
export function setPlan(i){
 seed.length=0
 forms[i].forEach((g,j)=>{
  rest[j].p=g.attributes.position.array;rest[j].norm=g.attributes.normal.array
 })
 morph([])
point(0,'上肩',[60,16,-8],[-1,0,0],23)
point(0,'侧腰',[60,2,-9],[-1,0,0],22)
point(0,'下沿',[60,-14,-9],[-1,0,0],22)
point(0,'额角',[21,52,-6],[0,-1,0],22)
point(0,'下巴',[18,-45,-4],[0,1,0],18)
point(0,'顶弧',[0,48,-7],[0,-1,0],20)
point(1,'后肩',[65,18,-29],[-1,0,0],32)
point(1,'侧腰',[65,4,-31],[-1,0,0],31)
point(1,'下角',[65,-9,-28],[-1,0,0],27)
point(1,'背部鼓度',[0,14,-80],[0,0,1],42)
point(1,'后侧弧',[23,13,-80],[0,0,1],32)
point(1,'后上弧',[14,19,-75],[0,0,1],26)
point(1,'顶弧',[0,60,-30],[0,-1,0],32)
point(1,'后下弧',[17,-2,-80],[0,0,1],24)
}
export const defaults=()=>structuredClone(seed)
export function homePoint(hit,part){
 const a=root.worldToLocal(hit.point.clone()),g=hit.object.geometry,arr=g.attributes.position
 const {a:i,b:j,c:k}=hit.face
 const w=T.Triangle.getBarycoord(a,...[i,j,k].map(n=>V().fromBufferAttribute(arr,n)),V())
 const m=rest[part].p
 const q=V().addScaledVector(V().fromArray(m,3*i),w.x).addScaledVector(V().fromArray(m,3*j),w.y).addScaledVector(V().fromArray(m,3*k),w.z)
 q.x=Math.abs(q.x)<1?0:Math.abs(q.x)
 return q.toArray()
}
// Compact smooth deformation field in the undeformed model. Opposite sides share a reflected vector.
let influences=[]
const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t)
function protect(x,y,z){
 const h=29.8+y*c+z*s
 return smooth((h-5.5)/8)*smooth((-z+.1)/3.9)*smooth((Math.hypot(Math.abs(x)-10,y-29.84,z+12.3)-4.8)/6)
}
export const editable=p=>protect(...p)>.25
function warp(x,y,z,o){
 const lock=protect(x,y,z)
 let dx=0,dy=0,dz=0
 if(lock)for(let i=0;i<influences.length;i++){
  const a=influences[i],t=1-((y-a.y)**2+(z-a.z)**2)*a.f
  if(t<=0)continue
  const u=Math.max(0,t-(x-a.x)**2*a.f)**3,v=Math.max(0,t-(x+a.x)**2*a.f)**3
  dx+=(u-v)*a.dx;dy+=(u+v)*a.dy;dz+=(u+v)*a.dz
 }
 o.set(dx*lock,dy*lock,dz*lock)
}
export function handle(p,side){
 const a=V(...p.p);a.x*=side
 const d=V();warp(a.x,a.y,a.z,d)
 return root.localToWorld(a.add(d))
}
export function morph(points){
 influences=points.filter(h=>h.d.some(a=>a!==0)).map(({p:[x,y,z],d:[dx,dy,dz],r})=>{
  const f=1/(r*r),other=Math.max(0,1-4*x*x*f)**3,k=1/(1+other)
  return {x,y,z,f,dx:x?dx/Math.max(.45,1-other):0,dy:(dy*c-dz*s)*k,dz:(dy*s+dz*c)*k}
 })
 const d=V(),a=V(),b=V(),q=V(),n=V(),ab=V(),bc=V(),ca=V(),eps=.01
 for(const {g,p,norm} of rest){
  const at=g.attributes,arr=at.position.array,na=at.normal.array
  arr.set(p);na.set(norm)
  if(influences.length)for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2]
   warp(x,y,z,d)
   if(d.lengthSq()<1e-16)continue
   arr[i]=x+d.x;arr[i+1]=y+d.y;arr[i+2]=z+d.z
   // inverse transpose via cofactors of the Jacobian. Preserve machined creases.
   warp(x+eps,y,z,a);warp(x,y+eps,z,b);warp(x,y,z+eps,q)
   a.sub(d).x+=eps;b.sub(d).y+=eps;q.sub(d).z+=eps
   n.copy(bc.crossVectors(b,q)).multiplyScalar(norm[i]).addScaledVector(ca.crossVectors(q,a),norm[i+1]).addScaledVector(ab.crossVectors(a,b),norm[i+2]).normalize().toArray(na,i)
  }
  at.position.needsUpdate=at.normal.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()
 }
}

setPlan(1)
