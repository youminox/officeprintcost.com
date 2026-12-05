import asyncio
import json
import sys
from pathlib import Path

ROOT = Path("/Users/charlie/Documents/Google Antigravity/officeprintcost.com")
SCRIPTS_DIR = ROOT / "scripts"
DATA_DIR = ROOT / "src" / "data"
ARTICLES_DIR = ROOT / "src" / "content" / "articles"
BATCHES_DIR = SCRIPTS_DIR / ".batches"

if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from validate_article import validate_one  # noqa: E402

ARTICLES_DIR.mkdir(parents=True, exist_ok=True)
BATCHES_DIR.mkdir(parents=True, exist_ok=True)

keyword_map = json.loads((DATA_DIR / "keyword_map.json").read_text())
printers_by_slug = {p["slug"]: p for p in json.loads((DATA_DIR / "printers.json").read_text())}
products_list = json.loads((DATA_DIR / "amazon-products.json").read_text())
products_by_id = {p["id"]: p for p in products_list}
pricing = json.loads((DATA_DIR / "pricing.json").read_text())
categories_by_slug = {c["slug"]: c for c in json.loads((DATA_DIR / "categories.json").read_text())}
all_valid_paths = {e["path"] for e in keyword_map} | {
    "/printer-cost-per-page-calculator/",
    "/laser-vs-ink-tank-tco-calculator/",
    "/printer-break-even-volume-calculator/",
}

WAVE_SIZE = int(args.get("wave_size", 12))
PILLAR_BATCH_SIZE = int(args.get("pillar_batch_size", 3))
ARTICLE_BATCH_SIZE = int(args.get("article_batch_size", 8))
MAX_BATCHES = int(args.get("max_batches", 40))
# CRITICAL: Always default to "pro" (Gemini Carbon) per project requirement
MODEL_NAME = str(args.get("model", "pro"))
START_WAVE = int(args.get("start_wave", 0))
TYPE_NAME = str(args.get("type_name", "opc-article-author"))


def compact_pricing_summary() -> dict:
    return {
        "currency": pricing["currency"],
        "horizonMonths": pricing["horizonMonths"],
        "paperOptions": pricing["paperOptions"],
        "coverageMultipliers": pricing["coverageMultipliers"],
        "inkTankIdleOverhead": pricing["inkTankIdleOverhead"],
        "duplexPaperSavingsFactor": pricing["duplexPaperSavingsFactor"],
    }


def enrich_entry(entry: dict) -> dict:
    cat = categories_by_slug.get(entry["pillar"], {})
    printer = printers_by_slug.get(entry["printerSlug"]) if entry.get("printerSlug") else None
    needed_prods = 4 if entry.get("isTransactional") else 2
    prod_ids = [pid for pid in entry.get("suggestedProductIds", []) if pid in products_by_id]
    if len(prod_ids) < needed_prods:
        for p in products_list:
            if p["id"] not in prod_ids:
                prod_ids.append(p["id"])
            if len(prod_ids) >= needed_prods:
                break
    prods = [products_by_id[pid] for pid in prod_ids[:6]]
    related = [r for r in entry.get("relatedPaths", []) if r in all_valid_paths]
    for fallback in (
        "/printer-cost-per-page-calculator/",
        "/laser-vs-ink-tank-tco-calculator/",
        "/printer-break-even-volume-calculator/",
        f"/{entry['pillar']}/",
    ):
        if len(related) >= 4:
            break
        if fallback in all_valid_paths and fallback != entry["path"] and fallback not in related:
            related.append(fallback)
    return {
        "slug": entry["slug"],
        "pillar": entry["pillar"],
        "pillarName": cat.get("name", entry["pillar"]),
        "path": entry["path"],
        "isPillar": bool(entry.get("isPillar", False)),
        "isTransactional": bool(entry.get("isTransactional", False)),
        "primaryKeyword": entry["primaryKeyword"],
        "intent": entry["intent"],
        "targetTitle": entry["targetTitle"],
        "angleBrief": entry["angleBrief"],
        "printer": printer,
        "recommendedProductIds": [p["id"] for p in prods],
        "products": [
            {
                "id": p["id"],
                "title": p["title"],
                "brand": p["brand"],
                "category": p["category"],
                "subtitle": p["subtitle"],
                "specs": p["specs"],
            }
            for p in prods
        ],
        "relatedPaths": related[:5],
    }


def pending_entries() -> list[dict]:
    pending = []
    for e in keyword_map:
        slug = e["slug"]
        f = ARTICLES_DIR / f"{slug}.json"
        if f.exists():
            errs = validate_one(slug)
            if not errs:
                continue
        pending.append(e)
    return pending


