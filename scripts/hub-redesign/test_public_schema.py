"""Regression tests for the public catalog build. Uses no network or private data."""
import copy
import json
import tempfile
import unittest
from pathlib import Path

from public_schema import SITE, load_catalog, validate_catalog


HERE = Path(__file__).resolve().parent
SOURCE = next(p for p in (HERE / "catalog.json", HERE.parent / "catalog.json", HERE.parents[1] / "catalog-index.json")
              if p.is_file())


def synthetic_registry(catalog):
    # Fresh, public, test-only reference created BEFORE any mutations.
    return {
        "schema": "evectum-registry-v1",
        "scope": "public",
        "tools": [dict(eh=t["catalogId"], visibility="public", name=t["name"],
                       guide=t["pages"], source=t["source"]["url"],
                       description=t["description"], example=t["example"],
                       categories=t["categories"]) for t in catalog["tools"]]
    }


def add_synthetic_tool(c):
    """Add a complete public fixture, with both directions of membership."""
    item = copy.deepcopy(c["tools"][0])
    item.pop("editions", None)
    item["id"] = "fixture-synthetic-only"
    item["name"] = "Temporary fixture"
    item["aliases"] = [item["name"]]
    used = {row["catalogId"] for row in c["tools"]}
    item["catalogId"] = next(f"EH-{n:06d}" for n in range(999999, 0, -1)
                             if f"EH-{n:06d}" not in used)
    item["pages"] = {lang: SITE + ("" if lang == "en" else lang + "/")
                     + "products/fixture-synthetic-only/" for lang in c["languages"]}
    c["tools"].append(item)
    c["count"] += 1
    for category in c["categories"]:
        if category["id"] in item["categories"]:
            category["tools"].append(item["id"])
    return item


class PublicSchemaTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original = json.loads(SOURCE.read_text(encoding="utf-8"))
        cls.reference = synthetic_registry(cls.original)

    def setUp(self):
        self.c = copy.deepcopy(self.original)
        self.a = self.c["tools"][0]
        self.b = self.c["tools"][1]

    def invalid(self):
        with self.assertRaises(ValueError):
            validate_catalog(self.c)

    def test_exact_deep_copy_and_original_not_modified(self):
        data = validate_catalog(self.c, registry=self.reference)
        self.assertEqual(data, self.original)
        self.assertEqual(json.dumps(data), json.dumps(self.original))
        data["tools"][0]["firstUse"]["ru"]["steps"][0] = "edited copy"
        self.assertEqual(self.c, self.original)
        self.assertEqual(load_catalog(SOURCE, registry=self.reference), self.original)

    def test_future_tool_no_count_constant(self):
        tool = add_synthetic_tool(self.c)
        result = validate_catalog(self.c, registry=synthetic_registry(self.c))
        self.assertEqual(result["count"], self.original["count"] + 1)
        self.assertEqual(result["tools"][-1], tool)

    def test_private_record_rejected_even_if_full(self):
        add_synthetic_tool(self.c)["visibility"] = "private"
        self.invalid()

    def test_unlisted_record_without_visibility_rejected_at_release(self):
        add_synthetic_tool(self.c)
        with self.assertRaisesRegex(ValueError, "public EH set"):
            validate_catalog(self.c, registry=self.reference)

    def test_private_marker_in_status(self):
        self.a["status"] = "private"
        self.invalid()

    def test_wrong_registry_scope(self):
        with self.assertRaisesRegex(ValueError, "public registry"):
            validate_catalog(self.c, registry={**self.reference, "scope": "private"})

    def test_private_visibility_of_known_id(self):
        r = copy.deepcopy(self.reference)
        r["tools"][0]["visibility"] = "private"
        with self.assertRaisesRegex(ValueError, "nonpublic"):
            validate_catalog(self.c, registry=r)

    def test_public_membership_not_enough_to_swap_purpose(self):
        self.a["description"] = self.b["description"]
        with self.assertRaisesRegex(ValueError, "description"):
            validate_catalog(self.c, registry=self.reference)

    def test_duplicate_registry_entry(self):
        r = copy.deepcopy(self.reference)
        r["tools"].append(copy.deepcopy(r["tools"][0]))
        with self.assertRaisesRegex(ValueError, "duplicate"):
            validate_catalog(self.c, registry=r)

    def test_duplicate_json_key(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "duplicate.json"
            s = json.dumps(self.original)
            p.write_text('{"title": "injected", ' + s[1:], encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "duplicate object key"):
                load_catalog(p)

    def test_unapproved_fields_at_all_schema_levels(self):
        # Exercise every distinct object shape, including optional nested variants.
        seen = set()
        def visit(item):
            if isinstance(item, list):
                for sub in item:
                    visit(sub)
            elif isinstance(item, dict):
                shape = tuple(sorted(item))
                if shape not in seen:
                    seen.add(shape)
                    with self.subTest(shape=shape):
                        item["unlistedField"] = "synthetic only"
                        try:
                            self.invalid()
                        finally:
                            del item["unlistedField"]
                for sub in item.values():
                    visit(sub)
        visit(self.c)

    def test_no_test_status_in_public_record(self):
        self.a["testStatus"] = "synthetic only"
        self.invalid()

    def test_duplicate_eh(self):
        self.b["catalogId"] = self.a["catalogId"]
        self.invalid()

    def test_duplicate_slug(self):
        self.b["id"] = self.a["id"]
        self.invalid()

    def test_invalid_eh(self):
        for v in ("EH-000000", "EH-1", "EH-000001 ", "EH-００００１０", None):
            with self.subTest(v=v):
                self.a["catalogId"] = v
                self.invalid()

    def test_unsafe_slug(self):
        for v in ("../example", "test/example", "test\\example", "%2e%2e", "ab cd", '"x', "a..b"):
            with self.subTest(v=v):
                self.a["id"] = v
                self.invalid()

    def test_duplicate_page(self):
        self.b["pages"] = self.a["pages"]
        self.invalid()

    def test_crossed_locales(self):
        self.a["pages"]["ro"] = self.a["pages"]["ru"]
        self.invalid()

    def test_guide_not_on_public_host(self):
        self.a["pages"]["en"] = "https://example.org/collections/item/"
        self.invalid()

    def test_bad_image(self):
        self.a["image"]["url"] = SITE + "assets/../item.webp"
        self.invalid()

    def test_bad_source_link(self):
        for url in ("http://example.org", "javascript:void(0)", "https://a:b@example.org/",
                    "https://example.org/\nabc", "https://", "https://example.org\\a"):
            with self.subTest(url=url):
                self.a["source"]["url"] = url
                self.invalid()

    def test_counts_and_version(self):
        for field, value in (("schemaVersion", True), ("schemaVersion", 2),
                             ("count", 1.2), ("count", -1), ("categoryCount", 0)):
            with self.subTest(field=field):
                self.c[field] = value
                self.invalid()
                self.c[field] = self.original[field]

    def test_missing_localization(self):
        del self.a["description"]["ru"]
        self.invalid()

    def test_blank_localized_value(self):
        for v in ("", "  \t", " \u00a0", "\u200b", None, {}, []):
            with self.subTest(v=v):
                self.a["description"]["ru"] = v
                self.invalid()

    def test_empty_task_list(self):
        self.a["tasks"]["en"] = []
        self.invalid()

    def test_empty_task_content(self):
        self.a["tasks"]["en"] = ["   "]
        self.invalid()

    def test_first_use_empty_steps(self):
        self.a["firstUse"]["ro"]["steps"] = []
        self.invalid()

    def test_first_use_missing_step(self):
        self.a["firstUse"]["ru"]["steps"].pop()
        self.invalid()

    def test_first_use_blank_step(self):
        self.a["firstUse"]["en"]["steps"][1] = " "
        self.invalid()

    def test_edition_translation(self):
        next(t for t in self.c["tools"] if "editions" in t)["editions"][0]["title"]["en"] = ""
        self.invalid()

    def test_guide_image_translation(self):
        self.b["image"]["caption"]["ro"] = {}
        self.invalid()

    def test_missing_backlink(self):
        cat = next(c for c in self.c["categories"] if c["id"] == self.a["categories"][0])
        cat["tools"].remove(self.a["id"])
        self.invalid()

    def test_unassigned_category_tool(self):
        cat = next(c for c in self.c["categories"] if c["id"] not in self.a["categories"])
        cat["tools"].append(self.a["id"])
        self.invalid()

    def test_unassigned_section_tool(self):
        cat = next(c for c in self.c["categories"] if c["id"] not in self.a["categories"])
        cat["sections"][0]["tools"].append(self.a["id"])
        self.invalid()

    def test_unknown_category(self):
        self.a["categories"].append("no-such-category")
        self.invalid()

    def test_duplicate_section(self):
        rows = self.c["categories"][0]["sections"]
        rows.append(rows[0])
        self.invalid()

    def test_legacy_unlisted_item(self):
        self.c["legacyCollections"][0]["sections"][0]["tools"].append("missing-tool")
        self.invalid()

    def test_empty_collections_or_navigation(self):
        for k in ("legacyCollections", "categories", "tools", "navigation"):
            with self.subTest(field=k):
                self.c[k] = []
                self.invalid()
                self.c[k] = self.original[k]


if __name__ == "__main__":
    unittest.main()
