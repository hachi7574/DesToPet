from pathlib import Path
import sys,subprocess
sku=sys.argv[1]
f=sku=='FDM'
for n in 'model.js app.js studio.js uiShape.js multi.js forms.js sculpt.js section.js index.html test.cjs build.cjs'.split():
 s=(Path('../../mini-tv-v14/src')/n).read_text('utf-8-sig').replace('model-data.json','model-'+sku+'.json').replace('V14','V16-'+sku).replace('树脂卡扣版','FDM螺钉版' if f else '树脂加强版').replace('A 款 · ','').replace('../kit/','../kit/'+sku+'/').replace('-A.glb','.glb').replace("path:n+","path:'"+sku+"-'+n+").replace('minitv.v12','minitv.v16.'+sku).replace('back:34.1','back:32.42').replace('保留 V12 外形与仰角。「后仓」看居中接口，「装板」看电池，「双键」看回弹结构。','64 mm 机深 · 803048 电池。'+('双螺钉合壳，双螺钉装板。后仓查看热铆压梁。' if f else '四处加宽弹臂，圆角过渡，长圆凸点。'))
 if f:
  for a,b in [('31,32]','31,32,35]'),('33,34]','33,34,37,38]'),('四个卡扣固定','两颗 ST2×6 固定'),('双柱定位，压圈点胶','接口双柱热铆，喇叭用独立压梁热铆'),('四根凸点弹臂扣入前壳凹口。中央承台有两个接口定位柱，下方为声孔与限位框。','左右沉孔用于合壳。此处为热铆后柱身，打印文件保留柱头余量。'),('四个边扣','两颗螺钉'),('两侧的四个内凹座配合后壳弹臂','两侧螺柱配合后壳沉孔，上缘槽用于定位')]:s=s.replace(a,b)
 Path(n).write_text(s,'utf8')
for n in ['build','test']:subprocess.run(['node',n+'.cjs'],check=True)
