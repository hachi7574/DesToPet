from check import *
import manifold3d as mm, itertools
M=mm.Manifold
def man(v,f):
 return M(mm.Mesh64(np.ascontiguousarray(v,dtype='float64'),np.ascontiguousarray(f,dtype='uint64')))
def tm(m):
 a=m.to_mesh64()
 return tr.Trimesh(a.vert_properties[:,:3],a.tri_verts,process=False)
def add(*lst):return M.batch_boolean(list(lst),mm.OpType.Add)
def cy(x,y,r,a,b,n=48):return M.cylinder(b-a,r,quality=n).translate((x,y,a))
def box(x,y,w,h,a,b,r=0):
 if not r:return M.cube([w,h,b-a],True).translate([x,y,(b+a)/2])
 return mm.CrossSection.square([w-2*r,h-2*r],True).offset(r,mm.JoinType.Round,2,44).extrude(b-a).translate((x,y,a))
def poly(p,a,b):
 if sum(x*v-y*u for (x,y),(u,v) in zip(p,p[1:]+p[:1]))<0:p=p[::-1]
 return mm.CrossSection([np.array(p,dtype=float)]).extrude(b-a).translate((0,0,a))
def loc(m):return m.translate([0,-29.8,-16.625]).rotate([20,0,0])
def desk(m):return m.rotate([-20,0,0]).translate([0,29.8,16.625])
def shift(m,x,y,z):return m.translate([x,y,z])
def pair(p,r,a,b):return add(*(cy(x,y,r,a,b) for x,y in p))
def screw(p,z,L,rev=False):
 s=cy(0,0,.95,-L,0)+cy(0,0,1.86,0,1.3)
 s-=box(0,0,2.5,.53,.7,1.5)+box(0,0,.53,2.5,.7,1.5)
 if rev:s=s.rotate([180,0,0])
 return add(*(shift(s,x,y,z) for x,y in p))
import sys
sku=sys.argv[1]
if sku not in ('SLA','FDM'): raise ValueError(sku)
fdm=sku=='FDM'
D,th,cap,code=4,8,1200,'803048'
mp=[(-26.65,-10.85),(27.15,6.55)]
kit=Path('../kit')/sku;kit.mkdir(parents=True,exist_ok=True)

t=front_shell();front=man(t.vertices,t.faces);b=np.load('back.npz');back=man(b['v'],b['f'])
v=b['v'].copy()
x,y,z=v.T
def smooth(k):
 k=np.clip(k,0,1)
 return k*k*(3-2*k)
# Split boundary: Z=-8.87+.364*(Y-29.8) (check sign)
# local z = .342*(Y-29.8)+.94*(Z-16.625)
# Z=-8.87-.364*(Y-29.8)
start=np.maximum(7.5,9.12+.364*(y-29.8))
k=smooth((-z-start)/(31.45-start))
# localise rear feet movement to preserve their circular sole
weight=smooth((6.5-y)/3.0)
k=k*(1-weight)+weight*(.42*smooth((-z-3)/11)+.58*smooth((-z-21)/11))
# keep join vertices stationary
k[np.abs(.342020143*(y-29.8)+.93969262*(z-16.625)+23.96)<.01]=0
z+=D*k-D
back=man(v,b['f'])
print('input',front.status(),back.status(),flush=True)
P={}
def part(i,m,name,note,color='#c4cbd0',move=None,w=False):
 if w:m=loc(shift(m,0,0,D))
 P[i]=m
 if i>=len(data):data.append(dict(key='mount'+str(i),printed=False,move=[0,0,-22]))
 data[i].update(name=name,note=note,color=color)
 if move:data[i]['move']=move
# main board. view from glass
bp=[(-21,19.4),(14,19.4),(-26.1,-11.25),(14.15,-11.95)]
outline=[(-29.9,-10.5),(-27.65,-12.75),(-25.6,-14.65),(26.5,-14.65),(29.9,-10.5),(29.9,15),(24,22),(-24,22),(-29.9,15)]
board=poly(outline,-14.9,-13.5)
if fdm:
 bp=[(-21,19.4),*mp,(14.15,-11.95)]
 board-=pair(mp,1.2,-16,-12)
