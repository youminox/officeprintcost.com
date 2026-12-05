"use client";

import { useMemo, useState } from "react";
import { getContextualAmazonProducts } from "@/lib/amazon";
import AmazonAffiliateBox from "./AmazonAffiliateBox";

export default function BreakEvenVolumeTool() {
  const [priceLow, setPriceLow] = useState(149);
  const [cppLowCents, setCppLowCents] = useState(4.8);
  const [priceHigh, setPriceHigh] = useState(399);
  const [cppHighCents, setCppHighCents] = useState(1.2);
  const [monthlyPages, setMonthlyPages] = useState(900);

  const calc = useMemo(() => {
    const diffUsd = priceHigh - priceLow;
    const cppDiffUsd = (cppLowCents - cppHighCents) / 100;
    const breakEvenPages =
      diffUsd > 0 && cppDiffUsd > 0 ? Math.ceil(diffUsd / cppDiffUsd) : null;
    const breakEvenMonths =
      breakEvenPages && monthlyPages > 0
        ? Number((breakEvenPages / monthlyPages).toFixed(1))
        : null;
    const total3YrLow = priceLow + (cppLowCents / 100) * monthlyPages * 36;
    const total3YrHigh = priceHigh + (cppHighCents / 100) * monthlyPages * 36;
    const net3YrSavings = total3YrLow - total3YrHigh;
    return { diffUsd, cppDiffUsd, breakEvenPages, breakEvenMonths, total3YrLow, total3YrHigh, net3YrSavings };
  }, [priceLow, cppLowCents, priceHigh, cppHighCents, monthlyPages]);

  const products = getContextualAmazonProducts({
    slug: "high-yield-xl-toner-break-even",
    count: 3,
  });

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8 shadow-sm">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--line)] bg-slate-50 p-5 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
              Option A: Lower Upfront Printer
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label>
                <span className="font-bold text-slate-700">Printer Price ($)</span>
                <input
                  type="number"
                  min={40}
                  value={priceLow}
                  onChange={(e) => setPriceLow(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 font-bold"
                />
              </label>
              <label>
                <span className="font-bold text-slate-700">Cost Per Page (¢)</span>
                <input
                  type="number"
                  step="0.1"
                  min={0.1}
                  value={cppLowCents}
                  onChange={(e) => setCppLowCents(Number(e.target.value) || 0.1)}
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 font-bold"
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-[#10b981]/40 bg-[#ecfdf5]/60 p-5 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#047857]">
              Option B: Higher Upfront, Lower Consumable CPP
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label>
                <span className="font-bold text-slate-700">Printer Price ($)</span>
                <input
                  type="number"
                  min={40}
                  value={priceHigh}
                  onChange={(e) => setPriceHigh(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 font-bold"
                />
              </label>
              <label>
                <span className="font-bold text-slate-700">Cost Per Page (¢)</span>
                <input
                  type="number"
                  step="0.1"
                  min={0.1}
                  value={cppHighCents}
                  onChange={(e) => setCppHighCents(Number(e.target.value) || 0.1)}
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 font-bold"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-[var(--line)] bg-slate-50 p-4">
          <div className="flex justify-between text-xs font-bold">
            <span>Office Monthly Print Volume</span>
            <span className="text-opccyandeep">{monthlyPages.toLocaleString()} pages / month</span>
          </div>
          <input
            type="range"
            min={50}
            max={6000}
            step={50}
            value={monthlyPages}
            onChange={(e) => setMonthlyPages(Number(e.target.value))}
            className="mt-2 w-full accent-[#0284c7]"
          />
        </div>

        <div className="mt-6 rounded-2xl bg-[#071320] p-6 text-white">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#a3e635]">
            Exact Break-Even Threshold
          </p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold">
            {calc.breakEvenPages !== null
              ? `Break-Even at ${calc.breakEvenPages.toLocaleString()} Total Pages (${calc.breakEvenMonths} Months)`
              : "Option B does not show a positive upfront-vs-CPP crossover"}
          </p>
          <p className="mt-2 text-sm text-white/80">
            {calc.net3YrSavings > 0
              ? `Paying $${calc.diffUsd} more upfront saves $${calc.net3YrSavings.toFixed(
                  0
                )} over 36 months ($${calc.total3YrHigh.toFixed(0)} vs $${calc.total3YrLow.toFixed(0)}).`
              : `At ${monthlyPages.toLocaleString()} pages/month, Option A remains $${Math.abs(
                  calc.net3YrSavings
                ).toFixed(0)} cheaper over 3 years.`}
          </p>
        </div>
      </div>

      <AmazonAffiliateBox
        variant="showcase"
        sectionTitle="High-Yield Office Printers & XL Toner Packs on Amazon US"
        products={products}
        source="break-even-tool"
      />
    </div>
  );
}
