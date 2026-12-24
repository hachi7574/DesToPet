import * as T from 'three'
import data from './model-FDM.json'
export const root=new T.Group()
root.rotation.x=-Math.PI/9
root.position.set(0,29.8,16.625)
const tex=document.createElement('canvas')
tex.width=280;tex.height=240
const ctx=tex.getContext('2d');ctx.fillStyle='black';ctx.fillRect(0,0,280,240)
for(const x of [56,202]){
 ctx.fillStyle='#69ebff';ctx.shadowColor='#00caff'
 for(const r of [14,6,2,0]){
 ctx.shadowBlur=r;ctx.beginPath();ctx.rect(x-12,90,24,60);ctx.rect(x-21,100,42,40);ctx.fill()
 }}
const texture=new T.CanvasTexture(tex);texture.colorSpace=T.SRGBColorSpace
export const stripes={value:0}
export const specs=data.map(d=>[d.name,d.note,d.color])
const contact={value:new T.Vector4()}
export const parts=data.map((d,i)=>{
 const bytes=Uint8Array.from(atob(d.data),c=>c.charCodeAt(0)).buffer
 const a=new Float32Array(bytes,0,d.count*6),geo=new T.BufferGeometry()
 const pos=[],nor=[],uv=[]
 for(let j=0;j<a.length;j+=6){
 const x=a[j],y=a[j+1],z=a[j+2]
 pos.push(x,y,z);nor.push(a[j+3]/32000,a[j+4]/32000,a[j+5]/32000)
 if(i===9)uv.push(.5+(x+5.63)/32.63,.5+(y-0)/27.97)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 geo.setIndex(new T.BufferAttribute(new (d.wide?Uint32Array:Uint16Array)(bytes,d.count*24),1))
 const mat=new T.MeshStandardMaterial({color:d.color,roughness:.48})
 if(i===9){geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));mat.roughness=.26;mat.emissiveMap=texture;mat.emissive.set(0xffffff)}
 mat.customProgramCacheKey=()=>[0,1,9,24].includes(i)?'shape'+i:'body'
 mat.onBeforeCompile=s=>{
  s.uniforms.contact=contact;s.uniforms.stripes=stripes
  s.vertexShader='varying vec3 localPt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPt=position;')
  s.fragmentShader='varying vec3 localPt; uniform vec4 contact; uniform float stripes;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 N=normalize(normal*mat3(viewMatrix));
   vec3 W=cameraPosition-vViewPosition*mat3(viewMatrix);
   vec3 E=normalize(cameraPosition-W);
   vec3 R=reflect(-E,N);
   float edge=pow(1.-max(0.,dot(N,E)),3.);
   float bounce=.5+.5*dot(N,normalize(vec3(.6,1.,-.62)));
   float key=.5+.5*dot(N,normalize(vec3(-.64,1.,.55)));
   float rim=pow(max(0.,dot(R,normalize(vec3(.8,1.,-.55)))),8.);
   float spec=pow(max(0.,dot(R,normalize(vec3(-.6,1.,.03)))),11.);
   outgoingLight=diffuseColor.rgb*(.255+.58*key*key+.31*bounce*bounce+.05*N.y+.09*edge+.21*rim+.12*spec);
   float under=smoothstep(.03,.53,-E.y);
   float soft=.5+.5*dot(N,normalize(vec3(-.88,-.68,.52)));
   outgoingLight=mix(outgoingLight*(.73+.27*smoothstep(0.,11.,W.y)),diffuseColor.rgb*(.26+.65*soft*soft+.17*bounce+.08*edge+.12*rim+.19*spec+.06*key),under);
   
   ${i===0?`
    if(localPt.z>=-4.01){
    vec2 pt=localPt.xy;
    float occ=0.;
    vec2 offset=vec2(-.33,.54);
    float d1=distance(pt+offset,vec2(23.65,12.45));
    float d2=distance(pt+offset,vec2(23.65,.85));
    float d3=distance(pt+offset*2.,vec2(23.65,-10.75));
    occ+=contact.x*(.55*exp(-max(d1-3.15,0.)*.91)+.08*exp(-max(d1-4.,0.)*.42));
    occ+=contact.y*(.55*exp(-max(d2-3.15,0.)*.91)+.08*exp(-max(d2-4.,0.)*.42));
    occ+=contact.z*.68*exp(-max(d3-5.65,0.)*.67);
    vec2 p=abs(pt+vec2(6.9,0.))-vec2(13.595,9.595);
    float dst=length(max(p,vec2(0.)))+min(max(p.x,p.y),0.)-6.97;
    occ+=contact.w*(.89*(1.-smoothstep(.29,.62,dst))+.085*exp(-max(dst,0.)*.57));
    outgoingLight*=max(.014,1.-occ);
    }
   `:''}
   ${i===24?`
    float win=localPt.y/16.+.36*(localPt.x+5.63)/19.+.4*E.x-.45*E.y;
    outgoingLight+=vec3(.99,.99,1.)*(.006*key+.021*smoothstep(.1,.18,win)*smoothstep(-1.,1.,win)+.045*edge);
   `:''}
   ${i===9?`
    vec2 uv=(vEmissiveMapUv-.5)*2.;
    float win=uv.y+.36*uv.x+.4*E.x-.45*E.y;
    outgoingLight+=vec3(.99,.99,1.)*(.008*key+.026*smoothstep(.1,.18,win)*smoothstep(-1.,1.,win)+.14*edge)+totalEmissiveRadiance;
   `:''}
   ${i===0||i===1?`if(stripes>.5){float s1=smoothstep(-.18,.18,sin(30.*(R.x+.38*R.y+.16*R.z)));outgoingLight=mix(vec3(.042,.066,.072),vec3(.86,.94,.93),s1);}`:""}
   #include <opaque_fragment>`)
 }
 const mesh=new T.Mesh(geo,mat),g=new T.Group()
 g.name=d.name;g.userData.part=i;g.add(mesh);root.add(g)
 return g
})
export function spread(d){
 parts.forEach((g,i)=>g.position.fromArray(data[i].move).multiplyScalar(d))
 root.updateMatrixWorld(true)
}
export function state(sel,eyes,amount){
 contact.value.fromArray([3,4,5,9].map(i=>parts[i].visible?Math.exp(-amount*20):0))
 parts.forEach((g,i)=>g.children[0].material.color.set(sel===i?'#6ad5d8':data[i].color))
 parts[9].children[0].material.emissive.set(eyes?0xffffff:0)
}
