from pathlib import Path
import hashlib,json,sys
p=Path(__file__).parent/'output'
d={}
for f in p.rglob('*'):
 if f.is_file() and (f.relative_to(p).parts[0].startswith('mini-tv') or 'white-mini-tv' in f.parts):
  with f.open('rb') as s:d[f.relative_to(p).as_posix()]=[f.stat().st_size,hashlib.file_digest(s,'sha256').hexdigest()]
print(len(d),sum(r[0] for r in d.values()),flush=True)
m=p.parent/'当前文件清单.json'
if not m.exists():m.write_text(json.dumps(d,ensure_ascii=False),encoding='utf8')
else:assert all(d.get(k)==v for k,v in json.loads(m.read_text(encoding='utf8')).items())