part(8,board,'主板 · 四处卡扣','1.4 mm 板厚，正面朝屏。四个支点配合周边卡扣。','#176c5c')
boss=pair(bp,2.65 if fdm else 2.75,-13.5,-3.05)
# remove space for display
boss-=box(-6.9,0,38.2,30.8,-4.1,1,2)
if fdm:
 boss-=box(27,6.55,7,7,-8.2,0)
 boss+=box(30.6,6.55,7,4.2,-13.5,-8.2,.6)+box(31.5,6.55,4,4.2,-10,-3.05,.6)
front+=boss
for x in [-26.7,26.7]:front-=box(x,-12.04,4.15,5.96,-25,-19.5,1.35)
# FPC bend clearance from the inside and relief for the encoder
front-=box(-29.9,0,4.8,20.55,-10.7,-1.98,.55)+box(-32.1,0,2.6,20.55,-10.7,-2.68,.65)+box(-27.6,0,1.5,20.55,-3.4,-1.98,.4)

# adjust inside of screen step; trim cosmetics on the inside
def old(i):
 t=read(data[i]);return man(t.vertices,t.faces)
front-=box(-6.9,0,41.38,33.38,-1.47,.55,7)
front-=box(-6.76,0,40.55,32.95,-1.74,-1.38,6.0)
front-=box(-27.9,0,2.55,20,-1.74,-1.46,.32)

# 180 degree flex, outer envelope and IDC
xf=-25.35
zif=box(xf,0,6.1,13.4,-13.5,-11.5,.38)-box(-27.3,0,5.4,9.78,-12.98,-12.45)
part(13,zif,'18P 下接翻盖座 · 候选','按 AFC01-S18FCC-00 占位，0.5 mm 间距。C413942 为 4P，无法直插本屏。','#e6e4d9')
def arc(x,z,r,a,b):
 return [(x+r*np.cos(t),z+r*np.sin(t)) for t in np.linspace(a,b,25)]
def flex(x,z,a,r,b,h):
 # ribbon from edge x,z around left-hand corner
 out=arc(a,z-r,r+.075,np.pi/2,np.pi)+arc(a,b+r,r+.075,np.pi,np.pi*1.5)
 inn=arc(a,b+r,r-.075,np.pi*1.5,np.pi)+arc(a,z-r,r-.075,np.pi,np.pi/2)
 pts=[(x,z+.075)]+out+[(-24.94,b-.075),(-24.94,b+.075)]+inn+[(x,z-.075)]
 return poly(pts,-h/2,h/2).rotate([90,0,0])
