from design import box, cy, pair, tm, kit, tr, fdm
assert fdm
def save(n,m):
 t=tm(m);p=kit/('TEST-'+n+'.stl');t.export(p);assert tr.load(p).is_volume and len(m.decompose())==1
base=box(0,0,44,10,0,1.8,1.3)-cy(-20,0,.9,-.1,2)
for i,d in enumerate([1.6,1.7,1.8,2.96,3.06,3.16]):
 x=i*6.9-16.5
 base+=cy(x,0,2.63,1,7)-cy(x,0,d/2,1.9,8)
save('pilot',base)
for name,r,h,t,rad,gap in [('USB',.89,1.95,1.6,1.07,16.16),('bridge',1.08,2.25,2,1.34,38.9)]:
 pts=[(-gap/2,0),(gap/2,0)]
 save(name+'-posts',box(0,0,gap+7,7,0,2,1.5)+pair(pts,r,1,2+h+t))
 save(name+'-strip',box(0,0,gap+5.6,5.9,0,t,2.5)-pair(pts,rad,-1,4))
