"""Inline style, data and scripts into one self-contained index.html."""
from pathlib import Path
d = Path(__file__).parent
r = lambda n: (d / n).read_text()
js = 'const D=' + r('data.json').replace('<', '\\u003c') + '\n' + r('lib.js') + r('app.js')
(d / 'index.html').write_text(r('template.html').replace('/*CSS*/', r('style.css')).replace('/*JS*/', js))
