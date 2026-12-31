"""Render the public catalogue homepages from validated public sources only."""
from pathlib import Path
import hashlib, html, json, os, tempfile
from about import about_page, COPY
from profiles import load, validate
from public_schema import SITE, LANGS, load_catalog, _unique_keys

STAGES={'candidate','documented','experimental','product'}
TEXT={
 'ru':('Каталог программ и ИИ-инструментов',COPY['ru'][1],'К содержанию'),
 'ro':('Catalog de programe și instrumente IA',COPY['ro'][1],'La conținut'),
 'en':('Software and AI tool catalog',COPY['en'][1],'Skip to content')}
def json_text(o):
 return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
def select(r,names):
 return {k:r[k] for k in names.split() if k in r}
def digest(b):
 return hashlib.sha256(b).hexdigest()[:14]
def read_input(catalog,registry,prompt):
 reg=json.loads(registry.read_text(encoding='utf-8'),object_pairs_hook=_unique_keys)
 cat=load_catalog(catalog,registry=reg)
 directory=catalog.parent/'scripts/hub-redesign'
 profiles=validate(cat,load(directory/'stack-profiles.json'),load(directory/'r3-lock.json'))
 ref={row['eh']:row for row in reg['tools']}
 rows=[]
 for tool in cat['tools']:
  row=select(tool,'id catalogId name aliases description tasks advice firstUse categories pages requirements verification version license')
  row['source']=select(tool['source'],'url')
  record=ref[row['catalogId']]
  stage=record.get('maturity')
  if stage not in STAGES:raise ValueError('Unrecognized maturity for '+row['catalogId'])
  if tool.get('status',stage)!=stage:raise ValueError('Contradictory maturity for '+row['catalogId'])
  row.update(stage=stage,cover=tool['image']['thumbnail'])
  if row['id'] in profiles:row['stackProfile']=profiles[row['id']]
  rows.append(row)
 topics=[]
 for c in cat['categories']:
  topic=select(c,'id name description tools pages')
  topic['sections']=[select(s,'id pages') for s in c['sections']]
  topic['cover']=c['image']['thumbnail']
  topics.append(topic)
 if prompt.count('{{ЗАДАЧА}}')!=1:raise ValueError('One task slot is required')
 return dict(items=rows,topics=topics,nav=[select(x,'name pages') for x in cat['navigation']],promptTemplate=prompt.strip())
def localized(data,lang,files):
 title,desc,skip=TEXT[lang]
 prefix='' if lang=='en' else lang+'/'
 rel='../' if prefix else './'
 url=SITE+prefix
 head=''.join(f'<link rel="alternate" hreflang="{lang2}" href="{html.escape(data["nav"][0]["pages"][lang2])}">' for lang2 in LANGS)
 if lang == 'en':
  head += '<meta name="google-site-verification" content="kRC-lGc_C8caxbjzxdOZvGSXH-mF3Q8cpoFkVZAhfO0" />'
 fallback=''.join(f'<li><a href="{html.escape(a["pages"][lang])}">{html.escape(a["name"])}</a></li>' for a in data['items'])
 loc=rel+'assets/hub-r2/'
 return f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>EVECTUM Hub — {title}</title><meta name="description" content="{desc}"><meta name="theme-color" content="#edf3fe">
<meta name="evectum-release" content="hub-redesign-r2-{files['catalog.js']}">
<link rel="canonical" href="{url}">{head}<link rel="alternate" hreflang="x-default" href="{SITE}">
<link rel="alternate" type="application/json" title="EVECTUM catalog index" href="{SITE}catalog-index.json">
<meta property="og:title" content="EVECTUM Hub — {title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{SITE}assets/hub-r2/hero.webp">
<link rel="icon" href="{rel}assets/mark.svg">
<link rel="preload" as="font" type="font/woff" href="{loc}700Bold.woff" crossorigin>
<link rel="preload" as="image" href="{loc}hero.webp">
<link rel="stylesheet" href="{loc}style.css?v={files['style.css']}">
<link rel="stylesheet" href="{loc}menu.css?v={files['menu.css']}">
<script src="{loc}catalog.js?v={files['catalog.js']}" defer></script><script src="{loc}app.js?v={files['app.js']}" defer></script>
<script src="{loc}menu.js?v={files['menu.js']}" defer></script>
</head><body class="home">
<a class="skip" href="#main">{skip}</a><header id="top"></header><main id="main" tabindex="-1"></main><footer></footer><nav id="dock"></nav><div id="msg" role="status"></div>
<noscript><section class="wrap"><h1>EVECTUM Hub</h1><ul>{fallback}</ul></section></noscript>
</body></html>
'''
def build(root,check=False):
 docs=root/'docs'; target=docs/'assets/hub-r2'
 prompt=(root/'scripts/hub-redesign/prompt.txt').read_text(encoding='utf8')
 data=read_input(root/'catalog-index.json',docs/'registry/registry-index.json',prompt)
 if (root/'catalog-index.json').read_bytes()!=(docs/'catalog-index.json').read_bytes():
  raise ValueError('Root and Pages catalogue files differ')
 for item in data['items']+data['topics']:
  src=item['cover']
  if not src.startswith(SITE+'assets/'):raise ValueError('Unexpected asset path')
  if not (docs/src[len(SITE):]).is_file():raise ValueError('Cover missing: '+item['id'])
  item['cover']=src[len(SITE):]
 script="""(()=>{const url=new URL('../../',document.currentScript.src);const data="""+json_text(data)+""";
for(const entry of [...data.items,...data.topics])entry.cover=new URL(entry.cover,url).href;
data.artwork=new URL('assets/hub-r2/hero.webp',url).href;
data.logo=new URL('assets/hub-r2/brand.svg',url).href;
window.EH_PUBLIC=data;})();
"""
 files={'catalog.js':digest(script.encode())}
 for k in ['style.css','app.js','menu.css','menu.js','hero.webp','brand.svg','400Regular.woff','700Bold.woff','OFL.txt']:
  files[k]=digest((target/k).read_bytes())
 outputs={target/'catalog.js':script}
 for lang in LANGS:
  key=docs/('' if lang=='en' else lang)/'index.html'
  outputs[key]=localized(data,lang,files)
  page=key.parent/'about/index.html'
  outputs[page]=about_page(page.read_text(encoding='utf-8'),lang)
 for file,txt in outputs.items():
  if check:
   if file.read_bytes()!=txt.encode('utf8'):raise ValueError('Stale output: '+str(file))
   continue
  file.parent.mkdir(parents=True,exist_ok=True)
  file.write_bytes(txt.encode('utf8'))
 print('Checked' if check else 'Rendered',len(data['items']),'cards,',len(data['topics']),'topics',files['catalog.js'])
if __name__=='__main__':build(Path(__file__).resolve().parents[2])