def build_batches(entries: list[dict]) -> list[list[dict]]:
    pillars = [e for e in entries if e.get("isPillar")]
    regulars = [e for e in entries if not e.get("isPillar")]
    batches: list[list[dict]] = []

    for i in range(0, len(pillars), PILLAR_BATCH_SIZE):
        batches.append(pillars[i : i + PILLAR_BATCH_SIZE])

    by_pillar: dict[str, list[dict]] = {}
    for e in regulars:
        by_pillar.setdefault(e["pillar"], []).append(e)

    for _, group in by_pillar.items():
        for i in range(0, len(group), ARTICLE_BATCH_SIZE):
            batches.append(group[i : i + ARTICLE_BATCH_SIZE])

    return batches


def build_prompt(batch_file: Path, slugs: list[str], batch_idx: int) -> str:
    slug_list = " ".join(slugs)
    return f"""You are a senior US small-office print-cost & procurement analyst authoring original, practical, math-grounded articles in American English (en-US, USD $, US Letter 8.5x11, Legal 8.5x14, Ledger 11x17, ISO/IEC 19752 / 19798 / 24711 page yields) for officeprintcost.com—serving US small offices (1-50 staff) comparing laser vs. ink tank 3-year Total Cost of Ownership (TCO) and break-even page volume.

TASK:
1. Read the batch specification file `{batch_file}` in full using `read_file`. It defines {len(slugs)} articles to write (`{", ".join(slugs)}`) plus shared `pricing` benchmarks, optional `printer` data, and exact `products` metadata.
2. For EVERY item in `items`, author an original, deeply helpful JSON article file saved directly to:
   `/Users/charlie/Documents/Google Antigravity/officeprintcost.com/src/content/articles/<slug>.json`
   using `write_file` (batch parallel `write_file` calls in the same turn!).
   STRICTLY FORBIDDEN: Do NOT write or run Python scripts to template or generate article text! You must author every word of prose, every table, every FAQ, and every image prompt directly in your `write_file` payloads.

EXACT REQUIRED JSON SCHEMA PER ARTICLE:
{{
  "slug": "<exact slug from spec>",
  "pillar": "<exact pillar from spec>",
  "path": "<exact path from spec>",
  "isPillar": <exact boolean from spec>,
  "isTransactional": <exact boolean from spec>,
  "primaryKeyword": "<exact primaryKeyword from spec>",
  "title": "<compelling US English H1 matching primaryKeyword and angleBrief>",
  "seoTitle": "<globally unique <= 72 chars; keep the unique printer/toner/volume/industry modifier upfront>",
  "metaDescription": "<globally unique 115-158 chars with the unique subject upfront + CPP/3-yr TCO benchmark + calculator CTA>",
  "excerpt": "<2 crisp sentences summarizing what a US small office manager learns>",
  "quickAnswer": "<2-3 direct sentences answering the query with concrete cents/page, 3-year TCO $, or break-even page count aligned to pricing.json / printer>",
  "readingMinutes": <integer 6 to 11>,
  "datePublished": "2026-12-02",
  "dateModified": "2026-12-02",
  "image": {{
    "prompt": "<at least 85 chars; unique photorealistic US small-office printing / laser or ink tank printer / toner / ink bottle / paper ream scene specific to THIS article topic, camera angle, natural lighting, ZERO text/words/logos/watermarks>",
    "alt": "<at least 25 chars descriptive accessibility alt text>"
  }},
  "blocks": [
    {{ "type": "h2", "text": "..." }},
    {{ "type": "p", "text": "..." }},
    {{ "type": "table", "caption": "...", "headers": ["...", "..."], "rows": [["...", "..."], ...] }},
    {{ "type": "ul", "items": ["...", "..."] }},
    {{ "type": "callout", "variant": "benchmark|warning|compliance|tip", "title": "...", "text": "..." }},
    {{ "type": "steps", "items": [{{ "name": "...", "text": "..." }}] }},
    {{ "type": "cta", "text": "..." }}
  ],
  "faqs": [
    {{ "q": "...", "a": "..." }}
  ],
  "amazonProductIds": ["<exact ids from item.products, >=4 if isTransactional else >=2>"],
  "related": ["<exact paths from item.relatedPaths, >=3>"]
}}

STRICT QUALITY & VALIDATION RULES:
- Word count across quickAnswer + excerpt + blocks + faqs MUST be:
  - >= 1320 words if `isPillar` is true (safety margin above 1200 minimum)
  - >= 1000 words if `isPillar` is false (safety margin above 900 minimum)
- `blocks` MUST include at least 5 `"h2"` headings, at least 1 `"table"` (with accurate 3-year TCO / CPP / break-even math accounting for upfront hardware, starter inbox yield, OEM vs compatible supplies, drum/waste box amortization, and 5%/10%/20% coverage—or verified technical hardware/cartridge specs for transactional guides), at least 1 `"callout"`, at least 1 `"ul"` or `"ol"` or `"steps"`, and 1 `"cta"` inviting readers to run their exact monthly B&W and color pages in the 3-Year TCO Calculator or Break-Even Solver.
- `faqs` MUST contain 4 substantial Q&As grounded in US small-office printing economics (break-even page thresholds, starter cartridge traps, separate DR830/DR229CL drum units, EcoTank/MegaTank idle head-cleaning purges, Magnuson-Moss Act third-party toner rules, 20 lb vs 24 lb duplex paper).
- AMAZON COMPLIANCE: NEVER include star ratings (`4.8/5`, `★★★★★`), review counts, `"#1 best seller"` claims, or fixed Amazon dollar prices for any Amazon product! Describe hardware/supplies by verified specs (ISO page yield, ppm speed, supply SKU code, duplex, tray capacity).
- ZERO generic fluff ("In today's fast-paced digital world...", "Printing is important for businesses..."). Write like a sharp US office print-procurement CFO/analyst.

VERIFICATION (MANDATORY BEFORE FINISHING):
3. After writing all files in this batch, run via `run_command`:
   `cd "/Users/charlie/Documents/Google Antigravity/officeprintcost.com" && python3 scripts/validate_article.py {slug_list}`
4. If ANY slug reports an error, immediately fix that JSON file and re-run `validate_article.py` until it exits 0!
5. Call your `finish` tool with a concise string listing the validated slugs for batch {batch_idx}.
"""


