"""Read-only release gate. Run from the repository root. No deploy or network."""
from pathlib import Path
import argparse
import html
import re
import subprocess
import sys

from profiles import load, check_assets, identity
from public_schema import SITE, LANGS
from publish_site import build

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def visible(s):
    return ' '.join(html.unescape(re.sub('<[^>]*>', ' ', s)).split())


def verify_docs(cat, lock):
    book = load(ROOT / 'scripts/plain-language.json')
    terms = load(ROOT / 'scripts/discovery-terms.json')
    profiles = load(HERE / 'stack-profiles.json')
    require(set(book) == {t['id'] for t in cat['tools']}, 'Unexpected plain-language keys')
    n = 0
    for tool in cat['tools']:
        key = tool['id']
        require(book[key]['eh'] == tool['catalogId'], 'Wrong EH ' + key)
        for lang in LANGS:
            where = key + '/' + lang
            a = book[key][lang]
            require(len(a) == 12 and len(set(a)) == 12 and all(v.strip() for v in a), where)
            guide = dict(needs=a[2], start=a[9], ready=a[10], steps=a[3:6],
                         input=a[6], expected=a[7], help=a[11])
            require(guide == tool['firstUse'][lang] and (key == 'voice' or tool['description'][lang] == a[1])
                    and tool['how'][lang] == ' '.join(a[3:6]) and tool['advice'][lang] == a[8]
                    and tool['example'][lang] == a[6] + ' → ' + a[7], 'Stale text ' + where)
            tasks = set(tool['tasks'][lang])
            require(a[0] in tasks and set(terms[key]['terms'][lang]) <= tasks, 'Tasks ' + where)
            if key in profiles:
                require(set(profiles[key]['queries'][lang]) <= tasks, 'Missing public queries ' + where)
            url = tool['pages'][lang]
            require(url.startswith(SITE), 'External page ' + where)
            path = ROOT / 'docs' / url[len(SITE):] / 'index.html'
            page = path.read_text(encoding='utf8')
            require('<html lang="' + lang + '"' in page and '<h1' in page,
                    'Missing language or heading ' + where)
            # These two standalone templates and the extended voice manuals have byte locks.
            if key in ('voice', 'talktofit'):
                require(path.relative_to(ROOT).as_posix() in lock['assets'], 'Missing template lock')
            else:
                text = visible(page)
                for field in guide.values():
                    for v in (field if isinstance(field, list) else [field]):
                        require(visible(v) in text, 'Missing guide content ' + where)
            n += 1
    print('Guide checks:', n, 'localized pages, 3 extra E-Voice manuals, 12 source fields per guide')


def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--full', action='store_true', help='Rebuild the index in memory including image checks')
    ap.add_argument('--previous', type=Path, help='Independent public catalog-index.json from the base commit')
    args = ap.parse_args()
    lock = load(HERE / 'r3-lock.json')
    check_assets(ROOT, lock)
    build(ROOT, check=True)
    cat = load(ROOT / 'catalog-index.json')
    if args.previous:
        previous = load(args.previous)
        now = {t['id']: identity(t) for t in cat['tools']}
        for t in previous['tools']:
            k = t['id']
            require(k in now and (now[k] == identity(t) or now[k] == lock['guides'].get(k)),
                    'Earlier guide missing or changed without explicit review: ' + k)
        require({x['id'] for x in previous['categories']} <= {x['id'] for x in cat['categories']},
                'Earlier category removed')
        print('Compared against', previous['count'], 'previous cards')
    verify_docs(cat, lock)
    for f in ['AGENTS.md','DESIGN.md','PRODUCT.md','README.md','MAINTENANCE-RU.md']:
        require((ROOT / f).read_text(encoding='utf8').strip(), 'Empty documentation ' + f)
    run('node', '--check', 'scripts/build.mjs')
    run('node', '--input-type=module', '-e', """
import {readFileSync} from 'node:fs';
import {editIndex} from './scripts/plain-language.mjs';
import {catalogIndex,assistantDirectory} from './scripts/catalog-index.mjs';
const s=readFileSync('catalog-index.json','utf8');
const listing=assistantDirectory(JSON.parse(s),s);
const catalog=JSON.parse(s);
const voice=editIndex(JSON.parse(s)).tools.find(t=>t.id==='voice');
if(JSON.stringify(voice.description)!==JSON.stringify(catalog.tools.find(t=>t.id==='voice').description))
  throw Error('Stale E-Voice edition text');
for(const path of ['llms.txt','docs/llms.txt'])
  if(readFileSync(path,'utf8')!==listing) throw Error('Stale '+path);
if(process.argv[1]==='full' && JSON.stringify(catalogIndex(),null,2)+'\\n'!==s)
  throw Error('Source catalog differs from index');
""", 'full' if args.full else 'snapshot')
    run(sys.executable, '-B', '-m', 'unittest', 'discover', '-s', 'scripts/hub-redesign', '-p', 'test_*.py')
    run('node', 'scripts/hub-redesign/test-stack.mjs')
    print('PASS', 'full index' if args.full else 'snapshot', '• browser checks are separate')


if __name__ == '__main__':
    main()
