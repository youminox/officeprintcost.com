#!/usr/bin/env python3
"""Generates src/data/keyword_map.json with exactly 813 anti-cannibalized entries:
13 Pillar Hubs + 500 Informational SEO Articles + 300 Exclusive Transactional Amazon Pages."""
from __future__ import annotations
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "src/data"

CATEGORIES = json.loads((DATA / "categories.json").read_text())
PRINTERS = json.loads((DATA / "printers.json").read_text())
PRODUCTS = json.loads((DATA / "amazon-products.json").read_text())
PROD_IDS = {p["id"] for p in PRODUCTS}

MONO_LASERS = [p for p in PRINTERS if p["tech"] == "mono-laser"]
COLOR_LASERS = [p for p in PRINTERS if p["tech"] == "color-laser"]
INK_TANKS = [p for p in PRINTERS if p["tech"] == "ink-tank"]
INKJETS = [p for p in PRINTERS if p["tech"] == "cartridge-inkjet"]

entries = []
seen_slugs = set()
seen_keywords = set()
seen_titles = set()


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def pick_prods_for_printer(p: dict, extra: list[str] | None = None) -> list[str]:
    out = list(extra or [])
    code = p["consumableCode"].lower()
    slug = p["slug"].lower()
    for pr in PRODUCTS:
        hay = f"{pr['id']} {pr['title']} {pr['subtitle']}".lower()
        if p["model"].lower() in hay or code in hay or slug in hay:
            if pr["id"] not in out:
                out.append(pr["id"])
    if p["tech"] == "mono-laser":
        defaults = ["brother-hl-l2460dw-mono-laser", "brother-tn830xl-compatible-2pk", "brother-dr830-drum-unit", "hammermill-24lb-laser-case"]
    elif p["tech"] == "color-laser":
        defaults = ["brother-mfc-l3780cdw-color-laser", "brother-tn229xl-4pack-compat", "brother-dr229cl-drum-kit", "hammermill-24lb-laser-case"]
    elif p["tech"] == "ink-tank":
        defaults = ["epson-ecotank-pro-et-5850", "epson-542-oem-pigment", "canon-gi26-oem-pigment", "epson-t04d1-maintenance-box"]
    else:
        defaults = ["brother-mfc-j6955dw-11x17", "brother-lc406xl-4pack", "hammermill-20lb-copy-10ream-case", "epson-ecotank-et-4850"]
    for d in defaults:
        if d not in out:
            out.append(d)
    return out[:6]


def add_entry(
    slug: str,
    pillar: str,
    is_pillar: bool,
    is_transactional: bool,
    primary_kw: str,
    intent: str,
    title: str,
    angle: str,
    prod_ids: list[str],
    printer_slug: str | None = None,
):
    s = slugify(slug)
    kw = " ".join(primary_kw.lower().split())
    t = title.strip()
    if len(t) > 72:
        t = t[:71].rstrip(" -:|")
    assert s not in seen_slugs, f"Duplicate slug: {s}"
    assert kw not in seen_keywords, f"Duplicate primaryKeyword: {kw}"
    assert t.lower() not in seen_titles, f"Duplicate targetTitle: {t}"
    seen_slugs.add(s)
    seen_keywords.add(kw)
    seen_titles.add(t.lower())

    valid_prods = [pid for pid in prod_ids if pid in PROD_IDS]
    needed = 4 if is_transactional else 2
    for fb in [
        "brother-hl-l2460dw-mono-laser",
        "brother-tn830xl-compatible-2pk",
        "epson-ecotank-et-3850",
        "epson-502-oem-bottles",
        "canon-maxify-gx7021-megatank",
        "hammermill-20lb-copy-10ream-case",
    ]:
        if len(valid_prods) >= needed:
            break
        if fb not in valid_prods:
            valid_prods.append(fb)

    path = f"/{pillar}/" if is_pillar else f"/{pillar}/{s}/"
    entries.append({
        "slug": s,
        "pillar": pillar,
        "path": path,
        "isPillar": is_pillar,
        "isTransactional": is_transactional,
        "primaryKeyword": kw,
        "intent": intent,
        "targetTitle": t,
        "angleBrief": angle,
        "printerSlug": printer_slug,
        "suggestedProductIds": valid_prods[:6],
        "relatedPaths": [],
    })


# ==============================================================================
# 0. 13 PILLAR HUBS
# ==============================================================================
HUB_META = {
    "cost-per-page-and-tco-benchmarks": ("printer cost per page 3 year tco guide", "Printer Cost Per Page & 3-Year TCO Benchmarks (US Offices)", ["brother-hl-l2460dw-mono-laser", "epson-ecotank-pro-et-5850", "brother-tn830xl-compatible-2pk"]),
    "laser-vs-ink-tank-comparisons": ("laser vs ink tank printer 3 year cost", "Laser vs. Ink Tank Printers: 3-Year Small-Office TCO Guide", ["brother-mfc-l3780cdw-color-laser", "canon-maxify-gx7021-megatank", "epson-ecotank-pro-et-5850"]),
    "monthly-print-volume-break-even-guides": ("printer break even page volume guide", "Monthly Print Volume & Printer Break-Even Cost Guides", ["brother-hl-l5210dw-workgroup-laser", "hp-laserjet-pro-4001dw", "brother-tn880-compatible-2pk"]),
    "small-office-printing-costs-by-industry": ("small business printing cost by industry", "Small-Office Printing Costs by US Industry & Workflow", ["canon-imageclass-mf465dw", "brother-mfc-l3780cdw-color-laser", "hammermill-24lb-laser-case"]),
    "page-yield-iso-standards-and-coverage-math": ("iso page yield vs real coverage math", "Page Yield, ISO Standards & Coverage Math for US Offices", ["brother-tn830xl-oem", "epson-542-oem-pigment", "hammermill-20lb-copy-10ream-case"]),
    "oem-vs-compatible-consumable-economics": ("oem vs compatible toner ink cost savings", "OEM vs. Compatible Toner & Ink: 3-Year Office Economics", ["brother-tn830xl-compatible-2pk", "hp-148x-compatible-chip", "canon-067h-4pack-compat"]),
    "office-print-cost-reduction-strategies": ("how to reduce small office printing costs", "How to Cut Small-Office Printing Costs by 30%–55%", ["scansnap-ix1600-duplex-scanner", "printer-stand-rolling-cabinet", "hammermill-24lb-laser-case"]),
    "printer-maintenance-lifespan-and-hidden-costs": ("hidden printer maintenance costs drum fuser", "Printer Maintenance, Lifespan & Hidden 3-Year Costs", ["brother-dr830-drum-unit", "epson-t04d1-maintenance-box", "tripp-lite-surge-laser-safe"]),
    "best-small-office-printers": ("best small office printers amazon us", "Best Small-Office Printers on Amazon US (TCO Verified)", ["brother-hl-l2460dw-mono-laser", "brother-mfc-l3780cdw-color-laser", "epson-ecotank-pro-et-5850", "canon-maxify-gx7021-megatank"]),
    "compatible-and-oem-toner-cartridges": ("compatible and oem toner cartridges amazon us", "Compatible & OEM Office Toner Cartridges on Amazon US", ["brother-tn830xl-compatible-2pk", "brother-tn229xl-4pack-compat", "hp-148x-compatible-chip", "canon-067h-4pack-compat"]),
    "ink-tank-bottles-and-high-yield-ink": ("ink tank bottles high yield ink amazon us", "Ink Tank Refill Bottles & High-Yield Business Ink (Amazon US)", ["epson-502-oem-bottles", "epson-542-oem-pigment", "canon-gi26-oem-pigment", "hp-32xl-31-bottles"]),
    "drum-units-maintenance-boxes-and-parts": ("printer drum units maintenance boxes amazon us", "Replacement Drum Units, Maintenance Boxes & Parts (Amazon US)", ["brother-dr830-drum-unit", "brother-dr229cl-drum-kit", "epson-t04d1-maintenance-box", "canon-mcg01-mcg03-maintenance"]),
    "office-printer-paper-and-print-station-gear": ("office printer paper cases stands scanners amazon", "Office Printer Paper Cases, Stands & ADF Scanners (Amazon US)", ["hammermill-20lb-copy-10ream-case", "hammermill-24lb-laser-case", "printer-stand-rolling-cabinet", "scansnap-ix1600-duplex-scanner"]),
}

for cat in CATEGORIES:
    pslug = cat["slug"]
    kw, title, prods = HUB_META[pslug]
    add_entry(
        slug=pslug,
        pillar=pslug,
        is_pillar=True,
        is_transactional=(cat["group"] == "transactional"),
        primary_kw=kw,
        intent="pillar-hub",
        title=title,
        angle=f"Comprehensive pillar hub for {cat['name']} covering key benchmarks, interactive calculators, and curated cluster links.",
        prod_ids=prods,
    )

# ==============================================================================
# 1. COST PER PAGE & 3-YEAR TCO BENCHMARKS (75 articles — 1 per printer)
# ==============================================================================
for p in PRINTERS:
    slug = f"{p['slug']}-cost-per-page-and-3-year-tco"
    kw = f"{p['brand'].lower()} {p['model'].lower()} cost per page 3 year tco"
    title = f"{p['brand']} {p['model']} Cost Per Page & 3-Year TCO Audit"
    angle = (
        f"Exact 36-month TCO audit for the {p['name']} (${p['upfrontPriceUsd']} upfront, "
        f"{p['consumableCode']} supplies, {p['inboxBlackYield']} inbox black yield, OEM vs compatible CPP at 250/1,000/2,500 monthly pages)."
    )
    add_entry(
        slug=slug,
        pillar="cost-per-page-and-tco-benchmarks",
        is_pillar=False,
        is_transactional=False,
        primary_kw=kw,
        intent="tco-audit",
        title=title,
        angle=angle,
        prod_ids=pick_prods_for_printer(p),
        printer_slug=p["slug"],
    )

# ==============================================================================
# 2. LASER VS. INK TANK COMPARISONS (70 articles: 10 core + 60 printer duels)
# ==============================================================================
CORE_LASER_VS_TANK = [
    ("mono-laser-vs-mono-ink-tank-3-year-office-tco", "mono laser vs monochrome ink tank 3 year cost", "Mono Laser vs. Monochrome Ink Tank: 3-Year Office TCO", ["brother-hl-l2460dw-mono-laser", "epson-532-mono-bottle"]),
    ("color-laser-vs-pigment-ink-tank-small-office-tco", "color laser vs pigment ink tank small office tco", "Color Laser vs. Pigment Ink Tank: Small-Office 3-Year TCO", ["brother-mfc-l3780cdw-color-laser", "epson-ecotank-pro-et-5850"]),
    ("color-laser-vs-dye-ecotank-client-flyer-costs", "color laser vs dye ecotank flyer printing cost", "Color Laser vs. Dye EcoTank: Client Flyer & Handout Cost", ["brother-hl-l3280cdw-color-laser", "epson-ecotank-et-3850"]),
    ("laser-vs-ink-tank-when-printing-under-150-pages-month", "laser vs ink tank under 150 pages per month", "Laser vs. Ink Tank Below 150 Pages/Month: Idle Risk Math", ["brother-hl-l2460dw-mono-laser", "epson-ecotank-et-2850"]),
    ("laser-vs-ink-tank-at-2000-pages-month-small-office", "laser vs ink tank 2000 pages per month cost", "Laser vs. Ink Tank at 2,000 Pages/Month: 3-Year Verdict", ["hp-laserjet-pro-4001dw", "canon-maxify-gx7021-megatank"]),
    ("laser-vs-ink-tank-first-page-speed-vs-consumable-cpp", "laser vs ink tank print speed vs cost per page", "Laser First-Page Speed vs. Ink Tank Cost Per Page Trade-Off", ["brother-hl-l5210dw-workgroup-laser", "epson-ecotank-pro-et-5850"]),
    ("laser-toner-vs-pigment-ink-smudge-and-highlighter-test", "laser toner vs pigment ink highlighter smudge cost", "Laser Toner vs. Pigment Ink Tank: Legal Contract Durability", ["canon-imageclass-mf465dw", "canon-gi26-oem-pigment"]),
    ("laser-vs-ink-tank-electricity-and-heat-cost-3-years", "laser vs ink tank electricity cost 3 years", "Laser Fuser vs. Heat-Free Ink Tank: 3-Year Power Cost", ["epson-ecotank-pro-et-5850", "brother-mfc-l3780cdw-color-laser"]),
    ("color-laser-vs-11x17-inkvestment-tank-tco", "color laser vs 11x17 inkvestment tank tco", "Color Laser vs. 11x17 INKvestment Tank: 36-Month Cost", ["brother-mfc-j6955dw-11x17", "brother-mfc-l8905cdw" if False else "brother-hl-l8360cdw-business-color"]),
    ("replacing-cartridge-inkjets-with-laser-or-supertank", "replacing cartridge inkjet with laser or supertank", "Replacing Cartridge Inkjets: Laser vs. Supertank Payback", ["epson-ecotank-et-4850", "brother-mfc-l2820dw-mono-mfp"]),
]
for sl, kw, tt, pr in CORE_LASER_VS_TANK:
    add_entry(sl, "laser-vs-ink-tank-comparisons", False, False, kw, "tech-comparison", tt,
              f"Deep 3-year financial and operational comparison: {tt}.", pr)

