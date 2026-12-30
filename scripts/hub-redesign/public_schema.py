"""Fail-closed EVECTUM public catalog v1 validator. Python 3.9+, standard library.

validate_catalog(decoded, registry=trusted_public_registry) returns a new tree.
The input catalog does not carry visibility. Validate publication authority
against a *separately trusted* Registry for releases. Never infer approval
from the presence of an EH identifier or a nonempty translation.
"""
import json
import re
import unicodedata
from pathlib import Path
from urllib.parse import urlsplit


SITE = "https://moldset-mmc.github.io/EVECTUM-Hub/"
LANGS = ("en", "ru", "ro")
SLUG = r"[a-z0-9]+(?:-[a-z0-9]+)*"


def _check(ok, path, reason):
    if not ok:
        raise ValueError(f"{path}: {reason}")


def _text(v, p):
    _check(type(v) is str and any(unicodedata.category(c)[0] not in "CZ" for c in v),
           p, "expected nonempty text")
    _check(not any(unicodedata.category(c) in ("Cc", "Cs") and c not in "\t\n\r"
                   for c in v), p, "invalid text character")
    return v


def _pattern(pattern):
    def check(v, p):
        _check(re.fullmatch(pattern, _text(v, p)), p, "invalid format")
        return v
    return check


def _integer(v, p):
    _check(type(v) is int and v >= 0, p, "expected non-negative integer")
    return v


def _one(*values):
    def check(v, p):
        _check(_text(v, p) in values, p, "unsupported value")
        return v
    return check


def _array(check, *, unique=False, empty=False):
    def array(v, p):
        _check(type(v) is list and (v or empty), p, "expected nonempty array")
        items = [check(x, f"{p}[{n}]") for n, x in enumerate(v)]
        if unique:
            _check(len(items) == len(set(items)), p, "duplicate entry")
        return items
    return array


def _object(fields, optional=None):
    """Copy only explicitly declared fields, preserving the original order."""
    allowed = {**fields, **(optional or {})}

    def obj(v, p):
        _check(type(v) is dict, p, "expected object")
        _check(v.keys() <= allowed.keys(), p, "unapproved field")
        missing = fields.keys() - v.keys()
        _check(not missing, p, "missing " + ", ".join(sorted(missing)))
        return {k: allowed[k](x, f"{p}.{k}") for k, x in v.items()}
    return obj


def _localized(check):
    return _object(dict.fromkeys(LANGS, check))


def _url(v, p):
    _text(v, p)
    _check(v.startswith("https://") and not re.search(r'[\s\\<>"\x00-\x1f]', v),
           p, "expected HTTPS URL")
    u = urlsplit(v)
    _check(u.hostname and "." in u.hostname and u.username is None and
           u.password is None and u.port in (None, 443) and
           re.fullmatch(r"[A-Za-z0-9.-]+", u.hostname),
           p, "invalid public host")
    return v


def _pages(v, p):
    pages = _localized(_url)(v, p)
    en = pages["en"]
    _check(en.startswith(SITE) and re.fullmatch(rf"(?:{SLUG}/)*", en[len(SITE):]),
           p, "guide is outside the public site")
    for lang in ("ru", "ro"):
        _check(pages[lang] == SITE + lang + "/" + en[len(SITE):],
               f"{p}.{lang}", "wrong locale or guide")
    return pages


_slug = _pattern(SLUG)
_eh = _pattern(r"EH-(?!000000)[0-9]{6}")
_hash = _pattern(r"[a-f0-9]{40}")
_words = _array(_text)
_ids = _array(_slug, unique=True)
_label = _localized(_text)
_lists = _localized(_words)
_asset = _pattern(re.escape(SITE) + r"assets/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.webp")
_image = _object(
    dict(url=_asset, thumbnail=_asset, caption=_label),
    dict(keywords=_lists, width=_integer, height=_integer),
)
_source = _object(
    dict(url=_url, kind=_one("github", "project-site", "video")),
    dict(documentation=_url, reference=_url),
)
_first_use = _object(dict(needs=_text, start=_text, ready=_text, steps=_words,
                          input=_text, expected=_text, help=_text))
_edition = _object(
    dict(version=_text, status=_one("stable", "testing"),
         languages=_array(_pattern(r"[a-z]{2,3}(?:-[A-Za-z0-9]+)*"), unique=True),
         title=_label, description=_label),
    dict(url=_url),
)
_score = _object(dict(skill=_slug, score=_integer, grade=_pattern("[A-F]")))
_static = _object(dict(matched=_integer, total=_integer, platforms=_words,
                       sourceFiles=_integer, nativeRegistration=_text,
                       liveBenchmark=_text, scores=_array(_score)))
_market = _object(
    dict(kind=_one("openai-marketplace"), publisher=_text, sourceCommit=_hash,
         manifestSha=_hash, priority=_pattern("P[0-9]"), reviewStatus=_text,
         licenseBasis=_text),
    dict(staticTests=_static),
)
_tool = _object(
    dict(id=_slug, catalogId=_eh, name=_text, aliases=_words, description=_label,
         how=_label, example=_label, advice=_label, tasks=_lists,
         categories=_ids, pages=_pages, source=_source, image=_image,
         firstUse=_localized(_first_use)),
    dict(license=_text, marketplace=_market, requirements=_lists,
         verification=_label, version=_text, editions=_array(_edition),
         reviewLabel=_label,
         status=_one("experimental", "documented", "evaluating", "product", "stable")),
)
_nav_fields = dict(name=_label, description=_label, pages=_pages)
_collection = dict(id=_slug, **_nav_fields)
# Some current sections intentionally have no tools yet. Their labels,
# translations and image references are still mandatory.
_section = _object(dict(**_collection, tools=_array(_slug, unique=True, empty=True)),
                   dict(imageFrom=_slug, image=_image))
