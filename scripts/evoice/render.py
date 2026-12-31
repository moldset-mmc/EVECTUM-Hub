"""Build both E-Voice editions from the approved copy after the original guides."""
import json
import re
from pathlib import Path
from html import escape as e

here = Path(__file__).resolve().parent
root = here.parents[1]
def load(path):
    return path.read_text(encoding="utf-8")

idx = json.loads(load(root / "catalog-index.json"))
book = json.loads(load(here / "editions.json"))
voice = next(t for t in idx["tools"] if t["id"] == "voice")
assert voice["catalogId"] == book["catalogId"] == "EH-000079"
texts = book["copy"]
scores = book["languages"]
order = list(scores)
names = {c: row["name"] for c, row in scores.items()}
assert len(order) == 21 and sum(row["windows"] for row in scores.values()) == 115
assert sum(row["macOrLinux"] for row in scores.values()) == 122
langs = ["ru","ro","en"]
def svg(body,klass=''):
 return '<svg class="'+klass+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'
voicepath='<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6"/>'
micro=svg(voicepath,'voiceicon');stop=svg('<rect x="5" y="5" rx="2" width="14" height="14" stroke="none" fill="currentColor"/>','square')
mute=svg('<path d="M9 5v6q0 3 3 3M15 10V5a3 3 0 0 0-5.4-1.8 M5 10v1a7 7 0 0 0 10.5 6M19 11v-1M12 18v4M9 22h6M3 3l18 18"/>')
pointer=svg('<path d="M4 3l6 18 2-7 7 6 2-2-6-7 7-2Z" fill="currentColor" stroke-width="1"/>')
wave=svg('<path d="M3 11v3M7 7v11m5-15v18M17 6v11m4-7v4"/>')
play=svg('<path fill="currentColor" stroke="none" d="M7 4L21 12 7 20Z"/>')
loop=svg('<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>')
arrow=svg('<path d="M4 12h16m-6-6 6 6-6 6"/>')
down=svg('<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>')
def demo(i,l,t):
 start='ro' if i else ('ru' if l=='ru' else 'en')
 picks=['ro','ru','en']if i else ['ru','en']
 seg=''.join(f'<button type="button" data-speech="{c}" aria-label="{e(names[c])}" title="{e(names[c])}" aria-pressed="{str(c==start).lower()}">{c.upper()}</button>' for c in picks)
 close=f'<button class="quit" aria-label="{t["close"]}">×</button>' if i else ''
 return f'''<div class="test" data-edition="{i}">
 <div class="flex"><b>{t["test"]}</b><small>{mute}{t["noaudio"]}</small></div>
 <div class="field">
 <div class="draftbar"><span>{t["message"]} · <strong class="draftlang">{start.upper()}</strong></span><span class="counter"><i></i><i></i><i></i><span>0 / 3</span></span></div>
 <div class="pad">
 <button class="target"><span>{pointer}{t["target"]}</span></button><span class="caret" hidden></span>
 <div class="fly" hidden><button class="dots" aria-expanded="false" aria-label="{t["menu"]}">…</button><button class="mic" aria-label="{t["trykeyboard"]}">{micro}{stop}</button>{close}</div>
 <span class="result" hidden></span></div>
 <div hidden class="sample"></div><div class="tip" hidden>{t["help"][i]}</div></div>
 <p class="state" role="status" aria-live="polite">{t["where"]}</p>
 <div class="controls"><div class="swap" role="group" aria-label="{t["example"]}">{seg}</div>
 <button class="action show">{play}{t["act"]}</button><button hidden class="action again">{loop}{t["rep"]}</button></div>
 </div>'''