cable=flex(-27.45,-2.6,-30.95,2,-12.72,9.5)+box(-27.19,0,4.5,9.5,-12.87,-12.57)
wide=flex(-27.45,-2.6,-30.95,2,-12.72,19.6)^box(-30,0,10,22,-9.2,0)
cable+=wide
part(12,cable,'屏幕排线 · 折回示意','触点朝主板，补强 0.30 ± 0.03 mm。宽段、IC 区及胶带需实物试折。','#df8d30')
# rear speaker bed, acoustical duct, perforation
# recover symmetrical back from left side, closing old port
half=back^box(-25,24,50,90,-60,10)
back=half+half.mirror((1,0,0))
sx,sy=0,21.2
sp=box(sx,sy,30,20,-25.8,-20.3,3)
foam=box(sx,sy,30,20,-26.3,-25.8,3)-box(sx,sy,20.5,14,-27,-25,1.2)
foam+=box(sx,sy,30,20,-20.3,-19.3,3)
part(18,sp,'XF2030 · 8 Ω / 1 W','30 × 20 × 5.5 mm 本体，网布向后，右侧出线。','#343d49',w=True)
part(19,foam,'喇叭原配泡棉','出声侧 0.5 mm，背面 1.0 mm。总厚 7.0 ± 0.2 mm。','#58616c',w=True)
# build a continuous flat land and relieve the rear shell under driver
pad=box(sx,sy,31.8,21.8,-30.75,-26.3,4)
back+=pad
back-=box(sx,sy,30.8,20.8,-26.3,-17,3.3)
rails=add(*(box(x,y,w,h,-27,-23.5,.5) for x,y,w,h in [(sx-16.1,sy,1.4,10),(sx+16.1,sy-5.4,1.4,3),(sx+16.1,sy+5.4,1.4,3),(sx,sy-11.1,14,1.4),(sx,sy+11.1,14,1.4)]))
back+=rails
back-=box(16.45,21.2,3.7,5,-25.55,-17,.9)
vents=[(sx+(j-(n-1)/2)*2.45,sy+(k-2)*2.5) for k,n in enumerate([6,7,8,7,6]) for j in range(n)]
back-=box(sx,sy,20,13.5,-34.5,-25,2.45)
back-=pair(vents,.875,-42,-31.1)
assert all(len(back.ray_cast([x,y,-42],[x,y,-17]))==0 for x,y in vents)
# New components
# Battery on rear soldermask. Keep entirely clear of PTH, high components and vias.
bat=box(0,4,48,30,-15-th,-15,.6)
part(20,bat,f'{code} · {cap} mAh',f'48 × 30 × {th} mm。板背贴装区已扩大，需实测封边、保护板和线根。','#b4c3ce',[0,0,-37])
part(21,add(*(box(0,y,47,5,-15,-14.9,.4)+box(26,y,5,5,-15,-14.9,1) for y in [-3,11])),'电池易拉胶 × 2','两条 5 mm 宽易拉胶，右侧留无胶拉耳，背板需平整绝缘。','#269692',[0,0,-28])
# inside mount with exterior plug counterbore
uy=37.15
holes=[(-8.08,uy),(8.08,uy)]
back-=box(0,uy,20.48,7.2,-31.55,-14,.22)
back-=box(0,uy,14.6,7.35,-44,-32.5,2.2)
back-=box(0,uy,10,4.2,-35,-26,1.8)
back+=pair(holes,.89,-32,-28.45)
flange=box(0,uy,20,6.72,-31.55,-29.95)-pair(holes,1.07,-33,-26)-box(0,uy,9.3,3.6,-32,-29,1.65)
part(22,flange,'Type-C 6焊点 · 绿色固定板','20 × 6.72 × 1.60，2 × Ø2.14，中心距 16.16。两根 Ø1.78 柱定位。','#216245',[0,14,-49],True)
us=box(0,uy,9.1,3.4,-31.55,-25.25,1.65)-box(0,uy,8.4,2.7,-33,-26.05,1.25)
part(23,us,'Type-C 金属口','端口居中，正面与固定板齐平。口型及外伸量需实物复测。','#9aa7b0',[0,14,-49],True)
part(2,box(0,uy,9,.86,-25.25,-17.2,.12),'Type-C 尾板','尾板宽 9，组件总深 14.35，焊线从两侧引出。','#277659',[0,14,-49],True)
part(26,add(*(box(x,uy+sg*.47,1.15,.08,-20,-17.5) for x in [-3,-1,1,3] for sg in [-1,1])),'尾板焊盘示意','电气连接及 CC 配置按实物核对。','#d6aa60',[0,14,-49],True)
keeper=pair(holes,1.82,-29.9,-28.6)-pair(holes,1.05,-31,-27)
if fdm:
 # show heat stake after forming; preserve unformed print mesh
 rearRaw=back+pair(holes,.89,-30,-28)
 back-=pair(holes,1.02,-29.95,-27)
 keeper=pair(holes,1.49,-29.95,-29.24)
 ears=[(-19.45,25.3),(19.45,25.3)]
 def ped(raw):
  return pair(ears,2.75,-30.5,-19.3)+pair(ears,1.08,-20,-15.05 if raw else -17.3)
 rearRaw+=ped(True)
 back+=ped(False)
 bar=box(0,25.3,44.5,5.9,-19.3,-17.3,2.75)-pair(ears,1.34,-20,-16)
