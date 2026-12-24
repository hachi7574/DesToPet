import * as T from 'three'
// Intersect in local space, join line segments on the cut plane, then triangulate nested rings.
const pointIn=(q,loop)=>{
 let inside=false
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  const a=loop[i],b=loop[j]
  if((a.y>q.y)!=(b.y>q.y)&&q.x<(b.x-a.x)*(q.y-a.y)/(b.y-a.y)+a.x)inside=!inside
 }
 return inside
}
export function cutGeometry(mesh,plane,k){
 const geo=mesh.geometry,m=mesh.matrixWorld
 const lp=plane.clone().applyMatrix4(m.clone().invert()),{x,y,z}=lp.normal
 const p=geo.attributes.position.array,index=geo.index.array
 const dist=new Float64Array(p.length/3)
 let above=false,below=false
 for(let i=0,j=0;i<p.length;i+=3,j++){
  const d=x*p[i]+y*p[i+1]+z*p[i+2]+lp.constant
  dist[j]=Math.abs(d)<1e-8?1e-8:d
  if(d>0)above=true;else below=true
 }
 if(!above||!below)return
 const edges=[],mapping=new Map(),positions=[],pts=[],adj=[],u=(k+1)%3,v=(k+2)%3
 function intersect(i,j){
  const f=dist[i]/(dist[i]-dist[j])
  i*=3;j*=3
  const world=new T.Vector3(p[i]+f*(p[j]-p[i]),p[i+1]+f*(p[j+1]-p[i+1]),p[i+2]+f*(p[j+2]-p[i+2])).applyMatrix4(m)
  const a=world.getComponent(u),b=world.getComponent(v)
  const id=Math.round(a*1e5)+','+Math.round(b*1e5)
  if(!mapping.has(id)){
   mapping.set(id,pts.length);pts.push(new T.Vector2(a,b));adj.push([])
   positions.push(world)
  }
  return mapping.get(id)
 }
 for(let j=0;j<index.length;j+=3){
  let a=index[j],b=index[j+1],c=index[j+2]
  const sa=dist[a]>0,sb=dist[b]>0,sc=dist[c]>0
  if(sa===sb&&sa===sc)continue
  if(sa===sb)[a,c]=[c,a];else if(sa===sc)[a,b]=[b,a]
  const l=intersect(a,b),r=intersect(a,c)
  if(l===r)continue
  const e=edges.length
  adj[l].push(e);adj[r].push(e);edges.push([l,r])
 }
 if(!edges.length)return
 const loops=[],used=new Set(),lines=[]
 edges.forEach(([l,r],j)=>{
  lines.push(...positions[l].toArray(),...positions[r].toArray())
  if(used.has(j))return
  used.add(j)
  const ids=[l]
  let end=r
  while(end!==l){
   ids.push(end)
   const e=adj[end].find(n=>!used.has(n))
   if(e===undefined)return
   used.add(e);end=edges[e][0]===end?edges[e][1]:edges[e][0]
  }
  if(ids.length<3)return
  const ring=ids.map(id=>pts[id]),area=Math.abs(T.ShapeUtils.area(ring))
  if(area>1e-8)loops.push({ids,ring,area,parent:null,depth:0})
 })
 loops.sort((a,b)=>b.area-a.area)
 for(let j=0;j<loops.length;j++){
  let l=loops[j]
  for(let h=j-1;h>=0;h--)if(pointIn(l.ring[0],loops[h].ring)){l.parent=loops[h];l.depth=l.parent.depth+1;break}
 }
 const faces=[]
 for(const l of loops)if(l.depth%2===0){
  const holes=loops.filter(t=>t.parent===l),all=[l,...holes].flatMap(t=>t.ids)
  const tris=T.ShapeUtils.triangulateShape(l.ring,holes.map(h=>h.ring))
  for(const tri of tris)for(const i of tri)faces.push(...positions[all[i]].toArray())
 }
 return {lines,faces}
}

