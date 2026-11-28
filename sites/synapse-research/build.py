from pathlib import Path
import base64
p=Path(__file__).parent
def data(name,mime):return 'data:'+mime+';base64,'+base64.b64encode((p/name).read_bytes()).decode()
s=(p/'template.html').read_text()
for n in ['hero','lab','science','team']:s=s.replace('{{'+n+'}}',data(n+'.avif','image/avif'))
s=s.replace('{{font}}',data('font.ttf','font/ttf'))
(p/'index.html').write_text(s)