# 60 unique printer-vs-printer duels (sorted canonically A vs B)
DUEL_PAIRS = [
    ("brother-hl-l2460dw", "epson-ecotank-et-m1170"),
    ("brother-hl-l2460dw", "epson-ecotank-et-3850"),
    ("brother-hl-l2460dw", "hp-laserjet-pro-4001dw"),
    ("brother-hl-l2460dw", "canon-maxify-gx4020"),
    ("brother-hl-l2460dw", "hp-smart-tank-7301"),
    ("brother-mfc-l2820dw", "epson-ecotank-et-4850"),
    ("brother-mfc-l2820dw", "canon-maxify-gx4020"),
    ("brother-mfc-l2820dw", "hp-smart-tank-7602"),
    ("brother-mfc-l2820dw", "hp-laserjet-pro-4101fdw"),
    ("brother-mfc-l2820dw", "canon-imageclass-mf465dw"),
    ("brother-mfc-l3780cdw", "epson-ecotank-pro-et-5850"),
    ("brother-mfc-l3780cdw", "canon-maxify-gx7021"),
    ("brother-mfc-l3780cdw", "epson-ecotank-et-4850"),
    ("brother-mfc-l3780cdw", "canon-imageclass-mf656cdw"),
    ("brother-mfc-l3780cdw", "hp-color-laserjet-4301fdw"),
    ("brother-hl-l3280cdw", "epson-ecotank-et-3850"),
    ("brother-hl-l3280cdw", "canon-maxify-gx5020"),
    ("brother-hl-l3280cdw", "hp-color-laserjet-3201dw"),
    ("brother-hl-l3280cdw", "canon-imageclass-lbp632cdw"),
    ("brother-hl-l3280cdw", "hp-smart-tank-6001"),
    ("brother-hl-l5210dw", "hp-laserjet-pro-4001dw"),
    ("brother-hl-l5210dw", "canon-imageclass-lbp246dw"),
    ("brother-hl-l5210dw", "kyocera-ecosys-pa4500x"),
    ("brother-hl-l5210dw", "epson-ecotank-pro-et-5850"),
    ("brother-hl-l8360cdw", "epson-ecotank-pro-et-5850"),
    ("brother-hl-l8360cdw", "canon-maxify-gx7021"),
    ("brother-hl-l8360cdw", "hp-color-laserjet-4201dw"),
    ("brother-hl-l8360cdw", "canon-imageclass-lbp674cdw"),
    ("brother-mfc-l8905cdw", "epson-ecotank-pro-et-5850"),
    ("brother-mfc-l8905cdw", "canon-maxify-gx7021"),
    ("brother-mfc-l8905cdw", "canon-imageclass-mf753cdw"),
    ("brother-mfc-l8905cdw", "hp-color-laserjet-4301fdw"),
    ("canon-imageclass-mf656cdw", "epson-ecotank-et-4850"),
    ("canon-imageclass-mf656cdw", "canon-maxify-gx6021"),
    ("canon-imageclass-mf656cdw", "hp-color-laserjet-3301fdw"),
    ("canon-imageclass-mf656cdw", "hp-smart-tank-7602"),
    ("canon-imageclass-mf753cdw", "epson-ecotank-pro-et-5850"),
    ("canon-imageclass-mf753cdw", "canon-maxify-gx7021"),
    ("canon-imageclass-mf753cdw", "hp-color-laserjet-4301fdw"),
    ("canon-maxify-gx6021", "epson-ecotank-pro-et-5150"),
    ("canon-maxify-gx6021", "epson-ecotank-et-4850"),
    ("canon-maxify-gx6021", "hp-color-laserjet-3301fdw"),
    ("canon-maxify-gx7021", "epson-ecotank-pro-et-5850"),
    ("canon-maxify-gx7021", "hp-color-laserjet-4301fdw"),
    ("canon-maxify-gx7021", "brother-mfc-j6955dw"),
    ("epson-ecotank-et-3850", "hp-smart-tank-7301"),
    ("epson-ecotank-et-3850", "canon-pixma-g7020"),
    ("epson-ecotank-et-3850", "hp-officejet-pro-9125e"),
    ("epson-ecotank-et-4850", "hp-smart-tank-7602"),
    ("epson-ecotank-et-4850", "brother-mfc-j4535dw"),
    ("epson-ecotank-pro-et-5150", "hp-color-laserjet-m283fdw"),
    ("epson-ecotank-pro-et-5150", "brother-mfc-l3720cdw"),
    ("epson-ecotank-pro-et-16600", "brother-mfc-j6955dw"),
    ("epson-ecotank-pro-et-16600", "hp-officejet-pro-9730e"),
    ("epson-ecotank-et-15000", "brother-mfc-j6555dw"),
    ("hp-laserjet-m234dw", "epson-ecotank-et-m2170"),
    ("hp-laserjet-pro-4101fdw", "canon-imageclass-mf465dw"),
    ("hp-laserjet-pro-4101fdw", "brother-mfc-l5915dw"),
    ("hp-officejet-pro-9125e", "canon-maxify-gx4020"),
    ("epson-workforce-wf-4830", "epson-ecotank-et-3850"),
]
PRINTERS_BY_SLUG = {p["slug"]: p for p in PRINTERS}
for a_slug, b_slug in DUEL_PAIRS:
    pa = PRINTERS_BY_SLUG[a_slug]
    pb = PRINTERS_BY_SLUG[b_slug]
    # Canonical sort by slug
    if pa["slug"] > pb["slug"]:
        pa, pb = pb, pa
    slug = f"{pa['slug']}-vs-{pb['slug']}-3-year-cost"
    kw = f"{pa['brand'].lower()} {pa['model'].lower()} vs {pb['brand'].lower()} {pb['model'].lower()} cost per page"
    title = f"{pa['brand']} {pa['model']} vs. {pb['brand']} {pb['model']}: 3-Year Cost"
    angle = f"Side-by-side 36-month TCO, CPP, break-even page volume, and OEM/compatible supply math comparing {pa['name']} and {pb['name']}."
    prods = pick_prods_for_printer(pa) + pick_prods_for_printer(pb)
    add_entry(slug, "laser-vs-ink-tank-comparisons", False, False, kw, "model-vs-model", title, angle, prods[:6], pa["slug"])

# ==============================================================================
# 3. MONTHLY PRINT VOLUME & BREAK-EVEN GUIDES (65 articles)
# ==============================================================================
VOLUMES = [100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 4000, 5000, 7500, 10000]
VOL_SPLITS = [
    ("90-10-bw-color", "90% B&W / 10% Color", "mostly black-and-white contract and invoice mix"),
    ("70-30-bw-color", "70% B&W / 30% Color", "balanced small-office documents and client charts"),
    ("50-50-bw-color", "50% B&W / 50% Color", "heavy color flyer, chart, and packet office load"),
    ("100-percent-monochrome", "100% Monochrome", "pure black-and-white forms, pleadings, and bills"),
    ("seasonal-tax-peak", "Seasonal Peak Cadence", "spiky Q1/Q4 billing surges with quiet summer months"),
]
for vol in VOLUMES:
    for sp_slug, sp_label, sp_desc in VOL_SPLITS:
        slug = f"{vol}-pages-month-{sp_slug}-printer-break-even-tco"
        kw = f"{vol} pages per month {sp_label.lower()} printer cost break even"
        title = f"{vol:,} Pages/Mo ({sp_label}): Printer TCO & Break-Even"
        angle = f"3-year TCO and break-even page count for US small offices printing {vol:,} pages/month with a {sp_desc}."
        prods = (
            ["brother-hl-l5210dw-workgroup-laser", "hp-laserjet-pro-4001dw", "brother-tn880-compatible-2pk"]
            if vol >= 2500 and "monochrome" in sp_slug
            else ["epson-ecotank-pro-et-5850", "canon-maxify-gx7021-megatank", "brother-mfc-l3780cdw-color-laser"]
            if "50-50" in sp_slug or "70-30" in sp_slug
            else ["brother-hl-l2460dw-mono-laser", "brother-tn830xl-compatible-2pk", "epson-ecotank-et-3850"]
        )
        add_entry(slug, "monthly-print-volume-break-even-guides", False, False, kw, "volume-break-even", title, angle, prods)

# ==============================================================================
# 4. SMALL-OFFICE PRINTING COSTS BY US INDUSTRY (65 articles)
# ==============================================================================
INDUSTRIES = [
    ("solo-law-firm", "Solo Law Practice"),
    ("litigation-law-office", "Litigation & Trial Law Firm"),
    ("immigration-law-clinic", "Immigration Law Office"),
    ("family-law-practice", "Family Law & Mediation Office"),
    ("estate-planning-attorneys", "Estate Planning & Probate Firm"),
    ("cpa-tax-accounting-firm", "CPA & Tax Accounting Firm"),
    ("bookkeeping-payroll-office", "Bookkeeping & Payroll Office"),
    ("residential-real-estate-brokerage", "Residential Real Estate Brokerage"),
    ("commercial-real-estate-team", "Commercial Real Estate Office"),
    ("title-and-escrow-company", "Title & Escrow Closing Office"),
    ("mortgage-broker-office", "Mortgage Lending & Broker Office"),
    ("property-management-office", "Apartment Property Management Office"),
    ("independent-insurance-agency", "Independent Insurance Agency"),
    ("medical-primary-care-clinic", "Primary Care Medical Clinic"),
    ("dental-practice-front-desk", "Dental Practice Front Desk"),
    ("optometry-clinic", "Optometry & Vision Clinic"),
    ("chiropractic-clinic", "Chiropractic & Rehab Office"),
    ("physical-therapy-practice", "Physical Therapy Practice"),
    ("veterinary-clinic", "Veterinary Clinic & Animal Hospital"),
    ("independent-pharmacy", "Independent Community Pharmacy"),
    ("mental-health-counseling-group", "Mental Health & Therapy Group"),
    ("dermatology-medspa-clinic", "Dermatology & MedSpa Office"),
    ("home-health-care-agency", "Home Health Care Agency"),
    ("general-contractor-office", "General Contractor & Remodeling Office"),
    ("architecture-design-studio", "Architecture & Drafting Studio"),
    ("civil-engineering-firm", "Civil Engineering & Surveying Firm"),
    ("hvac-plumbing-dispatch", "HVAC & Plumbing Dispatch Office"),
    ("electrical-contractor-shop", "Electrical Contractor Office"),
    ("roofing-and-solar-sales", "Roofing & Solar Sales Office"),
    ("auto-repair-service-desk", "Auto Repair & Tire Shop Desk"),
    ("used-car-dealership", "Independent Auto Dealership"),
    ("freight-logistics-broker", "Freight & Logistics Dispatch Office"),
    ("ecommerce-warehouse-packing", "E-Commerce Fulfillment & Packing Desk"),
    ("wholesale-distributor-office", "Wholesale Distributor Back Office"),
    ("manufacturing-shop-floor", "Light Manufacturing Shop Office"),
    ("private-elementary-school", "Private School Admin Office"),
    ("tutoring-learning-center", "Tutoring & Test-Prep Center"),
    ("preschool-daycare-center", "Preschool & Childcare Center"),
    ("church-parish-office", "Church & Faith Parish Office"),
    ("nonprofit-community-center", "Nonprofit & Grant Office"),
    ("financial-advisor-practice", "Wealth Management & RIA Office"),
    ("hr-staffing-recruiting-firm", "Staffing & Recruiting Agency"),
    ("marketing-creative-agency", "Small Marketing & Print Agency"),
    ("event-planning-studio", "Event & Wedding Planning Office"),
    ("travel-advisory-agency", "Travel & Cruise Advisory Office"),
    ("coworking-space-front-desk", "Coworking Space Member Desk"),
    ("hoa-community-management", "HOA Community Management Office"),
    ("fitness-gym-front-desk", "Gym & Pilates Studio Office"),
    ("hotel-front-desk-concierge", "Boutique Hotel Front Desk"),
    ("restaurant-back-office", "Restaurant Group Back Office"),
    ("catering-commissary-office", "Catering & Banquet Office"),
    ("salon-spa-reception", "Salon & Spa Reception Desk"),
    ("auto-body-collision-shop", "Auto Body & Collision Estimator"),
    ("landscaping-lawn-care-office", "Commercial Landscaping Office"),
    ("pest-control-branch", "Pest Control Branch Office"),
    ("security-guard-dispatch", "Security Guard & Patrol Office"),
    ("notary-mobile-signing-agent", "Notary & Loan Signing Agent"),
    ("bail-bonds-office", "Bail Bonds & Court Services"),
    ("customs-import-broker", "Customs & Import Brokerage"),
    ("print-mail-shipping-store", "Pack-and-Ship Mail Store"),
    ("interior-design-firm", "Interior Design Studio"),
    ("photography-portrait-studio", "Portrait & Commercial Studio"),
    ("funeral-home-office", "Funeral Home Arrangement Office"),
    ("campground-rv-park-office", "Campground & RV Park Office"),
    ("marina-harbor-office", "Marina & Boatyard Office"),
]
assert len(INDUSTRIES) == 65
for ind_slug, ind_name in INDUSTRIES:
    slug = f"{ind_slug}-printing-costs-and-printer-tco"
    kw = f"{ind_name.lower()} printing costs printer tco"
    title = f"{ind_name} Printing Costs: 3-Year TCO & Setup"
    angle = f"Monthly B&W/color volume profile, paper weights, laser vs pigment ink tank economics, and annual print budget for a US {ind_name}."
    prods = (
        ["brother-mfc-l3780cdw-color-laser", "canon-maxify-gx7021-megatank", "hammermill-28lb-color-copy-paper"]
        if any(k in ind_slug for k in ("real-estate", "marketing", "design", "travel", "school", "church", "event", "dental", "roofing", "hotel"))
        else ["brother-mfc-j6955dw-11x17", "epson-ecotank-pro-et-5850", "hammermill-ledger-11x17-paper"]
        if any(k in ind_slug for k in ("architecture", "contractor", "engineering", "landscaping"))
        else ["brother-hl-l2460dw-mono-laser", "canon-imageclass-mf465dw", "hammermill-24lb-laser-case", "brother-tn830xl-compatible-2pk"]
    )
    add_entry(slug, "small-office-printing-costs-by-industry", False, False, kw, "industry-cost", title, angle, prods)

