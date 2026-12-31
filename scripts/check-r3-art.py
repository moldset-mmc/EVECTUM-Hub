#!/usr/bin/env python3
"""Offline R3 illustration manifest check. Requires Python 3.9+ only.

Preview accepts review status. For release, after the actual owner decision,
change the entry to approved and set approval to {"record": "<decision ID>",
"fingerprint": "<the reviewed entry fingerprint>"}. This checks the recorded
decision against the files, not its authenticity or permission to publish.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

PROJECT = Path(__file__).resolve().parents[1]
PREFIX = "https://moldset-mmc.github.io/EVECTUM-Hub/"
ART = "docs/assets/platinum/"
LANGS = ("ru", "ro", "en")
SIZES = ((1536, 1024), (768, 512), (104, 69), (156, 104))
NO_156 = {"voicebox", "openaeo", "awesome-rea", "talktofit"}
FIRST_BATCH = ("ga4-mcp", "telegram-drive", "inkworks", "cloudflare-audit", "fiora",
               "moneyprinterturbo", "weaponized-curiosity", "talkto", "elmo",
               "opencodereview", "shadcn-ui", "crawl4ai", "gemini-api-cli", "longbanana")
# Anchor the visual rules, rejected artwork, historical exceptions, original
# approved cards and first reference pairs independently of editable records.
CONTRACT_SHA256 = "ca43cca1afd5f732430b6c5476dd0810c3a77faec6966387d0a58583962dd998"


def require(ok, note):
    if not ok:
        raise ValueError(note)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def digest(value):
    return sha(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode())


def unique(items):
    result = {}
    for key, value in items:
        require(key not in result, f"duplicate key: {key}")
        result[key] = value
    return result


def read(path):
    return json.loads(path.read_bytes(), object_pairs_hook=unique)


def contract(policy, legacy):
    fixed = {k: v for k, v in policy.items() if k not in ("cards", "pairs")}
    fixed["cards"] = {k: policy["cards"][k] for k in legacy}
    fixed["pairs"] = {k: policy["pairs"][k] for k in FIRST_BATCH}
    return digest(fixed)


def inspect_file(root, rel):
    path = root / rel
    require(path.is_file(), f"missing artwork: {rel}")
    require(path.resolve() == path, f"artwork path is a symlink: {rel}")
    b = path.read_bytes()
    require(len(b) >= 30 and b[:4] == b"RIFF" and b[8:12] == b"WEBP"
            and int.from_bytes(b[4:8], "little") + 8 == len(b), f"invalid WebP: {rel}")
    # Static VP8/VP8L only. Reject animation and unsupported containers.
    n = int.from_bytes(b[16:20], "little")
    require(20 + n + (n % 2) == len(b), f"invalid WebP chunk length: {rel}")
    if b[12:16] == b"VP8 " and b[23:26] == b"\x9d\x01\x2a":
        w = int.from_bytes(b[26:28], "little") & 0x3fff
        h = int.from_bytes(b[28:30], "little") & 0x3fff
    elif b[12:16] == b"VP8L" and b[20] == 47:
        bits = int.from_bytes(b[21:25], "little")
        w, h = (bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1
    else:
        raise ValueError(f"unsupported or invalid WebP: {rel}")
    require(w and h, f"empty WebP: {rel}")
    return {"width": w, "height": h, "sha256": sha(b)}


def sources(root):
    tools = read(root / "catalog-index.json")["tools"]
    require(tools == read(root / "docs/catalog-index.json")["tools"], "public index differs")
    entries = unique((row["id"], row) for row in tools)
    unique((row["catalogId"], row["id"]) for row in tools)
    legacy = set(read(root / "scripts/hub-redesign/r3-lock.json")["legacy"])
    products = read(root / "scripts/platinum-data.json")["products"]
    visual = unique((p["id"], p["visual"]) for p in products)
    require(set(entries) == set(visual), "untracked card or missing product")
    return entries, legacy, visual, read(root / "scripts/discovery-terms.json"), read(root / "scripts/romanian-messages.json")


def observe(root, t, legacy, visual, terms, ro):
    key, image = t["id"], t["image"]
    require(re.fullmatch(r"[a-z0-9-]+", key), f"bad id: {key}")
    require(re.fullmatch(r"EH-[0-9]{6}", t["catalogId"]), f"bad EH: {key}")
    src = visual["src"]
    small = visual.get("small") or src
    for value, name in [(src, "url"), (small, "thumbnail")]:
        require(re.fullmatch(r"assets/platinum/[a-zA-Z0-9_-]+\.webp", value)
                and image[name] == PREFIX + value, f"incorrect artwork link: {key} {name}")
    paths = ["docs/" + src, "docs/" + small, ART + f"thumbs/{key}-104.webp"]
    if key not in NO_156:
        paths.append(ART + f"thumbs/{key}-156.webp")
    if key not in legacy:
        require(paths[:2] == [ART + key + ".webp", ART + key + "-768.webp"],
                f"expected full and 768 covers: {key}")
    files = {p: inspect_file(root, p) for p in dict.fromkeys(paths)}
    for i, p in enumerate(paths):
        dims = files[p]["width"], files[p]["height"]
        if i == 0:
            require(dims == (image["width"], image["height"]), f"index size mismatch: {key}")
        if key not in legacy:
            require(dims == SIZES[i], f"incorrect dimensions: {p}")
    captions = image["caption"]
    require(set(captions) == set(LANGS) and all(isinstance(s, str) and s.strip()
            for s in captions.values()), f"incomplete captions: {key}")
    require(terms["art"] == captions and terms.get("imageTerms") == image.get("keywords"),
            f"discovery terms differ: {key}")
    if key not in legacy:
        require(visual.get("alt") == captions and ro.get(captions["en"]) == captions["ro"],
                f"localized alt text differs: {key}")
        require(len(set(captions.values())) == len(LANGS), f"repeated language: {key}")
    return {"eh": t["catalogId"], "files": files,
            "captionSHA256": {lang: sha(captions[lang].encode()) for lang in LANGS},
            "keywordsSHA256": digest(image.get("keywords"))}


def fingerprint(key, reference, data):
    return digest({"id": key, "reference": reference, **data})


def check(root, policy, preview=False):
    root = root.resolve()
    entries, legacy, visual, terms, ro = sources(root)
    pairs, cards = policy["pairs"], policy["cards"]
    require(set(entries) == set(cards), "untracked or missing card: " + str(set(entries) ^ set(cards)))
    require(set(pairs) == set(entries) - legacy and set(FIRST_BATCH) <= set(pairs),
            "missing or extra reference pair")
    require(set(pairs.values()) <= legacy, "reference must be an approved R3 card")
    blocked = set(policy["blockedLegacySHA256"])
    require(len(blocked) == 56, "rejected legacy checksums missing")
    require(contract(policy, legacy) == CONTRACT_SHA256, "R3 contract or approved baseline changed")
    seen, pending = {}, []
    for key, t in entries.items():
        card = cards[key]
        current = observe(root, t, legacy, visual[key], terms[key], ro)
        for path, item in current["files"].items():
            h = item["sha256"]
            require(h not in blocked, f"blocked legacy artwork: {path}")
            require(h not in seen, f"duplicate artwork: {path} and {seen.get(h)}")
            seen[h] = path
        for field, expected in current.items():
            require(card.get(field) == expected, f"stale or missing {field}: {key}")
        fp = fingerprint(key, pairs.get(key), current)
        require(card["fingerprint"] == fp, f"fingerprint changed: {key}")
        status, approval = card["status"], card["approval"]
        if status == "review":
            require(approval is None and key not in legacy, f"invalid review state: {key}")
            pending.append(key)
        else:
            require(status == "approved" and isinstance(approval, dict)
                    and isinstance(approval.get("record"), str) and approval["record"].strip()
                    and approval.get("fingerprint") == fp, f"missing or stale approval: {key}")
    if pending and not preview:
        raise ValueError(f"release blocked: {len(pending)} awaiting owner approval: " + ", ".join(pending))
    return (f"PASS R3 {'preview' if preview else 'release records'}: {len(cards)} cards, "
            f"{len(seen)} WebP files, {len(cards)*3} captions, {len(pairs)} pairs, "
            f"{len(pending)} pending. No publication permission is implied.")


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--preview", action="store_true", help="allow pending owner review")
    parser.add_argument("--root", type=Path, default=PROJECT, help="check an external local site tree against this manifest")
    args = parser.parse_args()
    try:
        print(check(args.root, read(PROJECT / "r3-art-policy.json"), args.preview))
    except (ValueError, KeyError, TypeError, AttributeError, OSError) as exc:
        print(f"FAIL R3: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
