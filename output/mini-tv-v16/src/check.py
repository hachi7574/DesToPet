import trimesh as tr, numpy as np,json,base64
from pathlib import Path
src=Path('../../mini-tv-v12')
data=json.loads((src/'src/model-data.json').read_text(encoding='utf-8-sig'))
def shell(i):
 t=tr.load(src/('kit/V12-'+['front','back'][i]+'.stl'))
 if i:t.vertices[:,:3]*=[-1,1,-1]
 t.apply_translation([0,0,-23.96])
 return t
def world(t):
 t.apply_transform(tr.transformations.rotation_matrix(np.deg2rad(-20),[1,0,0]))
 t.apply_translation([0,29.8,16.625])
 return t
def ray(t):
 a,b,c=t.triangles.transpose(1,0,2);b=b-a;c=c-a;den=np.cross(b,c)[:,2];den[den==0]=1e-20
 def f(x,y):
  u=((x-a[:,0])*c[:,1]-(y-a[:,1])*c[:,0])/den;v=((y-a[:,1])*b[:,0]-(x-a[:,0])*b[:,1])/den
  k=(u>=-1e-8)&(v>=-1e-8)&(u+v<=1.000001)
  return np.unique(np.round((a[:,2]+u*b[:,2]+v*c[:,2])[k],2)).tolist()
 return f
def read(d):
 a=base64.b64decode(d['data']);return tr.Trimesh(np.frombuffer(a,'<f4',count=d['count']*6).reshape(-1,6)[:,:3],np.frombuffer(a,'<u4' if d.get('wide') else '<u2',offset=d['count']*24).reshape(-1,3))
if __name__=='__main__':
 for i,d in enumerate(data):
  t=read(d);print(i,d['name'],t.bounds.round(2).flatten(),d['move'])
 for i in [0,1]:
  t=shell(i);print(i,t.bounds,t.is_volume,len(t.faces))
  if not i:
   f=ray(t)
   for y in [17.8,-17.8,20,-20,0,24,-22]:print(y,*(f(x,y) for x in [-25,-22,0,15,26,30]))
  else:
   f=ray(world(t))
   for y in [10,13,18,23,32,34,38,42]:print(y,*(f(x,y) for x in [-29,-25,-22,-6,0,10,19,23,25]))