# ==============================================================================
# 5. PAGE YIELD, ISO STANDARDS & COVERAGE MATH (55 articles)
# ==============================================================================
ISO_TOPICS = [
    ("iso-iec-19752-mono-toner-yield-explained", "iso 19752 monochrome toner yield explained", "ISO/IEC 19752 Mono Toner Yield: What 5% Coverage Means"),
    ("iso-iec-19798-color-toner-yield-explained", "iso 19798 color toner yield explained", "ISO/IEC 19798 Color Toner Yield: Real Office Page Counts"),
    ("iso-iec-24711-inkjet-yield-methodology", "iso 24711 inkjet page yield explained", "ISO/IEC 24711 Ink Yield vs. Real Small-Office Reality"),
    ("5-percent-vs-10-percent-page-coverage-cost", "5 percent vs 10 percent toner coverage cost", "5% vs. 10% Page Coverage: Why Contracts Double Your CPP"),
    ("20-percent-graphic-coverage-flyer-toner-math", "20 percent coverage flyer printing cost", "20%–35% Flyer Coverage: True Cost Per Color Handout"),
    ("composite-black-vs-true-pigment-black-ink-cost", "composite black vs pigment black cost", "Composite Black vs. Pigment Black: Hidden Color Drain"),
    ("starter-inbox-cartridge-yield-trap-math", "starter toner cartridge yield cost trap", "The Starter Cartridge Trap: Why Year 1 Costs Spike Early"),
    ("toner-save-and-draft-mode-real-savings", "does toner save mode actually save money", "Does Toner Save / Eco Mode Cut Real 3-Year Office Costs?"),
    ("ink-tank-economy-mode-vs-standard-yield", "ecotank megatank economy mode yield", "Ink Tank Economy Mode: Real Yield Gains vs. Contrast Loss"),
    ("font-choice-century-gothic-ecofont-toner-savings", "printer font toner ink savings math", "Do Ink-Saving Fonts Actually Lower Small-Office CPP?"),
    ("duplex-double-sided-printing-paper-savings", "duplex printing paper cost savings", "Auto-Duplex Default Math: Exact Annual Paper Savings"),
    ("simplex-vs-duplex-toner-and-drum-wear", "does duplex printing use more drum life", "Does Duplex Printing Increase Drum or Fuser Wear Costs?"),
    ("pdf-dark-background-printing-toner-drain", "printing dark pdf backgrounds toner cost", "How Dark Backgrounds & Scanned PDFs Drain Toner Yield"),
    ("barcodes-and-shipping-labels-toner-coverage", "shipping label coverage laser toner cost", "Shipping Labels & Thermal vs. Laser Toner Coverage Math"),
    ("spreadsheet-gridlines-and-shading-cpp-impact", "excel shading toner ink cost impact", "Financial Spreadsheets: How Table Shading Cuts Page Yield"),
    ("monthly-duty-cycle-vs-recommended-volume", "printer duty cycle vs recommended monthly volume", "Max Duty Cycle vs. Recommended Volume: Cost Per Failure"),
    ("high-yield-xl-vs-standard-toner-cpp-gap", "standard vs high yield xl toner cost per page", "Standard vs. XL vs. XXL Toner: Exact CPP Gap by Brand"),
    ("small-office-print-audit-coverage-calculator", "how to measure office average page coverage", "How to Audit Your Office's True Page Coverage Percentage"),
    ("inkjet-head-cleaning-cycles-ink-waste-math", "inkjet cleaning cycle ink waste cost", "How Much Ink Do Automatic Head Cleaning Cycles Waste?"),
    ("power-cycling-inkjet-printers-startup-purge-cost", "turning off inkjet printer ink waste cost", "Turning Inkjets Off Nightly: Startup Purge Cost Math"),
    ("glossy-brochure-mode-ink-consumption-rate", "heavy paper glossy setting ink usage", "Thick Paper & Photo Settings: Why Ink Yield Drops 40%"),
    ("grayscale-driver-lock-color-toner-protection", "forcing grayscale prevents color toner drain", "Why 'Black Only' Still Uses Color Toner (And How to Stop It)"),
    ("canon-gi26-6000-black-14000-color-yield-math", "canon gi26 14000 color page yield math", "How Canon GI-26 Delivers 14,000 Color Pages (ISO Breakdown)"),
    ("epson-502-vs-542-dye-vs-pigment-yield-cost", "epson 502 vs 542 ink yield cost comparison", "Epson 502 vs. 542 Bottles: Yield, Pigment & 3-Year CPP"),
    ("brother-tn830-vs-tn830xl-page-yield-math", "brother tn830 vs tn830xl cost per page", "Brother TN830 (1,200) vs. TN830XL (3,000): Exact CPP Gap"),
    ("brother-tn229-vs-tn229xl-color-yield-math", "brother tn229 vs tn229xl cost per page", "Brother TN229 vs. TN229XL: 3-Year Color Laser Savings"),
    ("hp-148a-vs-148x-cost-per-page-comparison", "hp 148a vs 148x cost per page", "HP 148A (2,900) vs. 148X (9,500): Enterprise CPP Math"),
    ("hp-210a-vs-210x-color-yield-economics", "hp 210a vs 210x color toner cost per page", "HP 210A vs. 210X Color Toner: Break-Even Volume Math"),
    ("canon-067-vs-067h-yield-and-drum-math", "canon 067 vs 067h cost per page", "Canon 067 vs. 067H High-Yield: Real Office CPP Numbers"),
    ("canon-069-vs-069h-color-laser-cpp", "canon 069 vs 069h cost per page", "Canon 069 vs. 069H: 3-Year TCO on MF753Cdw Fleets"),
    ("hp-134a-vs-134x-small-laser-yield-math", "hp 134a vs 134x cost per page", "HP 134A vs. 134X: Why Small Toners Inflate 3-Year TCO"),
    ("brother-tn730-vs-tn760-3-year-tco", "brother tn730 vs tn760 cost per page", "Brother TN730 vs. TN760: Legacy Laser Cost Breakdown"),
    ("brother-tn850-vs-tn880-workgroup-cpp", "brother tn850 vs tn880 cost per page", "Brother TN850 (8,000) vs. TN880 (12,000): Workgroup Math"),
    ("brother-tn920-vs-tn920xl-vs-tn920xxl-cpp", "brother tn920 vs tn920xl vs tn920xxl cost", "Brother TN920 vs. XL vs. XXL: Ultra-High-Yield CPP"),
    ("canon-057-vs-057h-toner-yield-economics", "canon 057 vs 057h cost per page", "Canon 057 vs. 057H: 3,100 vs. 10,000 Pages TCO"),
    ("canon-070-vs-070h-toner-cpp-analysis", "canon 070 vs 070h cost per page", "Canon 070 vs. 070H: MF465dw Cost-Per-Page Breakdown"),
    ("hp-206a-vs-206x-color-toner-economics", "hp 206a vs 206x cost per page", "HP 206A vs. 206X: Compact Color Laser Break-Even"),
    ("hp-414a-vs-414x-color-toner-cpp", "hp 414a vs 414x cost per page", "HP 414A vs. 414X: Office Color Laser 36-Month TCO"),
    ("hp-58a-vs-58x-mono-toner-cost-math", "hp 58a vs 58x cost per page", "HP 58A vs. 58X: 3,000 vs. 10,000 Pages Financial Gap"),
    ("brother-tn431-vs-tn433-vs-tn436-yield-math", "brother tn431 vs tn433 vs tn436 cost per page", "Brother TN431 vs. TN433 vs. TN436: Scaling Color CPP"),
    ("legal-size-85x14-toner-consumption-multiplier", "legal size 8.5x14 toner consumption", "8.5x14 Legal Paper: How Longer Pages Shift ISO Yield"),
    ("tabloid-11x17-ink-toner-yield-halving", "11x17 ledger toner ink consumption", "11x17 Ledger Printing: Why Every Sheet Counts as 2 Pages"),
    ("20lb-vs-24lb-paper-cost-per-page-impact", "20lb vs 24lb copy paper cost per page", "20 lb vs. 24 lb Paper: True Per-Page Cost in Duplex Runs"),
    ("envelope-and-cardstock-fuser-wear-math", "printing envelopes cardstock toner cost", "Envelopes & Cardstock: Extra Coverage & Fuser Cost Math"),
    ("multi-page-up-n-up-printing-savings", "2-up printing pages per sheet savings", "2-Up Handout Printing: Halving Paper & Click Costs"),
    ("color-accent-logo-invoices-vs-all-black", "color logo on invoices cost per page", "Putting a Color Logo on B&W Invoices: The 5x Cost Penalty"),
    ("toner-shake-myth-real-remaining-pages", "shaking toner cartridge extra pages math", "Shaking Low Toner Cartridges: How Many Pages Are Left?"),
    ("page-yield-variation-by-humidity-and-paper", "paper texture humidity toner ink usage", "Uncoated vs. Smooth Laser Stock: Absorption & Yield Math"),
    ("ocr-scan-to-pdf-vs-photocopy-cost", "photocopying vs scan to pdf cost", "Photocopying vs. Scan-to-PDF: Office Cost Per Document"),
    ("banner-and-borderless-ink-tank-waste", "borderless printing extra ink cost", "Borderless Printing on Ink Tanks: Overspray & Pad Wear"),
    ("print-resolution-600dpi-vs-1200dpi-speed-cost", "600 dpi vs 1200 dpi toner usage", "600 dpi vs. 1200 dpi: Does Higher Resolution Burn Toner?"),
    ("manual-duplex-error-reprint-waste-rate", "manual vs auto duplex paper waste rate", "Manual vs. Auto-Duplex: Quantifying 12% Reprint Waste"),
    ("ink-evaporation-rate-unused-tanks", "does ecotank ink dry out if unused", "Does Refillable Ink Evaporate in Low-Volume Offices?"),
    ("toner-shelf-life-bulk-buying-risk", "toner cartridge shelf life bulk buying", "Bulk Toner Shelf Life: When 4-Packs Save vs. Expire"),
    ("measuring-exact-annual-office-page-count", "how to check printer total page count", "Reading Configuration Pages to Audit True Office Volume"),
]
assert len(ISO_TOPICS) == 55
for sl, kw, tt in ISO_TOPICS:
    prods = ["brother-tn830xl-oem", "epson-542-oem-pigment", "hammermill-24lb-laser-case"]
    if "hp" in sl:
        prods = ["hp-148x-oem-toner", "hp-210x-4pack-compat", "hammermill-24lb-laser-case"]
    elif "canon" in sl:
        prods = ["canon-gi26-oem-pigment", "canon-067h-4pack-compat", "hammermill-24lb-laser-case"]
    elif "epson" in sl or "ink" in sl:
        prods = ["epson-502-oem-bottles", "epson-542-oem-pigment", "epson-t04d1-maintenance-box"]
    add_entry(sl, "page-yield-iso-standards-and-coverage-math", False, False, kw, "iso-yield-math", tt,
              f"Technical breakdown of {tt} for small-office print budgets.", prods)

# ==============================================================================
# 6. OEM VS. COMPATIBLE CONSUMABLE ECONOMICS (55 articles)
# ==============================================================================
OEM_COMPAT_TOPICS = [
    ("oem-vs-compatible-toner-3-year-savings-math", "oem vs compatible toner 3 year savings", "OEM vs. Compatible Toner: Real 3-Year Office Savings Math"),
    ("compatible-vs-remanufactured-toner-differences", "compatible vs remanufactured toner differences", "New Compatible vs. Remanufactured Toner: Quality & Risk"),
    ("magnuson-moss-warranty-act-third-party-toner", "does compatible toner void printer warranty usa", "Magnuson-Moss Act: Does Third-Party Toner Void Warranties?"),
    ("hp-dynamic-security-firmware-update-risks", "hp dynamic security firmware block compatible toner", "HP+ & Dynamic Security Firmware: Compatible Toner Math"),
    ("brother-firmware-updates-and-third-party-toner", "brother printer firmware update compatible toner", "Brother Printers & Third-Party Toner: Firmware Reality"),
    ("canon-imageclass-chip-transfer-vs-prechipped", "canon toner chip transfer vs pre chipped", "Pre-Chipped vs. Chip-Swap Toners: Labor & Error Costs"),
    ("hp-instant-ink-vs-ecotank-bottles-3-year-tco", "hp instant ink vs ecotank 3 year cost", "HP Instant Ink Subscription vs. Ink Tank Bottles: 3-Year TCO"),
    ("brother-refresh-ez-print-vs-compatible-toner", "brother refresh subscription vs buying toner", "Brother Refresh EZ Print vs. Buying XL Toner Outright"),
    ("subscription-print-plan-rollover-page-trap", "printer ink subscription rollover limits math", "Ink Subscriptions: Rollover Caps & Cancellation Lockouts"),
    ("compatible-toner-drum-wear-myth-vs-fact", "does cheap compatible toner damage drum unit", "Does Compatible Toner Shorten Drum or Fuser Lifespan?"),
    ("compatible-pigment-vs-dye-ecotank-bottle-risks", "compatible ink tank dye vs pigment printhead", "Why Putting Dye Refills in a Pigment Tank Ruins Printheads"),
    ("oem-vs-compatible-brother-tn830xl-3-year-tco", "oem vs compatible brother tn830xl cost", "OEM vs. Compatible Brother TN830XL: 3-Year Office Audit"),
    ("oem-vs-compatible-brother-tn760-savings", "oem vs compatible brother tn760 savings", "OEM vs. Compatible Brother TN760: Break-Even & Reliability"),
    ("oem-vs-compatible-brother-tn229xl-color-tco", "oem vs compatible brother tn229xl color cost", "OEM vs. Compatible Brother TN229XL: $1,000+ Color Gap"),
    ("oem-vs-compatible-brother-tn227-color-tco", "oem vs compatible brother tn227 color cost", "OEM vs. Compatible Brother TN227: Legacy Color Fleet Math"),
    ("oem-vs-compatible-brother-tn436-workgroup-tco", "oem vs compatible brother tn436 cost", "OEM vs. Compatible Brother TN436: High-Volume Savings"),
    ("oem-vs-compatible-brother-tn880-super-yield", "oem vs compatible brother tn880 cost", "OEM vs. Compatible Brother TN880: 12,000-Page Economics"),
    ("oem-vs-compatible-brother-tn920xl-economics", "oem vs compatible brother tn920xl cost", "OEM vs. Compatible Brother TN920XL: Workgroup Audit"),
    ("oem-vs-compatible-hp-148x-laserjet-pro", "oem vs compatible hp 148x cost", "OEM vs. Compatible HP 148X: Enterprise Savings vs. Firmware"),
    ("oem-vs-compatible-hp-134x-compact-laser", "oem vs compatible hp 134x cost", "OEM vs. Compatible HP 134X: Avoiding HP+ 'e' Model Traps"),
    ("oem-vs-compatible-hp-58x-mono-laser-math", "oem vs compatible hp 58x cost", "OEM vs. Compatible HP 58X: 10,000-Page Cost Comparison"),
    ("oem-vs-compatible-hp-206x-color-toner-math", "oem vs compatible hp 206x cost", "OEM vs. Compatible HP 206X: Color Laser Break-Even"),
    ("oem-vs-compatible-hp-210x-color-toner-math", "oem vs compatible hp 210x cost", "OEM vs. Compatible HP 210X: 4201/4301 3-Year Savings"),
    ("oem-vs-compatible-hp-414x-workgroup-math", "oem vs compatible hp 414x cost", "OEM vs. Compatible HP 414X: M454dw/M479fdw Cost Audit"),
    ("oem-vs-compatible-canon-057h-toner-math", "oem vs compatible canon 057h cost", "OEM vs. Compatible Canon 057H: 10k Page Office Economics"),
    ("oem-vs-compatible-canon-067h-color-math", "oem vs compatible canon 067h cost", "OEM vs. Compatible Canon 067H: MF656Cdw 3-Year Savings"),
    ("oem-vs-compatible-canon-069h-color-math", "oem vs compatible canon 069h cost", "OEM vs. Compatible Canon 069H: MF753Cdw Fleet TCO"),
    ("oem-vs-compatible-canon-070h-mono-math", "oem vs compatible canon 070h cost", "OEM vs. Compatible Canon 070H: High-Volume B&W Math"),
    ("oem-vs-compatible-epson-502-bottles-math", "oem vs compatible epson 502 ink bottles", "OEM vs. Compatible Epson 502 Bottles: Is $10 Worth Risk?"),
    ("oem-vs-compatible-epson-542-pigment-bottles", "oem vs compatible epson 542 pigment bottles", "OEM vs. Compatible Epson 542: Pigment Safety & Savings"),
    ("oem-vs-compatible-canon-gi26-pigment-bottles", "oem vs compatible canon gi26 bottles", "OEM vs. Compatible Canon GI-26: When Genuine Wins"),
    ("oem-vs-compatible-hp-32xl-31-smart-tank", "oem vs compatible hp 32xl 31 bottles", "OEM vs. Compatible HP 31/32XL: Thermal Head Longevity"),
    ("oem-vs-compatible-brother-lc406xl-cartridges", "oem vs compatible brother lc406xl ink", "OEM vs. Compatible Brother LC406XL: INKvestment Math"),
    ("oem-vs-compatible-brother-dr830-drum-unit", "oem vs compatible brother dr830 drum unit", "OEM vs. Compatible Brother DR830 Drum: Streak Risk Math"),
    ("oem-vs-compatible-brother-dr229cl-drum-kit", "oem vs compatible brother dr229cl drum", "OEM vs. Compatible Brother DR229CL 4-Pack Drum TCO"),
    ("why-oem-ink-bottles-already-beat-compatible-toner", "why genuine ecotank ink beats compatible toner", "Why Genuine Ink Tank Bottles Beat Compatible Color Toner"),
    ("color-accuracy-pantone-risk-compatible-toner", "compatible color toner color accuracy risk", "Brand Color Accuracy: When Agencies Need OEM Toner"),
    ("check-printing-micr-toner-cost-vs-standard", "micr toner cartridge cost accounting office", "MICR Check Toner vs. Standard Toner: CPA Office Costs"),
    ("counterfeit-oem-toner-amazon-red-flags", "how to spot counterfeit oem toner amazon", "Spotting Counterfeit Toner Boxes & Protecting Office ROI"),
    ("hybrid-supply-strategy-oem-drums-compat-toner", "oem drum with compatible toner strategy", "The Hybrid Rule: Genuine Drums Paired with Quality Toner"),
    ("non-e-vs-hp-plus-e-model-printer-cost-trap", "hp e model vs non e model toner lock cost", "HP 'e' Models vs. Standard Models: 3-Year Lock-In Cost"),
    ("kyocera-ecosys-ceramic-drum-vs-brother-drum", "kyocera ceramic drum vs brother drum cost", "Kyocera Long-Life Ceramic Drums vs. Replaceable Drums"),
    ("integrated-toner-drum-vs-two-piece-brother", "integrated drum vs separate drum toner cost", "All-in-One Toner+Drum (HP/Canon) vs. 2-Piece (Brother)"),
    ("sublimation-vs-pigment-ink-accident-cost", "sublimation ink vs ecotank office ink mistake", "Avoiding Wrong-Ink Refill Mistakes in Shared Offices"),
    ("iso-certified-third-party-toner-standards", "stmc iso certified compatible toner quality", "STMC & ISO-9001 Compatible Toner: What Audits Show"),
    ("toner-backgrounding-and-ghosting-cost-fix", "compatible toner ghosting backgrounding fix", "Diagnosing Toner Ghosting & When to Swap Back to OEM"),
    ("multi-pack-toner-discount-break-even", "buying toner 2 pack vs single cartridge math", "2-Pack & 4-Pack Toner Bundles: Cash Flow vs. CPP Math"),
    ("remans-with-recycled-oem-chips-explained", "remanufactured oem chip toner explained", "How Recycled-Chip Remanufactured Cartridges Cut Costs"),
    ("archival-fade-resistance-oem-pigment-vs-dye", "oem pigment vs third party dye fade test", "Contract Archival Fade Test: OEM Pigment vs. Cheap Dye"),
    ("printer-supply-budgeting-quarterly-vs-on-demand", "office toner inventory par levels budgeting", "Setting Office Toner Par Levels to Eliminate Rush Markups"),
    ("recycling-oem-toner-credits-and-rewards", "office depot staples toner recycling math", "Do Retail Toner Recycling Credits Offset OEM Prices?"),
    ("epson-t04d1-c9345-oem-vs-aftermarket-box", "epson oem vs compatible maintenance box", "OEM vs. Aftermarket Ink Maintenance Boxes: Chip Safety"),
    ("canon-mcg01-maintenance-box-cost-planning", "canon maxify maintenance cartridge replacement", "Planning Canon MC-G01/G03 Maintenance Costs Over 3 Years"),
    ("toner-yield-overstatement-third-party-claims", "compatible toner inflated page yield claims", "Checking Real Weight & Fill on Third-Party Toner Claims"),
    ("buying-high-yield-printer-vs-cheap-printer-oem", "high yield oem printer vs cheap printer compat", "High-Yield OEM Fleet vs. Cheap Printer + Compatible Toner"),
]
assert len(OEM_COMPAT_TOPICS) == 55
for sl, kw, tt in OEM_COMPAT_TOPICS:
    prods = ["brother-tn830xl-compatible-2pk", "brother-tn830xl-oem", "hp-148x-compatible-chip"]
    if "229" in sl or "color" in sl:
        prods = ["brother-tn229xl-4pack-compat", "brother-tn229xl-oem-set", "canon-067h-4pack-compat"]
    elif "epson" in sl or "gi26" in sl or "ink" in sl or "lc406" in sl:
        prods = ["epson-542-oem-pigment", "epson-542-compatible-pigment", "canon-gi26-oem-pigment"]
    elif "dr830" in sl or "drum" in sl or "t04d1" in sl or "mcg01" in sl:
        prods = ["brother-dr830-drum-unit", "brother-dr229cl-drum-kit", "epson-t04d1-maintenance-box"]
    add_entry(sl, "oem-vs-compatible-consumable-economics", False, False, kw, "consumable-economics", tt,
              f"Financial & technical analysis: {tt}.", prods)

