exec(open('design.py',encoding='utf8').read().split('if not fdm:\n for side')[0])
for z0 in [-31.65,-30,-28,-24,-23,-19,-16.3]:
 for y0 in [-5,0,4,9,13]:
  print(z0,y0,[round(h.position[0],2) for h in (back if z0<-23.96 else front).ray_cast([40,y0,z0],[28,y0,z0])])
