"""Render the three homepages after localization, using only the public catalog."""
import hashlib
import json
import re
from html import escape, unescape
from pathlib import Path

LANGS = ('ru', 'en', 'ro')
HEADINGS = ('Что хотите сделать?', 'What would you like to do?', 'Ce vrei să faci?')
TITLES = ('Каталог', 'Catalog', 'Catalog')


def localized(values):
    return [values[lang] for lang in LANGS]


def rows(source):
    # Reuse the reviewed mobile task labels and localized discovery terms.
    items = {}
    for tag, label in re.findall(r'(<a [^>]*data-quick-row[^>]*>).*?<strong>(.*?)</strong>', source, re.S):
        attrs = {k: unescape(v) for k, v in re.findall(r'([\w-]+)="([^"]*)"', tag)}
        items[attrs['href']] = (unescape(label), attrs['data-terms'])
    return items


def render_home(docs, index):
    files = [docs / (lang if lang != 'en' else '') / 'index.html' for lang in LANGS]
    sources = [p.read_text(encoding='utf-8') for p in files]
    translations = [rows(src) for src in sources]
    if any(len(r) != index['count'] for r in translations):
        raise ValueError('Missing localized homepage rows')
    tools = []
    for entry in index['tools']:
        tool_id = entry['id']
        pages = localized(entry['pages'])
        labels, terms = zip(*(r[url] for r, url in zip(translations, pages)))
        thumb = f'assets/platinum/thumbs/{tool_id}-104.webp'
        if not (docs / thumb).is_file():
            raise ValueError(f'Missing homepage image for {tool_id}')
        tools.append(dict(id=tool_id, catalogId=entry.get('catalogId', ''), name=entry['name'], task=labels, img=index['site'] + thumb,
                          cover=entry['image']['thumbnail'],
                          pages=pages, cats=entry['categories'], alias=entry['aliases'], terms=terms))
    cats = [dict(id=c['id'], name=localized(c['name']), pages=localized(c['pages']))
            for c in index['categories']]
    sections = [dict(collection=c['id'], id=s['id'], pages=localized(s['pages']))
                for c in index['categories'] for s in c['sections']]
    nav = [dict(name=localized(n['name']), pages=localized(n['pages'])) for n in index['navigation']]
    data = json.dumps(dict(tools=tools, cats=cats, nav=nav, sections=sections),
                      ensure_ascii=False, separators=(',', ':'))
    assets = docs / 'assets/platinum'
    (assets / 'home-data.js').write_text('window.EVECTUM_HOME=' + data + ';\n', encoding='utf-8')
    template = Path(__file__).with_name('home.html').read_text(encoding='utf-8')
    version = hashlib.sha256(b''.join((assets / f).read_bytes()
                             for f in ['home.css', 'home.js', 'home-data.js'])).hexdigest()[:12]
    voice = next(x for x in tools if x['id'] == 'voice')
    for i, (lang, dest, source) in enumerate(zip(LANGS, files, sources)):
        # Retain published metadata, canonical URLs, language links and JSON discovery.
        head = source.split('</head>')[0]
        head = re.sub(r'<script\b.*?</script>|<link rel="stylesheet"[^>]*>', '', head, flags=re.S)
        head = re.sub(r'(<meta name="evectum-release" content=")[^"]+', rf'\g<1>hub-home-{version}', head)
        head = head.replace('EVECTUM Hub — Platinum', 'EVECTUM Hub — ' + TITLES[i])
        prefix = '' if lang == 'en' else '../'
        path = prefix + 'assets/platinum/'
        html = (template.replace('@@assets', prefix + 'assets').replace('@@heading', HEADINGS[i])
                .replace('@@voice', voice['pages'][i]).replace('@@about', nav[2]['pages'][i]))
        links = ''.join(f'<li><a href="{escape(t["pages"][i])}">{escape(t["name"])}</a></li>' for t in tools)
        head += f'<link rel="stylesheet" href="{path}home.css?v={version}">'
        head += f'<script defer src="{path}home-data.js?v={version}"></script>'
        head += f'<script defer src="{path}home.js?v={version}"></script>'
        head += '<noscript><style>header,main,footer,.skip{display:none}</style></noscript></head>'
        fallback = f'<noscript><main class="wrap"><h1>EVECTUM Hub</h1><ul>{links}</ul></main></noscript>'
        dest.write_text(head + html + fallback + '</body></html>\n', encoding='utf-8')