# ==============================================================================
# 7. OFFICE PRINT COST REDUCTION STRATEGIES (60 articles)
# ==============================================================================
STRATEGY_TOPICS = [
    ("10-ways-to-cut-small-office-printing-costs", "how to cut small office printing costs", "10 Proven Ways US Small Offices Cut Printing Spend by 45%"),
    ("buy-office-printer-vs-copier-lease-mps-math", "buy office printer vs lease copier cost comparison", "Buy Desktop Lasers/Tanks vs. Lease a Copier: 3-Year Math"),
    ("managed-print-services-per-click-trap", "managed print services mps cost per page trap", "Managed Print Services (MPS) Per-Click Leases: Hidden Math"),
    ("consolidating-desk-printers-to-one-workgroup", "consolidating desk printers to shared printer", "Replacing 5 Desk Inkjets with 1 Workgroup Laser: ROI"),
    ("default-duplex-policy-windows-mac-rollout", "set default duplex printing office savings", "Enforcing Default Duplex Across Windows & Mac Teams"),
    ("default-grayscale-policy-stops-color-waste", "set default black and white printing office", "Enforcing Grayscale Defaults to Stop Accidental Color Costs"),
    ("print-release-pin-code-cuts-abandoned-jobs", "secure print release cuts wasted office paper", "Using Free PIN Print Release to Cut 18% Abandoned Print Jobs"),
    ("pair-single-function-laser-with-adf-scanner", "single function laser plus standalone scanner cost", "Single-Function Laser + ADF Scanner vs. All-in-One TCO"),
    ("two-printer-office-strategy-mono-laser-plus-tank", "mono laser plus ink tank two printer strategy", "The Two-Printer Office Setup: Mono Laser + Color Supertank"),
    ("print-quota-tracking-small-office-software", "free print tracking software small office", "Free Print Tracking Tools for 5–30 Person US Offices"),
    ("bulk-10-ream-case-paper-purchasing-roi", "buying 10 ream copy paper case savings", "Switching from Single Reams to 10-Ream Cases: Annual ROI"),
    ("moving-from-preprinted-forms-to-blank-stock", "preprinted office forms vs laser printing cost", "Eliminating Preprinted Forms & Letterhead with Laser PDFs"),
    ("digital-esignatures-vs-print-sign-scan-cost", "esignature vs print sign scan office cost", "Print-Sign-Scan vs. eSignatures: Real Cost Per Packet"),
    ("print-to-pdf-and-browser-reader-mode-savings", "reader mode before printing saves paper toner", "Printing Web Pages Cleanly: Cutting 35% Wasted Ad Pages"),
    ("quarterly-print-expense-audit-template", "how to conduct small office print cost audit", "Quarterly Small-Office Print Expense Audit Checklist"),
    ("choosing-dual-tray-printers-letter-plus-legal", "dual tray printer saves staff labor cost", "Dual-Tray Printers (Letter + Legal): Labor & Reprint Savings"),
    ("avoiding-fedex-ups-retail-print-shop-markups", "office printing vs fedex office kinkos cost", "In-House EcoTank/Laser vs. Retail Print Shops: Break-Even"),
    ("outsourcing-heavy-1000-flyer-runs-vs-in-house", "when to outsource color flyers vs print in house", "In-House Color Printing vs. Commercial Offset Break-Even"),
    ("setting-up-scan-to-folder-cuts-copying", "scan to email smb folder cuts office copies", "Scan-to-Folder Workflows That Cut Internal Photocopies 40%"),
    ("remote-hybrid-office-print-reimbursement-cap", "hybrid employee home printer cost policy", "Hybrid Office Print Policies: Avoiding Home Inkjet Reimbursements"),
    ("eliminating-personal-usb-printers-security-cost", "cost of individual desktop printers in office", "Why Individual Desk Printers Cost 3x More Per Page"),
    ("optimizing-client-intake-packets-page-count", "reducing client intake packet pages cost", "Redesigning 12-Page Intake Packets Down to 4 Duplex Pages"),
    ("scheduling-weekly-printhead-nozzle-health-page", "weekly color page prevents tank clogs", "The 1-Cent Weekly Nozzle Check That Saves $400 Printheads"),
    ("right-sizing-printer-speed-to-staff-headcount", "printer ppm speed needed for 10 person office", "Right-Sizing Printer PPM for 3, 10, and 25 Staff Teams"),
    ("avoiding-cheap-sub-100-dollar-printer-trap", "why cheap printers cost more over 3 years", "The $79 Printer Trap: Why Low Hardware Prices Cost $1,400+"),
    ("standardizing-one-toner-sku-across-office", "standardizing printer models cuts toner inventory", "Standardizing on 1 Toner SKU Across 3 Office Printers"),
    ("switching-from-color-laser-to-ecotank-pro-roi", "switching color laser to ecotank pro payback", "Swapping a Color Laser for EcoTank Pro: Payback Timeline"),
    ("switching-from-inkjet-to-brother-mono-laser", "switching inkjet to brother mono laser savings", "Switching from Inkjet to Brother Mono Laser: 3-Year Savings"),
    ("negotiating-copier-lease-buyout-vs-desktop-fleet", "canceling copier lease buying desktop lasers", "Replacing an Expired Copier Lease with 2 Desktop Lasers"),
    ("paperless-ar-ap-invoicing-print-savings", "paperless accounts payable print cost savings", "Digitizing AP/AR Invoices: Dollars Saved Per 1,000 Bills"),
    ("using-24lb-duplex-vs-single-sided-20lb", "24lb double sided vs 20lb single sided cost", "24 lb Duplex vs. 20 lb Single-Sided: Which Costs Less?"),
    ("reducing-email-signature-banner-reprint-pages", "email signature images wasting office paper", "Stopping 1-Line Email Tail Pages from Wasting Reams"),
    ("training-reception-staff-on-adf-vs-flatbed", "adf scanning vs flatbed copying efficiency", "ADF Batch Scanning vs. Flatbed Copying: Time & Waste Math"),
    ("preventing-student-guest-wifi-print-abuse", "locking office wifi printer access saves toner", "Securing Office Wi-Fi Printers Against Unneeded Jobs"),
    ("converting-internal-manuals-to-qr-tablets", "qr code digital manuals vs printed binders", "Replacing Printed Training Binders with Shared PDFs"),
    ("printing-checks-on-blank-stock-vs-preprinted", "blank check stock vs preprinted checks cost", "Blank Check Stock + MICR Toner vs. Preprinted Business Checks"),
    ("centralizing-shipping-labels-to-thermal-4x6", "thermal label printer vs laser shipping label cost", "Moving 4x6 Shipping Labels Off Office Toner to Thermal"),
    ("evaluating-used-refurbished-enterprise-lasers", "refurbished enterprise laser vs new small office", "Used Enterprise Laser vs. New Small-Office Laser: 3-Year TCO"),
    ("extending-brother-drum-life-beyond-reset", "brother drum reset when print is still clean", "Inspecting Print Quality Before Replacing Early Drum Alerts"),
    ("cleaning-pickup-rollers-avoids-200-service-call", "cleaning printer paper rollers stops jams", "5-Minute Roller Cleaning That Eliminates Multi-Feed Jams"),
    ("managing-color-permissions-by-department", "restricting color printing by user role", "Limiting Color Printing to Client-Facing Teams Only"),
    ("estimating-annual-office-print-budget-2026", "small office annual printing budget template", "Building a Realistic Annual Office Print & Paper Budget"),
    ("tax-deductibility-section-179-office-printers", "section 179 deduction office printers supplies", "Section 179 & Section 162 Expensing for Office Printers"),
    ("choosing-ethernet-over-wifi-reduces-reprints", "wired ethernet printer reliability vs wifi", "Why Wired Ethernet Prevents Duplicate Wi-Fi Print Reprints"),
    ("managing-print-queue-spools-multi-user-office", "stopping duplicate print jobs small office", "Fixing Spooler Glitches That Cause 10-Copy Accidental Runs"),
    ("separating-high-volume-drafts-from-proposals", "draft printer vs client proposal printer setup", "Separating Internal Drafts from Client Proposal Printing"),
    ("comparing-staples-odp-vs-amazon-toner-pricing", "buying office toner retail vs online bundles", "Avoiding Brick-and-Mortar Emergency Toner Markups"),
    ("auditing-hidden-shipping-fees-on-paper-orders", "free shipping copy paper cases vs store pickup", "Case-Lot Copy Paper Logistics: Store Trips vs. Bulk Delivery"),
    ("replacing-fax-machines-with-efax-plus-mfp", "replacing dedicated fax line with mfp scan", "Retiring Dedicated Fax Lines & Paper Rolls in Small Offices"),
    ("color-coding-folders-without-full-page-color", "saving color toner using colored paper dividers", "Using Colored Paper Dividers Instead of Full-Page Color Ink"),
    ("lowering-electricity-with-auto-sleep-timers", "printer sleep mode wattage savings office", "Auto-Sleep Timers: Cutting Laser Fuser Idle Wattage 75%"),
    ("preventing-humidity-paper-curls-and-jams", "storing office copy paper stops printer jams", "Proper Ream Storage: Avoiding Humid-Day Jam & Waste Costs"),
    ("measuring-cost-per-signed-client-packet", "cost per client closing packet real estate law", "Cost Per Client Closing Packet: Real Estate & Law Benchmarks"),
    ("calculating-roi-of-upgrading-slow-15ppm-printer", "slow printer wait time employee labor cost", "Hidden Payroll Cost of Waiting on a 12 ppm Budget Printer"),
    ("creating-one-page-office-print-policy-poster", "small office print policy guidelines", "Writing a 5-Rule Office Print Policy Staff Actually Follow"),
    ("balancing-print-speed-noise-and-placement", "quiet office printer placement workflow", "Office Print Station Placement: Walking Distance vs. Waste"),
    ("testing-generic-vs-name-brand-20lb-paper", "name brand vs generic 20lb paper jam rate", "Generic vs. Hammermill 20 lb Paper: Jam & Dust Cost Test"),
    ("when-11x17-printers-save-outsourcing-fees", "11x17 office printer vs print shop break even", "In-House 11x17 Printing vs. Local Blueprint Shop Break-Even"),
    ("keeping-a-spare-toner-and-drum-on-shelf", "spare toner safety stock prevents rush fees", "The 1-Spare Rule: Eliminating Same-Day Courier Markups"),
    ("yearly-vendor-review-for-printer-consumables", "annual office print consumable spend review", "Annual Consumable Spend Review: Catching Silent Price Hikes"),
]
assert len(STRATEGY_TOPICS) == 60
for sl, kw, tt in STRATEGY_TOPICS:
    prods = ["scansnap-ix1600-duplex-scanner", "printer-stand-rolling-cabinet", "hammermill-20lb-copy-10ream-case"]
    if "laser" in sl or "toner" in sl or "brother" in sl:
        prods = ["brother-hl-l2460dw-mono-laser", "brother-tn830xl-compatible-2pk", "hammermill-24lb-laser-case"]
    elif "tank" in sl or "ecotank" in sl or "color" in sl:
        prods = ["epson-ecotank-pro-et-5850", "canon-maxify-gx7021-megatank", "epson-542-oem-pigment"]
    add_entry(sl, "office-print-cost-reduction-strategies", False, False, kw, "cost-reduction", tt,
              f"Actionable small-office cost-reduction guide: {tt}.", prods)

