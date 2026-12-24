from pathlib import Path
s=Path('design.py').read_text('utf8').replace('return mm.CrossSection([np.array(p,dtype=float)])','return mm.CrossSection([np.array(p,dtype=float)],mm.FillRule.NonZero)').replace('31.95,yy,3.5','32.67,yy,4.94').replace('raw=np.hstack','blob=np.hstack').replace('b64encode(raw)','b64encode(blob)').replace('front+=boss','''if fdm:
 boss-=box(27,6.55,7,7,-8.2,0)
 boss+=box(30.6,6.55,7,4.2,-13.5,-8.2,.6)+box(31.5,6.55,4,4.2,-10,-3.05,.6)
front+=boss''').replace('1.53,-14,-7.7','1.53,-14,-8.7').replace('.85,-14,-7.7','.85,-14,-8.45').replace('raw=(back-loc(shift(ped(False),0,0,D)))+loc(shift(ped(True),0,0,D))','raw=back+loc(shift(pair(ears,1.08,-18,-15.05),0,0,D))')
Path('design.py').write_text(s,'utf8')
