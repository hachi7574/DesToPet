from pathlib import Path
import sys
exec(Path('design.py').read_text(encoding='utf8').split('for i in [2,18,19,22,23]')[0])
import ezdxf,shutil
ss=Path('../../mini-tv-v14/src/verify.py').read_text(encoding='utf8')
ss=ss[ss.index('def cutout'):].replace('V14-A.glb','V16-'+sku+'.glb').replace('V14-','V16-'+sku+'-').replace('vy+dy,-18','vy+dy,-18+D').replace('0,uy,26,10,-43,-23','0,uy,26,10,-43+D,-23+D').replace('[(-22,-11.5),(26,-11.5),(26,17.5),(-22,17.5)]','[(-25,-12),(25,-12),(25,7.5),(29,7.5),(29,14.5),(25,14.5),(25,20),(-25,20)]')
ss=ss.replace('  for x,y in bp:',"""  space.add_lwpolyline([(25,-6.5),(29,-6.5),(29,.5),(25,.5)],close=True,dxfattribs={'layer':'REFERENCE'})
  for x,y in bp:""")
ss=ss.replace('resin.3mf','parts.3mf')
if fdm:
 back=raw
 ss=ss.replace("34,9,10,9,-24,-16),'snap-front","32.85,4,10,10,-24,-15),'shell-front").replace("34,9,10,9,-35,-18),'snap-back","32.85,4,10,10,-51,-23.95),'shell-back").replace("14,22,10,10,-19,1","28.5,6.55,12,10,-15,0.5")
 ss=ss.replace("('keeper-print2',152,90),('keeper-print2',152,100)","('speaker-bridge',125,122)").replace('==10','==9').replace('s.extents[0]>158','s.extents[0]>150')
 ss=ss.replace('  for x,y in bp:',"  for x,y in mp:space.add_circle((x,y),1.2,dxfattribs={'layer':'NPTH'})\n  for x,y in bp:").replace('),2.75,dxf', '),2.65,dxf')
 assert tr.load(kit/'ALT-front-insert.stl').is_volume
 for i in [35,37,38]:print('gap',i,P[i].min_gap(bat,20))
 for x,y in spoints:
  assert (cy(x,y,2.17,-60,-30)^back).volume()<.001
else:
 ss=ss.replace('34,9,10,9,-35,-18','33,9,10,9,-35,-18')
exec(ss)
assert abs(g.extents[2]*1000-(68-D))<0.1
assert len(g.geometry)==(39 if fdm else 35)
assert not any(np.all(a.bounds[1]>b.bounds[0]) and np.all(b.bounds[1]>a.bounds[0]) for a,b in itertools.combinations(s.geometry.values(),2))
for mode in ['iso','mounted','inside','bare','rear','cut']:shutil.copyfile(sku+'-'+mode+'.png',kit/('V16-'+sku+'-'+mode+'.png'))
print('finished',sku)