# ==============================================================================
# 8. PRINTER MAINTENANCE, LIFESPAN & HIDDEN COSTS (55 articles)
# ==============================================================================
MAINT_TOPICS = [
    ("hidden-cost-of-separate-drum-units-over-3-years", "separate drum unit cost over 3 years", "Separate Drum Units: The Hidden Cost in Brother Laser TCO"),
    ("integrated-toner-drum-vs-separate-drum-3-year-cost", "integrated drum vs separate drum 3 year cost", "Integrated vs. Separate Drums: Which Saves More Over 36 Mo?"),
    ("laser-printer-fuser-lifespan-and-replacement-cost", "laser printer fuser replacement cost vs new", "Laser Fuser Lifespan (50k–150k): Repair vs. Replace Math"),
    ("color-laser-transfer-belt-replacement-economics", "color laser transfer belt replacement cost", "Color Laser Transfer Belt Costs: When 4-Year Fleets Age Out"),
    ("waste-toner-box-full-cost-and-prevention", "waste toner box replacement cost brother", "Waste Toner Boxes (WT223CL/WT229CL): Hidden $25–$40 Halts"),
    ("ecotank-ink-pad-end-of-service-life-cost", "epson ecotank ink pad service life cost", "Epson Ink Pad End-of-Service Errors: DIY Box vs. Brick Risk"),
    ("canon-maxify-mc-g01-g03-maintenance-box-math", "canon maxify maintenance cartridge cost life", "Canon MAXIFY Maintenance Boxes: Real Cost Per 10,000 Pages"),
    ("clogged-printhead-replacement-cost-ecotank-vs-hp", "clogged printhead repair cost ecotank smart tank", "Clogged Printhead Risk: Fixed Epson Heads vs. Swappable HP"),
    ("leaving-ink-tank-unused-3-weeks-recovery-cost", "ink tank unused 3 weeks clog recovery ink cost", "Leaving an Ink Tank Idle 3 Weeks: Flush Cost & Clog Math"),
    ("printer-lifespan-pages-small-office-laser-vs-tank", "how many pages does office laser printer last", "True Lifespan in Pages: Small-Office Laser vs. Supertank"),
    ("why-plugging-laser-printer-into-ups-trips-battery", "never plug laser printer into ups battery backup", "Why Laser Printers Trip Battery UPS Units (Surge Cost Fix)"),
    ("laser-fuser-1000w-peak-draw-office-circuit-math", "laser printer power draw office circuit breaker", "Laser Fuser Peak Wattage: Avoiding Office Breaker Trips"),
    ("roller-wear-paper-dust-jam-repair-economics", "printer pickup roller replacement cost", "Paper Pickup Rollers: $15 DIY Fix vs. $180 Tech Dispatch"),
    ("adf-scanner-hinge-and-pad-wear-hidden-costs", "adf document feeder separation pad cost", "ADF Separation Pads & Rollers: Upkeep on Busy MFPs"),
    ("laser-ozone-and-toner-dust-filter-upkeep", "office laser printer ventilation filter cost", "Office Laser Ventilation, Placement & Fine Dust Maintenance"),
    ("preventing-ink-waste-during-power-outages", "power outage ink printer head parking cost", "Unplanned Power Outages: Uncapped Printhead Drying Costs"),
    ("firmware-update-brick-risk-and-disable-guide", "printer firmware update breaks third party ink", "Auto Firmware Updates: Hidden Costs & Update Controls"),
    ("warranty-length-1-year-vs-3-year-canon-brother", "brother hp canon office printer warranty length", "1-Year vs. 3-Year Office Printer Warranties: Risk Value"),
    ("extended-warranty-plans-worth-it-under-500", "are extended printer warranties worth it", "Retail Extended Printer Warranties: Math on Sub-$500 Units"),
    ("toner-spill-cleanup-damage-cost-prevention", "toner cartridge leak cleanup vacuum risk", "Toner Spills: Why Standard Vacuums Ruin Motors & Carpet"),
    ("cold-office-or-warehouse-laser-condensation", "printing in unheated warehouse cold office", "Unheated Shops & Garages: Cold-Weather Ink vs. Toner Failures"),
    ("high-humidity-paper-jam-and-curling-damage", "humid office printer paper jams fix", "High Humidity & Paper Curl: Preventing Costly Fuser Jams"),
    ("label-adhesive-melting-inside-laser-fuser", "sticker label melted on laser printer fuser", "Wrong Labels in Laser Fusers: Avoiding a $250 Fuser Ruin"),
    ("recycled-paper-dust-shortens-drum-life", "100 percent recycled paper printer drum wear", "High-Dust Recycled Paper vs. Virgin Stock: Drum Wear Math"),
    ("cardstock-straight-path-prevents-gear-strip", "heavy cardstock printer gear damage prevention", "Using Rear Straight Paper Paths to Save Roller Gears"),
    ("airprint-wifi-dropout-cost-it-troubleshooting", "printer keeps going offline labor cost", "The Hidden Payroll Cost of Wi-Fi Printers Going Offline"),
    ("static-ip-reservation-cuts-office-print-tickets", "static ip office printer stops offline errors", "Setting a Static IP: Zero-Dollar Fix for Lost Print Jobs"),
    ("mac-airprint-vs-manufacturer-driver-features", "airprint vs full driver duplex grayscale", "AirPrint Drivers Missing Grayscale & Toner Save Controls"),
    ("windows-11-ipp-class-driver-print-issues", "windows ipp driver missing duplex options", "Windows Class Drivers vs. Full PCL/PS Drivers in Offices"),
    ("replacing-broken-glass-scanner-bed-vs-new-mfp", "cracked printer scanner glass repair vs replace", "Cracked Scanner Glass or Hinge: Repair vs. Replace Threshold"),
    ("thermal-printhead-overheating-hp-smart-tank", "hp smart tank replaceable printhead lifespan", "HP Smart Tank Replaceable Heads: Lifespan & Replacement Cost"),
    ("epson-precisioncore-piezo-head-durability", "epson precisioncore printhead lifespan pages", "Epson Piezo Printhead Longevity vs. Thermal Inkjet Heads"),
    ("canon-bh30-ch30-user-replaceable-tank-heads", "canon megatank printhead replacement cost", "Canon MegaTank User-Swappable Printheads: Cost & Lifespan"),
    ("brother-led-vs-laser-moving-parts-reliability", "brother digital led vs laser reliability", "Brother Digital Color LED vs. Rotating-Mirror Laser Upkeep"),
    ("cleaning-led-printhead-strips-in-color-lasers", "cleaning brother led strips fixes faded color", "Wiping LED Printheads: Fixing Faded Streaks for $0"),
    ("coronawire-slider-cleaning-saves-drum-units", "brother corona wire cleaning extends drum life", "Sliding the Green Corona Tab: Free Fix for Vertical Lines"),
    ("resetting-brother-toner-gear-flag-safely", "brother toner low early warning true yield", "When 'Toner Low' Triggers Early: Getting Remaining Pages"),
    ("depreciation-and-5-year-hardware-refresh-cycle", "office printer 3 vs 5 year replacement cycle", "3-Year vs. 5-Year Printer Refresh Cycles for Small Firms"),
    ("resale-value-workgroup-laser-vs-used-inkjet", "used office laser printer resale value", "Resale Value After 3 Years: Workgroup Laser vs. Ink Tank"),
    ("disposing-and-recycling-old-toner-and-printers", "recycling dead office printers e-waste cost", "E-Waste & Cartridge Recycling Costs for US Businesses"),
    ("usb-cable-shielding-prevents-garbled-print-waste", "bad usb printer cable garbled pages waste", "Eliminating Garbled PostScript Pages That Burn Reams"),
    ("power-standby-costs-24-7-office-lasers", "leaving office laser printer on 24 7 cost", "Leaving Office Lasers On 24/7: Annual kWh Cost in the US"),
    ("scanner-calibration-streaks-vertical-lines", "vertical line on adf scans cleaning fix", "Fixing ADF Glass Streaks Without Replacing Your MFP"),
    ("heavy-staple-jam-damage-to-adf-and-fuser", "staple ran through printer drum fuser damage", "One Missed Staple: Cost of Scratched OPC Drums & Fusers"),
    ("envelope-window-melting-in-hot-laser-fusers", "plastic window envelopes melting in laser", "Window Envelopes in Laser Printers: Avoiding Fuser Damage"),
    ("ink-tank-air-bubbles-transport-and-moving-risk", "moving ecotank printer office relocation risk", "Moving an Ink Tank Printer Between Offices Without Spills"),
    ("shipping-or-storing-laser-with-toner-installed", "storing moving laser printer toner spill", "Moving Office Laser Printers Safely Without Toner Leaks"),
    ("third-party-ink-clog-warranty-denial-risk", "third party ink clog warranty denial cost", "Printhead Clog Insurance: OEM Ink vs. Third-Party Risk"),
    ("noise-decibel-fatigue-small-office-printers", "quietest small office printer decibels placement", "Printer Noise Levels (50–55 dBA) in Open Small Offices"),
    ("multi-tray-jam-troubleshooting-by-paper-grain", "long grain vs short grain paper printer jams", "Paper Grain Direction & Why Cheap Cut Sheets Jam Duplexers"),
    ("repair-vs-replace-50-percent-rule-printers", "printer repair vs replace 50 percent rule", "The 50% Repair-vs-Replace Rule for $200–$700 Printers"),
    ("hidden-cost-of-proprietary-cloud-print-apps", "cloud print app subscription fees hidden cost", "Avoiding Paid Cloud Print Portals on Small-Office Networks"),
    ("duplexer-unit-jam-sensor-cleaning-guide", "printer duplexer jam sensor maintenance", "Clearing Rear Duplexer Sensors to Save Service Calls"),
    ("how-often-to-replace-transfer-roller-kit", "printer transfer roller replacement frequency", "Transfer Rollers & Maintenance Kits: 100k-Page Budgeting"),
    ("surge-protection-for-laser-and-ink-stations", "best surge protection specs for office laser", "Sizing Surge Joules Correctly for Laser Print Stations"),
]
assert len(MAINT_TOPICS) == 55
for sl, kw, tt in MAINT_TOPICS:
    prods = ["brother-dr830-drum-unit", "epson-t04d1-maintenance-box", "tripp-lite-surge-laser-safe"]
    if "229" in sl or "waste-toner" in sl or "transfer" in sl:
        prods = ["brother-dr229cl-drum-kit", "brother-wt229cl-waste-toner", "tripp-lite-surge-laser-safe"]
    elif "epson" in sl or "ecotank" in sl or "tank" in sl or "canon-maxify" in sl:
        prods = ["epson-t04d1-maintenance-box", "epson-c9345-maintenance-box", "canon-mcg01-mcg03-maintenance"]
    add_entry(sl, "printer-maintenance-lifespan-and-hidden-costs", False, False, kw, "maintenance-hidden-cost", tt,
              f"Maintenance, hardware lifespan, and hidden-cost guide: {tt}.", prods)

# ==============================================================================
# 9. BEST SMALL-OFFICE PRINTERS (65 EXCLUSIVE TRANSACTIONAL AMAZON PAGES)
# ==============================================================================
TRANS_PRINTER_GUIDES = [
    ("best-monochrome-laser-printers-small-office-amazon", "best monochrome laser printer small office amazon", "Best Monochrome Laser Printers for Small Offices on Amazon"),
    ("best-color-laser-printers-small-office-amazon", "best color laser printer small office amazon", "Best Color Laser Printers for Small Offices on Amazon"),
    ("best-ink-tank-supertank-printers-small-office", "best ink tank supertank printer small office", "Best Refillable Ink Tank Printers for Small Offices"),
    ("best-all-in-one-laser-printers-adf-duplex", "best all in one laser printer duplex adf", "Best All-in-One Laser Printers with Duplex ADF Scanner"),
    ("best-pigment-ink-tank-printers-waterproof-text", "best pigment ink tank printer office documents", "Best Pigment Ink Tank Printers for Waterproof Office Text"),
    ("best-11x17-tabloid-printers-small-business", "best 11x17 tabloid office printer amazon", "Best 11x17 Ledger & Tabloid Printers for Small Businesses"),
    ("best-printers-for-law-firms-legal-paper", "best printer for law firm legal 8.5x14", "Best Printers for Law Firms & 8.5x14 Legal Packets"),
    ("best-printers-for-cpa-accounting-tax-offices", "best printer for cpa tax accounting office", "Best Printers for CPA, Tax & Accounting Offices"),
    ("best-printers-for-real-estate-color-flyers", "best printer for real estate flyers brochures", "Best Color Printers for Real Estate Flyers & Brochures"),
    ("best-printers-for-medical-dental-front-desks", "best printer for medical dental clinic front desk", "Best Reliable Printers for Medical & Dental Front Desks"),
    ("best-printers-for-construction-contractors", "best printer for construction contractor 11x17", "Best Office Printers for Construction & Trade Contractors"),
    ("best-printers-for-insurance-agencies", "best printer for insurance agency office", "Best Color & Policy Printers for Insurance Agencies"),
    ("best-printers-for-ecommerce-packing-slips", "best laser printer for ecommerce packing slips", "Best Fast Laser Printers for E-Commerce Packing Slips"),
    ("best-printers-under-200-dollars-low-toner-cost", "best small office printer under 200 low toner", "Best Small-Office Printers Under $200 With Low Toner CPP"),
    ("best-printers-under-350-dollars-small-business", "best office printer under 350 amazon", "Best Small-Business Printers Under $350 on Amazon US"),
    ("best-printers-under-500-dollars-workgroups", "best workgroup printer under 500 amazon", "Best Workgroup Printers Under $500 for 5–15 Staff"),
    ("best-brother-laser-printers-for-small-offices", "best brother laser printer small office", "Best Brother Laser Printers for Small Offices (2026)"),
    ("best-epson-ecotank-printers-for-small-business", "best epson ecotank printer small business", "Best Epson EcoTank & EcoTank Pro Printers for Business"),
    ("best-canon-maxify-megatank-and-imageclass-printers", "best canon maxify imageclass office printer", "Best Canon MAXIFY MegaTank & imageCLASS Printers"),
    ("best-hp-laserjet-pro-printers-for-teams", "best hp laserjet pro printer for office teams", "Best HP LaserJet Pro Printers for Small Office Teams"),
    ("best-dual-tray-500-sheet-office-printers", "best dual tray 500 sheet office printer", "Best Dual-Tray (500+ Sheet) Printers for Busy Offices"),
    ("best-compact-duplex-printers-for-tight-desks", "best compact duplex printer small reception", "Best Compact Auto-Duplex Printers for Tight Office Desks"),
    ("best-high-speed-40ppm-plus-mono-lasers", "best 40ppm fast monochrome laser printer", "Best High-Speed (40–52 ppm) Monochrome Laser Printers"),
    ("best-single-pass-duplex-scanning-mfp-printers", "best single pass duplex scan printer office", "Best Single-Pass Duplex Scanning All-in-One Printers"),
    ("best-printers-with-lowest-cost-per-page-amazon", "printers with lowest cost per page on amazon", "Top Office Printers Ranked by Lowest Cost Per Page"),
]
for sl, kw, tt in TRANS_PRINTER_GUIDES:
    prods = ["brother-hl-l2460dw-mono-laser", "brother-mfc-l3780cdw-color-laser", "epson-ecotank-pro-et-5850", "canon-maxify-gx7021-megatank"]
    if "mono" in sl or "ecommerce" in sl or "under-200" in sl or "40ppm" in sl:
        prods = ["brother-hl-l2460dw-mono-laser", "brother-mfc-l2820dw-mono-mfp", "brother-hl-l5210dw-workgroup-laser", "hp-laserjet-pro-4001dw"]
    elif "tank" in sl or "epson" in sl or "real-estate" in sl or "pigment" in sl:
        prods = ["epson-ecotank-pro-et-5850", "canon-maxify-gx7021-megatank", "epson-ecotank-et-4850", "canon-maxify-gx4020-megatank"]
    elif "11x17" in sl or "construction" in sl:
        prods = ["brother-mfc-j6955dw-11x17", "epson-ecotank-pro-et-5850", "canon-maxify-gx7021-megatank", "hammermill-ledger-11x17-paper"]
    add_entry(sl, "best-small-office-printers", False, True, kw, "transactional-printer-ranking", tt,
              f"100% transactional Amazon US buyer guide: {tt}.", prods)

# Remaining 40 transactional hardware reviews of our top 40 printers
TOP_40_PRINTERS = (
    MONO_LASERS[:16] + COLOR_LASERS[:12] + INK_TANKS[:10] + INKJETS[:2]
)
assert len(TOP_40_PRINTERS) == 40
for p in TOP_40_PRINTERS:
    slug = f"{p['slug']}-amazon-buyer-review"
    kw = f"buy {p['brand'].lower()} {p['model'].lower()} printer amazon review"
    title = f"{p['brand']} {p['model']} Review & Amazon Buyer Guide"
    angle = f"Commercial buyer review of {p['name']} on Amazon US: key specs, compatible supply pairings ({p['consumableCode']}), and who should buy it."
    add_entry(slug, "best-small-office-printers", False, True, kw, "transactional-printer-review", title, angle, pick_prods_for_printer(p), p["slug"])

