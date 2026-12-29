# The review page for the background picks or the storyboard (an index.html beside the images, for an Artifact).
#   python scripts/page.py picks "<title>" "<intro>" picks/mock-a.jpg "caption" picks/mock-b.jpg "caption" ...
#   python scripts/page.py storyboard "<title>" "<intro>" storyboard/sb-x.jpg "0:07 caption" ...
import sys, html, os
kind, title, intro, *rest = sys.argv[1:]
folder = 'picks' if kind == 'picks' else 'storyboard'
figs = ''.join(f'<figure><img src="{os.path.relpath(rest[i], folder).replace(os.sep, "/")}"><figcaption><b>{i // 2 + 1 if kind == "picks" else ""}</b>{html.escape(rest[i + 1])}</figcaption></figure>' for i in range(0, len(rest), 2))
open(f'{folder}/index.html', 'w', encoding='utf8').write(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title>
<style>body{{margin:0;background:#0b0d0c;color:#e9efec;font:16px/1.5 system-ui,sans-serif}}main{{max-width:1300px;margin:auto;padding:28px 18px}}h1{{font-size:26px;margin:0 0 6px}}p{{color:#b6c4bd;margin:0 0 22px}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px}}figure{{margin:0;background:#151a18;border-radius:14px;overflow:hidden}}img{{width:100%;display:block}}figcaption{{padding:9px 11px;font-size:14px}}b{{color:#2fe08a;margin-right:6px}}</style></head>
<body><main><h1>{html.escape(title)}</h1><p>{intro}</p><div class="g">{figs}</div></main></body></html>''')
print(f'{folder}/index.html')