part(27,keeper,'接口压圈 × 2','套入定位柱，柱端点少量柔性双组分环氧固定。承台挡拔出，压圈挡内推。','#e3ddd0',[0,14,-40],True)
# Four inward-flexing dimples, rear springs, front receivers
back=loc(shift(back,0,0,D))
def lr(a,s):return a if s>0 else a.mirror((1,0,0))
def ball(x,y,z,r):return shift(M.sphere(r,quality=32),x,y,z)
def ribbon(profile,width):return poly(profile,-width/2,width/2).rotate([90,0,0])
if not fdm:
 for side in [-1,1]:
  for yy in [-1,9]:
   # broad flexible limb with quarter-circle root and increasing section
   back-=lr(box(32.05,yy,3.6,7.7,-29.95,-23.6,.35),side)
   root=[(30.30+1.02*np.sin(t),-28.77-1.02*np.cos(t)) for t in np.linspace(0,np.pi/2,17)]
   profile=root+[(31.52,-20.18),(31.8,-19.9),(32.49,-19.9),(32.75,-20.16),(32.75,-28.8),(33.1,-29.7),(33.1,-30.6),(30.3,-30.6)]
   beam=shift(ribbon(profile,6.6),0,yy,0)
   base=box(32.125,yy,3.85,8.2,-31.65,-29.78,.45)
   # capsule detent
   bump=add(*(ball(32.12,yy+k,-21.42,1.12) for k in [-.82,.82]))+shift(cy(0,0,1.12,-.82,.82,64).rotate([90,0,0]),32.12,yy,-21.42)
   socket=add(*(ball(32.12,yy+k,-21.42,1.32) for k in [-.85,.85]))+shift(cy(0,0,1.32,-.85,.85,64).rotate([90,0,0]),32.12,yy,-21.42)
   back+=lr(base+beam+bump,side)
   seat=box(34.4,yy,2.9,8.2,-23.96,-18.8,.3)-socket
   front+=lr(seat,side)
else:
 spoints=[(-32.85,4),(32.85,4)]
 # seam lands and rounded support webs
 front+=pair(spoints,2.63,-23.96,-16.3)
 for side in [-1,1]:
  front+=lr(box(34.55,4,3.18,4.25,-23.96,-16.3,.52),side)
  front+=lr(box(35.3,4,1.85,7.5,-23.96,-16.3,.42),side)
 back+=pair(spoints,2.85,-29.96,-23.96)
 for side in [-1,1]:
  back+=lr(box(34.05,4,2.9,4.2,-29.96,-23.96,.6),side)
 back-=pair(spoints,1.25,-50,-23)
 back-=pair(spoints,2.45,-55,-29.96)
 # shear keys, separate from the screw seats
 for xx in [-12,12]:
  front+=box(xx,26.7,6,3.55,-23.96,-20.35,.7)
  back+=box(xx,26.7,6,3.55,-27.3,-23.96,.7)
  back+=box(xx,26.7,4,1.55,-24.5,-22.16,.55)
  front-=box(xx,26.7,4.6,2.15,-24.1,-21.85,.72)


# conventional board latches with lead ramp, seat clearance 0.14
def clip(x,y,ang):
 pr=[(.21,-3.05),(1.78,-3.05),(1.78,-6.25),(1.31,-7.35),(1.31,-16.66),(.73,-16.66),(-.44,-15.27),(-.44,-15.04),(.21,-15.04)]
 return shift(ribbon(pr,3.65).rotate([0,0,ang]),x,y,0)
clips=[clip(-14,22,90),clip(14,22,90),clip(29.9,-7,0),clip(-15,-14.65,-90)-box(-15,-14.5,5,1.6,-3.8,-2.9)]
if not fdm:front+=add(*clips)
# side and lower edge registration
for x in [-30.90,30.90]:front+=box(x,12.85,1.54,3.0,-15.35,-3.15,.42)
front+=box(14,-15.58,3,1.48,-15.4,-3.15,.42)
# button improvements
keys=[(23.65,12.45),(23.65,.85)]
# thin rim to bring face of stop to the flange
front+=pair(keys,4.58,-4.1,-3.3)-pair(keys,3.48,-4.3,-3)
plate=box(23.65,6.65,10.45,22,-7.75,-6.52,3.1)-pair(keys,2.66,-8,-5)
plate+=pair(keys,4.93,-6.65,-5.93)-pair(keys,4.29,-7,-5)
# glue tabs between the caps
for x in [19.3,28]:
 front+=box(x,6.65,1.55,3.35,-6.52,-3.2,.38)
