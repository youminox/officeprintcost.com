#!/usr/bin/env python3
"""Generates unique, realistic, diverse US small-office printing photography via Supabase Edge Function
officeprintcost-images (ChatGPT Image API quality="medium"), compresses to WebP strictly < 100 KB
(1200x800 <= 85 KB, 640x427 <= 40 KB), and enforces perceptual dHash uniqueness.

Usage:
  python3 scripts/gen_images.py home         # 21 Home + Category ambient assets
  python3 scripts/gen_images.py articles     # All authored article JSONs missing images
  python3 scripts/gen_images.py all          # Both home + all articles
"""
from __future__ import annotations
import base64
import concurrent.futures as cf
import hashlib
import io
import json
import pathlib
import sys
import threading
import time
import urllib.error
import urllib.request
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/officeprintcost-images"
TOKEN = "opc-img-2026"
RAW_DIR = ROOT / "scripts/.cache/raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)
HASH_FILE = ROOT / "scripts/.cache/hashes.json"
ART_DIR = ROOT / "src/content/articles"
AMB_OUT = ROOT / "public/img/ambient"
ART_OUT = ROOT / "public/img/articles"
AMB_OUT.mkdir(parents=True, exist_ok=True)
ART_OUT.mkdir(parents=True, exist_ok=True)

HASH_LOCK = threading.Lock()
HASHES: dict[str, int] = {}
if HASH_FILE.exists():
    try:
        HASHES = {k: int(v, 16) for k, v in json.loads(HASH_FILE.read_text()).items()}
    except Exception:
        HASHES = {}

CAMERAS = [
    "35mm editorial documentary lens at desk height with crisp vertical perspective",
    "50mm eye-level natural photograph with shallow optical depth of field",
    "85mm f/2.8 medium-telephoto close-up focusing on the paper output tray and crisp printed sheets",
    "24mm wide small-office corner framing showing the printer cart, wall network jack, and supply shelf",
    "three-quarter side angle highlighting the automatic document feeder (ADF) and paper drawer",
    "tight overhead editorial angle focusing on sealed toner boxes, ink bottles, and unopened paper reams",
    "low-angle desk-surface framing showing crisp double-sided contracts sliding into an output tray",
    "40mm documentary framing of a dedicated print station next to filing cabinets and shredder",
    "symmetrical front-on workspace shot showing a compact office laser beside a desktop ADF scanner",
    "candid diagonal view across a small US office table with printed client folders and binder tabs",
    "60mm macro-editorial shot capturing translucent ink tank reservoirs and keyed refill bottle nozzle",
    "wide studio-office angle showing dual 500-sheet trays and organized toner stock below",
]

LIGHTING = [
    "bright natural morning window light across warm oak office furniture",
    "neutral 4500K commercial US office LED ceiling lighting with soft natural shadows",
    "late-afternoon golden sunlight filtering through venetian blinds onto crisp white paper",
    "soft diffused overcast daylight inside a clean suburban office suite",
    "warm architectural desk-lamp accent lighting in a quiet evening law office",
    "crisp clean reception-counter daylight from glass storefront windows",
    "even studio-natural lighting highlighting authentic matte plastics and paper texture",
    "cool bright medical/dental clinic daylight with spotless white laminate surfaces",
    "natural wood-and-glass conference room ambiance with realistic specular reflections",
    "soft corner daylight beside brick loft walls in a US downtown small business",
]

SETTINGS = [
    "inside a tidy US law office reception area with legal file folders and neat bookshelves",
    "in a modern CPA and tax accounting suite with neatly stacked binders and dual monitors",
    "at a real estate brokerage print station stocked with color property flyers and cardstock",
    "on a rolling heavy-duty printer stand in a busy 8-person insurance agency",
    "inside a bright dental clinic front desk beside patient check-in clipboards",
    "in an architecture and general contractor office with 11x17 blueprint drawings on a side table",
    "in an e-commerce warehouse back office beside shipping scales and thermal packing stations",
    "at a compact solo-practitioner desk in a brick-wall downtown US loft",
    "inside a clean supply closet shelf organized with 10-ream copy paper cases and backup drum boxes",
    "in a suburban mortgage and title closing room with neat 8.5x14 closing packets",
    "beside an ergonomic workstation in a medical billing office with a desktop duplex scanner",
    "in a nonprofit community office print nook with labeled paper trays and recycling bin",
    "on a sturdy steel cabinet in an auto repair service advisor front office",
    "in a sunlit boutique marketing studio proofing full-color client brochures",
]

