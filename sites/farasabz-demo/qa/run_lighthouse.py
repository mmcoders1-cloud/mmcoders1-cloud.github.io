from pathlib import Path
import subprocess,json,time
ROOT=Path(__file__).resolve().parents[1]
paths=['index.html','products.html','product.html','category.html','blog.html','article.html','about.html','contact.html','404.html','en/index.html']
rows=[]
for path in paths:
 name='home' if path=='index.html' else 'en' if path.startswith('en/') else path[:-5]
 out=ROOT/'qa'/('lighthouse-'+name+'.json')
 cmd=['pnpm','--package=lighthouse','dlx','lighthouse','http://127.0.0.1:8080/'+path,'--output=json','--output-path='+str(out),'--chrome-path=/usr/bin/google-chrome','--chrome-flags=--headless=new --disable-gpu','--only-categories=performance,accessibility,best-practices,seo','--quiet']
 p=subprocess.run(cmd,cwd=ROOT,capture_output=True,text=True,timeout=150)
 if p.returncode:print(path,p.stderr[-600:],flush=True);continue
 j=json.loads(out.read_text());cats={k:round(v['score']*100) for k,v in j['categories'].items()};a=j['audits']
 req=a.get('network-requests',{}).get('details',{}).get('items',[])
 ext=sorted(set(r['url'] for r in req if not r['url'].startswith(('http://127.0.0.1:8080/','data:'))))
 row={'path':path,'scores':cats,'lcpMs':round(a['largest-contentful-paint']['numericValue']),'cls':a['cumulative-layout-shift']['numericValue'],'bytes':a['total-byte-weight']['numericValue'],'externalRequests':ext,'consoleErrors':a.get('errors-in-console',{}).get('details',{}).get('items',[])}
 rows.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
 (ROOT/'qa/lighthouse-summary.json').write_text(json.dumps({'version':j['lighthouseVersion'],'settings':j['configSettings'],'pages':rows},ensure_ascii=False,indent=2))