phase("Inventory pending articles")
todo = pending_entries()
batches = build_batches(todo)
batches_to_run = batches[:MAX_BATCHES]
print(f"Pending articles: {len(todo)} | Total batches needed: {len(batches)} | Running now: {len(batches_to_run)} (wave_size={WAVE_SIZE}, model={MODEL_NAME})")

if not batches_to_run:
    print("NOTHING PENDING: all articles already validated.")
else:
    shared_pricing = compact_pricing_summary()
    prepared = []
    for idx, batch in enumerate(batches_to_run):
        b_id = START_WAVE * 1000 + idx
        b_file = BATCHES_DIR / f"batch_{b_id:04d}.json"
        enriched = [enrich_entry(e) for e in batch]
        payload = {
            "batchId": b_id,
            "pricing": shared_pricing,
            "items": enriched,
        }
        b_file.write_text(json.dumps(payload, indent=2))
        prepared.append((b_id, b_file, enriched))

    results_summary = []
    for w_start in range(0, len(prepared), WAVE_SIZE):
        wave_num = START_WAVE + (w_start // WAVE_SIZE) + 1
        wave_items = prepared[w_start : w_start + WAVE_SIZE]
        phase(f"Authoring wave {wave_num} ({len(wave_items)} parallel Gemini Carbon agents)")

        async def run_one(item):
            b_id, b_file, enriched_items = item
            all_slugs = [it["slug"] for it in enriched_items]
            await asyncio.sleep((b_id % WAVE_SIZE) * 1.1)
            last_err = None
            note = ""

            for attempt in range(3):
                rem_items = [it for it in enriched_items if validate_one(it["slug"])]
                if not rem_items:
                    break
                if len(rem_items) != len(enriched_items):
                    b_file.write_text(
                        json.dumps(
                            {
                                "batchId": b_id,
                                "pricing": shared_pricing,
                                "items": rem_items,
                            },
                            indent=2,
                        )
                    )
                rem_slugs = [it["slug"] for it in rem_items]
                try:
                    prompt = build_prompt(b_file, rem_slugs, b_id)
                    out = await agent(
                        prompt,
                        schema={"type": "string"},
                        role=f"Gemini Carbon Author B{b_id:04d}",
                        type_name=TYPE_NAME,
                        workspace="inherit",
                        model=MODEL_NAME,
                    )
                    note = str(out)[:240]
                    last_err = None
                    if not [s for s in all_slugs if validate_one(s)]:
                        break
                except Exception as exc:
                    last_err = str(exc)
                    await asyncio.sleep(10 * (attempt + 1) + (b_id % 7) * 1.5)

            failed = []
            for s in all_slugs:
                errs = validate_one(s)
                if errs:
                    failed.append((s, errs))
            return {
                "batch": b_id,
                "ok": len(all_slugs) - len(failed),
                "failed": failed,
                "error": last_err if failed else None,
                "note": note,
            }

        wave_res = await parallel(wave_items, run_one)
        results_summary.extend(wave_res)
        ok_cnt = sum(r["ok"] for r in wave_res)
        tot_cnt = sum(r["ok"] + len(r["failed"]) for r in wave_res)
        err_cnt = sum(1 for r in wave_res if r["error"])
        print(f"Wave {wave_num} complete: {ok_cnt}/{tot_cnt} articles valid | agent exceptions: {err_cnt}")
        for r in wave_res:
            if r["error"] or r["failed"]:
                print(f"  Batch {r['batch']}: err={r['error']} failed={[(s, e[:2]) for s, e in r['failed'][:3]]}")
        if ok_cnt == 0 and err_cnt == len(wave_items):
            print("Full wave hit quota/transport error; stopping early so progress is saved cleanly.")
            break

    total_ok = sum(r["ok"] for r in results_summary)
    total_fail = sum(len(r["failed"]) for r in results_summary)
    print(f"WORKFLOW DONE: {total_ok} newly validated articles, {total_fail} remaining/failed in this run.")
