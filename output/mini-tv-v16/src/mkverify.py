from pathlib import Path
s=Path('checks.py').read_text(encoding='utf-8-sig').replace('build15.py','design.py').replace('V15-','V16-').replace("['section','mounted','side','rear']","['iso','mounted','inside','bare','rear','cut']").replace('==35','==(39 if fdm else 35)')
s=s.replace('exec(ss)', '''ss=ss.replace('resin.3mf','parts.3mf')
if fdm:
 back=raw
 ss=ss.replace("34,9,10,9,-24,-16),'snap-front","32.85,4,10,10,-24,-15),'shell-front").replace("34,9,10,9,-35,-18),'snap-back","32.85,4,10,10,-51,-23.95),'shell-back").replace("14,22,10,10,-19,1","28.5,6.55,12,10,-15,0.5")
 ss=ss.replace("('keeper-print2',152,90),('keeper-print2',152,100)","('speaker-bridge',125,122)").replace('==10','==9').replace('s.extents[0]>158','s.extents[0]>150')
 ss=ss.replace('  for x,y in bp:',"  for x,y in mp:space.add_circle((x,y),1.2,dxfattribs={'layer':'NPTH'})\\n  for x,y in bp:").replace('),2.75,dxf', '),2.65,dxf')
 assert tr.load(kit/'ALT-front-insert.stl').is_volume
 for i in [35,37,38]:print('gap',i,P[i].min_gap(bat,20))
 for x,y in spoints:
  assert (cy(x,y,2.17,-60,-30)^back).volume()<.001
else:
 ss=ss.replace('34,9,10,9,-35,-18','33,9,10,9,-35,-18')
exec(ss)''')
Path('verify16.py').write_text(s,'utf8')
