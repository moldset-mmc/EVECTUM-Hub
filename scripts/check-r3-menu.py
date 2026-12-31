"""Verify the reviewed menu assets, inclusion in each home page, and optionally browser behavior.
Run from the project root. No network access, package installation or persistent browser data.
"""
from pathlib import Path
from hashlib import sha256
import os, json, argparse, importlib.util
root=Path(__file__).resolve().parents[1]
assets=root/'docs/assets/hub-r2'
langs=('ru','ro','en')
def require(ok,why):
    if not ok: raise ValueError(why)

def static(preview):
    manifest=json.loads((root/'r3-menu.json').read_text())
    hashes={f:sha256((assets/f).read_bytes()).hexdigest() for f in ('menu.css','menu.js')}
    require(hashes==manifest['sha256'],'Menu assets changed, request visual review')
    require(manifest['standard']=='R3' and manifest['locales']==list(langs),'Wrong baseline')
    require(manifest.get('defaultOpen') is False and manifest.get('layout')=='horizontal dropdown'
            and manifest.get('largeTextFallback')=='vertical','Menu display configuration changed')
    for lang in langs:
        file=root/'docs'/('' if lang=='en' else lang)/'index.html'
        t=file.read_text()
        require('<html lang="'+lang+'">' in t,lang+' missing')
        prefix=('../' if lang!='en' else './')+'assets/hub-r2/'
        for key,value in hashes.items():
            url=prefix+key+'?v='+value[:14]
            wrap='<script src="'+url+'" defer></script>' if key.endswith('js') else '<link rel="stylesheet" href="'+url+'">'
            require(t.count(wrap)==1,lang+' stale or missing '+key)
        require(t.index('app.js?v=')<t.index('menu.js?v='),'Menu loaded too early')
    require(manifest['status'] in ('approved','review'),'Invalid decision')
    if manifest['status']=='approved':
        require(manifest.get('approval',{}).get('sha256')==hashes and str(manifest['approval'].get('record') or '').strip(),'Approval evidence missing')
    else:
        require(preview,'Owner review pending for the R3 language menu')
    print('PASS R3 menu, 3 languages, 2 hashed assets, status',manifest['status'])

def test_browser():
    from playwright.sync_api import sync_playwright
    spec=importlib.util.spec_from_file_location('flows',root/'scripts/hub-redesign/check-flows.py')
    flow=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(flow)
    flow.DOCS=root/'docs'
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('QA_CHROME'))
        for w in (320,375,390,430,768,1440):
            issues=[]
            p=b.new_page(viewport={'width':w,'height':568 if w==320 else 844},
                         is_mobile=w<760,has_touch=w<760,service_workers='block')
            p.set_default_timeout(4000)
            p.on('pageerror',lambda x:issues.append(str(x)))
            p.route('**/*',lambda r:flow.serve(r,r.request,issues))
            for l in langs:
                p.goto(flow.page_url(l))
                button=p.locator('button.lang')
                items=p.locator('#eh-languages')
                button.wait_for()
                require(button.inner_text()==l.upper() and not items.is_visible(),'closed control')
                p.locator('#q').fill('Test R3')
                button.tap() if w<760 else button.click()
                require(items.is_visible() and items.locator('[aria-checked=true]').count()==1 and
                        p.evaluate("document.activeElement.lang")==l,'current choice')
                p.wait_for_timeout(210)
                require(p.evaluate("""()=>[...document.querySelectorAll('#eh-languages button')].length===3&&
                 [...document.querySelectorAll('#eh-languages button')].every(v=>{
                 const r=v.getBoundingClientRect();return r.height>=44&&r.width>=44&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})"""),'bounds or tap targets')
                require(p.evaluate("""()=>{
                  const m=document.querySelector('#eh-languages');
                  const entries=[...m.querySelectorAll('button')];
                  const top=entries[0].getBoundingClientRect().top;
                  return m.getAttribute('aria-orientation')==='horizontal'
                    && m.getBoundingClientRect().bottom<=document.querySelector('h1').getBoundingClientRect().top+1
                    && entries.every(b=>Math.abs(b.getBoundingClientRect().top-top)<1 && b.scrollWidth<=b.clientWidth+1)
                }"""),'Language tray overlaps the heading or clips text')
                p.keyboard.press('ArrowRight')
                require(p.evaluate("document.activeElement.lang")==langs[(langs.index(l)+1)%3],'right')
                p.keyboard.press('ArrowLeft')
                require(p.evaluate("document.activeElement.lang")==l,'left')
                p.keyboard.press('Escape')
                require(not items.is_visible() and p.evaluate("document.activeElement.matches('button.lang')"),'escape or focus')
                button.click()
                p.mouse.click(4,100)
                require(not items.is_visible(),'outside tap')
                button.focus()
                p.keyboard.press('Enter')
                p.keyboard.press('End')
                require(p.evaluate("document.activeElement.lang")=='en','keyboard End')
                p.keyboard.press('Home')
                require(p.evaluate("document.activeElement.lang")=='ru','keyboard Home')
                p.keyboard.press('Tab')
                require(not items.is_visible(),'tab dismissal')
                button.click()
                target=langs[(langs.index(l)+1)%3]
                choice=items.locator('[data-locale='+target+']')
                choice.tap() if w<760 else choice.click()
                require(not items.is_visible() and p.locator('html').get_attribute('lang')==target and
                        p.locator('#q').input_value()=='Test R3' and button.inner_text()==target.upper(),'language or task lost')
            p.evaluate("document.documentElement.style.fontSize='200%'")
            button.click()
            p.wait_for_timeout(220)
            require(items.get_attribute('aria-orientation')=='vertical','large type layout')
            require(p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'large type overflow')
            p.reload()
            button.wait_for()
            require(button.get_attribute('aria-expanded')=='false' and not items.is_visible(),'open after reload')
            require(not issues,issues)
            p.close()
            print('PASS R3 menu, RU RO EN, width',w,flush=True)
        b.close()

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--preview',action='store_true')
    cli.add_argument('--browser',action='store_true')
    args=cli.parse_args()
    try:
        static(args.preview)
        if args.browser:test_browser()
    except ValueError as issue:
        cli.exit(1, str(issue)+'\n')
