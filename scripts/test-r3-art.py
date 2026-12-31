#!/usr/bin/env python3
"""Regression tests for the offline R3 guard. All policy edits are in memory."""
import argparse
from copy import deepcopy
import importlib.util
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("r3_art", Path(__file__).with_name("check-r3-art.py"))
art = importlib.util.module_from_spec(spec)
spec.loader.exec_module(art)
ROOT = art.PROJECT


class R3ArtTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original = art.read(art.PROJECT / "r3-art-policy.json")

    def setUp(self):
        self.policy = deepcopy(self.original)
        self.key = art.FIRST_BATCH[0]
        self.card = self.policy["cards"][self.key]
        self.card.update(status="review", approval=None)
        self.paths = sorted(self.card["files"])
        self.full = art.ART + self.key + ".webp"

    def fails(self, text, preview=True):
        with self.assertRaisesRegex(ValueError, text):
            art.check(ROOT, self.policy, preview)

    def test_current_site_passes_preview(self):
        self.assertIn("PASS R3 preview", art.check(ROOT, self.original, True))

    def test_review_blocks_release_by_default(self):
        self.fails("release blocked", preview=False)

    def test_missing_or_stale_approval(self):
        self.card["status"] = "approved"
        for value in (None, {}, {"record": "", "fingerprint": self.card["fingerprint"]},
                      {"record": "old test record", "fingerprint": "0" * 64}):
            with self.subTest(value=value):
                self.card["approval"] = value
                self.fails("missing or stale approval")

    def test_unknown_status_is_not_approval(self):
        self.card["status"] = "skip"
        self.fails("missing or stale approval")

    def test_stale_release_after_art_change(self):
        self.card.update(status="approved", approval={"record": "in-memory fixture",
                         "fingerprint": self.card["fingerprint"]})
        self.card["files"][self.full]["sha256"] = "a" * 64
        fields = {k: self.card[k] for k in ("eh", "files", "captionSHA256", "keywordsSHA256")}
        self.card["fingerprint"] = art.fingerprint(self.key, self.policy["pairs"][self.key], fields)
        with self.mock_asset(self.full, self.card["files"][self.full]):
            self.fails("missing or stale approval", preview=False)

    def test_release_path_with_synthetic_records_in_memory(self):
        for key in self.policy["pairs"]:
            row = self.policy["cards"][key]
            row.update(status="approved", approval={"record": "in-memory test fixture",
                       "fingerprint": row["fingerprint"]})
        self.assertIn("0 pending", art.check(ROOT, self.policy, False))

    def test_untracked_card(self):
        del self.policy["cards"][self.key]
        self.fails("untracked or missing card")

    def test_removed_pair(self):
        del self.policy["pairs"][self.key]
        self.fails("missing or extra reference pair")

    def test_swapped_pair(self):
        self.policy["pairs"][self.key] = self.policy["pairs"][art.FIRST_BATCH[1]]
        self.fails("contract")

    def test_self_reference(self):
        self.policy["pairs"][self.key] = self.key
        self.fails("reference must be an approved R3 card")

    def test_lost_visual_criteria(self):
        del self.policy["visualAcceptance"]
        self.fails("contract")

    def test_changed_standard(self):
        self.policy["standard"] = "R1"
        self.fails("contract")

    def test_changed_baseline_record(self):
        old = self.policy["pairs"][self.key]
        self.policy["cards"][old]["files"].clear()
        self.fails("contract")

    def test_legacy_denylist_cannot_shrink_or_change(self):
        self.policy["blockedLegacySHA256"].pop()
        self.fails("rejected legacy checksums missing")
        self.policy["blockedLegacySHA256"].append("a" * 64)
        self.fails("contract")

    def test_lost_language_hash(self):
        del self.card["captionSHA256"]["ro"]
        self.fails("stale or missing captionSHA256")

    def test_lost_evidence_of_size(self):
        self.card["files"].pop(self.paths[0])
        self.fails("stale or missing files")

    def test_missing_each_webp_on_disk(self):
        exists = Path.is_file
        for rel in self.paths:
            absent = ROOT.resolve() / rel
            with self.subTest(file=rel), patch.object(Path, "is_file", lambda p: p != absent and exists(p)):
                self.fails("missing artwork")

    @staticmethod
    def mock_asset(rel, new):
        inspect = art.inspect_file
        return patch.object(art, "inspect_file", lambda root, path: new if path == rel else inspect(root, path))

    def test_rejected_cover_even_if_manifest_rehashed(self):
        for i, path in enumerate(self.paths):
            row = self.card["files"][path]
            previous = row["sha256"]
            row["sha256"] = self.policy["blockedLegacySHA256"][i]
            with self.subTest(file=path), self.mock_asset(path, row):
                self.fails("blocked legacy artwork")
            row["sha256"] = previous

    def test_duplicate_cover_even_if_manifest_rehashed(self):
        old = self.policy["cards"][self.policy["pairs"][self.key]]["files"]
        row = self.card["files"][self.full]
        row["sha256"] = next(iter(old.values()))["sha256"]
        with self.mock_asset(self.full, row):
            self.fails("duplicate artwork")

    def test_bad_dimensions_even_if_manifest_updated(self):
        thumb = art.ART + f"thumbs/{self.key}-104.webp"
        row = self.card["files"][thumb]
        row["width"] = 103
        with self.mock_asset(thumb, row):
            self.fails("incorrect dimensions")

    def test_corrupted_webp_header(self):
        read = Path.read_bytes
        target = ROOT.resolve() / self.full
        with patch.object(Path, "read_bytes", lambda p: b"broken" if p == target else read(p)):
            self.fails("invalid WebP")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(add_help=False, allow_abbrev=False)
    parser.add_argument("--root", type=Path, default=ROOT)
    args, rest = parser.parse_known_args()
    ROOT = args.root
    unittest.main(argv=[sys.argv[0], *rest])
