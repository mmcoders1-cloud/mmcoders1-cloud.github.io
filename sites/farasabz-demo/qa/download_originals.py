from pathlib import Path
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps
import subprocess,json,re
ROOT=Path(__file__).resolve().parents[1]
class Images(HTMLParser):
 def __init__(self):super().__init__();self.images=[]
 def handle_starttag(self,t,a):
  if t=='img':self.images.append(dict(a))
def parse(n):
 p=Images();p.feed((ROOT/'qa'/f'{n}-source.source').read_text());return p.images
catalog=[i for n in ['shop','shop2'] for i in parse(n) if '-300x300.png' in i.get('src','')]
slugs=['gamasa-v600','gamasa-v-500','gamasa-v-400','gamasa-v-402','gamasa-v-5008','almut-b20','almut-v-300','almut-v-302','almut-v-350','almut-v-400','almut-v-600','almut-b50','almut-d20','almut-g25','almut-g50','gamasa-v-300','gamasa-v-301','gamasa-v-350','gamasa-v-401','gamasa-v-5800']
items=[]
for slug,i in zip(slugs,catalog):
 choices=[(int(x.strip().split()[-1][:-1]),x.strip().split()[0]) for x in i.get('srcset','').split(',') if x.strip().split()[-1].endswith('w')]
 url=max(choices)[1] if choices else i['src']
 items.append(dict(key='product-'+slug,url=url,alt=i.get('alt',''),product=slug))
home=parse('home')
for key,part in [('bronopol','05-farasabz_biocide-in-lab'),('microbiology','04-farasabz_bacteria'),('water','11-farasabz_biocide-soloution'),('about-lab','16-farasabz_biocide-lab')]:
 i=next(i for i in home if part in i.get('src',''));items.append(dict(key=key,url=i['src'],alt=i.get('alt','')))
originals=ROOT/'qa/source-images';originals.mkdir(exist_ok=True)
def work(item):
 src=originals/(item['key']+Path(item['url']).suffix)
 subprocess.run(['curl','-fLsS','--retry','2','--max-time','45','-o',str(src),item['url']],check=True)
 im=Image.open(src).convert('RGB');item['originalBytes']=src.stat().st_size;item['originalDimensions']=im.size
 for width in [400,800]:
  if item.get('product'):
   output=ImageOps.pad(im,(width,width),method=Image.Resampling.LANCZOS,color='white')
  else:output=ImageOps.fit(im,(width,round(width*.6)),method=Image.Resampling.LANCZOS)
  dest=ROOT/'assets/img'/(item['key']+('-400' if width==400 else '')+'.webp');output.save(dest,'WEBP',quality=78,method=6)
  item[f'webp{width}Bytes']=dest.stat().st_size
 return item
with ThreadPoolExecutor(max_workers=5) as pool:result=list(pool.map(work,items))
(ROOT/'assets/img/image-manifest.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'count':len(result),'originalBytes':sum(i['originalBytes'] for i in result),'webp800Bytes':sum(i['webp800Bytes'] for i in result),'webp400Bytes':sum(i['webp400Bytes'] for i in result)}))
