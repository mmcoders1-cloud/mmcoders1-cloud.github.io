from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlparse,unquote
import json,collections,re,sys
ROOT=Path(__file__).resolve().parents[1]
class Doc(HTMLParser):
 def __init__(self,text):
  super().__init__(convert_charrefs=True);self.tags=[];self.text={};self.stack=[];self.scripts=[];self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs);node={'tag':tag,'attrs':a,'text':''};self.tags.append(node)
  if tag not in ['meta','link','img','input','br','hr','base','source','wbr']:self.stack.append(node)
 def handle_endtag(self,tag):
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i]['tag']==tag:self.stack=self.stack[:i];break
 def handle_data(self,data):
  for n in self.stack:n['text']+=data
 def nodes(self,t):return [x for x in self.tags if x['tag']==t]
issues=[];rows=[];titles=collections.defaultdict(list);total_json=0
schema_required={'Organization':['name','url'],'WebSite':['name','url'],'LocalBusiness':['name','address','telephone'],'Product':['name','brand','material','additionalProperty','offers'],'Article':['headline','author','datePublished','dateModified'],'BreadcrumbList':['itemListElement'],'FAQPage':['mainEntity']}
for file in sorted(ROOT.rglob('*.html')):
 path=file.relative_to(ROOT).as_posix();d=Doc(file.read_text());err=[]
 for tag in ['h1','main','header','footer']:
  if len(d.nodes(tag))!=1:err.append(f'{tag} count {len(d.nodes(tag))}')
 heading=[int(x['tag'][1]) for x in d.tags if re.fullmatch('h[1-6]',x['tag'])]
 for a,b in zip(heading,heading[1:]):
  if b>a+1:err.append(f'heading skip {a} -> {b}')
 title=d.nodes('title')[0]['text'];titles[title].append(path)
 if not 50<=len(title)<=60:err.append('title length '+str(len(title)))
 desc=[x['attrs'].get('content','') for x in d.nodes('meta') if x['attrs'].get('name')=='description']
 if len(desc)!=1 or not 140<=len(desc[0])<=160:err.append('description length')
 if not any(x['attrs'].get('rel')=='canonical' for x in d.nodes('link')):err.append('canonical missing')
 ids=collections.Counter(x['attrs']['id'] for x in d.tags if 'id' in x['attrs'])
 if any(c>1 for c in ids.values()):err.append('duplicate IDs')
 base=d.nodes('base')[0]['attrs']['href'];base_url=urljoin('http://demo.local/'+path,base)
 for node in d.tags:
  a=node['attrs'];tag=node['tag']
  if tag=='img':
   if not a.get('alt'):err.append('image missing descriptive alt')
   if not all(k in a for k in ['width','height','srcset','loading']):err.append('image attributes incomplete')
  if tag=='script' and a.get('src') and 'defer' not in a:err.append('script without defer')
  for attr in ['src','href']:
   v=a.get(attr)
   if not v or v.startswith(('tel:','mailto:')):continue
   u=urlparse(urljoin(base_url,v))
   if u.netloc!='demo.local':
    if (tag=='script' and attr=='src') or tag=='img' or (tag=='link' and a.get('rel') in ['stylesheet','preload','icon']):err.append('external request '+v)
    continue
   target=ROOT/unquote(u.path.lstrip('/'))
   if target.is_dir():target=target/'index.html'
   if not target.exists():err.append('broken target '+v)
   if u.fragment and target.exists() and target.suffix=='.html':
    td=Doc(target.read_text())
    if not any(n['attrs'].get('id')==u.fragment for n in td.tags):err.append('broken fragment '+v)
 for script in d.nodes('script'):
  if script['attrs'].get('type')!='application/ld+json':continue
  try:
   data=json.loads(script['text']);assert data['@context']=='https://schema.org';graph=data['@graph'];total_json+=1
   types=[n['@type'] for n in graph]
   assert all(t in types for t in ['Organization','WebSite','LocalBusiness'])
   if path not in ['index.html','en/index.html']:assert 'BreadcrumbList' in types
   for n in graph:
    for k in schema_required.get(n['@type'],[]):assert k in n,(n['@type'],k)
    if n['@type']=='Product':
     assert n['offers']['@type']=='Offer'
     assert 'priceSpecification' in n['offers']
     assert 'price' not in n['offers']
    if n['@type']=='BreadcrumbList':assert [x['position'] for x in n['itemListElement']]==list(range(1,len(n['itemListElement'])+1))
  except Exception as e:err.append('JSON-LD '+str(e))
 rows.append({'page':path,'h1':len(d.nodes('h1')),'titleLength':len(title),'descriptionLength':len(desc[0]),'bytes':file.stat().st_size,'issues':list(dict.fromkeys(err))})
 issues.extend((path,x) for x in dict.fromkeys(err))
# Canonical aliases represent identical pages, so matching titles are expected only for these three aliases.
allowed_aliases={'product.html','category.html','article.html'}
duplicates=[ps for ps in titles.values() if len(ps)>1 and not any(p in allowed_aliases for p in ps)]
for x in duplicates:issues.append(('titles','duplicate '+str(x)))
report={'pages':len(rows),'jsonLdBlocks':total_json,'issues':issues,'checks':rows,'note':'JSON parsing and required vocabulary/field checks; not a Google rich-results eligibility certification.'}
(ROOT/'qa/static-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({'pages':len(rows),'jsonLdBlocks':total_json,'issues':issues},ensure_ascii=False,indent=2))
sys.exit(bool(issues))
