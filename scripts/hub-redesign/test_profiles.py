"""Exercise one temporary addition, including the real renderer and negative cases."""
import importlib.util
import json
import os
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

from profiles import load, validate, check_assets
from publish_site import build
from test_public_schema import add_synthetic_tool, synthetic_registry, HERE

ROOT = HERE.parents[1]


def expanded():
    cat = load(ROOT / 'catalog-index.json')
    profiles = load(HERE / 'stack-profiles.json')
    new = add_synthetic_tool(cat)
    new['name'] = 'SampleCrease'
    new['aliases'] = ['SampleCrease']
    new['tasks'] = dict(en=['Plan a paper fold sample'], ru=['Подготовить учебный бумажный сгиб'],
                        ro=['Pregătește o îndoitură de probă'])
    p = dict(role=dict(en='Layout', ru='Разметка', ro='Trasare'),
             why=dict(en='Mark the folds on a trial sheet.', ru='Разметить сгибы на пробном листе.',
                      ro='Marchează pliurile pe foaia de probă.'),
             queries=dict(en=['Trace trial folds in a paper template'],
                          ru=['Наметить сгибы на пробной выкройке'],
                          ro=['Trasează pliuri pe un tipar de probă']),
             partners=['product-design', 'impeccable'])
    for lang, queries in p['queries'].items():
        new['tasks'][lang].extend(queries)
    profiles[new['id']] = p
    return cat, profiles, new, p


def materialize(root):
    cat, profiles, new, p = expanded()
    reg = synthetic_registry(cat)
    accepted = load(ROOT / 'docs/registry/registry-index.json')
    reg['tools'] = accepted['tools'] + [dict(reg['tools'][-1], maturity=new.get('status', 'documented'))]
    shutil.copytree(ROOT / 'docs/assets', root / 'docs/assets')
    for path in ['scripts/hub-redesign/prompt.txt', 'scripts/hub-redesign/r3-lock.json',
                 'docs/about/index.html', 'docs/ru/about/index.html', 'docs/ro/about/index.html']:
        (root / path).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / path, root / path)
    for path, data in [('catalog-index.json', cat), ('docs/catalog-index.json', cat),
                       ('docs/registry/registry-index.json', reg),
                       ('scripts/hub-redesign/stack-profiles.json', profiles)]:
        (root / path).parent.mkdir(parents=True, exist_ok=True)
        (root / path).write_text(json.dumps(data, ensure_ascii=False), encoding='utf8')
    build(root)
    return cat, new


class Profiles(unittest.TestCase):
    def setUp(self):
        self.cat, self.profiles, self.new, self.p = expanded()
        self.lock = load(HERE / 'r3-lock.json')

    def invalid(self):
        with self.assertRaises(ValueError):
            validate(self.cat, self.profiles, self.lock)

    def test_no_new_profile(self):
        self.profiles.pop(self.new['id'])
        self.invalid()

    def test_extra_profile(self):
        self.profiles['unpublished'] = self.p
        self.invalid()

    def test_missing_translation(self):
        del self.p['role']['ro']
        self.invalid()

    def test_unexpected_field(self):
        self.p['extra'] = 'internal field'
        self.invalid()

    def test_blank_reason(self):
        self.p['why']['ru'] = '   '
        self.invalid()

    def test_empty_queries(self):
        self.p['queries']['en'] = []
        self.invalid()

    def test_conflicting_search(self):
        self.p['queries']['ro'] = ['Impeccable']
        self.invalid()

    def test_duplicate_search(self):
        self.p['queries']['ro'] *= 2
        self.invalid()

    def test_invalid_partners(self):
        for partners in ([], [self.new['id']], ['ghost-id'], ['voice', 'voice'], list(self.lock['legacy'])[:5]):
            with self.subTest(partners=partners):
                self.p['partners'] = partners
                self.invalid()

    def test_changed_prior_instruction(self):
        self.cat['tools'][0]['firstUse']['en']['steps'][0] = 'Changed step'
        self.invalid()

    def test_changed_prior_address(self):
        self.cat['tools'][0]['pages']['en'] += 'moved/'
        self.invalid()

    def test_removed_prior_card(self):
        self.cat['tools'].pop(0)
        self.invalid()

    def test_design_damage(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = 'docs/assets/hub-r2/style.css'
            dest = Path(tmp) / path
            dest.parent.mkdir(parents=True)
            dest.write_bytes((ROOT / path).read_bytes() + b'\n.go{height:31px}')
            with self.assertRaisesRegex(ValueError, 'style.css'):
                check_assets(Path(tmp), {'assets': {path: self.lock['assets'][path]}})

    def test_renderer_and_rollback(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            cat, new = materialize(root)
            build(root, check=True)
            app = root / 'docs/assets/hub-r2/catalog.js'
            data = json.loads(app.read_text(encoding='utf8').split('const data=', 1)[1].split(';\nfor(const entry', 1)[0])
            self.assertEqual(len(data['items']), cat['count'])
            self.assertEqual(data['items'][-1]['stackProfile'], self.p)
            app.write_bytes(b'outdated')
            with self.assertRaisesRegex(ValueError, 'Stale output'):
                build(root, check=True)
            shutil.copyfile(ROOT / 'docs/registry/registry-index.json', root / 'docs/registry/registry-index.json')
            with self.assertRaises(ValueError):
                build(root)
            self.assertEqual(app.read_bytes(), b'outdated')


if __name__ == '__main__':
    if sys.argv[1:] == ['--mobile']:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            materialize(root)
            os.chdir(root)
            spec = importlib.util.spec_from_file_location('flow', HERE / 'check-flows.py')
            flow = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(flow)
            flow.WIDTHS = ()  # Only the added profiles at 390px. Regular checks run separately.
            raise SystemExit(flow.main())
    unittest.main()