# ==============================================================================
# 10. COMPATIBLE & OEM TONER CARTRIDGES (85 EXCLUSIVE TRANSACTIONAL PAGES)
# ==============================================================================
TONER_SKUS = [
    ("brother-tn830xl", "Brother TN830XL", "3,000-Page Black Toner", ["brother-tn830xl-compatible-2pk", "brother-tn830xl-oem", "brother-dr830-drum-unit", "brother-hl-l2460dw-mono-laser"]),
    ("brother-tn830", "Brother TN830", "1,200-Page Standard Black Toner", ["brother-tn830xl-compatible-2pk", "brother-tn830xl-oem", "brother-dr830-drum-unit", "brother-hl-l2460dw-mono-laser"]),
    ("brother-tn760", "Brother TN760", "3,000-Page Legacy Black Toner", ["brother-tn760-compatible-2pk", "brother-tn760-oem", "brother-dr730-drum-unit", "brother-hl-l2460dw-mono-laser"]),
    ("brother-tn730", "Brother TN730", "1,200-Page Legacy Standard Toner", ["brother-tn760-compatible-2pk", "brother-tn760-oem", "brother-dr730-drum-unit", "brother-hl-l2460dw-mono-laser"]),
    ("brother-tn880", "Brother TN880", "12,000-Page Super High-Yield Toner", ["brother-tn880-compatible-2pk", "brother-hl-l5210dw-workgroup-laser", "brother-dr920-drum-unit", "hammermill-24lb-laser-case"]),
    ("brother-tn850", "Brother TN850", "8,000-Page Workgroup Black Toner", ["brother-tn880-compatible-2pk", "brother-hl-l5210dw-workgroup-laser", "brother-dr920-drum-unit", "hammermill-24lb-laser-case"]),
    ("brother-tn920xl", "Brother TN920XL", "6,000-Page New-Gen Workgroup Toner", ["brother-tn920xl-compatible", "brother-hl-l5210dw-workgroup-laser", "brother-dr920-drum-unit", "hammermill-24lb-laser-case"]),
    ("brother-tn920xxl", "Brother TN920XXL", "11,000-Page Ultra-High-Yield Toner", ["brother-tn920xl-compatible", "brother-hl-l5210dw-workgroup-laser", "brother-dr920-drum-unit", "hammermill-24lb-laser-case"]),
    ("brother-tn229xl", "Brother TN229XL", "High-Yield Color CMYK Toner", ["brother-tn229xl-4pack-compat", "brother-tn229xl-oem-set", "brother-dr229cl-drum-kit", "brother-mfc-l3780cdw-color-laser"]),
    ("brother-tn229", "Brother TN229", "Standard Color CMYK Toner", ["brother-tn229xl-4pack-compat", "brother-tn229xl-oem-set", "brother-dr229cl-drum-kit", "brother-hl-l3280cdw-color-laser"]),
    ("brother-tn227", "Brother TN227", "High-Yield Legacy Color CMYK Toner", ["brother-tn227-4pack-compat", "brother-tn229xl-4pack-compat", "brother-mfc-l3780cdw-color-laser", "hammermill-24lb-laser-case"]),
    ("brother-tn436", "Brother TN436", "6,500-Page Super Color CMYK Toner", ["brother-tn436-4pack-compat", "brother-hl-l8360cdw-business-color", "brother-dr229cl-drum-kit", "hammermill-24lb-laser-case"]),
    ("brother-tn433", "Brother TN433", "4,000-Page Color CMYK Toner", ["brother-tn436-4pack-compat", "brother-hl-l8360cdw-business-color", "hammermill-24lb-laser-case", "brother-tn229xl-4pack-compat"]),
    ("brother-tn660", "Brother TN660", "2,600-Page Classic Office Toner", ["brother-tn760-compatible-2pk", "brother-tn830xl-compatible-2pk", "brother-dr730-drum-unit", "hammermill-20lb-copy-10ream-case"]),
    ("hp-148x", "HP 148X (W1480X)", "9,500-Page Black Toner", ["hp-148x-compatible-chip", "hp-148x-oem-toner", "hp-laserjet-pro-4001dw", "hp-laserjet-pro-4101fdw"]),
    ("hp-148a", "HP 148A (W1480A)", "2,900-Page Standard Black Toner", ["hp-148x-compatible-chip", "hp-148x-oem-toner", "hp-laserjet-pro-4001dw", "hammermill-24lb-laser-case"]),
    ("hp-134x", "HP 134X (W1340X)", "2,400-Page Compact Black Toner", ["hp-134x-compatible-chip", "hp-148x-compatible-chip", "hp-laserjet-pro-4001dw", "hammermill-20lb-copy-10ream-case"]),
    ("hp-134a", "HP 134A (W1340A)", "1,100-Page Standard Compact Toner", ["hp-134x-compatible-chip", "hp-148x-compatible-chip", "hammermill-20lb-copy-10ream-case", "brother-tn830xl-compatible-2pk"]),
    ("hp-58x", "HP 58X (CF258X)", "10,000-Page Black Toner", ["hp-58x-oem-toner", "hp-148x-compatible-chip", "hp-laserjet-pro-4001dw", "hammermill-24lb-laser-case"]),
    ("hp-206x", "HP 206X", "High-Yield Color CMYK Toner", ["hp-206x-4pack-compat", "hp-210x-4pack-compat", "hp-color-laserjet-4301fdw", "hammermill-24lb-laser-case"]),
    ("hp-210x", "HP 210X", "7,500-Page New-Gen Color CMYK Toner", ["hp-210x-4pack-compat", "hp-color-laserjet-4301fdw", "hp-414x-4pack-compat", "hammermill-24lb-laser-case"]),
    ("hp-218x", "HP 218X", "3,200-Page Compact Color CMYK Toner", ["hp-210x-4pack-compat", "hp-206x-4pack-compat", "hp-color-laserjet-4301fdw", "hammermill-24lb-laser-case"]),
    ("hp-414x", "HP 414X", "7,500-Page Workgroup Color CMYK Toner", ["hp-414x-4pack-compat", "hp-210x-4pack-compat", "hp-color-laserjet-4301fdw", "hammermill-24lb-laser-case"]),
    ("canon-057h", "Canon 057H", "10,000-Page High-Yield Black Toner", ["canon-057h-compatible-2pk", "canon-imageclass-mf465dw", "canon-067h-4pack-compat", "hammermill-24lb-laser-case"]),
    ("canon-067h", "Canon 067H", "3,130-Page Color CMYK Toner", ["canon-067h-4pack-compat", "canon-imageclass-mf656cdw", "canon-069h-4pack-compat", "hammermill-24lb-laser-case"]),
    ("canon-069h", "Canon 069H", "7,600-Page High-Yield Color Toner", ["canon-069h-4pack-compat", "canon-imageclass-mf753cdw", "canon-067h-4pack-compat", "hammermill-24lb-laser-case"]),
    ("canon-055h", "Canon 055H", "7,600-Page Legacy Color CMYK Toner", ["canon-069h-4pack-compat", "canon-067h-4pack-compat", "canon-imageclass-mf753cdw", "hammermill-24lb-laser-case"]),
    ("canon-070h", "Canon 070H", "10,200-Page New-Gen Mono Toner", ["canon-057h-compatible-2pk", "canon-imageclass-mf465dw", "hammermill-24lb-laser-case", "brother-tn880-compatible-2pk"]),
    ("canon-071h", "Canon 071H", "2,500-Page Compact Mono Toner", ["canon-057h-compatible-2pk", "brother-tn830xl-compatible-2pk", "hammermill-20lb-copy-10ream-case", "canon-imageclass-mf465dw"]),
    ("canon-137", "Canon 137", "2,400-Page Classic Mono Toner", ["canon-057h-compatible-2pk", "brother-tn760-compatible-2pk", "hammermill-20lb-copy-10ream-case", "canon-imageclass-mf465dw"]),
]
# 30 SKUs * 2 angles (Best Buy Guide + Compatible Multi-Pack) = 60 + 25 brand/bundle buyer guides = 85
for sku_slug, sku_name, sku_desc, pr_list in TONER_SKUS:
    add_entry(
        f"best-{sku_slug}-toner-cartridge-amazon",
        "compatible-and-oem-toner-cartridges",
        False, True,
        f"best {sku_name.lower()} toner cartridge amazon",
        "transactional-toner-buy",
        f"Best {sku_name} Toner Cartridges on Amazon US ({sku_desc})",
        f"Transactional buyer guide for {sku_name} ({sku_desc}): genuine OEM vs top pre-chipped compatible options on Amazon US.",
        pr_list,
    )
    add_entry(
        f"{sku_slug}-compatible-multipack-buying-guide",
        "compatible-and-oem-toner-cartridges",
        False, True,
        f"{sku_name.lower()} compatible multi pack with chip amazon",
        "transactional-toner-multipack",
        f"{sku_name} Compatible Multi-Pack With Chip: Amazon Buyer Guide",
        f"Commercial comparison of 2-pack and 4-pack chipped {sku_name} compatible bundles on Amazon US.",
        pr_list,
    )

EXTRA_TONER_PAGES = [
    ("best-compatible-brother-toner-brands-amazon", "best compatible brother toner brands amazon", "Best Compatible Brother Toner Brands on Amazon US"),
    ("best-compatible-hp-toner-with-chip-amazon", "best compatible hp toner with chip amazon", "Best Pre-Chipped Compatible HP Toner Cartridges on Amazon"),
    ("best-compatible-canon-toner-4-packs-amazon", "best compatible canon color toner 4 pack", "Best Compatible Canon Color Toner 4-Packs on Amazon US"),
    ("best-brother-color-laser-toner-4-packs", "best brother color laser toner 4 pack amazon", "Best Brother Color Laser Toner 4-Packs (TN227/TN229XL/TN436)"),
    ("best-high-yield-black-toner-2-packs-office", "best high yield black toner 2 pack office", "Best High-Yield Black Toner 2-Packs for US Small Offices"),
    ("brother-hl-l2460dw-toner-replacement-guide", "brother hl l2460dw replacement toner amazon", "Brother HL-L2460DW Replacement Toner Guide (TN830 / XL)"),
    ("brother-mfc-l2820dw-toner-replacement-guide", "brother mfc l2820dw replacement toner amazon", "Brother MFC-L2820DW Toner Replacement Guide on Amazon US"),
    ("brother-mfc-l3780cdw-toner-4-pack-guide", "brother mfc l3780cdw toner 4 pack amazon", "Brother MFC-L3780CDW Toner 4-Pack Buyer Guide (TN229XL)"),
    ("brother-hl-l3280cdw-toner-set-buying-guide", "brother hl l3280cdw toner cartridge set", "Brother HL-L3280CDW Replacement Toner Set Buyer Guide"),
    ("brother-hl-l5210dw-toner-cartridge-guide", "brother hl l5210dw toner cartridge amazon", "Brother HL-L5210DW Workgroup Toner Guide (TN920XL / XXL)"),
    ("hp-laserjet-pro-4001dw-toner-buyer-guide", "hp laserjet pro 4001dw toner replacement", "HP LaserJet Pro 4001dw Replacement Toner Guide (148A/148X)"),
    ("hp-laserjet-pro-4101fdw-toner-buyer-guide", "hp laserjet pro 4101fdw toner replacement", "HP LaserJet Pro MFP 4101fdw Toner Guide (With Chip)"),
    ("hp-color-laserjet-4301fdw-toner-4-pack", "hp color laserjet 4301fdw toner 4 pack", "HP Color LaserJet Pro 4301fdw Toner 4-Pack Buyer Guide"),
    ("hp-color-laserjet-m283fdw-toner-set-guide", "hp color laserjet m283fdw toner set amazon", "HP Color LaserJet M283fdw Replacement Toner Set Guide"),
    ("canon-imageclass-mf656cdw-toner-4-pack", "canon imageclass mf656cdw toner 4 pack", "Canon imageCLASS MF656Cdw Replacement Toner 4-Pack Guide"),
    ("canon-imageclass-mf753cdw-toner-set-guide", "canon imageclass mf753cdw toner 4 pack", "Canon imageCLASS MF753Cdw Toner 4-Pack Buyer Guide"),
    ("canon-imageclass-mf465dw-toner-buyer-guide", "canon imageclass mf465dw toner replacement", "Canon imageCLASS MF465dw Replacement Toner Guide (070/070H)"),
    ("kyocera-tk-3402-tk-5442-toner-buyer-guide", "kyocera ecosys replacement toner amazon", "Kyocera ECOSYS TK-3402 & TK-5442 Toner Buyer Guide"),
    ("lexmark-55b1h00-ms431dn-toner-buyer-guide", "lexmark ms431dn 55b1h00 toner amazon", "Lexmark MS431dn (55B1H00) 15,000-Page Toner Buyer Guide"),
    ("xerox-b230-c235-replacement-toner-guide", "xerox b230 c235 replacement toner amazon", "Xerox B230 & C235 Replacement Toner Buyer Guide on Amazon"),
    ("brother-hl-l2350dw-tn760-toner-buyer-guide", "brother hl l2350dw tn760 toner amazon", "Brother HL-L2350DW Replacement Toner Guide (TN760 2-Pack)"),
    ("brother-hl-l8360cdw-tn436-toner-set-guide", "brother hl l8360cdw tn436 toner set", "Brother HL-L8360CDW Super High-Yield Toner Guide (TN436)"),
    ("hp-laserjet-m209dw-m234dw-134x-toner-guide", "hp laserjet m209dw m234dw toner 134x", "HP LaserJet M209dw & M234dw Replacement Toner Guide"),
    ("hp-color-laserjet-m454dw-414x-toner-guide", "hp color laserjet m454dw 414x toner", "HP Color LaserJet M454dw Toner 4-Pack Guide (414X)"),
    ("brother-mfc-l2750dw-tn760-toner-2-pack", "brother mfc l2750dw replacement toner", "Brother MFC-L2750DW Toner Replacement Guide on Amazon US"),
]
assert len(TONER_SKUS) * 2 + len(EXTRA_TONER_PAGES) == 85
for sl, kw, tt in EXTRA_TONER_PAGES:
    prods = ["brother-tn830xl-compatible-2pk", "brother-tn229xl-4pack-compat", "hp-148x-compatible-chip", "canon-067h-4pack-compat"]
    if "hp" in sl:
        prods = ["hp-148x-compatible-chip", "hp-148x-oem-toner", "hp-210x-4pack-compat", "hp-206x-4pack-compat"]
    elif "canon" in sl:
        prods = ["canon-057h-compatible-2pk", "canon-067h-4pack-compat", "canon-069h-4pack-compat", "canon-imageclass-mf656cdw"]
    add_entry(sl, "compatible-and-oem-toner-cartridges", False, True, kw, "transactional-toner-model", tt,
              f"100% Amazon US transactional toner buyer guide: {tt}.", prods)

