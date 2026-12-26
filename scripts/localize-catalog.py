"""Render all three public editions from the shared layouts. Requires Python 3, no packages."""
import json
import re
import sys
from home import render_home
from html import escape, unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urldefrag, urljoin, urlsplit, urlunsplit

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
ASSETS = DOCS / "assets/platinum"


def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


index = read("catalog-index.json")
messages = read("scripts/romanian-messages.json")
model = read("scripts/platinum-data.json")
mobile = read("scripts/mobile-actions.json")
approved = read("scripts/romanian-cards.json")
base = index["site"]
by_route = {t["pages"]["en"][len(base):]: t for t in index["tools"]}
by_id = {t["id"]: t for t in index["tools"]}
missing = set()
langs = ("en", "ru", "ro")
labels = {
    "en": ("Language", "In plain language", "What it does", "How it works", "An example", "What to try"),
    "ru": ("Язык", "Простыми словами", "Зачем нужен", "Как работает", "Пример из жизни", "Что попробовать"),
    "ro": ("Limba paginii", "Pe înțelesul tuturor", "La ce îți folosește", "Cum funcționează", "Un exemplu", "Ce poți încerca"),
}


def norm(s):
    return " ".join(s.split())


def translate(text):
    key = norm(text)
    if not key:
        return text
    if key in messages:
        return text[:len(text)-len(text.lstrip())] + messages[key] + text[len(text.rstrip()):]
    if re.search("[a-zA-Z]", key) and not re.match(r"^(https?://|[\w.~-]+/[\w/.~-]+$)", key):
        missing.add(key)
    return text


def tree_translation(node):
    if isinstance(node, str):
        return translate(node)
    if isinstance(node, list):
        return [tree_translation(x) for x in node]
    if isinstance(node, dict):
        return {k: tree_translation(v) for k,v in node.items()}
    return node


def tr_model(obj):
    if isinstance(obj, list):
        for x in obj:
            tr_model(x)
    elif isinstance(obj, dict):
        for value in list(obj.values()):
            tr_model(value)
        if isinstance(obj.get("en"), str) and "ru" in obj:
            obj["ro"] = translate(obj["en"])


