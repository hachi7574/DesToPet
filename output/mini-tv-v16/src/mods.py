from pathlib import Path
def get(f):return Path(f).read_text(encoding='utf-8-sig')
s=get('build15.py').replace('V15-', 'V16-')
s=s[:s.index('D,th,cap,code=')]+"""fdm=sku=='FDM'
D,th,cap,code=4,8,1200,'803048'
mp=[(-26.65,-10.85),(27.15,6.55)]
"""+s[s.index('kit=Path'):]
s=s[:s.index('for side in [-1,1]:')]+get('join.txt')+'\n'+s[s.index('# conventional board'):]
s=s.replace('front+=add(*clips)','if not fdm:front+=add(*clips)').replace('front-add(*clips)','front if fdm else front-add(*clips)')
s=s.replace('part(8,board',"""if fdm:
 bp=[(-21,19.4),*mp,(14.15,-11.95)]
 board-=pair(mp,1.2,-16,-12)
part(8,board""").replace('boss=pair(bp,2.75','boss=pair(bp,2.65 if fdm else 2.75')
s=s.replace('keeper=pair', '''keeper=pair''').replace('part(27,keeper',"""if fdm:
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
part(27,keeper""")
s=s.replace('for i in [2,18,19,22,23]:',"""if fdm:
 # thermal insert alternative, thread-forming pilot as default
 alt=front-pair(spoints,1.53,-24.2,-18.9)-pair(mp,1.53,-14,-7.7)
 front-=pair(mp,.85,-14,-7.7)+pair(spoints,.85,-25,-18.65)
 raw=(back-loc(shift(ped(False),0,0,D)))+loc(shift(ped(True),0,0,D))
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
for i in [2,18,19,22,23]:""")
s=s.replace(' a,b=P[i],P[j]',' if fdm and (i,j) in [(0,35),(0,36)]:continue\n a,b=P[i],P[j]')
s=s.replace('if i in [0,1,3,4,5,6,7,27,28]:','if i in [0,1,3,4,5,6,7,28,37 if fdm else 27]:').replace('n=m if i!=27 else desk(m)','n=desk(m) if i in [27,37] else raw if i==1 and fdm else m').replace("28:'key-guide'","28:'key-guide',37:'speaker-bridge'")
s+="""
if fdm:
 t=tm(alt.simplify(.0006));t.apply_translation(-t.bounds.mean(axis=0));t.apply_translation([0,0,-t.bounds[0,2]])
 t.export(kit/'ALT-front-insert.stl')
 print('RAW',len(raw.decompose()),'ALT',len(alt.decompose()))
"""
Path('design.py').write_text(s,encoding='utf8')


