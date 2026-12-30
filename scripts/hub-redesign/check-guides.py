"""Test real TXT downloads and saved step positions for every guide at 390 CSS pixels."""
import importlib.util
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('flows', Path(__file__).with_name('check-flows.py'))
flow = importlib.util.module_from_spec(spec)
spec.loader.exec_module(flow)


def check(page, cards, lang):
    page.goto(flow.page_url(lang))
    page.locator('#q').wait_for()
    for card in cards:
        code, key = card['catalogId'], card['id']
        page.evaluate("""code => {
          const q=document.querySelector('form#search #q');
          q.value=code;
          q.form.requestSubmit();
        }""", code)
        result = page.evaluate("""key => {
          const guide=document.querySelector('#guide');
          if(!guide) return 'no guide';
          const save=guide.querySelector('[data-save]');
          if(save?.dataset.save!==key) return 'wrong ID';
          const steps=guide.querySelectorAll('[data-step]');
          if(steps.length!==3) return 'missing steps';
          steps[1].click();
          save.click();
          if(save.getAttribute('aria-pressed')!=='true')return 'bookmark failed';
          if(document.documentElement.scrollWidth>innerWidth+1)return 'horizontal overflow';
          return '';
        }""", key)
        flow.require(not result, f'{code} {lang}: {result}')
        flow.export(page, card, lang)
        page.locator('.brand[data-route=home]').first.evaluate('el=>el.click()')
    page.reload()
    page.locator('#q').wait_for()
    stored, steps = page.evaluate("""() => ['evectum.hub.saved.v1','evectum.hub.saved.v1.steps.v2']
        .map(k=>JSON.parse(localStorage.getItem(k)))""")
    for card in cards:
        key = card['id']
        flow.require(key in stored and steps.get(key) == 1, f'Lost saved step {key}/{lang}')
    print('PASS', lang, len(cards), 'EH lookups, second steps, bookmarks and complete TXT files', flush=True)


def main():
    cards = json.loads((flow.DOCS / 'catalog-index.json').read_text(encoding='utf8'))['tools']
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('QA_CHROME') or None,
            args=['--disable-background-networking', '--disable-sync', '--disable-component-update',
                  '--host-resolver-rules=MAP * ~NOTFOUND', '--disable-gpu'])
        for lang in sys.argv[1:] or flow.TASKS:
            flow.require(lang in flow.TASKS, 'Unexpected language')
            ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                                      reduced_motion='reduce', service_workers='block', accept_downloads=True)
            issues = []
            try:
                ctx.set_offline(True)
                ctx.route('**/*', lambda route, request: flow.serve(route, request, issues))
                page = ctx.new_page()
                page.set_default_timeout(5000)
                page.on('pageerror', lambda error: issues.append(str(error)[:200]))
                check(page, cards, lang)
                flow.require(not issues, str(issues[:3]))
            finally:
                ctx.close()
        browser.close()


if __name__ == '__main__':
    main()
