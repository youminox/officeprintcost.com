"use client";

import { useState } from "react";
import { AMAZON_PRODUCTS } from "@/lib/amazon";
import AmazonAffiliateBox from "../AmazonAffiliateBox";

const TABS = [
  { key: "compatible-and-oem-toner-cartridges", label: "Toner Cartridges" },
  { key: "ink-tank-bottles-and-high-yield-ink", label: "Ink Tank Bottles" },
  { key: "best-small-office-printers", label: "Low-TCO Printers" },
  { key: "office-printer-paper-and-print-station-gear", label: "Paper Cases & Scanners" },
];

export default function EssentialSuppliesBlock() {
  const [tab, setTab] = useState(TABS[0].key);
  const filtered = AMAZON_PRODUCTS.filter((p) => p.category === tab).slice(0, 6);

  return (
    <section className="wrap py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Amazon US Supply Hub</span>
          <h2 className="section-title mt-2 text-opcink">
            Verified Toners, Ink Bottles, Printers &amp; Paper Cases
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[var(--muted)]">
            Switch categories below to browse compatible and OEM supplies matched to our 75 benchmarked US small-office printers.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                tab === t.key
                  ? "bg-[#071320] text-[#a3e635] shadow"
                  : "border border-[var(--line)] bg-white text-opcink hover:bg-opcsky"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <AmazonAffiliateBox
        variant="showcase"
        sectionTitle={TABS.find((t) => t.key === tab)?.label || "Office Supplies"}
        sectionSubtitle="Compatible & genuine SKUs routed with Amazon Associates tag officeprintcost.com-20 (US) / officeprintcost.com-21 (ES)."
        products={filtered}
        source="home-supplies-tabs"
      />
    </section>
  );
}