def kb(seq):return '<span class="chord">'+' + '.join('<kbd>'+e(k)+'</kbd>' for k in seq)+'</span>'
def product(i,l):
 t=texts[l];st=t['candidate']if i else t['stable']
 name='E-Voice 2.0 <em>RC3</em>' if i else 'E-Voice 1.1.5'
 docs='guide.html?view=guide#installation'
 instructions=''.join('<li><span>'+e(a)+'</span></li>'for a in t['steps'][i])
 languages=''.join('<span lang="'+a+'">'+e(names[a])+'</span>' for a in (order if i else ['ru','en']))
 os1='Linux · X11' if i else 'Windows / Linux · X11'
 kd=f'''<div class="keys"><div class="keyline"><b>{os1}</b>{kb(['Ctrl','Alt',t['kbd']])}</div><div class="keyline"><b>macOS</b>{kb(['Control','Option',t['kbd']])}</div></div>'''
 if not i:
  action=f'''<div class="outcome"><p>{t["status1"]}</p><div class="install"><a class="cta" target="_blank" rel="noopener noreferrer" href="https://github.com/moldset-mmc/e-voice/releases/tag/v1.1.5">{down}{t["download"]}</a><a href="{docs}" target="_blank" rel="noopener noreferrer">{t["details"]} ↗</a></div></div>'''
 else:
  action=f'''<div class="outcome"><b>{t["release"]}</b><p>{t["reason"]}</p><button class="cta to-check">{t["check"]} {arrow}</button></div>'''
 return f'''<article tabindex="-1" class="product {'new' if i else 'stable'}" data-version="{'2.0.0-rc3' if i else '1.1.5'}"><div class="flex"><div class="version"><span class="appicon">{wave if i else micro}</span>{name}</div>
 <div class="badge"><i></i>{st}</div></div>
 <h2>{t["name"][i]}</h2>
 <p class="lead">{t["tag"][i].replace('E-Voice', 'E‑Voice')}</p><div class="platforms">{t["platforms"][i]}</div>
 <p class="preparing">{t["show"][i]}</p>
 {demo(i,l,t)}
 <div class="copy"><details><summary>{t['first']}<small>{'Windows · macOS · Linux X11' if i else 'Windows'}</small></summary><ol>{instructions}</ol></details>
 <details><summary>{t['keyboard']}<small>{'Ctrl + Alt + '+t['kbd'] if not i else 'Windows · macOS · Linux'}</small></summary>
 {kd}<p>{t['press']}</p><p>{t['winset'][i]}</p><p>{t['permissions']}</p><p>{t['wayland']}</p></details>
 <details><summary>{t['languages']}<small>{'21' if i else '2'}</small></summary><div class="allitems">{languages}</div>
 <p>{t['changing'] if i else t['only']}</p></details></div>
 {action}</article>'''
def score_cell(n,blocked=False):
 return '<span class="'+('ok' if n==6 else 'bad' if blocked else 'caution')+'">'+str(n)+' / 6</span>'
def edition(l):
 t=texts[l]
 rows=''
 for code in order:
  raw=scores[code]['macOrLinux']
  w=scores[code]['windows']
  rows+=f'<tr><td><span lang="{code}">{names[code]}</span> <small>{code.upper()}</small></td><td>{score_cell(w,code not in ["tt","tk"])}</td><td>{score_cell(raw)}</td></tr>'
 return f'''<div class="edition" lang="{l}">
 <div class="intro"><div><div class="kicker"><b>E-Voice</b><i></i>{t["category"]}</div>
 <h1>{t["title"]}</h1><p>{t["intro"]}</p></div>
 <img class="intro-visual" alt="" src="{assets}platinum/e-voice-768.webp"></div>
 <div class="jump"><button data-jump="stable">E-Voice 1.1.5 ↓</button><button data-jump="new">E-Voice 2.0 RC3 ↓</button></div>
 <div class="pair">{product(0,l)}{product(1,l)}</div>
 <div class="foot"><p>{t["lesson"]}</p></div>
 <details class="scan"><summary>{t["scan"]}　·　21</summary>
 <p>{t["accuracy"]}</p><p>{t["explain"]}</p><table><thead><tr><th>{t["mt"]}</th><th>Windows</th><th>{t["mt2"]}</th></tr></thead><tbody>{rows}</tbody></table><p>{t["waiver"]}</p><p>{t["reason"]}</p></details>
 <div class="foot"><div class="bottom"><span>EVECTUM Hub　/　EH-000079</span><a target="_blank" rel="noopener noreferrer" href="{idx['site']+('' if l=='en' else l+'/')}">{t["home"]} ↗</a></div></div>
 </div>'''

