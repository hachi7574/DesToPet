import trimesh as tr, numpy as np,json,base64
from pathlib import Path
src=Path(__file__).resolve().parent/'inputs'
data=json.loads((src/'components.json').read_text(encoding='utf8'))
def front_shell():
 t=tr.load(src/'front.stl')
 t.apply_translation([0,0,-23.96])
 return t
def read(d):
 a=base64.b64decode(d['data']);return tr.Trimesh(np.frombuffer(a,'<f4',count=d['count']*6).reshape(-1,6)[:,:3],np.frombuffer(a,'<u4' if d.get('wide') else '<u2',offset=d['count']*24).reshape(-1,3))