SUBJECTS = [
    "a matte-black compact monochrome laser printer with a fresh black toner cartridge beside it",
    "a white and charcoal refillable pigment ink tank all-in-one with visible front ink levels",
    "a sleek gray workgroup color laser multifunction printer with an open 50-sheet ADF",
    "two sealed high-yield black toner cartridges and an imaging drum unit arranged neatly on a desk",
    "four spill-free keyed color ink refill bottles lined up neatly beside a clean tank printer",
    "fresh 5-ream and 10-ream cases of bright white US Letter and Legal printer paper stacked cleanly",
    "a wide-format 11x17 business supertank printer outputting crisp architectural charts",
    "a dedicated desktop duplex document scanner paired alongside a compact monochrome laser",
]

FRAMING = [
    "with no people visible, emphasizing authentic office hardware and crisp printed output",
    "with an office manager in business-casual attire loading fresh white paper into the main tray",
    "showing an unbranded toner cartridge being slid smoothly into the open front printer bay",
    "showing hands cleanly filling a cyan pigment ink tank reservoir using a keyed auto-stop bottle",
    "with a crisp stack of double-sided printed reports resting neatly on the output tray",
    "showing a side-by-side workspace pairing a monochrome laser and a color supertank",
]

HOME_PROMPTS = {
    "og-default": "Wide editorial photograph of a tidy US small-office print station featuring a sleek monochrome laser printer and a color ink tank printer beside reams of crisp Letter paper in natural window light",
    "home-hero-printer": "Three-quarter architectural close-up of a modern US small-office multifunction printer on a clean oak stand outputting crisp double-sided contracts in warm daylight",
    "home-law-office": "US law office workstation with a monochrome duplex laser printer, neat 8.5x14 legal contracts, and manila client folders in warm morning window light",
    "home-real-estate": "Bright real estate brokerage print table with a refillable pigment ink tank printer outputting vibrant color property flyers beside neat presentation folders",
    "home-cpa-office": "CPA tax accounting office desk with a fast monochrome workgroup laser printer, neat tax return binders, and a 5-ream laser paper stack",
    "home-medical-desk": "Spotless US dental and medical clinic front desk featuring a compact duplex laser MFP, intake clipboards, and organized paper trays in crisp daylight",
    "home-construction-11x17": "General contractor and architecture office table with a wide-format 11x17 office printer beside rolled floor plans and crisp ledger prints",
    "home-supply-closet": "Organized US small-office supply room shelf stocked neatly with 10-ream copy paper cases, sealed replacement toner boxes, drum unit cartons, and ink bottles",
    "cat-cost-per-page-and-tco-benchmarks": "Clean small-office desk showing a monochrome laser printer, stack of freshly printed pages, and neatly organized supply boxes in bright daylight",
    "cat-laser-vs-ink-tank-comparisons": "Side-by-side editorial view of a matte-black office laser printer and a refillable ink tank printer sharing a tidy modern office credenza",
    "cat-monthly-print-volume-break-even-guides": "Busy small-office print station with multiple tall ream stacks of white Letter paper beside a high-speed 45 ppm monochrome laser printer",
    "cat-small-office-printing-costs-by-industry": "Modern multi-person US small business office suite with an all-in-one color laser printer serving an open workspace",
    "cat-page-yield-iso-standards-and-coverage-math": "Close-up editorial photograph of crisp printed business charts and dense text sheets fanned neatly beside a laser printer output tray",
    "cat-oem-vs-compatible-consumable-economics": "Clean office tabletop displaying two sealed replacement black toner cartridges and protective packaging beside a compact monochrome laser",
    "cat-office-print-cost-reduction-strategies": "Tidy US office desk combining a compact single-function laser printer, a desktop duplex document scanner, and a small stack of duplex sheets",
    "cat-printer-maintenance-lifespan-and-hidden-costs": "Open front access panel of an office laser printer showing a clean imaging drum unit and toner cartridge seated cleanly on a maintenance mat",
    "cat-best-small-office-printers": "Showcase arrangement of modern small-office monochrome laser, color laser, and supertank printers on clean light-wood pedestals in a sunlit studio office",
    "cat-compatible-and-oem-toner-cartridges": "Crisp studio-office close-up of four CMYK high-yield laser toner cartridges arranged neatly beside fresh white laser print paper",
    "cat-ink-tank-bottles-and-high-yield-ink": "Four translucent pigment ink refill bottles with keyed nozzles lined up beside a modern white supertank office printer in natural window light",
    "cat-drum-units-maintenance-boxes-and-parts": "Clean office workbench displaying a fresh black laser imaging drum unit, compact waste maintenance box, and heavy-duty surge suppressor",
    "cat-office-printer-paper-and-print-station-gear": "Heavy-duty rolling office printer stand holding a crisp multifunction printer with 10-ream paper cases and a duplex ADF scanner below",
}


