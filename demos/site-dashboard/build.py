"""Inline style, data, site assets and scripts into one self-contained index.html.

Jojo comes from the private vendor package (bun run jojo:pull), so the built
index.html is git-ignored. Without the package the pages fall back to a coral dot.
"""
import base64, json, subprocess, sys, tempfile
from pathlib import Path
d = Path(__file__).resolve().parent
root = d.parents[1]
r = lambda n: (d / n).read_text()
b64 = lambda p, mime: f'data:{mime};base64,' + base64.b64encode(Path(p).read_bytes()).decode()
vendor = next((p for p in [root / 'vendor/jojo-web/static.js', root.parents[2] / 'vendor/jojo-web/static.js'] if p.exists()), None)
jojo = {}
if vendor:
    js = f"const m=await import({json.dumps(str(vendor))});console.log(JSON.stringify(Object.fromEntries(['happy'].map(e=>[e,m.renderJojoSvg({{idPrefix:'jj'+e,emotion:e,size:400,decorative:true}}).replace(/^<svg[^>]*>|<\\/svg>$/g,'')]))))"
    jojo = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], text=True))
with tempfile.TemporaryDirectory() as tmp:
    jpg = Path(tmp) / 'a.jpg'
    subprocess.run(['sips', '-Z', '360', '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', str(root / 'src/assets/avatar.png'), '--out', str(jpg)], check=True, capture_output=True)
    avatar = b64(jpg, 'image/jpeg')
font = b64(root / 'public/fonts/Satoshi-Variable.ttf', 'font/ttf')
safe = lambda s: s.replace('<', '\\u003c')
js = f"const D={safe(r('data.json'))}\nconst JOJO={safe(json.dumps(jojo))},AVATAR={json.dumps(avatar)}\n" + r('lib.js') + r('art.js') + "const SATOSHI=[...document.styleSheets].flatMap(s=>{try{return[...s.cssRules]}catch{return[]}}).find(r=>r.type==5).style.getPropertyValue('src').match(/data:[^\")]+/)[0]\n" + r('app.js')
css = r('style.css').replace('/*SATOSHI*/', font)
(d / 'index.html').write_text(r('template.html').replace('/*CSS*/', css).replace('/*JS*/', js))
print('jojo' if jojo else 'no jojo', (d / 'index.html').stat().st_size)