part(28,plate,'双键导向压板','两个 Ø5.32 通孔，外圈限制下压行程至 0.41。中部两侧耳台点胶。','#d6e3e5',[13,3,10])
for i,(x,y) in enumerate(keys):
 part(29+i,cy(x,y,4.02,-6.52,-5.52)-cy(x,y,2.88,-7,-5),'上下'[i]+'键回弹环','低硬度发泡硅胶，内径 5.76 外径 8.04，装配厚 1.0。','#51aea4',[14,5,17])
 part(3+i,old(3+i)+cy(x,y,2.10,-8.42,-8),'上下'[i]+'键帽','内挡边防脱，推杆到开关名义空程 0.08。','#f4f2ec')
data[14]['note']='6 × 6 × 5 顶按型，优先试 1.6 N、行程约 0.25 mm。'
for i in range(2):
 sign=(-1,1)[i];a=np.deg2rad([25,31][i]);b=np.deg2rad(17)
 d=np.array([sign*np.sin(a),np.cos(a)*np.cos(b),np.cos(a)*np.sin(b)])
 p=np.array([10*sign,29.84,-12.3])
 L=[20.5,13.2][i]
 ant=cy(0,0,3.05,4.35,L,96)+cy(0,0,2,-.65,4.55,72)+shift(M.sphere(3.05,quality=96),0,0,L)
 mat=tr.geometry.align_vectors([0,0,1],d);mat[:3,3]=p
 part(6+i,ant.transform(mat[:3]),data[6+i]['name'],data[6+i]['note'],'#f4f2ec')


# compact encoder keep visible shaft
enc=old(15)^box(23.65,-10.75,8.2,7.6,-14,6,.6)
part(15,enc,'紧凑编码器 · 包络','机身暂限 8.2 × 7.6 mm，板面到轴顶 19.15 mm，轴端配原旋钮，型号待定。','#a6adb2')
for i in [24,25]:
 d=data[i];part(i,old(i)-front,d['name'],d['note'],d['color'])
part(0,front,'前壳 · 主板卡扣','四个主板支点和四个卡扣，内侧配合壳体凸点。','#f4f2ec')
part(1,back,'后壳 · 凸点弹臂','四条弹臂扣合，中央接口与声孔，左右定位柱。','#f4f2ec')
part(31,box(-26.8,0,2.8,11.7,-11.5,-11.2,.3),'FPC 锁扣','翻盖打开高度按系列图 3.6 mm 校验。','#393b41',[0,0,-18])
part(32,add(*(box(-21.97,(j-8.5)*.5,.66,.25,-13.5,-13.27) for j in range(18))),'FPC 焊脚 × 18','首末中心距 8.50 mm。引脚序号需按实物和原理图确认。','#cc9749',[0,0,-18])
part(33,box(0,uy,6.7,.65,-30.4,-26.05,.24),'USB-C 舌片','仅表示插入方向。','#394051',[0,14,-49],True)
part(34,box(16.5,21.2,3,3,-25,-21,1.1),'喇叭出线口','1.25 mm 2P，线长 200 ± 3 mm，样机需收线。','#353d46',[16,3,-50],True)
if fdm:
 # thermal insert alternative, thread-forming pilot as default
 alt=front-pair(spoints,1.53,-24.2,-18.9)-pair(mp,1.53,-14,-8.7)
 front-=pair(mp,.85,-14,-8.45)+pair(spoints,.85,-25,-18.65)
 raw=back+loc(shift(pair(ears,1.08,-18,-15.05),0,0,D))
 raw+=loc(shift(pair(holes,.89,-30.4,-28),0,0,D))
 part(0,front,'前壳 · 两组底孔','默认 ST2 自攻。另附热熔铜螺母备选前壳。','#f4f2ec')
 part(1,back,'后壳 · 双沉孔','从后方拧紧两颗螺钉，上缘两处定位。打印件保留未铆的柱头。','#f4f2ec')
 part(8,board,'主板 · 双孔','板厚 1.4，两个 Ø2.4 孔，另有两个支点。','#176c5c')
 part(27,keeper,'接口热铆头 × 2','压成蘑菇头后的示意形状，无独立压圈。','#e3ddd0',[0,14,-49],True)
 part(35,screw(mp,-14.9,6,True),'PCB 自攻钉 × 2','ST2 × 6，孔径按材料试打。','#98a5b0',[0,0,-29])
 part(36,screw(spoints,-29.96,10,True),'合壳自攻钉 × 2','ST2 × 10，后壳装入，头径不超过 4.2。','#87939c',[0,0,-94])
 part(37,bar,'喇叭压梁','两端落在硬限位柱上，中央贴合喇叭背面泡棉。','#c4dcd8',[8,4,-39],True)
 part(38,pair(ears,1.8,-17.3,-16.5),'压梁热铆头 × 2','热铆后形态。避免对振膜及壳体施压。','#c2b5a1',[8,4,-34],True)
