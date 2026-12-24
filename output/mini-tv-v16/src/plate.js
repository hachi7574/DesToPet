import * as T from './package/build/three.module.min.js'
const render=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
render.setSize(1580,525)
const meshes=files.map((file,i)=>{
 const v=new DataView(Uint8Array.from(atob(file),c=>c.charCodeAt(0)).buffer)
 const n=v.getUint32(80,true),p=new Float32Array(9*n),norm=new Float32Array(9*n)
 for(let k=0;k<n;k++)for(let j=0;j<9;j++){
  p[9*k+j]=v.getFloat32(96+k*50+j*4,true)
  norm[9*k+j]=v.getFloat32(84+k*50+(j%3)*4,true)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3))
 geo.computeBoundingBox()
 const ct=geo.boundingBox.getCenter(new T.Vector3())
 geo.translate((i?41:-41)-ct.x,-ct.y,0)
 return geo
})
for(let k=0;k<2;k++){
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-92,92,30.57,-30.57,.1,600)
 camera.up.set(0,0,1)
 camera.position.set(0,-200,k?-178:153)
 camera.lookAt(0,0,k?10:13)
 scene.add(new T.HemisphereLight(0xffffff,0xa8b3c2,1.58))
 const key=new T.DirectionalLight(0xfff7e8,2.08)
 key.position.set(-50,-85,k?-130:145)
 scene.add(key)
 for(const geo of meshes){
  const material=new T.MeshStandardMaterial({color:k?0xc7d8da:0xeff0e9,roughness:.66})
  if(k)material.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 zone;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nzone=vec2(normal.z,position.z);')
   s.fragmentShader='varying vec2 zone;\n'+s.fragmentShader.replace('#include <opaque_fragment>','if(zone.y>.30&&zone.x<-.70710678)outgoingLight=vec3(.97,.235,.036)*(.64+.32*outgoingLight.r);if(zone.y<.005)outgoingLight=vec3(.014,.28,.24);\n#include <opaque_fragment>')
  }
  scene.add(new T.Mesh(geo,material))
 }
 if(!k){
  const grid=new T.GridHelper(240,24,0xbaC9c8,0xd7dede)
  grid.rotation.x=Math.PI/2;grid.position.z=-.03
  scene.add(grid)
 }
 render.render(scene,camera)
 document.getElementById('img'+k).src=render.domElement.toDataURL()
}