_category = _object(dict(**_collection, image=_image, tools=_ids, sections=_array(_section)))
_legacy_section = _object(dict(**_collection, tools=_ids))
_legacy = _object(dict(**_collection, sections=_array(_legacy_section)))
_catalog = _object(dict(
    schemaVersion=_integer, title=_one("EVECTUM Hub"), site=_one(SITE),
    languages=_array(_one(*LANGS), unique=True), count=_integer, categoryCount=_integer,
    tools=_array(_tool), categories=_array(_category),
    navigation=_array(_object(_nav_fields)), legacyCollections=_array(_legacy),
))


def _index(rows, key, path):
    by_key = {row[key]: row for row in rows}
    _check(len(rows) == len(by_key), path, f"duplicate {key}")
    return by_key


def _check_registry(tools, registry):
    """Read an independent allowlist, never serialize any of its attributes."""
    _check(type(registry) is dict and registry.get("schema") == "evectum-registry-v1"
           and registry.get("scope") == "public", "registry", "public registry required")
    records = registry.get("tools")
    _check(type(records) is list and records, "registry", "missing tools")
    for i, r in enumerate(records):
        path = f"registry.tools[{i}]"
        _check(type(r) is dict and r.get("visibility") == "public", path, "nonpublic record")
        _eh(r.get("eh"), f"{path}.eh")
    ref = _index(records, "eh", "registry.tools")
    _check(tools.keys() == ref.keys(), "registry.tools", "public EH set differs")
    for eh, a in tools.items():
        r = ref[eh]
        for field, value in (("name", a["name"]), ("guide", a["pages"]),
                             ("source", a["source"]["url"]), ("description", a["description"]),
                             ("example", a["example"])):
            _check(r.get(field) == value, f"{eh}.{field}", "does not match public registry")
        _check(set(_ids(r.get("categories"), f"{eh}.categories")) == set(a["categories"]),
               f"{eh}.categories", "does not match public registry")


def validate_catalog(c, *, registry=None):
    """Return a fresh public v1 catalog or raise ValueError before asset access."""
    clean = _catalog(c, "catalog")
    _check(clean["schemaVersion"] == 1, "schemaVersion", "unsupported version")
    _check(set(clean["languages"]) == set(LANGS), "languages", "expected en, ro and ru")
    tools = _index(clean["tools"], "id", "tools")
    by_eh = _index(clean["tools"], "catalogId", "tools")
    categories = _index(clean["categories"], "id", "categories")
    _check(clean["count"] == len(tools), "count", "tool count mismatch")
    _check(clean["categoryCount"] == len(categories), "categoryCount", "category count mismatch")
    _check(not tools.keys() & categories.keys(), "catalog", "shared tool and category asset id")
    page_set = set()
    for slug, row in tools.items():
        page = row["pages"]["en"]
        _check(page not in page_set and page.startswith((SITE+"collections/", SITE+"products/")),
               slug, "duplicate or invalid public tool route")
        page_set.add(page)
        _check(set(row["categories"]) <= categories.keys(), slug, "unknown category")
        for lang in LANGS:
            _check(len(row["firstUse"][lang]["steps"]) == 3, f"{slug}.firstUse.{lang}.steps",
                   "expected three steps")
        stats = row.get("marketplace", {}).get("staticTests")
        if stats:
            _check(stats["matched"] <= stats["total"] and
                   all(r["score"] <= 100 for r in stats["scores"]), slug, "invalid static test result")
    for key, base in (("categories", "topics"), ("legacyCollections", "collections")):
        for slug, group in _index(clean[key], "id", key).items():
            prefix = SITE + base + "/" + slug + "/"
            _check(group["pages"]["en"] == prefix, f"{key}.{slug}", "wrong collection route")
            if key == "categories":
                expected = {tid for tid, t in tools.items() if slug in t["categories"]}
                _check(set(group["tools"]) == expected, f"{key}.{slug}", "membership mismatch")
            for sid, section in _index(group["sections"], "id", f"{key}.{slug}").items():
                path = f"{key}.{slug}.{sid}"
                _check(section["pages"]["en"] == prefix + sid + "/", path, "wrong section route")
                _check(set(section["tools"]) <= tools.keys(), path, "unknown tool in section")
                if key == "categories":
                    _check(set(section["tools"]) <= expected, path, "tool outside category")
                    _check(("image" in section) != ("imageFrom" in section), path, "image choice required")
                    _check(section.get("imageFrom", slug) in categories, path, "invalid image reference")
                else:
                    _check(all(tools[x]["pages"]["en"].startswith(section["pages"]["en"])
                               for x in section["tools"]), path, "wrong guide in legacy section")
    if registry is not None:
        _check_registry(by_eh, registry)
    return clean


def _unique_keys(pairs):
    d = dict(pairs)
    _check(len(d) == len(pairs), "JSON", "duplicate object key")
    return d


def load_catalog(path, *, registry=None):
    """Reject duplicate JSON keys before decoding loses that information."""
    return validate_catalog(json.loads(Path(path).read_text(encoding="utf-8"),
                                       object_pairs_hook=_unique_keys), registry=registry)