# Old deep links still refer to the full 1.1.5 manual. Keep the existing
# path depth so its relative assets, compact navigation and controls still work.
for lang in langs:
    route = ('' if lang == 'en' else lang + '/') + 'products/e-voice/'
    url = voice['pages'][lang]
    assert url == idx['site'] + route
    page = root / 'docs' / route / 'index.html'
    manual = load(page)
    if 'id="ev-try-script"' not in manual or 'id="installation"' not in manual:
        raise ValueError('Missing original E-Voice guide for ' + lang)
    footer = re.search(r'<footer class="ev-publisher">[\s\S]*?</footer>', manual).group()
    # An unrelated catalog addition changes the data.js cache key. Keep the
    # locked E-Voice guide only when this is the sole difference. Guard R1
    # still checks the complete bytes of the final guide against r3-lock.
    target = page.with_name('guide.html')
    if target.is_file():
        prior = load(target)
        key = r'(?<=/assets/platinum/data\.js\?v=)[0-9a-f]{12}(?=")'
        if re.sub(key, '', prior) == re.sub(key, '', manual):
            manual = prior
    target.write_text(manual, encoding='utf-8')
    assets = '../' * route.count('/') + 'assets/'
    css = load(here / 'editions.css').replace('__ASSET__',assets)
    script = load(here / 'editions.js')
    labels = texts[lang]
    messages = {k: labels[k] for k in ('stopdemo','trykeyboard','where','hint','missed','done','stop')}
    messages = json.dumps(messages, ensure_ascii=False).replace('<',r'\u003c')
    home = idx['site'] + ('' if lang == 'en' else lang + '/')
    title = 'E-Voice 1.1.5 &amp; 2.0 RC3 · EVECTUM Hub'
    description = e(voice['description'][lang])
    alternates = ''.join(f'<link rel="alternate" hreflang="{c}" href="{voice["pages"][c]}">' for c in langs)
    nav = ''
    for c, label in [('ru','Русский'),('ro','Română'),('en','English')]:
        current = ' aria-current="page"' if lang == c else ''
        nav += f'<a data-lang="{c}" href="{voice["pages"][c]}" hreflang="{c}" lang="{c}" aria-label="{label}"{current}>{c.upper()}</a>'
    result = f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><meta name="description" content="{description}">
<link rel="canonical" href="{url}">{alternates}
<link rel="alternate" hreflang="x-default" href="{voice['pages']['en']}">
<link rel="alternate" type="application/json" href="{idx['site']}catalog-index.json">
<link rel="icon" href="{assets}mark.svg">
<meta property="og:title" content="{title}"><meta property="og:description" content="{description}">
<meta property="og:image" content="{idx['site']}assets/platinum/e-voice.webp">
<script>
if (new URLSearchParams(location.search).get('view') === 'guide' ||
    (location.hash && !['#main','#quick-main','#catalog','#stable','#rc3'].includes(location.hash))) {{
    location.replace('guide.html' + location.search + location.hash);
}}
</script>
<link rel="stylesheet" href="{assets}platinum/publisher.css?v=signature-1">
<style>{css}</style><noscript><style>.test,.jump,.to-check{{display:none}}</style></noscript>
</head><body data-eh="EH-000079">
<header><div class="wrap top"><div class="namebar"><a class="brand" href="{home}"><img class="logo" alt="" src="{assets}mark.svg">EVECTUM <span>Hub</span></a></div>
<nav class="langs" aria-label="Русский / Română / English">{nav}</nav></div></header>
<main class="wrap" id="main">{edition(lang)}</main>
{footer}
<script id="voice-messages" type="application/json">{messages}</script>
<script>{script}</script></body></html>'''
    result = result.replace('class="product stable"', 'class="product stable" id="stable"')
    result = result.replace('class="product new"', 'class="product new" id="rc3"')
    page.write_text(result, encoding='utf-8')