else:
 data[1]['note']='加宽至 6.6 mm，臂根圆弧过渡，长圆凸点配凹槽。'
if __name__ == '__main__':
 for i in [2,18,19,22,23]:
  u=desk(P[i])
  print('rear slide',i,round((desk(back)^add(*(shift(u,0,0,z) for z in range(21)))).volume(),4))
 print('volumes',[(i,round(m.volume()),len(m.decompose())) for i,m in P.items()],flush=True)
 for i in [5,9,10,11,14,16,17]:
  t=read(data[i]);m=man(t.vertices,t.faces)
  if m.status()==mm.Error.NoError:P[i]=m
  else:print('skip',i)
 for i in (8,15,14,13,16,31):
  sw=add(*(shift(P[i],0,0,-z) for z in np.arange(0,22,.5)))
  print("slide",i,round(((front if fdm else front-add(*clips))^sw).volume(),5))
 for i,j in itertools.combinations(sorted(P),2):
 
 
  if fdm and (i,j) in [(0,35),(0,36)]:continue
  a,b=P[i],P[j]
  if any(max(x,y)>=min(u,v)-.0001 for x,y,u,v in zip(a.bounding_box()[:3],b.bounding_box()[:3],a.bounding_box()[3:],b.bounding_box()[3:])):continue
  q=a^b
  if q.volume()>.001:print('hit',i,j,round(q.volume(),4),np.round(q.bounding_box(),2),flush=True)
 for i in [0,1,2,19,26]:
  print('clearance',sku,i,round(P[i].min_gap(bat,25),4))
 print('rear',desk(back).bounding_box())
 for i,m in P.items():
  if i in [0,1,3,4,5,6,7,28,37 if fdm else 27]:
   n=desk(m) if i in [27,37] else raw if i==1 and fdm else m
   for j,n0 in enumerate(n.decompose()):
    print('print',i,j,n0.volume())
    if i in [0,1]:assert len(n.decompose())==1
    if n0.volume()<.01 or (i==27 and j):continue
    t=tm(n0.simplify(.0006));t.apply_translation(-t.bounds.mean(axis=0));t.apply_translation([0,0,-t.bounds[0,2]])
    path=kit/('V16-'+sku+'-'+{0:'front',1:'back',3:'button-A',4:'button-B',5:'knob',6:'antenna-L',7:'antenna-R',27:'keeper-print2',28:'key-guide',37:'speaker-bridge'}[i]+'.stl')
    t.export(path);f=tr.load(path)
    print(path,f.is_volume,f.is_watertight,flush=True)
  if i in [5,9,10,11,14,16,17]:continue
  t=tm(m)
  t=tr.graph.smooth_shade(t,angle=np.deg2rad(38))
  blob=np.hstack([t.vertices,t.vertex_normals*32000]).astype('<f4').tobytes()+t.faces.astype('<u4').tobytes()
  data[i].update(count=len(t.vertices),wide=True,data=base64.b64encode(blob).decode())
 Path('model-'+sku+'.json').write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')


 if fdm:
  t=tm(alt.simplify(.0006));t.apply_translation(-t.bounds.mean(axis=0));t.apply_translation([0,0,-t.bounds[0,2]])
  t.export(kit/'ALT-front-insert.stl')
  print('RAW',len(raw.decompose()),'ALT',len(alt.decompose()))
