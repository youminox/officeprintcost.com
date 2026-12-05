"use client";

import Link from "next/link";
import { useState } from "react";

interface OrbitFactor {
  k: string;
  name: string;
  impact: string;
  d: string;
  href: string;
}

const FACTORS: OrbitFactor[] = [
  {
    k: "upfront",
    name: "Upfront Price",
    impact: "$129 → $849",
    d: "Low-priced printers lure offices with $119 stickers and costly tiny cartridges. Paying $180–$350 more upfront often breaks even inside 6–9 months.",
    href: "/printer-break-even-volume-calculator/",
  },
  {
    k: "starter",
    name: "Inbox Starter Yield",
    impact: "300 → 7,500 pgs",
    d: "Starter toners with 700 pages force an immediate Year 1 replacement bill; EcoTanks and MegaTanks include years of bottled ink in the box.",
    href: "/page-yield-iso-standards-and-coverage-math/starter-inbox-cartridge-yield-trap-math/",
  },
  {
    k: "yield",
    name: "XL Replacement Yield",
    impact: "1,200 → 14,000 pgs",
    d: "High-yield XL and XXL cartridges (TN830XL, HP 148X, GI-26) slash supply cost per page by 35%–55% compared to standard-size SKUs.",
    href: "/compatible-and-oem-toner-cartridges/",
  },
  {
    k: "drum",
    name: "Drum & Waste Box",
    impact: "0.2¢ – 0.8¢ / pg",
    d: "Brother lasers separate the DR830/DR229CL drum from toner; ink tanks use replaceable T04D1 or MC-G01 waste pads every 25k–50k pages.",
    href: "/drum-units-maintenance-boxes-and-parts/",
  },
  {
    k: "coverage",
    name: "Coverage %",
    impact: "5% ISO → 20% Flyer",
    d: "Dense 10% legal agreements consume nearly 1.85x more toner than ISO 5% benchmarks, cutting a 3,000-page cartridge down to ~1,620 real pages.",
    href: "/page-yield-iso-standards-and-coverage-math/",
  },
  {
    k: "color",
    name: "Color Page Ratio",
    impact: "0% → 50% Color",
    d: "Color laser pages cost 11¢–18¢ OEM vs. 1.0¢–2.2¢ on pigment ink tanks. Keep accidental color logos off B&W invoices.",
    href: "/laser-vs-ink-tank-comparisons/",
  },
  {
    k: "compat",
    name: "OEM vs. Compatible",
    impact: "-60% to -75% Cost",
    d: "Pre-chipped compatible toners save $600–$1,400 over 3 years on Brother and Canon lasers, while genuine ink tank bottles are already pennies per page.",
    href: "/oem-vs-compatible-consumable-economics/",
  },
  {
    k: "paper",
    name: "Duplex & Paper Stock",
    impact: "-48% Sheet Spend",
    d: "Auto-duplex defaults plus 10-ream 20 lb cases ($6.80/ream) vs. retail single reams ($11+) cut annual paper bills by nearly half.",
    href: "/office-printer-paper-and-print-station-gear/",
  },
];

export default function PrintCostOrbit() {
  const [selected, setSelected] = useState<OrbitFactor>(FACTORS[0]);

  return (
    <section className="wrap py-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <span className="eyebrow">8 TCO Variables</span>
          <h2 className="section-title mt-3 text-opcink">
            What Actually Drives Your 3-Year Office Print Cost
          </h2>
          <p className="mt-4 text-base text-[var(--muted)]">
            Hover or click any node in the cost orbit to see how hardware upfront cost, starter yield, coverage density, and supplies shape your 36-month budget.
          </p>

          <div className="mt-7 rounded-3xl border border-[#10b981]/35 bg-gradient-to-br from-opcsky to-white p-6 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-opccyandeep">
                Selected Cost Variable
              </span>
              <span className="rounded-full bg-[#071320] px-3 py-0.5 text-xs font-bold text-[#a3e635]">
                {selected.impact}
              </span>
            </div>
            <h3 className="mt-2 font-display text-2xl font-extrabold text-opcink">
              {selected.name}
            </h3>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {selected.d}
            </p>
            <Link
              href={selected.href}
              className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-opccyandeep hover:underline"
            >
              Explore this cost guide →
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[440px]">
          <div className="orbit">
            <div className="orbit-ring" />
            <div className="orbit-ring r2" />

            <div className="absolute inset-[29%] grid place-items-center rounded-full bg-gradient-to-br from-[#071320] to-[#0a2a3c] p-4 text-center text-white shadow-2xl border border-white/15">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#a3e635]">
                  36-Month TCO
                </p>
                <p className="mt-1 font-display text-xl font-extrabold">
                  {selected.impact}
                </p>
                <p className="mt-0.5 text-[11px] text-white/75">{selected.name}</p>
              </div>
            </div>

            <div className="orbit-spin">
              {FACTORS.map((f, i) => {
                const angle = (i / FACTORS.length) * Math.PI * 2;
                const x = 50 + Math.cos(angle) * 43;
                const y = 50 + Math.sin(angle) * 43;
                const active = selected.k === f.k;
                return (
                  <div
                    key={f.k}
                    className="orbit-item absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${x.toFixed(2)}%`, top: `${y.toFixed(2)}%` }}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setSelected(f)}
                      onFocus={() => setSelected(f)}
                      onClick={() => setSelected(f)}
                      className={`rounded-2xl border px-3 py-2 text-center shadow-md transition ${
                        active
                          ? "border-[#10b981] bg-[#071320] text-[#a3e635] scale-105"
                          : "border-[var(--line)] bg-white text-opcink hover:border-opccyan"
                      }`}
                    >
                      <span className="block font-display text-[11px] font-extrabold whitespace-nowrap">
                        {f.name}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
