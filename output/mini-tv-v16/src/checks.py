from pathlib import Path
import sys
exec(Path('build15.py').read_text(encoding='utf8').split('for i in [2,18,19,22,23]')[0])
import ezdxf,shutil
ss=Path('../../mini-tv-v14/src/verify.py').read_text(encoding='utf8')
ss=ss[ss.index('def cutout'):].replace('V14-A.glb','V15-'+sku+'.glb').replace('V14-','V15-'+sku+'-').replace('vy+dy,-18','vy+dy,-18+D').replace('0,uy,26,10,-43,-23','0,uy,26,10,-43+D,-23+D').replace('[(-22,-11.5),(26,-11.5),(26,17.5),(-22,17.5)]','[(-25,-12),(25,-12),(25,7.5),(29,7.5),(29,14.5),(25,14.5),(25,20),(-25,20)]')
ss=ss.replace('  for x,y in bp:',"""  space.add_lwpolyline([(25,-6.5),(29,-6.5),(29,.5),(25,.5)],close=True,dxfattribs={'layer':'REFERENCE'})
  for x,y in bp:""")
exec(ss)
assert abs(g.extents[2]*1000-(68-D))<0.1
assert len(g.geometry)==35
assert not any(np.all(a.bounds[1]>b.bounds[0]) and np.all(b.bounds[1]>a.bounds[0]) for a,b in itertools.combinations(s.geometry.values(),2))
for mode in ['section','mounted','side','rear']:shutil.copyfile(sku+'-'+mode+'.png',kit/('V15-'+sku+'-'+mode+'.png'))
print('finished',sku)

