#!/usr/bin/env python3
"""Builds public/search-index.json from all authored articles."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART_DIR = ROOT / "src/content/articles"
DATA_DIR = ROOT / "src/data"
OUT = ROOT / "public/search-index.json"

CATEGORIES = {c["slug"]: c["name"] for c in json.loads((DATA_DIR / "categories.json").read_text())}
KM = json.loads((DATA_DIR / "keyword_map.json").read_text())
ORDER = {e["path"]: i for i, e in enumerate(KM)}

items = []
for f in sorted(ART_DIR.glob("*.json")):
    a = json.loads(f.read_text())
    items.append({
        "t": a["title"],
        "p": a["path"],
        "c": CATEGORIES.get(a["pillar"], a["pillar"]),
        "tr": bool(a.get("isTransactional")),
    })

items.sort(key=lambda x: ORDER.get(x["p"], 99999))
OUT.write_text(json.dumps(items, separators=(",", ":")))
print(f"Wrote {len(items)} entries to {OUT} ({OUT.stat().st_size:,} bytes)")
