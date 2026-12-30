"""Protect approved guides and attach only reviewed, multilingual stack data."""
from pathlib import Path
import hashlib
import json
import re
import unicodedata
from public_schema import LANGS, _unique_keys, _text


def load(path):
    return json.loads(Path(path).read_text(encoding="utf8"), object_pairs_hook=_unique_keys)


def digest(obj):
    stream = json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    return hashlib.sha256(stream.encode()).hexdigest()


def identity(t):
    return [t['catalogId'], t['name'], t['pages']['en'], digest(t['firstUse'])]


def protect(cat, lock):
    tools = {t['id']: t for t in cat['tools']}
    for name, record in lock['guides'].items():
        if name not in tools or identity(tools[name]) != record:
            raise ValueError('Approved identity, guide or link changed: ' + name)
    if not set(lock['topics']).issubset(c['id'] for c in cat['categories']):
        raise ValueError('Approved topic missing')


def norm(text):
    plain = unicodedata.normalize('NFD', text.lower()).replace('и\u0306', 'й')
    without_marks = ''.join(c for c in plain if not unicodedata.category(c).startswith('M'))
    return ' '.join(''.join(c if c.isalnum() else ' ' for c in without_marks).split())


def check_text(text, where):
    _text(text, where)
    if not norm(text) or len(text) > 300 or any(c in text for c in '<>\n\r\t'):
        raise ValueError('Invalid profile text: ' + where)


def validate(cat, profiles, lock):
    protect(cat, lock)
    items = {t['id']: t for t in cat['tools']}
    expected = set(items) - set(lock['legacy'])
    if not isinstance(profiles, dict) or set(profiles) != expected:
        raise ValueError('Missing or unexpected stack profiles: ' +
                         str(sorted(expected ^ set(profiles if isinstance(profiles, dict) else {}))))
    protected = {}
    for key, item in items.items():
        for s in [key, item['catalogId'], item['name'], *item['aliases']]:
            protected[norm(s).replace(' ', '')] = key
        for phrases in item['tasks'].values():
            for s in phrases:
                protected[norm(s).replace(' ', '')] = key
    used = {}
    for key, p in profiles.items():
        if not isinstance(p, dict) or set(p) != {'role', 'why', 'queries', 'partners'}:
            raise ValueError('Unexpected profile fields: ' + key)
        partners = p['partners']
        if (not isinstance(partners, list) or not 1 <= len(partners) <= 4 or
                any(type(x) is not str or x == key or x not in items for x in partners) or
                len(set(partners)) != len(partners)):
            raise ValueError('Invalid stack partners: ' + key)
        for field in ['role', 'why', 'queries']:
            if not isinstance(p[field], dict) or set(p[field]) != set(LANGS):
                raise ValueError('Missing translation: ' + key + '/' + field)
        for lang in LANGS:
            for field in ['role', 'why']:
                check_text(p[field][lang], key + '/' + lang)
            phrases = p['queries'][lang]
            if not isinstance(phrases, list) or not phrases:
                raise ValueError('Empty queries: ' + key + '/' + lang)
            seen = set()
            for phrase in phrases:
                check_text(phrase, key + '/' + lang)
                q = norm(phrase)
                compact = q.replace(' ', '')
                if (len(q) < 3 or q in seen or used.get(q, key) != key or
                        protected.get(compact, key) != key or
                        re.search(r'(?:^| )(?:eh|ен|ех) *\d+(?: |$)', q) or q.isdigit()):
                    raise ValueError('Ambiguous query: ' + key + '/' + phrase)
                seen.add(q)
                used[q] = key
    return profiles


def check_assets(root, lock):
    for path, target in lock['assets'].items():
        if hashlib.sha256((root / path).read_bytes()).hexdigest() != target:
            raise ValueError('Protected asset changed: ' + path)