# ==============================================================================
# 11. INK TANK BOTTLES & HIGH-YIELD INK (55 EXCLUSIVE TRANSACTIONAL PAGES)
# ==============================================================================
INK_PAGES = [
    ("epson-502-ink-bottle-combo-pack-amazon", "epson 502 ecotank ink bottle combo amazon", "Epson 502 EcoTank Ink Bottle Combo Pack Buyer Guide"),
    ("epson-502-compatible-ink-bottles-5-pack", "epson 502 compatible ink bottles 5 pack", "Best Compatible 502 EcoTank Ink Bottle 5-Packs on Amazon"),
    ("epson-522-ink-bottle-set-et-2800-et-4800", "epson 522 ink bottle set amazon", "Epson 522 EcoTank Ink Bottle Set Buyer Guide (ET-2800/4800)"),
    ("epson-542-pigment-ink-bottle-set-et-5850", "epson 542 pigment ink bottle set amazon", "Epson 542 Pigment Ink Bottle Set (T542) for EcoTank Pro"),
    ("epson-542-compatible-pigment-bottles-guide", "epson 542 compatible pigment ink bottles", "Best Compatible 542 Pigment Ink Bottles for EcoTank Pro"),
    ("epson-532-black-monochrome-ecotank-bottle", "epson 532 black ecotank ink bottle amazon", "Epson 532 Black EcoTank Bottle Guide (ET-M1170 / M2170)"),
    ("epson-552-claria-et-8550-ink-bottle-set", "epson 552 ecotank ink bottle set", "Epson 552 6-Color Ink Bottle Set Buyer Guide (ET-8550)"),
    ("epson-ecotank-et-3850-ink-refill-bottles", "epson ecotank et 3850 ink refill bottles", "Epson EcoTank ET-3850 Refill Ink Bottles Buyer Guide"),
    ("epson-ecotank-et-4850-ink-refill-bottles", "epson ecotank et 4850 ink refill bottles", "Epson EcoTank ET-4850 Ink Bottle Replacement Guide"),
    ("epson-ecotank-pro-et-5850-ink-bottles", "epson ecotank pro et 5850 ink bottles", "Epson EcoTank Pro ET-5850 Pigment Ink Bottle Guide"),
    ("epson-ecotank-et-15000-ink-refill-guide", "epson ecotank et 15000 ink bottles amazon", "Epson EcoTank ET-15000 Wide-Format Ink Bottle Guide"),
    ("epson-ecotank-et-16600-pigment-ink-guide", "epson ecotank et 16600 ink bottles amazon", "Epson EcoTank ET-16600 11x17 Pigment Ink Bottle Guide"),
    ("canon-gi26-pigment-ink-bottle-set-amazon", "canon gi 26 ink bottle set amazon", "Canon GI-26 Pigment Ink Bottle Set for MAXIFY MegaTank"),
    ("canon-gi26-compatible-pigment-bottles", "canon gi 26 compatible pigment ink bottles", "Best Compatible GI-26 Pigment Ink Bottles on Amazon US"),
    ("canon-gi20-megatank-ink-bottles-g7020", "canon gi 20 ink bottle set g7020", "Canon GI-20 Ink Bottle Set Buyer Guide (PIXMA G6020/G7020)"),
    ("canon-gi21-megatank-ink-bottles-g4270", "canon gi 21 ink bottle set g4270", "Canon GI-21 MegaTank Ink Bottle Guide (G3270 / G4270)"),
    ("canon-gi25-pigment-ink-bottles-gx2020", "canon gi 25 ink bottle set gx2020", "Canon GI-25 Pigment Ink Bottles for MAXIFY GX1020/GX2020"),
    ("canon-maxify-gx4020-ink-refill-bottles", "canon maxify gx4020 ink bottles amazon", "Canon MAXIFY GX4020 Ink Refill Bottle Guide (GI-26)"),
    ("canon-maxify-gx6021-ink-refill-bottles", "canon maxify gx6021 ink bottles amazon", "Canon MAXIFY GX6021 Ink Refill Bottle Buyer Guide"),
    ("canon-maxify-gx7021-ink-refill-bottles", "canon maxify gx7021 ink bottles amazon", "Canon MAXIFY GX7021 Dual-Tray MegaTank Ink Guide"),
    ("hp-32xl-31-smart-tank-ink-bottle-set", "hp 32xl 31 ink bottle set smart tank", "HP 32XL Black & 31 Color Ink Bottle Set for Smart Tank"),
    ("hp-32xl-31-compatible-refill-bottles", "hp 32xl 31 compatible ink bottles amazon", "Best Compatible HP 31 / 32XL Smart Tank Bottles on Amazon"),
    ("hp-smart-tank-7301-ink-refill-bottles", "hp smart tank 7301 ink bottles amazon", "HP Smart Tank 7301 Replacement Ink Bottle Guide"),
    ("hp-smart-tank-7602-ink-refill-bottles", "hp smart tank 7602 ink bottles amazon", "HP Smart Tank 7602 Ink Bottle Refill Guide on Amazon US"),
    ("brother-btd60bk-bt5001-ink-bottle-set", "brother btd60bk bt5001 ink bottle set", "Brother BTD60BK & BT5001 Ink Bottle Set Buyer Guide"),
    ("brother-lc406xl-high-yield-ink-4-pack", "brother lc406xl high yield ink 4 pack", "Brother LC406XL High-Yield Ink 4-Pack Buyer Guide"),
    ("brother-lc406-vs-lc406xl-buying-guide", "brother lc406 vs lc406xl ink amazon", "Brother LC406 vs. LC406XL: Best Value Multi-Packs"),
    ("brother-mfc-j4335dw-lc406xl-ink-guide", "brother mfc j4335dw ink cartridges lc406xl", "Brother MFC-J4335DW Replacement Ink Guide (LC406XL)"),
    ("brother-mfc-j4535dw-lc406xl-ink-guide", "brother mfc j4535dw ink cartridges lc406xl", "Brother MFC-J4535DW High-Yield Ink Buyer Guide"),
    ("brother-mfc-j6555dw-11x17-ink-4-pack", "brother mfc j6555dw ink cartridges amazon", "Brother MFC-J6555DW 11x17 Replacement Ink Guide"),
    ("brother-mfc-j6955dw-lc406xl-ink-4-pack", "brother mfc j6955dw lc406xl ink 4 pack", "Brother MFC-J6955DW INKvestment Ink 4-Pack Buyer Guide"),
    ("brother-lc401xl-compact-office-ink-pack", "brother lc401xl ink cartridges 4 pack", "Brother LC401XL High-Yield Ink 4-Pack Buyer Guide"),
    ("brother-lc3033-lc3035-inkvestment-pack", "brother lc3033 lc3035 ink 4 pack amazon", "Brother LC3033 & LC3035 INKvestment Cartridge Buyer Guide"),
    ("hp-936e-evomore-high-yield-ink-4-pack", "hp 936e evomore high yield ink 4 pack", "HP 936e EvoMore High-Yield Ink 4-Pack Buyer Guide"),
    ("hp-936-vs-936e-officejet-pro-9125e-ink", "hp officejet pro 9125e ink 936e amazon", "HP OfficeJet Pro 9125e & 9730e Ink Cartridge Buyer Guide"),
    ("hp-910xl-officejet-high-yield-4-pack", "hp 910xl ink cartridges 4 pack amazon", "HP 910XL High-Yield Ink 4-Pack for OfficeJet Pro 8025"),
    ("hp-962xl-officejet-pro-9015-ink-4-pack", "hp 962xl ink cartridges 4 pack amazon", "HP 962XL High-Yield Ink 4-Pack for OfficeJet Pro 9015/9025"),
    ("hp-923e-evomore-high-yield-ink-guide", "hp 923e evomore ink cartridges amazon", "HP 923e EvoMore High-Yield Ink Guide (OfficeJet 8125e/8135e)"),
    ("epson-822xl-workforce-wf-4830-ink-pack", "epson 822xl ink cartridges 4 pack amazon", "Epson 822XL High-Yield Ink 4-Pack for WorkForce Pro WF-4830"),
    ("epson-812xl-workforce-ec-4020-ink-pack", "epson 812xl ink cartridges 4 pack amazon", "Epson 812XL High-Yield Ink 4-Pack for WorkForce Pro WF-7840"),
    ("epson-t502-black-pigment-2-pack-bottles", "epson 502 black ink bottle 2 pack", "Best Epson 502 Black Pigment 2-Packs for Text-Heavy Offices"),
    ("epson-t542-black-pigment-bottle-guide", "epson 542 black pigment bottle t542120", "Epson 542 Black Pigment Bottle Guide for Office Forms"),
    ("canon-gi26-black-pigment-bottle-guide", "canon gi 26 black pigment bottle amazon", "Canon GI-26 Black Pigment Bottle Buyer Guide"),
    ("best-auto-stop-spill-free-ink-bottles", "best spill free auto stop ecotank ink bottles", "Best Spill-Free Auto-Stop Ink Refill Bottles on Amazon US"),
    ("best-pigment-ink-refill-bottles-ecotank", "best pigment ink bottles for ecotank office", "Best Waterproof Pigment Ink Bottles for Office Supertanks"),
    ("canon-pgi-280xxl-cli-281xxl-ink-set", "canon pgi 280xxl cli 281xxl ink set", "Canon PGI-280XXL & CLI-281XXL High-Yield Ink Buyer Guide"),
    ("canon-pgi-1200xl-maxify-mb2720-4-pack", "canon pgi 1200xl maxify ink 4 pack", "Canon PGI-1200XL High-Yield Ink 4-Pack for MAXIFY MB2720"),
    ("canon-pgi-2200xl-maxify-mb5420-4-pack", "canon pgi 2200xl maxify ink 4 pack", "Canon PGI-2200XL High-Yield Ink for MAXIFY MB5120/MB5420"),
    ("epson-252xl-workforce-office-ink-pack", "epson 252xl ink cartridges 4 pack amazon", "Epson 252XL High-Yield Ink 4-Pack for WorkForce WF-3640/7720"),
    ("epson-702xl-workforce-pro-wf-3720-ink", "epson 702xl ink cartridges 4 pack amazon", "Epson 702XL High-Yield Ink 4-Pack for WorkForce WF-3720/3730"),
    ("best-ink-tank-refill-bundles-small-office", "best ink tank refill bundles small office", "Best Multi-Bottle Ink Tank Refill Bundles for Small Offices"),
    ("hp-952xl-officejet-pro-8710-ink-4-pack", "hp 952xl ink cartridges 4 pack amazon", "HP 952XL High-Yield Ink 4-Pack for OfficeJet Pro 8710/8720"),
    ("canon-gi20-gi21-compatible-bottles", "canon gi 20 gi 21 compatible ink bottles", "Best Compatible Canon GI-20 & GI-21 Ink Bottles on Amazon"),
    ("epson-ecotank-et-2850-ink-bottle-guide", "epson ecotank et 2850 replacement ink bottles", "Epson EcoTank ET-2850 Ink Bottle Replacement Guide"),
    ("hp-smart-tank-6001-ink-bottle-guide", "hp smart tank 6001 ink refill bottles", "HP Smart Tank 6001 Replacement Ink Bottles on Amazon US"),
]
assert len(INK_PAGES) == 55
for sl, kw, tt in INK_PAGES:
    prods = ["epson-502-oem-bottles", "epson-502-compatible-bottles", "epson-542-oem-pigment", "canon-gi26-oem-pigment"]
    if "canon" in sl or "gi" in sl or "pgi" in sl:
        prods = ["canon-gi26-oem-pigment", "canon-gi26-compat-pigment", "canon-gi20-gi21-bottles", "canon-maxify-gx7021-megatank"]
    elif "hp" in sl:
        prods = ["hp-32xl-31-bottles", "hp-936e-4pack-ink", "epson-502-oem-bottles", "canon-gi26-oem-pigment"]
    elif "brother" in sl:
        prods = ["brother-lc406xl-4pack", "brother-btd60bk-bt5001-bottles", "brother-mfc-j6955dw-11x17", "hammermill-ledger-11x17-paper"]
    add_entry(sl, "ink-tank-bottles-and-high-yield-ink", False, True, kw, "transactional-ink-buy", tt,
              f"100% transactional Amazon US ink buyer guide: {tt}.", prods)

# ==============================================================================
# 12. DRUM UNITS, MAINTENANCE BOXES & PARTS (45 EXCLUSIVE TRANSACTIONAL PAGES)
# ==============================================================================
PART_PAGES = [
    ("brother-dr830-drum-unit-amazon-guide", "brother dr830 drum unit replacement amazon", "Brother DR830 Drum Unit Replacement Guide (OEM vs. Compat)"),
    ("brother-dr730-drum-unit-amazon-guide", "brother dr730 drum unit replacement amazon", "Brother DR730 Drum Unit Replacement Buyer Guide on Amazon"),
    ("brother-dr820-drum-unit-hl-l5200dw", "brother dr820 drum unit replacement amazon", "Brother DR820 Drum Unit Guide (For TN850 / TN880 Lasers)"),
    ("brother-dr890-drum-unit-hl-l6200dw", "brother dr890 drum unit replacement amazon", "Brother DR890 50,000-Page Drum Unit Buyer Guide"),
    ("brother-dr920-drum-unit-hl-l5210dw", "brother dr920 drum unit replacement amazon", "Brother DR920 45,000-Page Workgroup Drum Buyer Guide"),
    ("brother-dr630-drum-unit-hl-l2340dw", "brother dr630 drum unit replacement amazon", "Brother DR630 Drum Unit Guide for TN660 Office Printers"),
    ("brother-dr229cl-4-pack-color-drum-unit", "brother dr229cl drum unit 4 pack amazon", "Brother DR229CL Color Drum Unit 4-Pack Buyer Guide"),
    ("brother-dr223cl-4-pack-color-drum-unit", "brother dr223cl drum unit 4 pack amazon", "Brother DR223CL Color Drum Unit 4-Pack (For TN227 Printers)"),
    ("brother-dr431cl-color-drum-hl-l8360cdw", "brother dr431cl drum unit replacement amazon", "Brother DR431CL Color Drum Unit Guide (HL-L8360CDW)"),
    ("brother-wt229cl-waste-toner-box-amazon", "brother wt229cl waste toner box amazon", "Brother WT229CL Waste Toner Box Buyer Guide (50,000 Pages)"),
    ("brother-wt223cl-waste-toner-box-amazon", "brother wt223cl waste toner box amazon", "Brother WT223CL Waste Toner Box Guide (For L3270/L3770)"),
    ("brother-bu229cl-belt-unit-replacement", "brother bu229cl transfer belt unit amazon", "Brother BU229CL Transfer Belt Unit Buyer Guide"),
    ("brother-bu330cl-belt-unit-replacement", "brother bu330cl transfer belt unit amazon", "Brother BU330CL Transfer Belt Unit Guide (HL-L8360CDW)"),
    ("epson-t04d1-maintenance-box-et-3850-4850", "epson t04d1 ink maintenance box amazon", "Epson T04D1 Maintenance Box Guide (ET-3850 / 4850 / 5150)"),
    ("epson-c9345-maintenance-box-et-5850", "epson c9345 ink maintenance box amazon", "Epson C9345 Maintenance Box Buyer Guide (ET-5850 / 16600)"),
    ("epson-t6716-workforce-maintenance-box", "epson t6716 maintenance box workforce", "Epson T6716 Maintenance Box for WorkForce Pro Printers"),
    ("epson-c9344-maintenance-box-ecotank", "epson c9344 maintenance box ecotank", "Epson C9344 Ink Maintenance Box Replacement Guide"),
    ("canon-mc-g01-maintenance-cartridge-gx7021", "canon mc g01 maintenance cartridge amazon", "Canon MC-G01 Maintenance Cartridge Guide (GX6021/GX7021)"),
    ("canon-mc-g02-maintenance-cartridge-g3260", "canon mc g02 maintenance cartridge amazon", "Canon MC-G02 Maintenance Cartridge Guide (PIXMA MegaTank)"),
    ("canon-mc-g03-maintenance-cartridge-gx4020", "canon mc g03 maintenance cartridge amazon", "Canon MC-G03 Maintenance Cartridge Guide (MAXIFY GX4020)"),
    ("canon-mc-g04-maintenance-cartridge-g4270", "canon mc g04 maintenance cartridge amazon", "Canon MC-G04 Maintenance Cartridge Guide (PIXMA G4270)"),
    ("canon-mc-g05-maintenance-cartridge-gx2020", "canon mc g05 maintenance cartridge amazon", "Canon MC-G05 Maintenance Cartridge Guide (GX1020/GX2020)"),
    ("canon-bh20-ch20-printhead-replacement", "canon bh20 ch20 printhead kit amazon", "Canon BH-20 / CH-20 MegaTank Printhead Replacement Guide"),
    ("hp-x4e75a-smart-tank-printhead-kit", "hp smart tank replaceable printhead amazon", "HP Smart Tank Replaceable Printhead Kit Buyer Guide"),
    ("brother-hl-l2460dw-toner-and-drum-combo", "brother hl l2460dw toner and drum kit", "Brother HL-L2460DW TN830XL Toner + DR830 Drum Combo Guide"),
    ("brother-hl-l2350dw-tn760-dr730-combo", "brother tn760 dr730 toner and drum combo", "Brother TN760 Toner + DR730 Drum Value Bundle Guide"),
    ("brother-hl-l5200dw-tn880-dr820-combo", "brother tn880 dr820 toner and drum kit", "Brother TN880 Toner + DR820 Drum Workgroup Combo Guide"),
    ("brother-mfc-l3780cdw-drum-and-waste-kit", "brother mfc l3780cdw dr229cl wt229cl kit", "Brother MFC-L3780CDW DR229CL Drum + WT229CL Box Guide"),
    ("tripp-lite-isobar-laser-surge-protector", "best surge protector for laser printer", "Best Laser-Safe Surge Protectors (Never Use Battery UPS)"),
    ("printhead-cleaning-kit-for-ecotank-megatank", "printhead cleaning kit epson canon tank", "Best Printhead Flush & Nozzle Cleaning Kits for Ink Tanks"),
    ("brother-pickup-roller-separation-pad-kit", "brother paper pickup roller kit amazon", "Brother Paper Pickup Roller & Separation Pad Kits on Amazon"),
    ("hp-laserjet-roller-maintenance-kit-4001", "hp laserjet roller kit replacement amazon", "HP LaserJet Pro Paper Pickup & Separation Roller Kits"),
    ("fuser-cleaning-sheets-for-office-lasers", "laser printer fuser cleaning sheets amazon", "Laser Printer Fuser & Path Cleaning Sheets Buyer Guide"),
    ("xerox-b230-013r00691-drum-cartridge", "xerox b230 013r00691 drum cartridge amazon", "Xerox B230 (013R00691) Drum Cartridge Buyer Guide"),
    ("lexmark-55b0za0-imaging-unit-ms431dn", "lexmark 55b0za0 imaging unit amazon", "Lexmark 55B0ZA0 40,000-Page Imaging Unit Buyer Guide"),
    ("brother-dr421cl-vs-dr431cl-drum-guide", "brother dr421cl dr431cl drum unit amazon", "Brother DR431CL vs. Compatible Color Drums Buyer Guide"),
    ("epson-t04d1-resetter-vs-replacement-box", "epson t04d1 chip resetter vs new box", "Epson T04D1 Replacement Boxes vs. Chip Resetters on Amazon"),
    ("canon-adf-roller-kit-imageclass-mf", "canon imageclass adf roller replacement kit", "Canon imageCLASS ADF Pickup Roller Replacement Kits"),
    ("compressed-air-electronics-duster-office", "best electric air duster office printer", "Best Electric Air Dusters for Office Printer Paper Dust"),
    ("replacement-power-cords-for-office-printers", "heavy duty power cord for laser printer", "Heavy-Duty Replacement Power Cords for Office Lasers"),
    ("brother-hl-l6210dw-maintenance-parts-guide", "brother hl l6210dw drum fuser parts", "Brother HL-L6210DW DR920 Drum & Maintenance Parts Guide"),
    ("canon-maxify-gx5020-gx6021-spare-parts", "canon maxify gx6021 maintenance parts", "Canon MAXIFY GX5020 / GX6021 Maintenance & Ink Pad Guide"),
    ("epson-et-4850-complete-maintenance-kit", "epson et 4850 maintenance box and ink kit", "Epson ET-4850 Maintenance Box + 502 Ink Bundle Guide"),
    ("brother-tn227-dr223cl-complete-rebuild-kit", "brother tn227 dr223cl wt223cl bundle", "Brother HL-L3270CDW / L3770CDW Drum + Toner Rebuild Guide"),
    ("kyocera-maintenance-kit-ecosys-office", "kyocera ecosys maintenance kit amazon", "Kyocera ECOSYS Long-Life Maintenance Kits Buyer Guide"),
]
assert len(PART_PAGES) == 45
for sl, kw, tt in PART_PAGES:
    prods = ["brother-dr830-drum-unit", "brother-dr730-drum-unit", "brother-dr920-drum-unit", "tripp-lite-surge-laser-safe"]
    if "229" in sl or "223" in sl or "431" in sl or "wt" in sl or "bu" in sl:
        prods = ["brother-dr229cl-drum-kit", "brother-wt229cl-waste-toner", "brother-tn229xl-4pack-compat", "tripp-lite-surge-laser-safe"]
    elif "epson" in sl or "t04d1" in sl or "c9345" in sl or "et-" in sl:
        prods = ["epson-t04d1-maintenance-box", "epson-c9345-maintenance-box", "epson-502-oem-bottles", "epson-542-oem-pigment"]
    elif "canon" in sl or "mc-g" in sl or "gx" in sl:
        prods = ["canon-mcg01-mcg03-maintenance", "canon-gi26-oem-pigment", "canon-maxify-gx7021-megatank", "tripp-lite-surge-laser-safe"]
    add_entry(sl, "drum-units-maintenance-boxes-and-parts", False, True, kw, "transactional-part-buy", tt,
              f"100% transactional Amazon US parts buyer guide: {tt}.", prods)

