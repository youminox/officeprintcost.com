#!/usr/bin/env python3
"""Builds src/data/printers.json with 75 authentic US small-office laser, ink-tank, and cartridge printers."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src/data/printers.json"

# Fields: slug, brand, model, name, tech, isMfp, duplex, ppmMono, ppmColor, recMonthlyMax,
# upfrontPriceUsd, inboxBlackYield, inboxColorYield, consumableCode,
# oemBlackCostUsd, oemBlackYield, oemColorSetCostUsd, oemColorYield,
# compatBlackCostUsd, compatBlackYield, compatColorSetCostUsd, compatColorYield,
# drumCode, drumCostUsd, drumYield, bestFor
RAW = [
    # --- Monochrome Lasers (26 models) ---
    ("brother-hl-l2460dw", "Brother", "HL-L2460DW", "Brother HL-L2460DW Compact Mono Laser", "mono-laser", False, True, 36, 0, 2500, 159, 700, 0, "TN830XL", 88.99, 3000, 0, 0, 24.99, 3000, 0, 0, "DR830", 124.99, 15000, "Solo desks & compact legal offices"),
    ("brother-hl-l2405w", "Brother", "HL-L2405W", "Brother HL-L2405W Entry Mono Laser", "mono-laser", False, False, 30, 0, 2000, 119, 700, 0, "TN830", 49.99, 1200, 0, 0, 21.99, 3000, 0, 0, "DR830", 124.99, 15000, "Low-volume B&W shipping & invoice desks"),
    ("brother-dcp-l2640dw", "Brother", "DCP-L2640DW", "Brother DCP-L2640DW Mono Laser MFP", "mono-laser", True, True, 36, 0, 2500, 219, 700, 0, "TN830XL", 88.99, 3000, 0, 0, 24.99, 3000, 0, 0, "DR830", 124.99, 15000, "Reception & back-office copy/scan stations"),
    ("brother-mfc-l2820dw", "Brother", "MFC-L2820DW", "Brother MFC-L2820DW All-in-One Mono Laser", "mono-laser", True, True, 36, 0, 2500, 249, 700, 0, "TN830XL", 88.99, 3000, 0, 0, 24.99, 3000, 0, 0, "DR830", 124.99, 15000, "2–5 person offices needing fax/ADF + duplex"),
    ("brother-mfc-l2900dw", "Brother", "MFC-L2900DW", "Brother MFC-L2900DW Duplex Scan Mono MFP", "mono-laser", True, True, 36, 0, 2500, 299, 1200, 0, "TN830XL", 88.99, 3000, 0, 0, 24.99, 3000, 0, 0, "DR830", 124.99, 15000, "Accounting & clinic intake duplex scanning"),
    ("brother-hl-l2350dw", "Brother", "HL-L2350DW", "Brother HL-L2350DW Legacy Mono Laser", "mono-laser", False, True, 32, 0, 2000, 149, 700, 0, "TN760", 84.99, 3000, 0, 0, 19.99, 3000, 0, 0, "DR730", 119.99, 12000, "Budget B&W duplex office workhorse"),
    ("brother-mfc-l2750dw", "Brother", "MFC-L2750DW", "Brother MFC-L2750DW Business Mono MFP", "mono-laser", True, True, 36, 0, 2000, 279, 700, 0, "TN760", 84.99, 3000, 0, 0, 19.99, 3000, 0, 0, "DR730", 119.99, 12000, "Single-pass duplex scan B&W fleets"),
    ("brother-hl-l5210dw", "Brother", "HL-L5210DW", "Brother HL-L5210DW Workgroup Mono Laser", "mono-laser", False, True, 50, 0, 5000, 319, 3000, 0, "TN920XL", 134.99, 6000, 0, 0, 34.99, 6000, 0, 0, "DR920", 169.99, 45000, "High-volume 5–15 person law & CPA suites"),
    ("brother-hl-l6210dw", "Brother", "HL-L6210DW", "Brother HL-L6210DW High-Capacity Mono Laser", "mono-laser", False, True, 52, 0, 7500, 399, 3000, 0, "TN920XXL", 169.99, 11000, 0, 0, 44.99, 11000, 0, 0, "DR920", 169.99, 45000, "Shared departmental B&W print pools"),
    ("brother-mfc-l5915dw", "Brother", "MFC-L5915DW", "Brother MFC-L5915DW Workgroup Mono MFP", "mono-laser", True, True, 50, 0, 5000, 549, 3000, 0, "TN920XXL", 169.99, 11000, 0, 0, 44.99, 11000, 0, 0, "DR920", 169.99, 45000, "Busy medical billing & title offices"),
    ("brother-hl-l5200dw", "Brother", "HL-L5200DW", "Brother HL-L5200DW Enterprise Mono Laser", "mono-laser", False, True, 42, 0, 3500, 289, 2000, 0, "TN880", 139.99, 12000, 0, 0, 32.99, 12000, 0, 0, "DR820", 149.99, 30000, "Ultra-low CPP monochrome contract runs"),
    ("brother-hl-l6300dw", "Brother", "HL-L6300DW", "Brother HL-L6300DW Heavy-Duty Mono Laser", "mono-laser", False, True, 48, 0, 5000, 429, 3000, 0, "TN880", 139.99, 12000, 0, 0, 32.99, 12000, 0, 0, "DR820", 149.99, 30000, "10–25 person offices replacing copier leases"),
    ("hp-laserjet-m209dw", "HP", "LaserJet M209dw", "HP LaserJet M209dw Compact Mono", "mono-laser", False, True, 30, 0, 2000, 159, 700, 0, "HP 134X", 82.99, 2400, 0, 0, 34.99, 2400, 0, 0, "Integrated", 0, 0, "Micro-offices needing fast duplex B&W"),
    ("hp-laserjet-m234dw", "HP", "LaserJet MFP M234dw", "HP LaserJet MFP M234dw Mono All-in-One", "mono-laser", True, True, 30, 0, 2000, 219, 700, 0, "HP 134X", 82.99, 2400, 0, 0, 34.99, 2400, 0, 0, "Integrated", 0, 0, "Home & micro-office scan/copy desks"),
    ("hp-laserjet-pro-4001dw", "HP", "LaserJet Pro 4001dw", "HP LaserJet Pro 4001dw Office Mono", "mono-laser", False, True, 42, 0, 4000, 289, 2900, 0, "HP 148X", 214.99, 9500, 0, 0, 58.99, 9500, 0, 0, "Integrated", 0, 0, "Small-office teams printing 1,500–4,000 B&W/mo"),
    ("hp-laserjet-pro-4101fdw", "HP", "LaserJet Pro MFP 4101fdw", "HP LaserJet Pro MFP 4101fdw Mono", "mono-laser", True, True, 42, 0, 4000, 449, 2900, 0, "HP 148X", 214.99, 9500, 0, 0, 58.99, 9500, 0, 0, "Integrated", 0, 0, "Law, CPA & clinic front desks (42 ppm MFP)"),
    ("hp-laserjet-pro-m404dn", "HP", "LaserJet Pro M404dn", "HP LaserJet Pro M404dn Ethernet Mono", "mono-laser", False, True, 40, 0, 4000, 299, 3000, 0, "HP 58X", 219.99, 10000, 0, 0, 49.99, 10000, 0, 0, "Integrated", 0, 0, "Wired office workgroups using 58X toner"),
    ("hp-laserjet-m110w", "HP", "LaserJet M110w", "HP LaserJet M110w Ultra-Compact Mono", "mono-laser", False, False, 21, 0, 1000, 129, 300, 0, "HP 141A", 54.99, 950, 0, 0, 24.99, 950, 0, 0, "Integrated", 0, 0, "Low-volume shipping & reception (<200/mo)"),
    ("canon-imageclass-lbp122dw", "Canon", "imageCLASS LBP122dw", "Canon imageCLASS LBP122dw Mono Laser", "mono-laser", False, True, 30, 0, 1500, 149, 700, 0, "Canon 071H", 89.99, 2500, 0, 0, 31.99, 2500, 0, 0, "Integrated", 0, 0, "Compact executive desks"),
    ("canon-imageclass-mf273dw", "Canon", "imageCLASS MF273dw", "Canon imageCLASS MF273dw Mono MFP", "mono-laser", True, True, 30, 0, 2000, 229, 700, 0, "Canon 071H", 89.99, 2500, 0, 0, 31.99, 2500, 0, 0, "Integrated", 0, 0, "Small offices needing low-cost Canon MFP"),
    ("canon-imageclass-lbp246dw", "Canon", "imageCLASS LBP246dw", "Canon imageCLASS LBP246dw Fast Mono", "mono-laser", False, True, 42, 0, 4000, 279, 3100, 0, "Canon 070H", 229.99, 10200, 0, 0, 54.99, 10200, 0, 0, "Integrated", 0, 0, "High-speed B&W contracts & tax forms"),
    ("canon-imageclass-mf465dw", "Canon", "imageCLASS MF465dw", "Canon imageCLASS MF465dw Workgroup MFP", "mono-laser", True, True, 42, 0, 4000, 449, 3100, 0, "Canon 070H", 229.99, 10200, 0, 0, 54.99, 10200, 0, 0, "Integrated", 0, 0, "Mid-volume offices wanting single-pass scan"),
    ("canon-imageclass-mf455dw", "Canon", "imageCLASS MF455dw", "Canon imageCLASS MF455dw Mono MFP", "mono-laser", True, True, 40, 0, 4000, 399, 3100, 0, "Canon 057H", 214.99, 10000, 0, 0, 48.99, 10000, 0, 0, "Integrated", 0, 0, "Law & accounting offices on 057H toner"),
    ("kyocera-ecosys-pa4500x", "Kyocera", "ECOSYS PA4500x", "Kyocera ECOSYS PA4500x Long-Life Mono", "mono-laser", False, True, 47, 0, 8000, 549, 6000, 0, "TK-3402", 149.99, 12500, 0, 0, 59.99, 12500, 0, 0, "Ceramic Drum", 0, 300000, "Ultra-low-CPP high-volume B&W (300k drum)"),
    ("lexmark-ms431dn", "Lexmark", "MS431dn", "Lexmark MS431dn Business Mono Laser", "mono-laser", False, True, 42, 0, 5000, 299, 3000, 0, "55B1H00", 239.99, 15000, 0, 0, 69.99, 15000, 0, 0, "55B0ZA0", 64.99, 40000, "High-yield 15k toner office workgroups"),
    ("xerox-b230dni", "Xerox", "B230/DNI", "Xerox B230 Compact Mono Laser", "mono-laser", False, True, 36, 0, 2500, 179, 1200, 0, "006R04400", 129.99, 3000, 0, 0, 42.99, 3000, 0, 0, "013R00691", 79.99, 12000, "Compact AirPrint/Chromebook B&W offices"),

    # --- Color Lasers (22 models) ---
    ("brother-hl-l3280cdw", "Brother", "HL-L3280CDW", "Brother HL-L3280CDW Compact Color Laser", "color-laser", False, True, 27, 27, 2500, 299, 1000, 1000, "TN229XL", 104.99, 3000, 359.99, 2300, 32.99, 3000, 89.99, 2300, "DR229CL", 189.99, 30000, "Small teams needing sharp occasional color"),
    ("brother-hl-l3220cdw", "Brother", "HL-L3220CDW", "Brother HL-L3220CDW Entry Color Laser", "color-laser", False, False, 19, 19, 1500, 249, 1000, 1000, "TN229", 69.99, 1500, 219.99, 1200, 29.99, 3000, 89.99, 2300, "DR229CL", 189.99, 30000, "Light color reports & single-sided flyers"),
    ("brother-mfc-l3720cdw", "Brother", "MFC-L3720CDW", "Brother MFC-L3720CDW Color Laser MFP", "color-laser", True, True, 19, 19, 1500, 399, 1000, 1000, "TN229XL", 104.99, 3000, 359.99, 2300, 32.99, 3000, 89.99, 2300, "DR229CL", 189.99, 30000, "Boutique clinics & small admin offices"),
    ("brother-mfc-l3780cdw", "Brother", "MFC-L3780CDW", "Brother MFC-L3780CDW Fast Color Laser MFP", "color-laser", True, True, 31, 31, 3000, 499, 1500, 1000, "TN229XL", 104.99, 3000, 359.99, 2300, 32.99, 3000, 89.99, 2300, "DR229CL", 189.99, 30000, "Real estate & insurance agencies (duplex ADF)"),
    ("brother-hl-l3270cdw", "Brother", "HL-L3270CDW", "Brother HL-L3270CDW Legacy Color Laser", "color-laser", False, True, 25, 25, 1500, 289, 1000, 1000, "TN227", 89.99, 3000, 289.99, 2300, 24.99, 3000, 69.99, 2300, "DR223CL", 159.99, 18000, "Offices maximizing TN227 compatible savings"),
    ("brother-mfc-l3770cdw", "Brother", "MFC-L3770CDW", "Brother MFC-L3770CDW Legacy Color MFP", "color-laser", True, True, 25, 25, 2000, 449, 1000, 1000, "TN227", 89.99, 3000, 289.99, 2300, 24.99, 3000, 69.99, 2300, "DR223CL", 159.99, 18000, "Popular TN227 color MFP fleet"),
    ("brother-hl-l8360cdw", "Brother", "HL-L8360CDW", "Brother HL-L8360CDW Business Color Laser", "color-laser", False, True, 33, 33, 4000, 449, 3000, 1800, "TN436", 139.99, 6500, 499.99, 6500, 39.99, 6500, 119.99, 6500, "DR431CL", 189.99, 30000, "5–20 person offices with high color volume"),
    ("brother-mfc-l8905cdw", "Brother", "MFC-L8905CDW", "Brother MFC-L8905CDW Workgroup Color MFP", "color-laser", True, True, 33, 33, 4000, 649, 3000, 1800, "TN436", 139.99, 6500, 499.99, 6500, 39.99, 6500, 119.99, 6500, "DR431CL", 189.99, 30000, "Workgroup color proposals & duplex scanning"),
    ("hp-color-laserjet-3201dw", "HP", "Color LaserJet Pro 3201dw", "HP Color LaserJet Pro 3201dw", "color-laser", False, True, 26, 26, 2500, 329, 1250, 700, "HP 218X", 119.99, 3200, 439.99, 2500, 49.99, 3200, 149.99, 2500, "Integrated", 0, 0, "Compact corporate color desktop printer"),
    ("hp-color-laserjet-3301fdw", "HP", "Color LaserJet Pro MFP 3301fdw", "HP Color LaserJet Pro MFP 3301fdw", "color-laser", True, True, 26, 26, 2500, 479, 1250, 700, "HP 218X", 119.99, 3200, 439.99, 2500, 49.99, 3200, 149.99, 2500, "Integrated", 0, 0, "Small offices wanting compact HP color MFP"),
    ("hp-color-laserjet-4201dw", "HP", "Color LaserJet Pro 4201dw", "HP Color LaserJet Pro 4201dw", "color-laser", False, True, 35, 35, 4000, 449, 2000, 1000, "HP 210X", 174.99, 7500, 679.99, 5500, 64.99, 7500, 199.99, 5500, "Integrated", 0, 0, "Fast 35 ppm team color laser"),
    ("hp-color-laserjet-4301fdw", "HP", "Color LaserJet Pro MFP 4301fdw", "HP Color LaserJet Pro MFP 4301fdw", "color-laser", True, True, 35, 35, 4000, 599, 2000, 1000, "HP 210X", 174.99, 7500, 679.99, 5500, 64.99, 7500, 199.99, 5500, "Integrated", 0, 0, "Mid-size teams printing marketing & decks"),
    ("hp-color-laserjet-m255dw", "HP", "Color LaserJet Pro M255dw", "HP Color LaserJet Pro M255dw", "color-laser", False, True, 22, 22, 2000, 349, 800, 700, "HP 206X", 114.99, 3150, 419.99, 2450, 39.99, 3150, 129.99, 2450, "Integrated", 0, 0, "Offices using 206X compatible toner"),
    ("hp-color-laserjet-m283fdw", "HP", "Color LaserJet Pro MFP M283fdw", "HP Color LaserJet Pro MFP M283fdw", "color-laser", True, True, 22, 22, 2500, 499, 800, 700, "HP 206X", 114.99, 3150, 419.99, 2450, 39.99, 3150, 129.99, 2450, "Integrated", 0, 0, "Small business color MFP on 206X"),
    ("hp-color-laserjet-m454dw", "HP", "Color LaserJet Pro M454dw", "HP Color LaserJet Pro M454dw", "color-laser", False, True, 28, 28, 4000, 479, 2400, 1200, "HP 414X", 184.99, 7500, 689.99, 6000, 59.99, 7500, 189.99, 6000, "Integrated", 0, 0, "High-yield 414X color laser offices"),
    ("canon-imageclass-lbp632cdw", "Canon", "imageCLASS LBP632Cdw", "Canon imageCLASS LBP632Cdw Color Laser", "color-laser", False, True, 22, 22, 2000, 279, 1200, 680, "Canon 067H", 114.99, 3130, 389.99, 2350, 36.99, 3130, 114.99, 2350, "Integrated", 0, 0, "Compact legal & financial color packets"),
    ("canon-imageclass-mf656cdw", "Canon", "imageCLASS MF656Cdw", "Canon imageCLASS MF656Cdw Color MFP", "color-laser", True, True, 22, 22, 2500, 429, 1350, 680, "Canon 067H", 114.99, 3130, 389.99, 2350, 36.99, 3130, 114.99, 2350, "Integrated", 0, 0, "Single-pass duplex scan color MFP value pick"),
    ("canon-imageclass-lbp674cdw", "Canon", "imageCLASS LBP674Cdw", "Canon imageCLASS LBP674Cdw Fast Color", "color-laser", False, True, 35, 35, 4000, 399, 2100, 1100, "Canon 069H", 184.99, 7600, 649.99, 5500, 59.99, 7600, 179.99, 5500, "Integrated", 0, 0, "Fast color flyers & client presentations"),
    ("canon-imageclass-mf753cdw", "Canon", "imageCLASS MF753Cdw", "Canon imageCLASS MF753Cdw Workgroup Color MFP", "color-laser", True, True, 35, 35, 4000, 569, 2100, 1100, "Canon 069H", 184.99, 7600, 649.99, 5500, 59.99, 7600, 179.99, 5500, "Integrated", 0, 0, "5–15 person color office MFP leader"),
    ("canon-imageclass-mf743cdw", "Canon", "imageCLASS MF743Cdw", "Canon imageCLASS MF743Cdw Legacy Color MFP", "color-laser", True, True, 28, 28, 3500, 549, 2300, 1200, "Canon 055H", 174.99, 7600, 629.99, 5900, 52.99, 7600, 169.99, 5900, "Integrated", 0, 0, "Durable Canon 055H fleet workhorse"),
    ("xerox-c235dni", "Xerox", "C235/DNI", "Xerox C235 Color Laser All-in-One", "color-laser", True, True, 24, 24, 2500, 399, 1500, 1000, "006R04387", 119.99, 3000, 389.99, 2500, 49.99, 3000, 149.99, 2500, "Imaging Kit", 149.99, 30000, "Small creative & office teams"),
    ("kyocera-ecosys-pa2100cx", "Kyocera", "ECOSYS PA2100cx", "Kyocera ECOSYS PA2100cx Long-Life Color", "color-laser", False, True, 22, 22, 3000, 449, 1500, 1500, "TK-5442", 79.99, 2800, 269.99, 2400, 44.99, 2800, 129.99, 2400, "Ceramic Drum", 0, 100000, "Long-life 100k drum color laser"),

    # --- Ink Tank / Supertank / MegaTank Printers (20 models) ---
    ("epson-ecotank-et-2850", "Epson", "EcoTank ET-2850", "Epson EcoTank ET-2850 Duplex Supertank", "ink-tank", True, True, 10, 5, 800, 279, 6500, 5200, "Epson 502", 18.99, 7500, 44.99, 6000, 9.99, 7500, 19.99, 6000, "Maint. Pad", 0, 0, "Micro-office light color brochures (<500/mo)"),
    ("epson-ecotank-et-3850", "Epson", "EcoTank ET-3850", "Epson EcoTank ET-3850 ADF Supertank", "ink-tank", True, True, 15, 8, 1200, 379, 7500, 6000, "Epson 502", 18.99, 7500, 44.99, 6000, 9.99, 7500, 19.99, 6000, "Epson T04D1", 12.99, 25000, "1–4 person offices needing ADF + cheap color"),
    ("epson-ecotank-et-4850", "Epson", "EcoTank ET-4850", "Epson EcoTank ET-4850 Office Supertank", "ink-tank", True, True, 15, 8, 1500, 449, 7500, 6000, "Epson 502", 18.99, 7500, 44.99, 6000, 9.99, 7500, 19.99, 6000, "Epson T04D1", 12.99, 25000, "Small offices wanting touchscreen + fax + tank"),
    ("epson-ecotank-pro-et-5150", "Epson", "EcoTank Pro ET-5150", "Epson EcoTank Pro ET-5150 Pigment", "ink-tank", True, True, 17, 9, 2500, 549, 4500, 2800, "Epson 542", 29.99, 7500, 74.99, 6000, 14.99, 7500, 34.99, 6000, "Epson T04D1", 12.99, 30000, "All-pigment small offices printing 500–2,000/mo"),
    ("epson-ecotank-pro-et-5850", "Epson", "EcoTank Pro ET-5850", "Epson EcoTank Pro ET-5850 Heavy-Duty", "ink-tank", True, True, 25, 25, 3300, 849, 4500, 2800, "Epson 542", 29.99, 7500, 74.99, 6000, 14.99, 7500, 34.99, 6000, "Epson C9345", 19.99, 50000, "Laser-speed color ink tank for 5–15 staff"),
    ("epson-ecotank-pro-et-16600", "Epson", "EcoTank Pro ET-16600", "Epson EcoTank Pro ET-16600 11x17", "ink-tank", True, True, 25, 25, 3300, 999, 4500, 2800, "Epson 542", 29.99, 7500, 74.99, 6000, 14.99, 7500, 34.99, 6000, "Epson C9345", 19.99, 50000, "Architects, contractors & 11x17 color blueprints"),
    ("epson-ecotank-et-m1170", "Epson", "EcoTank ET-M1170", "Epson EcoTank ET-M1170 Monochrome Tank", "ink-tank", False, True, 20, 0, 2000, 279, 11000, 0, "Epson 532", 22.99, 6000, 0, 0, 11.99, 6000, 0, 0, "Epson T04D1", 12.99, 30000, "Ultra-low-wattage B&W tank printing"),
    ("epson-ecotank-et-m2170", "Epson", "EcoTank ET-M2170", "Epson EcoTank ET-M2170 Mono MFP Tank", "ink-tank", True, True, 20, 0, 2000, 349, 11000, 0, "Epson 532", 22.99, 6000, 0, 0, 11.99, 6000, 0, 0, "Epson T04D1", 12.99, 30000, "Low-CPP B&W scanning & invoice stations"),
    ("epson-ecotank-et-15000", "Epson", "EcoTank ET-15000", "Epson EcoTank ET-15000 Wide 13x19", "ink-tank", True, True, 17, 9, 1500, 599, 7500, 6000, "Epson 502", 18.99, 7500, 44.99, 6000, 9.99, 7500, 19.99, 6000, "Epson T04D1", 12.99, 25000, "Real estate & design offices printing 11x17"),
    ("canon-maxify-gx4020", "Canon", "MAXIFY GX4020", "Canon MAXIFY GX4020 Compact MegaTank", "ink-tank", True, True, 18, 13, 2000, 349, 6000, 14000, "Canon GI-26", 31.99, 6000, 89.99, 14000, 15.99, 6000, 36.99, 14000, "Canon MC-G03", 14.99, 25000, "Compact pigment color MegaTank (14k yield)"),
    ("canon-maxify-gx5020", "Canon", "MAXIFY GX5020", "Canon MAXIFY GX5020 Single-Function", "ink-tank", False, True, 24, 15, 3000, 379, 6000, 14000, "Canon GI-26", 31.99, 6000, 89.99, 14000, 15.99, 6000, 36.99, 14000, "Canon MC-G01", 14.99, 30000, "Fast 24 ppm pigment MegaTank for offices"),
    ("canon-maxify-gx6021", "Canon", "MAXIFY GX6021", "Canon MAXIFY GX6021 Office MegaTank", "ink-tank", True, True, 24, 15, 3000, 449, 6000, 14000, "Canon GI-26", 31.99, 6000, 89.99, 14000, 15.99, 6000, 36.99, 14000, "Canon MC-G01", 14.99, 30000, "Real estate, insurance & marketing offices"),
    ("canon-maxify-gx7021", "Canon", "MAXIFY GX7021", "Canon MAXIFY GX7021 Dual-Tray MegaTank", "ink-tank", True, True, 24, 15, 3500, 549, 6000, 14000, "Canon GI-26", 31.99, 6000, 89.99, 14000, 15.99, 6000, 36.99, 14000, "Canon MC-G01", 14.99, 35000, "500-sheet dual-tray pigment color workhorse"),
    ("canon-maxify-gx2020", "Canon", "MAXIFY GX2020", "Canon MAXIFY GX2020 Entry Pigment Tank", "ink-tank", True, True, 15, 10, 1500, 279, 3000, 3000, "Canon GI-25", 22.99, 3000, 56.99, 3000, 12.99, 3000, 26.99, 3000, "Canon MC-G05", 13.99, 20000, "Smallest-footprint pigment MegaTank"),
    ("canon-pixma-g7020", "Canon", "PIXMA G7020", "Canon PIXMA G7020 MegaTank Office", "ink-tank", True, True, 13, 7, 1000, 269, 6000, 7700, "Canon GI-20", 18.99, 6000, 42.99, 7700, 9.99, 6000, 19.99, 7700, "Maint. Pad", 0, 0, "Budget office MegaTank with ADF"),
    ("canon-pixma-g4270", "Canon", "PIXMA G4270", "Canon PIXMA G4270 Wireless MegaTank", "ink-tank", True, False, 11, 6, 800, 229, 6000, 7700, "Canon GI-21", 18.99, 6000, 42.99, 7700, 9.99, 6000, 19.99, 7700, "Canon MC-G04", 12.99, 20000, "Micro-office flyers & light paperwork"),
    ("hp-smart-tank-7301", "HP", "Smart Tank 7301", "HP Smart Tank 7301 Duplex + ADF", "ink-tank", True, True, 15, 9, 1500, 349, 6000, 8000, "HP 32XL / 31", 18.99, 6000, 47.99, 8000, 9.99, 6000, 21.99, 8000, "Thermal Heads", 0, 0, "Small offices wanting user-swappable heads"),
    ("hp-smart-tank-7602", "HP", "Smart Tank 7602", "HP Smart Tank 7602 Business Tank", "ink-tank", True, True, 15, 9, 1500, 399, 6000, 8000, "HP 32XL / 31", 18.99, 6000, 47.99, 8000, 9.99, 6000, 21.99, 8000, "Thermal Heads", 0, 0, "Touchscreen + fax + Ethernet supertank"),
    ("hp-smart-tank-6001", "HP", "Smart Tank 6001", "HP Smart Tank 6001 Duplex Tank", "ink-tank", True, True, 12, 7, 1000, 279, 6000, 8000, "HP 32XL / 31", 18.99, 6000, 47.99, 8000, 9.99, 6000, 21.99, 8000, "Thermal Heads", 0, 0, "Low-cost duplex home & solo office"),
    ("brother-dcp-t720dw", "Brother", "DCP-T720DW", "Brother InkBenefit Tank DCP-T720DW", "ink-tank", True, True, 17, 16, 1500, 319, 7500, 5000, "BTD60BK / BT5001", 17.99, 7500, 38.99, 5000, 9.99, 7500, 18.99, 5000, "Maint. Pad", 0, 0, "Compact Brother refillable color tank"),

    # --- Business Cartridge Inkjets & INKvestment Benchmarks (7 models) ---
    ("brother-mfc-j4335dw", "Brother", "MFC-J4335DW", "Brother MFC-J4335DW INKvestment Tank", "cartridge-inkjet", True, True, 20, 19, 1500, 179, 2500, 1500, "LC406XL", 48.99, 6000, 129.99, 5000, 19.99, 6000, 44.99, 5000, "Integrated", 0, 0, "Hybrid high-yield cartridge office printer"),
    ("brother-mfc-j4535dw", "Brother", "MFC-J4535DW", "Brother MFC-J4535DW Dual-Tray INKvestment", "cartridge-inkjet", True, True, 20, 19, 2000, 249, 2500, 1500, "LC406XL", 48.99, 6000, 129.99, 5000, 19.99, 6000, 44.99, 5000, "Integrated", 0, 0, "Dual-tray small office needing LC406XL"),
    ("brother-mfc-j6555dw", "Brother", "MFC-J6555DW", "Brother MFC-J6555DW 11x17 INKvestment", "cartridge-inkjet", True, True, 28, 28, 2500, 329, 3000, 1500, "LC406XL", 48.99, 6000, 129.99, 5000, 19.99, 6000, 44.99, 5000, "Integrated", 0, 0, "Budget 11x17 construction & CAD offices"),
    ("brother-mfc-j6955dw", "Brother", "MFC-J6955DW", "Brother MFC-J6955DW Pro 11x17 Dual-Tray", "cartridge-inkjet", True, True, 30, 30, 3500, 449, 3000, 1500, "LC406XL", 48.99, 6000, 129.99, 5000, 19.99, 6000, 44.99, 5000, "Integrated", 0, 0, "Fast 30 ppm tabloid dual-tray offices"),
    ("hp-officejet-pro-9125e", "HP", "OfficeJet Pro 9125e", "HP OfficeJet Pro 9125e Color Inkjet", "cartridge-inkjet", True, True, 22, 18, 1500, 249, 500, 400, "HP 936e", 69.99, 2500, 119.99, 1650, 39.99, 2500, 69.99, 1650, "Integrated", 0, 0, "Benchmark comparison vs EcoTank/Laser"),
    ("hp-officejet-pro-9730e", "HP", "OfficeJet Pro 9730e", "HP OfficeJet Pro 9730e Wide 11x17", "cartridge-inkjet", True, True, 22, 18, 1800, 369, 600, 450, "HP 936e", 69.99, 2500, 119.99, 1650, 39.99, 2500, 69.99, 1650, "Integrated", 0, 0, "Wide-format 11x17 cartridge benchmark"),
    ("epson-workforce-wf-4830", "Epson", "WorkForce Pro WF-4830", "Epson WorkForce Pro WF-4830 Cartridge", "cartridge-inkjet", True, True, 25, 12, 1500, 229, 350, 300, "Epson 822XL", 42.99, 1100, 89.99, 1100, 19.99, 1100, 39.99, 1100, "Integrated", 0, 0, "High-CPP cartridge trap comparison baseline"),
]

assert len(RAW) == 75, f"Expected 75 printers, got {len(RAW)}"

printers = []
for row in RAW:
    (
        slug, brand, model, name, tech, is_mfp, duplex, ppm_m, ppm_c, rec_max,
        upfront, inbox_b, inbox_c, code, oem_b_c, oem_b_y, oem_c_c, oem_c_y,
        comp_b_c, comp_b_y, comp_c_c, comp_c_y, drum_code, drum_c, drum_y, best_for
    ) = row
    drum_per_page = round(drum_c / drum_y, 5) if drum_y > 0 else 0.0
    oem_mono_cpp = round((oem_b_c / oem_b_y) + drum_per_page, 4)
    compat_mono_cpp = round((comp_b_c / comp_b_y) + drum_per_page, 4)
    oem_color_cpp = round(oem_mono_cpp + (oem_c_c / oem_c_y), 4) if oem_c_y > 0 else 0.0
    compat_color_cpp = round(compat_mono_cpp + (comp_c_c / comp_c_y), 4) if comp_c_y > 0 else 0.0

    printers.append({
        "slug": slug,
        "brand": brand,
        "model": model,
        "name": name,
        "tech": tech,
        "isMfp": is_mfp,
        "duplex": duplex,
        "ppmMono": ppm_m,
        "ppmColor": ppm_c,
        "recommendedMonthlyMax": rec_max,
        "upfrontPriceUsd": upfront,
        "inboxBlackYield": inbox_b,
        "inboxColorYield": inbox_c,
        "consumableCode": code,
        "oemBlackCostUsd": oem_b_c,
        "oemBlackYield": oem_b_y,
        "oemColorSetCostUsd": oem_c_c,
        "oemColorYield": oem_c_y,
        "compatBlackCostUsd": comp_b_c,
        "compatBlackYield": comp_b_y,
        "compatColorSetCostUsd": comp_c_c,
        "compatColorYield": comp_c_y,
        "drumCode": drum_code,
        "drumCostUsd": drum_c,
        "drumYield": drum_y,
        "oemMonoCppUsd": oem_mono_cpp,
        "compatMonoCppUsd": compat_mono_cpp,
        "oemColorCppUsd": oem_color_cpp,
        "compatColorCppUsd": compat_color_cpp,
        "bestFor": best_for,
    })

OUT.write_text(json.dumps(printers, indent=2))
print(f"Wrote {len(printers)} printers to {OUT}")
