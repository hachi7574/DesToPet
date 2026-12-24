from pathlib import Path
from urllib.parse import quote
import html

root = Path(__file__).resolve().parent
project = root / "output/mini-tv-v16"

def link(path, label):
    url = quote(path.relative_to(root).as_posix())
    return f'<a href="{url}">{html.escape(label)}</a>'

rows = []
for variant, name in [("SLA", "树脂加强版"), ("FDM", "FDM 螺钉版")]:
    folder = project / "kit" / variant
    preview = folder / f"V16-{variant}-iso.png"
    rows.append(f'<section><h2>{name}</h2><img src="{preview.relative_to(root).as_posix()}" alt="{name}外观">')
    rows.extend([link(next(folder.glob("*.html")), "离线 3D 预览"),
                 link(folder / "装配与试印.txt", "装配与试印"),
                 link(folder, "全部设计文件"), "</section>"])
rows.append(link(project / "src", "V16 源码"))
for folder, name in [(root / "output/imagegen/white-mini-tv", "原图"), (root / "参考资料", "参考资料")]:
    rows.append(f"<h2>{name}</h2>")
    rows.extend(link(p, p.name) for p in sorted(folder.iterdir()) if p.is_file())
(root / "小电视项目导航.html").write_text("""<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>白色小电视 V16</title>
<style>body{font:16px/1.7 "Microsoft YaHei",sans-serif;background:#f4f5f2;color:#22343a;max-width:900px;margin:40px auto;padding:0 20px}a{display:inline-block;padding:8px;color:#096c69;overflow-wrap:anywhere}img{display:block;width:100%;border-radius:16px}section{margin-bottom:24px}</style>
<h1>白色小电视 / V16</h1>""" + "\n".join(rows) + "</html>", encoding="utf8")