# ==============================================================================
# 13. OFFICE PAPER & PRINT STATION GEAR (50 EXCLUSIVE TRANSACTIONAL PAGES)
# ==============================================================================
PAPER_GEAR_PAGES = [
    ("best-20lb-copy-paper-cases-5000-sheets", "best 20lb copy paper case 5000 sheets amazon", "Best 20 lb Bulk Copy Paper Cases (5,000 Sheets) on Amazon"),
    ("best-24lb-duplex-laser-paper-no-bleed", "best 24lb laser printer paper duplex amazon", "Best 24 lb Duplex Laser Paper (Zero Show-Through) on Amazon"),
    ("best-28lb-32lb-color-flyer-printer-paper", "best 28lb 32lb color presentation paper amazon", "Best 28 lb & 32 lb Color Flyer Paper for Office Printers"),
    ("hammermill-copy-plus-10-ream-case-guide", "hammermill copy plus 10 ream case amazon", "Hammermill Copy Plus 10-Ream Case (5,000 Sheets) Guide"),
    ("amazon-basics-8-ream-copy-paper-case", "amazon basics 8 ream copy paper case", "Amazon Basics 20 lb Copy Paper 8-Ream Case Buyer Guide"),
    ("hammermill-24lb-laser-print-paper-case", "hammermill 24 lb laser print paper case", "Hammermill 24 lb Laser Print Paper (98 Bright) Case Guide"),
    ("hammermill-28lb-color-copy-digital-paper", "hammermill 28 lb color copy paper amazon", "Hammermill 28 lb Color Copy Digital Paper Buyer Guide"),
    ("best-legal-size-85x14-office-paper", "best legal size 8.5x14 printer paper amazon", "Best 8.5x14 Legal Size Printer Paper Cases on Amazon US"),
    ("best-11x17-ledger-tabloid-printer-paper", "best 11x17 ledger printer paper amazon", "Best 11x17 Ledger & Tabloid Paper for Office Printers"),
    ("best-3-hole-punched-printer-paper-cases", "best 3 hole punched copy paper case amazon", "Best 3-Hole Punched Office Paper Cases for Binders"),
    ("best-high-brightness-98-100-laser-paper", "best 98 bright printer paper office amazon", "Best 98–100 Bright Printer Paper for Client Proposals"),
    ("best-recycled-office-copy-paper-low-dust", "best recycled office copy paper low jam", "Best Low-Dust Recycled Copy Paper Cases on Amazon US"),
    ("best-cardstock-for-office-laser-and-tanks", "best cardstock for laser and ink tank printers", "Best 65 lb–80 lb Office Cardstock for Menus & Mailers"),
    ("best-inkjet-brochure-matte-paper-ecotank", "best matte brochure paper for ecotank amazon", "Best Two-Sided Matte Brochure Paper for EcoTank & MegaTank"),
    ("best-rolling-printer-stands-with-storage", "best rolling printer stand with paper storage", "Best Heavy-Duty Rolling Office Printer Stands on Amazon"),
    ("best-under-desk-printer-carts-small-office", "best under desk rolling printer cart office", "Best Under-Desk Rolling Printer Carts for Small Offices"),
    ("best-wide-printer-tables-for-dual-tray-mfps", "best wide printer stand for heavy mfp", "Best Wide Printer Tables for 50-lb Workgroup Laser MFPs"),
    ("best-duplex-document-scanners-for-offices", "best duplex adf document scanner office amazon", "Best Duplex ADF Document Scanners to Cut Copying Costs"),
    ("ricoh-scansnap-ix1600-office-scanner-guide", "ricoh fujitsu scansnap ix1600 amazon review", "Ricoh ScanSnap iX1600 Duplex Scanner Buyer Guide"),
    ("brother-ads-1700w-compact-scanner-guide", "brother ads 1700w desktop scanner amazon", "Brother ADS-1700W Compact Office Scanner Buyer Guide"),
    ("best-usb-printer-cables-shielded-10ft", "best shielded usb b printer cable 10ft", "Best Shielded USB-A/USB-C to USB-B Office Printer Cables"),
    ("best-cat6-ethernet-patch-cables-printers", "best cat6 ethernet cables for office printers", "Best Cat6 Ethernet Cables for Reliable Network Printing"),
    ("best-check-stock-paper-for-micr-lasers", "best blank check stock paper quickbooks amazon", "Best Blank Security Check Paper for QuickBooks & Lasers"),
    ("best-100-percent-cotton-law-firm-paper", "best cotton resume legal letterhead paper", "Best 25% Cotton Legal & Executive Letterhead Paper"),
    ("best-shipping-label-sheets-for-laser-printers", "best 2-up shipping label sheets laser printer", "Best Half-Sheet Shipping Labels for Monochrome Lasers"),
    ("best-thermal-4x6-label-printers-to-save-toner", "best 4x6 thermal shipping label printer amazon", "Best 4x6 Thermal Label Printers to Stop Wasting Toner"),
    ("best-window-and-security-envelopes-laser-safe", "best laser safe security envelopes 500 box", "Best Laser-Safe #10 Security Envelopes (500-Count Boxes)"),
    ("best-paper-cutters-and-trimmers-small-office", "best heavy duty paper cutter trimmer office", "Best Heavy-Duty Guillotine Paper Cutters for Print Stations"),
    ("best-electric-desk-staplers-for-packets", "best electric automatic stapler small office", "Best Heavy-Duty Electric Staplers for Closing Packets"),
    ("best-cross-cut-shredders-for-print-stations", "best small office paper shredder cross cut", "Best Quiet Micro-Cut Shredders for Office Print Stations"),
    ("boise-x9-vs-hammermill-20lb-case-buyer-guide", "boise x9 vs hammermill copy paper case", "Boise X-9 vs. Hammermill 20 lb Paper Cases: Amazon Guide"),
    ("hp-papers-office20-vs-laserjet-24lb-case", "hp papers 20lb vs 24lb laser paper amazon", "HP Office20 vs. HP LaserJet 24 lb Paper Cases on Amazon"),
    ("best-colored-copy-paper-packs-office-filing", "best pastel colored copy paper ream office", "Best Colored Copy Paper Packs for Low-Cost Filing Tabs"),
    ("best-carbonless-2-part-ncr-laser-paper", "best carbonless 2 part laser printer paper", "Best 2-Part Carbonless NCR Paper for Invoices & Work Orders"),
    ("best-waterproof-synthetic-printer-paper-laser", "best waterproof tearproof laser paper amazon", "Best Waterproof Synthetic Laser Paper for Jobsite Manuals"),
    ("best-heavy-duty-120lb-cover-stock-laser", "best 100lb 110lb cardstock office printer", "Best 110 lb Index Cardstock for Office Dividers & Covers"),
    ("best-acoustic-printer-enclosure-mats-pads", "best anti vibration printer mat office desk", "Best Anti-Vibration & Sound-Dampening Printer Desk Mats"),
    ("best-print-server-ethernet-adapters-office", "best usb print server ethernet adapter amazon", "Best Network Print Server Adapters for Legacy USB Lasers"),
    ("best-lockable-paper-and-toner-supply-cabinets", "best office toner paper storage cabinet", "Best Compact Steel Supply Cabinets for Toner & Ream Stock"),
    ("best-3-ring-binders-and-index-dividers-bulk", "best bulk 3 ring binders printable dividers", "Best Bulk Office Binders & Printable Tabs for Closing Kits"),
    ("brother-ads-3100-high-speed-desk-scanner", "brother ads 3100 high speed scanner amazon", "Brother ADS-3100 40 ppm Duplex Scanner Buyer Guide"),
    ("epson-workforce-es-400-ii-office-scanner", "epson workforce es 400 ii duplex scanner", "Epson WorkForce ES-400 II Duplex Document Scanner Guide"),
    ("best-presentation-folders-for-real-estate", "best bulk presentation pocket folders amazon", "Best Bulk Presentation Folders for Client Print Packets"),
    ("best-sticky-notes-and-sign-here-flags-bulk", "best sign here flags bulk law real estate", "Best Bulk 'Sign Here' Flags for Printed Closing Packets"),
    ("best-11x17-three-hole-punched-ledger-paper", "best 11x17 3 hole punched ledger paper", "Best 11x17 3-Hole Punched Ledger Paper for Engineering"),
    ("best-24lb-legal-size-contract-paper-reams", "best 24lb legal size 8.5x14 paper amazon", "Best 24 lb 8.5x14 Legal Paper for Double-Sided Contracts"),
    ("best-4-up-5-up-perforated-invoice-paper", "best perforated invoice statement paper laser", "Best Micro-Perforated Laser Paper for Statements & Receipts"),
    ("best-wireless-usb-print-adapters-small-office", "best wireless printer adapter small office", "Best Wireless Print Adapters for Older Ethernet/USB Lasers"),
    ("best-desk-side-paper-recycling-bins-office", "best office paper recycling bin print station", "Best Under-Desk Paper Recycling Bins for Print Stations"),
    ("complete-small-office-print-station-bundle", "complete small office printer paper toner kit", "Complete Small-Office Print Station Bundle Checklist (Amazon)"),
]
assert len(PAPER_GEAR_PAGES) == 50
for sl, kw, tt in PAPER_GEAR_PAGES:
    prods = ["hammermill-20lb-copy-10ream-case", "hammermill-24lb-laser-case", "amazon-basics-20lb-8ream-case", "printer-stand-rolling-cabinet"]
    if "28lb" in sl or "matte" in sl or "cardstock" in sl:
        prods = ["hammermill-28lb-color-copy-paper", "hammermill-24lb-laser-case", "epson-ecotank-pro-et-5850", "canon-maxify-gx7021-megatank"]
    elif "legal" in sl:
        prods = ["hammermill-legal-85x14-paper", "hammermill-24lb-laser-case", "brother-hl-l2460dw-mono-laser", "canon-imageclass-mf465dw"]
    elif "11x17" in sl or "ledger" in sl:
        prods = ["hammermill-ledger-11x17-paper", "brother-mfc-j6955dw-11x17", "epson-ecotank-pro-et-5850", "hammermill-24lb-laser-case"]
    elif "scanner" in sl or "scansnap" in sl or "ads-" in sl or "es-400" in sl:
        prods = ["scansnap-ix1600-duplex-scanner", "brother-ads-1700w-compact-scanner", "brother-hl-l2460dw-mono-laser", "hammermill-24lb-laser-case"]
    elif "stand" in sl or "cart" in sl or "table" in sl or "cabinet" in sl:
        prods = ["printer-stand-rolling-cabinet", "hammermill-20lb-copy-10ream-case", "tripp-lite-surge-laser-safe", "brother-mfc-l3780cdw-color-laser"]
    add_entry(sl, "office-printer-paper-and-print-station-gear", False, True, kw, "transactional-paper-gear", tt,
              f"100% transactional Amazon US paper & print-station guide: {tt}.", prods)

# Wire deterministic internal relatedPaths (4-6 per entry)
BY_PILLAR = {}
for e in entries:
    BY_PILLAR.setdefault(e["pillar"], []).append(e)

CALC_PATHS = [
    "/printer-cost-per-page-calculator/",
    "/laser-vs-ink-tank-tco-calculator/",
    "/printer-break-even-volume-calculator/",
]

for idx, e in enumerate(entries):
    pil = e["pillar"]
    rel = []
    if not e["isPillar"]:
        rel.append(f"/{pil}/")
    siblings = [s["path"] for s in BY_PILLAR[pil] if s["path"] != e["path"] and not s["isPillar"]]
    if siblings:
        n = len(siblings)
        for offset in (1, 3, 7):
            cand = siblings[(idx + offset) % n]
            if cand not in rel:
                rel.append(cand)
    for cp in CALC_PATHS:
        if len(rel) >= 5:
            break
        if cp not in rel:
            rel.append(cp)
    e["relatedPaths"] = rel[:5]

(DATA / "keyword_map.json").write_text(json.dumps(entries, indent=2))
print(f"Generated {len(entries)} keyword_map entries.")