def js_json(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("<",r"\u003c")


def assets_for_runtime():
    tr_model(model)
    groups = {g["id"]: g for g in index["categories"]}
    for p in model["products"]:
        item = by_id[p["id"]]
        p["visual"]["alt"] = item["image"]["caption"]
        p["lead"]["ro"] = approved[p["id"]]["lead"]
        catalog_ids = [item["catalogId"]] if item.get("catalogId") else []
        p["discovery"] = {lang: " ".join(catalog_ids + item["aliases"] + item["tasks"][lang] + [item["image"]["caption"][lang]]) for lang in langs}
    for group in model["categories"]:
        group["name"] = groups[group["id"]]["name"]
        group["desc"] = groups[group["id"]]["description"]
        for sub,record in zip(group["subs"],groups[group["id"]]["sections"]):
            sub["name"] = record["name"]
    (ASSETS / "data.js").write_text("window.EVECTUM_PLATINUM_DATA="+js_json(model)+";\n")
    keys = {"Try the walkthrough","Explore collections","Practical guide","How it works","section","sections","tool","tools"}
    for name,reverse in [("site.js",False),("mobile-catalog.js",True)]:
        source=(ASSETS/name).read_text()
        for match in re.finditer(r"""\btr\(\s*(['"])((?:\\.|(?!\1).)*?)\1\s*,\s*(['"])((?:\\.|(?!\3).)*?)\3""",source,re.S):
            keys.add(match[4 if reverse else 2].replace("\\'","'"))
    (ASSETS / "ro-ui.js").write_text("window.EVECTUM_RO="+js_json({k:translate(k) for k in sorted(keys)})+";\n")


def nav(lang, urls):
    names = {"en":"English","ru":"Русский","ro":"Română"}
    links = []
    for key in langs:
        current = ' aria-current="page"' if key==lang else ''
        links.append(f'<a href="{urls[key]}" lang="{key}" hreflang="{key}" aria-label="{names[key]}"{current}>{key.upper()}</a>')
    return f'<nav class="ev-languages" aria-label="{labels[lang][0]}">'+''.join(links)+'</nav>'


def plain(lang,item,has_how=False):
    titles = labels[lang]
    values = [item[k][lang] for k in ("how","example","advice")]
    if values[0] == item["description"][lang] and lang != "ro":
        overview = " ".join(step["desc"][lang] for step in next(p for p in model["products"] if p["id"]==item["id"])["overview"])
        if norm(overview) != norm(values[1]):
            values[0] = overview
    return '<details class="ev-plain"><summary>'+titles[1]+'</summary><dl>'+''.join(
        '<dt>'+name+'</dt><dd>'+escape(value)+'</dd>' for name,value in zip(titles[4:] if has_how else titles[3:],values[1:] if has_how else values) if value)+'</dl></details>'


def discover_terms(tag, lang):
    attrs = dict(re.findall(r'([\w-]+)="([^"]*)"',tag))
    item = by_id.get(attrs.get("data-tool") or attrs.get("data-orbit-id"))
    if not item:
        return tag
    attr = 'data-terms' if 'data-terms' in attrs else 'data-search'
    catalog_ids = [item['catalogId']] if item.get('catalogId') else []
    terms = catalog_ids + item['aliases'] + item['tasks'][lang] + [item['description'][lang],item['image']['caption'][lang]]
    contents = unescape(attrs.get(attr,'')) + ' ' + ' '.join(terms)
    if lang=='ro':
        contents=' '.join(terms)
    return re.sub(attr+'="[^"]*"',lambda _:attr+'="'+escape(contents,quote=True)+'"',tag,count=1)


desktop_nav = re.compile(r'<(div|nav) class="(?:language(?: hub-language)?|hub-language)"[^>]*>.*?</\1>',re.S)
mobile_nav = re.compile(r'<a class="qc-language"[^>]*>.*?</a>',re.S)
demo_ids = re.compile(r"\$\('#(?:en|ru)'\)\.setAttribute\('aria-pressed',lang==='(?:en|ru)'\);")
demo_buttons = re.compile(r"\$\('#en'\)\.onclick=.*?;\$\('#ru'\)\.onclick=.*?\};",re.S)
radiant_nav = re.compile(r'<a href="(?:[^"]*/)?example-(?:en|ru|ro)\.html"[^>]*>[^<]*</a>')


def style_and_index(source, lang, route, example=False):
    targets={l:base+('' if l=='en' else l+'/')+route for l in langs}
    if example:
        targets={l:base+'assets/radiant/example-'+l+'.html' for l in langs}
    switch=nav(lang,targets)
    source=desktop_nav.sub(lambda _:switch,source)
    source=mobile_nav.sub(lambda _:switch,source)
    if example:
        source=radiant_nav.sub(lambda _:switch,source,count=1)
    source=demo_ids.sub('',source)
    source=demo_buttons.sub('',source)
    source=re.sub(r'<link rel="alternate" hreflang="(?:en|ru|ro|x-default)"[^>]*>','',source)
    alternates=''.join('<link rel="alternate" hreflang="'+l+'" href="'+t+'">' for l,t in {**targets,'x-default':targets['en']}.items())
    head=alternates+'<link rel="alternate" type="application/json" title="EVECTUM catalog index" href="'+base+'catalog-index.json">'
    head+='<link rel="stylesheet" href="'+base+'assets/platinum/catalog-language.css">'
    product_id = by_route.get(route, {}).get('id')
    back_class = {'optimizerduck': 'od-back', 'tunnel-client': 'tunnel-back'}.get(product_id)
    if back_class:
        head+='<link rel="stylesheet" href="'+base+'assets/platinum/'+product_id+'.css">'
        back = {'en': 'Back to the summary', 'ru': 'К краткой карточке', 'ro': 'Înapoi la rezumat'}[lang]
        guide_title = '<h1 id="guide-top"'
        source = source.replace(guide_title, '<a class="'+back_class+'" href="'+targets[lang]+'">← '+back+'</a>'+guide_title, 1)
    if lang=='ro':
        version='?v=compact-3' if not route and not example else ''
        head+='<script src="'+base+'assets/platinum/ro-ui.js'+version+'"></script>'
    head+='<script defer src="'+base+'assets/platinum/catalog-language.js"></script>'
    source=source.replace('</head>',head+'</head>')
    item=by_route.get(route)
    if back_class:
        # Resolve the complete cascade from this build even when previewed offline.
        prefix = '../' * (len(Path(route).parts) + int(lang != 'en'))
        stylesheet = '<link rel="stylesheet" href="'
        source = source.replace(stylesheet + base + 'assets/', stylesheet + prefix + 'assets/')
    if item:
        if lang=="ro":
            action = mobile.get(item["id"], {})
            description = action["description"][lang] if action.get("preserveDescription") else item["description"][lang]
            if action.get("reviewLabel"):
                source = source.replace('<dd>Docs reviewed</dd>', '<dd>'+escape(action["reviewLabel"][lang])+'</dd>')
            for token, value in (("qc-description",description),("hub-product-lead",item["description"][lang])):
                pattern=r'(<p\b[^>]*class="[^"]*\b'+token+r'\b[^"]*"[^>]*>).*?(</p>)'
                source=re.sub(pattern,lambda m:m[1]+escape(value)+m[2],source,count=1,flags=re.S)
        panel=plain(lang,item)
        source=source.replace('<div class="qc-product-do">','<div class="qc-product-do">'+panel,1)
        source=re.sub(r'<article class="hub-guide-content[^"]*"[^>]*>',lambda m:m[0]+plain(lang,item,lang!='ro' and 'hub-product-description' in source),source,count=1)
    source=re.sub(r'<a\b[^>]*(?:data-terms|data-search)="[^"]*"[^>]*>',lambda m:discover_terms(m[0],lang),source)
    if not example and ('ev-languages' not in source or 'hreflang="ro"' not in source):
        raise ValueError('Missing language controls: '+lang+'/'+route)
    return source


text_attrs = set('title aria-label aria-description placeholder alt aria-roledescription aria-valuetext data-orbit-play-label data-orbit-pause-label data-orbit-empty-label data-play data-pause data-replay data-copy-label data-copied-label data-selected-label data-failed-label data-copy data-copied data-select'.split())
void = set('area base br col embed hr img input link meta param source track wbr'.split())
protected = {'script','style','code','pre','svg'}
brand = {p['name'] for p in model['products']}
brand.update({'EVECTUM','EVECTUM Hub','Hub','EN','RU','RO','English','Русский','Română'})


class RomanianPage(HTMLParser):
    def __init__(self,route,example=False):
        super().__init__(convert_charrefs=True)
        self.route=route
        self.source_url=base+route
        self.example=example
        self.context=[]
        self.out=[]

    def link(self,value,attrs):
        if not value or value.startswith(('#','mailto:','tel:','data:','javascript:')):
            return value
        dest=urljoin(self.source_url,value)
        if not dest.startswith(base):
            return value
        parts=urlsplit(dest)
        stem=urlsplit(base).path
        rel=parts.path[len(stem):]
        preserve=attrs.get('hreflang') or rel.startswith(('assets/','ru/','ro/')) or rel in ('catalog-index.json','llms.txt')
        if rel=='assets/radiant/example-en.html' and not attrs.get('hreflang'):
            rel='assets/radiant/example-ro.html'
        if not preserve:rel='ro/'+rel
        return urlunsplit((parts.scheme,parts.netloc,stem+rel,parts.query,parts.fragment))

    def handle_decl(self,decl):
        self.out.append('<!'+decl+'>')

    def handle_comment(self,comment):
        self.out.append('<!--'+comment+'-->')

    def begin(self,tag,pairs,closed):
        attrs=dict(pairs)
        values=[]
        for name,value in pairs:
            if value is None:
                values.append(' '+name)
                continue
            if name in ('href','src','data-reading-src'):
                value=self.link(value,attrs)
            elif name=='srcset':
                value=', '.join(self.link(entry.split()[0],attrs)+' '+' '.join(entry.split()[1:]) for entry in value.split(',') if entry.split())
            elif name in ('lang','data-language') and value=='en' and (tag=='html' or attrs.get('id')=='quick-catalog' or name=='data-language'):
                value='ro'
            elif tag=='meta' and attrs.get('property') in ('og:url','og:image') and name=='content':
                value=self.link(value,attrs)
            elif name in text_attrs or (tag=='meta' and name=='content' and (attrs.get('name')=='description' or attrs.get('property') in ('og:title','og:description'))):
                if value not in brand:value=translate(value)
            values.append(' '+name+'="'+escape(value,quote=True)+'"')
        self.out.append('<'+tag+''.join(values)+('/>' if closed else '>'))
        if not closed and tag not in void:self.context.append((tag,attrs))

    def handle_starttag(self,tag,attrs):
        self.begin(tag,attrs,False)

    def handle_startendtag(self,tag,attrs):
        self.begin(tag,attrs,True)

    def handle_endtag(self,tag):
        self.out.append('</'+tag+'>')
        for i in range(len(self.context)-1,-1,-1):
            if self.context[i][0]==tag:
                del self.context[i:]
                break

    def handle_data(self,text):
        tags={tag for tag,_ in self.context}
        if 'script' in tags:
            text=re.sub(r'const T=(\{.*?\});',lambda m:'const T='+js_json(omni_languages(json.loads(m[1])))+';',text,flags=re.S)
            text=text.replace("(lang==='ru'?'ru/':'')","(lang==='en'?'':lang+'/')")
            text=re.sub(r'\}\)\((\[\[.*?\]\])\);',lambda m:'})('+js_json(tree_translation(json.loads(m[1])))+');',text,flags=re.S)
            self.out.append(text)
            return
        if 'style' in tags:
            self.out.append(text)
            return
        if not (tags & protected) and norm(text) not in brand:
            text='\n'.join(translate(line) for line in text.split('\n'))
        self.out.append(escape(text,quote=False))


def omni_languages(data):
    return {**data,'ro':{**tree_translation(data['en']), 'lead':approved['omniget']['lead'],'desc':approved['omniget']['how']}}


def romanian(source,route,example=False):
    page=RomanianPage(route,example)
    page.feed(source)
    page.close()
    return ''.join(page.out)


def main():
    paths=[Path(s) for s in json.load(sys.stdin)]
    route_sets = [index['tools'],index['categories'],index['navigation'],index['legacyCollections']]
    route_sets.extend(g['sections'] for g in index['categories']+index['legacyCollections'])
    indexed = [entry['pages']['en'][len(base):] for entries in route_sets for entry in entries]
    rendered = {path.relative_to('docs').as_posix()[:-len('index.html')] for path in paths}
    if len(indexed)!=len(set(indexed)) or set(indexed)!=rendered:
        raise ValueError('Indexed URLs and generated canonical pages disagree')
    assets_for_runtime()
    for path in paths:
        rel=path.relative_to('docs')
        route=rel.as_posix()[:-len('index.html')]
        english=path.read_text()
        for lang in langs:
            dest=DOCS/(lang if lang!='en' else '')/rel
            src=romanian(english,route) if lang=='ro' else dest.read_text()
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_text(style_and_index(src,lang,route))
    sample=DOCS/'assets/radiant/example-en.html'
    english=sample.read_text()
    for lang in langs:
        dest=sample.with_name('example-'+lang+'.html')
        src=romanian(english,'assets/radiant/example-en.html',True) if lang=='ro' else dest.read_text()
        dest.write_text(style_and_index(src,lang,'',True))
    error=DOCS/'404.html'
    error.write_text(error.read_text().replace('</main>','<p lang="ro">Pagina nu a fost găsită. <a href="'+base+'ro/">Deschide catalogul în română.</a></p></main>'))
    sitemap=DOCS/'sitemap.xml'
    extra=''.join('<url><loc>'+base+'ro/'+p.relative_to('docs').as_posix()[:-len('index.html')]+'</loc></url>' for p in paths)
    sitemap.write_text(sitemap.read_text().replace('</urlset>',extra+'</urlset>'))
    if missing:
        for key in sorted(missing):print(json.dumps(key,ensure_ascii=False),file=sys.stderr)
        raise SystemExit(f'Missing {len(missing)} Romanian strings')


if __name__=='__main__':
    main()
    render_home(DOCS, index)
