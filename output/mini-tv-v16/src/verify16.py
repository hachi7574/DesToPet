from design import *
import ezdxf, shutil
if fdm:
 back=raw
 assert tr.load(kit/'ALT-front-insert.stl').is_volume
 for i in [35,37,38]:print('gap',i,P[i].min_gap(bat,20))
 for x,y in spoints:
  assert (cy(x,y,2.17,-60,-30)^back).volume()<.001
def cutout(m,n):
 t=tm(max(m.decompose(),key=lambda u:u.volume()).simplify(.0007))
 t.apply_translation(-t.bounds.mean(0));t.apply_translation([0,0,-t.bounds[0,2]])
 p=kit/('TEST-'+n+'.stl');t.export(p);assert tr.load(p).is_volume
cutout(desk(back)^box(0,uy,26,10,-43+D,-23+D),'USB')
if fdm:
 cutout(front^box(32.85,4,10,10,-24,-15),'shell-front')
 cutout(back^box(32.85,4,10,10,-51,-23.95),'shell-back')
 cutout(front^box(28.5,6.55,12,10,-15,.5),'PCB')
else:
 cutout(front^box(34,9,10,9,-24,-16),'snap-front')
 cutout(back^box(33,9,10,9,-35,-18),'snap-back')
 cutout(front^box(14,22,10,10,-19,1),'PCB')
cutout(front^box(23.65,6.65,13.6,24,-7.8,3),'key-seat')
for name,pts,r,dr in [('main',outline,[],0),('typec',[(-10,-3.36),(10,-3.36),(10,3.36),(-10,3.36)],[(-8.08,0),(8.08,0)],1.07)]:
 doc=ezdxf.new('R2010');doc.units=4;space=doc.modelspace()
 for layer,color in [('OUTLINE',3),('NPTH',1),('REFERENCE',4)]:doc.layers.add(layer,color=color)
 space.add_lwpolyline(pts,close=True,dxfattribs={'layer':'OUTLINE'})
 for x,y in r:space.add_circle((x,y),dr,dxfattribs={'layer':'NPTH'})
 if not r:
  space.add_lwpolyline([(-25,-12),(25,-12),(25,7.5),(29,7.5),(29,14.5),(25,14.5),(25,20),(-25,20)],close=True,dxfattribs={'layer':'REFERENCE'})
  space.add_lwpolyline([(25,-6.5),(29,-6.5),(29,.5),(25,.5)],close=True,dxfattribs={'layer':'REFERENCE'})
  if fdm:
   for x,y in mp:space.add_circle((x,y),1.2,dxfattribs={'layer':'NPTH'})
  for x,y in bp:space.add_circle((x,y),2.65 if fdm else 2.75,dxfattribs={'layer':'REFERENCE'})
 file=kit/(f'V16-{sku}-'+name+'.dxf');doc.saveas(file);assert not ezdxf.readfile(file).audit().has_errors
scene=tr.Scene()
layout=[('front',42,42),('back',125,42),('button-A',59,95),('button-B',73,95),('key-guide',91,95),('antenna-L',115,95),('antenna-R',138,95),('knob',40,95)]
layout += [('speaker-bridge',125,122)] if fdm else [('keeper-print2',152,90),('keeper-print2',152,100)]
for i,(n,x,y) in enumerate(layout):
 t=tr.load(kit/(f'V16-{sku}-'+n+'.stl'))
 assert t.is_volume and t.is_watertight and len(t.split())==1
 if n=='back':
  bb=tm(back);t.apply_translation([*bb.bounds.mean(0)[:2],bb.bounds[0,2]])
  bb=desk(man(t.vertices,t.faces))
  for vx,vy in vents:
   for dx,dy in [(0,0),(.7,0),(-.7,0),(0,.7),(0,-.7)]:
    assert not bb.ray_cast([vx+dx,vy+dy,-44],[vx+dx,vy+dy,-18+D])
  print('clear vents',len(vents))
  t.apply_translation(-t.bounds.mean(0));t.apply_translation([0,0,-t.bounds[0,2]])
 t.apply_translation([x,y,0]);t.units='mm'
 scene.add_geometry(t,node_name=n+str(i),geom_name=n+str(i))
file=kit/f'V16-{sku}-parts.3mf';scene.export(file)
s=tr.load_scene(file);assert s.extents[0]<163 and s.extents[0]>(150 if fdm else 158);print(len(s.geometry),s.extents,s.units)
assert all(t.is_volume for t in s.geometry.values()) and len(s.geometry)==(9 if fdm else 10)
g=tr.load_scene(kit/f'V16-{sku}.glb');print('GLB',len(g.geometry),g.extents)
for i in [1,2,18,19,22,26,27]:
 print('battery gap',i,round(P[i].min_gap(bat,40),3))


assert abs(g.extents[2]*1000-(68-D))<0.1
assert len(g.geometry)==(39 if fdm else 35)
assert not any(np.all(a.bounds[1]>b.bounds[0]) and np.all(b.bounds[1]>a.bounds[0]) for a,b in itertools.combinations(s.geometry.values(),2))
for mode in ['iso','mounted','inside','bare','rear','cut']:shutil.copyfile(sku+'-'+mode+'.png',kit/('V16-'+sku+'-'+mode+'.png'))
assert len(vents)==34
assert np.allclose(g.extents*1000,[75.91,75.24,63.98],atol=.1)
for file in kit.glob('*.stl'):
 mesh=tr.load(file)
 assert mesh.is_volume and mesh.is_watertight, file
print('finished',sku)