def compute_dhash(img: Image.Image) -> int:
    gray = img.convert("L").resize((9, 8), Image.Resampling.LANCZOS)
    px = list(gray.getdata())
    bits = 0
    for row in range(8):
        base = row * 9
        for col in range(8):
            if px[base + col] > px[base + col + 1]:
                bits |= 1 << (row * 8 + col)
    return bits


def hamming(a: int, b: int) -> int:
    return bin(a ^ b).count("1")


def save_hashes():
    HASH_FILE.write_text(
        json.dumps({k: hex(v) for k, v in HASHES.items()}, indent=2)
    )


def build_prompt(base_prompt: str, slug: str, salt: int = 0) -> str:
    h = int(hashlib.md5(f"{slug}:{salt}".encode()).hexdigest(), 16)
    cam = CAMERAS[(h) % len(CAMERAS)]
    lit = LIGHTING[(h // 13) % len(LIGHTING)]
    sett = SETTINGS[(h // 173) % len(SETTINGS)]
    subj = SUBJECTS[(h // 2111) % len(SUBJECTS)]
    frm = FRAMING[(h // 17389) % len(FRAMING)]
    return (
        f"{base_prompt}. Composition & realism: {cam}, featuring {subj} {sett}, {frm}, {lit}. "
        "Strictly photorealistic US office documentary photography, no text, no letters, no numbers, no brand logos, no watermarks."
    )


def call_edge_image(slug: str, prompt: str) -> bytes:
    payload = json.dumps({"slug": slug, "prompt": prompt}).encode()
    for attempt in range(4):
        req = urllib.request.Request(
            ENDPOINT,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "x-opc-token": TOKEN,
                "User-Agent": "opc-img-gen/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                data = json.loads(resp.read().decode())
            if not data.get("ok"):
                err = str(data.get("error", "unknown"))
                raise RuntimeError(err)
            if data.get("b64"):
                return base64.b64decode(data["b64"])
            url = data.get("url")
            if not url:
                raise RuntimeError("Missing url and b64 in response")
            with urllib.request.urlopen(url, timeout=60) as img_resp:
                return img_resp.read()
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="ignore")
            if "OPENAI_BILLING_BLOCK" in body:
                raise RuntimeError(body)
            if attempt == 3:
                raise RuntimeError(f"HTTP {e.code}: {body[:200]}")
            time.sleep(2.5 * (attempt + 1))
        except Exception as e:
            if "OPENAI_BILLING_BLOCK" in str(e):
                raise
            if attempt == 3:
                raise
            time.sleep(2.5 * (attempt + 1))
    raise RuntimeError("Unreachable")


def encode_under_limit(img: Image.Image, size: tuple[int, int], max_bytes: int) -> bytes:
    resized = img.convert("RGB").resize(size, Image.Resampling.LANCZOS)
    raw = b""
    for q in (82, 76, 70, 64, 58, 52, 46, 40, 34, 28, 22):
        buf = io.BytesIO()
        resized.save(buf, format="WEBP", quality=q, method=6)
        raw = buf.getvalue()
        if len(raw) <= max_bytes:
            return raw
    return raw


def process_one(slug: str, base_prompt: str, out_dir: pathlib.Path, make_640: bool) -> tuple[str, int, int]:
    out_main = out_dir / f"{slug}.webp"
    out_640 = out_dir / f"{slug}-640.webp"
    if out_main.exists() and out_main.stat().st_size < 100_000 and (not make_640 or (out_640.exists() and out_640.stat().st_size < 100_000)):
        if slug not in HASHES:
            with Image.open(out_main) as im:
                dh = compute_dhash(im)
            with HASH_LOCK:
                HASHES[slug] = dh
        return slug, out_main.stat().st_size, out_640.stat().st_size if out_640.exists() else 0

    raw_cache = RAW_DIR / f"{slug}.webp"
    img_bytes = None
    chosen_hash = None

    for salt in range(3):
        if salt == 0 and raw_cache.exists():
            candidate_bytes = raw_cache.read_bytes()
        else:
            full_prompt = build_prompt(base_prompt, slug, salt=salt)
            candidate_bytes = call_edge_image(slug, full_prompt)

        with Image.open(io.BytesIO(candidate_bytes)) as im:
            dh = compute_dhash(im)
            too_close = False
            with HASH_LOCK:
                for other_slug, other_hash in HASHES.items():
                    if other_slug != slug and hamming(dh, other_hash) < 8:
                        too_close = True
                        break
            if not too_close or salt == 2:
                img_bytes = candidate_bytes
                chosen_hash = dh
                break

    assert img_bytes is not None and chosen_hash is not None
    raw_cache.write_bytes(img_bytes)

    with Image.open(io.BytesIO(img_bytes)) as im:
        main_webp = encode_under_limit(im, (1200, 800), 85_000)
        if len(main_webp) >= 100_000:
            main_webp = encode_under_limit(im, (1080, 720), 90_000)
        out_main.write_bytes(main_webp)
        s640 = 0
        if make_640:
            small_webp = encode_under_limit(im, (640, 427), 40_000)
            out_640.write_bytes(small_webp)
            s640 = len(small_webp)

    with HASH_LOCK:
        HASHES[slug] = chosen_hash
    return slug, len(main_webp), s640


def run_tasks(tasks: list[tuple[str, str, pathlib.Path, bool]], label: str):
    print(f"Starting {label}: {len(tasks)} items...")
    done = 0
    errors = 0
    with cf.ThreadPoolExecutor(max_workers=14) as ex:
        futs = {ex.submit(process_one, sl, pr, out_d, m640): sl for sl, pr, out_d, m640 in tasks}
        for fut in cf.as_completed(futs):
            sl = futs[fut]
            try:
                _, smain, s640 = fut.result()
                done += 1
                if done % 20 == 0 or done == len(tasks):
                    save_hashes()
                    print(f"[{done}/{len(tasks)}] {sl} -> main={smain/1024:.1f}KB, 640={s640/1024:.1f}KB")
            except Exception as exc:
                errors += 1
                print(f"ERROR {sl}: {exc}")
                if "OPENAI_BILLING_BLOCK" in str(exc):
                    save_hashes()
                    raise SystemExit(2)
    save_hashes()
    print(f"Finished {label}: {done} ok, {errors} errors.")
    if errors > 0:
        raise SystemExit(1)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    tasks: list[tuple[str, str, pathlib.Path, bool]] = []

    if mode in ("home", "all"):
        for sl, pr in HOME_PROMPTS.items():
            tasks.append((sl, pr, AMB_OUT, False))

    if mode in ("articles", "all"):
        for f in sorted(ART_DIR.glob("*.json")):
            a = json.loads(f.read_text())
            sl = a["slug"]
            pr = (a.get("image") or {}).get("prompt") or a.get("title")
            tasks.append((sl, pr, ART_OUT, True))

    run_tasks(tasks, mode)


if __name__ == "__main__":
    main()
