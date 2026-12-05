"use client";

import { useMemo, useState } from "react";
import {
  PRINTERS,
  computeBreakEvenComparison,
  computePrinterTco,
  printerToCalcInput,
  type CoverageKey,
  type PaperKey,
  type PrinterCalcInput,
} from "@/lib/pricing";
import { getContextualAmazonProducts } from "@/lib/amazon";
import AmazonAffiliateBox from "./AmazonAffiliateBox";

const fmtUsd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n >= 100 ? 0 : 2,
  });

const fmtCents = (usd: number) => `${(usd * 100).toFixed(2)}¢`;

export default function CalculatorWidget({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const [slugA, setSlugA] = useState("brother-mfc-l3780cdw");
  const [slugB, setSlugB] = useState("epson-ecotank-pro-et-5850");
  const [customMode, setCustomMode] = useState(false);

  const [monthlyBw, setMonthlyBw] = useState(800);
  const [monthlyColor, setMonthlyColor] = useState(350);
  const [useCompat, setUseCompat] = useState(false);
  const [coverage, setCoverage] = useState<CoverageKey>("iso5");
  const [paper, setPaper] = useState<PaperKey>("standard20lbCase");
  const [includePaper, setIncludePaper] = useState(true);
  const [duplex, setDuplex] = useState(true);

  // Custom editable overrides for Printer A & B when customMode is toggled
  const [custA, setCustA] = useState({
    name: "Entry Color Laser A",
    upfront: 349,
    blackCost: 95,
    blackYield: 2500,
    colorCost: 310,
    colorYield: 2000,
    drumCost: 160,
    drumYield: 20000,
    inboxBw: 1000,
    inboxColor: 700,
  });
  const [custB, setCustB] = useState({
    name: "High-Capacity Ink Tank B",
    upfront: 599,
    blackCost: 29,
    blackYield: 7500,
    colorCost: 75,
    colorYield: 6000,
    drumCost: 20,
    drumYield: 50000,
    inboxBw: 4500,
    inboxColor: 2800,
  });

  const printerA = useMemo(
    () => PRINTERS.find((p) => p.slug === slugA) || PRINTERS[0],
    [slugA]
  );
  const printerB = useMemo(
    () => PRINTERS.find((p) => p.slug === slugB) || PRINTERS[48],
    [slugB]
  );

  const { inputA, inputB, nameA, nameB } = useMemo(() => {
    if (!customMode) {
      return {
        nameA: printerA.name,
        nameB: printerB.name,
        inputA: printerToCalcInput(printerA, {
          useCompatible: useCompat,
          monthlyBwPages: monthlyBw,
          monthlyColorPages: monthlyColor,
          coverage,
          paper,
          includePaper,
          duplex,
        }),
        inputB: printerToCalcInput(printerB, {
          useCompatible: useCompat,
          monthlyBwPages: monthlyBw,
          monthlyColorPages: monthlyColor,
          coverage,
          paper,
          includePaper,
          duplex,
        }),
      };
    }
    const mk = (
      c: typeof custA,
      tech: PrinterCalcInput["tech"]
    ): PrinterCalcInput => ({
      upfrontPriceUsd: c.upfront,
      tech,
      inboxBlackYield: c.inboxBw,
      inboxColorYield: c.inboxColor,
      blackSupplyCostUsd: c.blackCost,
      blackSupplyYield: c.blackYield,
      colorSetCostUsd: c.colorCost,
      colorSetYield: c.colorYield,
      drumCostUsd: c.drumCost,
      drumYield: c.drumYield,
      monthlyBwPages: monthlyBw,
      monthlyColorPages: monthlyColor,
      coverage,
      paper,
      includePaper,
      duplex,
      horizonMonths: 36,
    });
    return {
      nameA: custA.name,
      nameB: custB.name,
      inputA: mk(custA, "color-laser"),
      inputB: mk(custB, "ink-tank"),
    };
  }, [
    customMode,
    printerA,
    printerB,
    useCompat,
    monthlyBw,
    monthlyColor,
    coverage,
    paper,
    includePaper,
    duplex,
    custA,
    custB,
  ]);

  const resA = useMemo(() => computePrinterTco(inputA), [inputA]);
  const resB = useMemo(() => computePrinterTco(inputB), [inputB]);
  const be = useMemo(
    () => computeBreakEvenComparison(nameA, inputA, resA, nameB, inputB, resB),
    [nameA, inputA, resA, nameB, inputB, resB]
  );

  // Build SVG chart coordinates (36 months)
  const chart = useMemo(() => {
    const w = 640;
    const h = 220;
    const padL = 52;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const maxVal = Math.max(
      100,
      ...resA.monthlySeriesUsd,
      ...resB.monthlySeriesUsd
    );
    const sx = (idx: number) =>
      padL + (idx / 35) * (w - padL - padR);
    const sy = (val: number) =>
      h - padB - (val / maxVal) * (h - padT - padB);
    const ptsA = resA.monthlySeriesUsd
      .map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`)
      .join(" ");
    const ptsB = resB.monthlySeriesUsd
      .map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`)
      .join(" ");
    const crossX =
      be.crossoverMonthSeries !== null
        ? sx(be.crossoverMonthSeries - 1)
        : null;
    const crossY =
      be.crossoverMonthSeries !== null
        ? sy(resB.monthlySeriesUsd[be.crossoverMonthSeries - 1])
        : null;
    return { w, h, padL, padB, maxVal, ptsA, ptsB, crossX, crossY };
  }, [resA, resB, be]);

  const contextualProducts = useMemo(() => {
    const pA = getContextualAmazonProducts({
      slug: `${printerA.slug} ${printerA.consumableCode}`,
      tech: printerA.tech,
      count: 2,
    });
    const pB = getContextualAmazonProducts({
      slug: `${printerB.slug} ${printerB.consumableCode}`,
      tech: printerB.tech,
      count: 2,
    });
    const seen = new Set<string>();
    return [...pA, ...pB].filter((x) => {
      if (seen.has(x.id)) return false;
      seen.add(x.id);
      return true;
    }).slice(0, 3);
  }, [printerA, printerB]);

  return (
    <div className="rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-8 shadow-[0_30px_80px_-40px_rgba(7,19,32,0.28)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <span className="eyebrow">36-Month Small-Office Print Model</span>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-opcink">
            {embedded
              ? "Laser vs. Ink Tank Cost-Per-Page & 3-Year TCO Calculator"
              : "Interactive Printer Cost-Per-Page & 3-Year TCO Calculator"}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCustomMode(false)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              !customMode
                ? "bg-opcink text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            75 US Printer Presets
          </button>
          <button
            type="button"
            onClick={() => setCustomMode(true)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              customMode
                ? "bg-opccyan text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Custom Specs &amp; Yields
          </button>
        </div>
      </div>

      {/* Model / Spec Selectors */}
      {!customMode ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#0284c7]/30 bg-[#f1f7fc] p-4">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-opccyandeep">
              Printer A (Baseline / Comparison Model)
            </label>
            <select
              value={slugA}
              onChange={(e) => setSlugA(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm font-semibold text-opcink outline-none focus:border-opccyan"
            >
              {PRINTERS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} — ${p.upfrontPriceUsd} ({p.tech.replace("-", " ")})
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-[var(--muted)]">
              Upfront: <strong>${printerA.upfrontPriceUsd}</strong> · Supply:{" "}
              <strong>{printerA.consumableCode}</strong> · Inbox:{" "}
              {printerA.inboxBlackYield.toLocaleString()} B&amp;W
              {printerA.inboxColorYield > 0
                ? ` / ${printerA.inboxColorYield.toLocaleString()} Color`
                : ""}
            </p>
          </div>

          <div className="rounded-2xl border border-[#10b981]/35 bg-[#ecfdf5]/75 p-4">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#047857]">
              Printer B (Challenger / Higher-Efficiency Model)
            </label>
            <select
              value={slugB}
              onChange={(e) => setSlugB(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm font-semibold text-opcink outline-none focus:border-opcemerald"
            >
              {PRINTERS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} — ${p.upfrontPriceUsd} ({p.tech.replace("-", " ")})
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-[var(--muted)]">
              Upfront: <strong>${printerB.upfrontPriceUsd}</strong> · Supply:{" "}
              <strong>{printerB.consumableCode}</strong> · Inbox:{" "}
              {printerB.inboxBlackYield.toLocaleString()} B&amp;W
              {printerB.inboxColorYield > 0
                ? ` / ${printerB.inboxColorYield.toLocaleString()} Color`
                : ""}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            { label: "Printer A", state: custA, setter: setCustA, tint: "border-[#0284c7]/35 bg-[#f1f7fc]" },
            { label: "Printer B", state: custB, setter: setCustB, tint: "border-[#10b981]/35 bg-[#ecfdf5]/75" },
          ].map((box) => (
            <div key={box.label} className={`rounded-2xl border p-4 ${box.tint}`}>
              <p className="text-xs font-extrabold uppercase tracking-wider text-opcink">
                {box.label}: {box.state.name}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                <label>
                  <span className="font-semibold text-slate-600">Printer Price ($)</span>
                  <input
                    type="number"
                    min={50}
                    value={box.state.upfront}
                    onChange={(e) =>
                      box.setter({ ...box.state, upfront: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-2.5 py-1.5 font-bold"
                  />
                </label>
                <label>
                  <span className="font-semibold text-slate-600">Inbox B&amp;W Yield</span>
                  <input
                    type="number"
                    min={0}
                    value={box.state.inboxBw}
                    onChange={(e) =>
                      box.setter({ ...box.state, inboxBw: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-2.5 py-1.5 font-bold"
                  />
                </label>
                <label>
                  <span className="font-semibold text-slate-600">Black Supply ($)</span>
                  <input
                    type="number"
                    min={1}
                    value={box.state.blackCost}
                    onChange={(e) =>
                      box.setter({ ...box.state, blackCost: Number(e.target.value) || 1 })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-2.5 py-1.5 font-bold"
                  />
                </label>
                <label>
                  <span className="font-semibold text-slate-600">Black Yield (pgs)</span>
                  <input
                    type="number"
                    min={100}
                    value={box.state.blackYield}
                    onChange={(e) =>
                      box.setter({ ...box.state, blackYield: Number(e.target.value) || 100 })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-2.5 py-1.5 font-bold"
                  />
                </label>
                <label>
                  <span className="font-semibold text-slate-600">Color Set ($)</span>
                  <input
                    type="number"
                    min={0}
                    value={box.state.colorCost}
                    onChange={(e) =>
                      box.setter({ ...box.state, colorCost: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-2.5 py-1.5 font-bold"
                  />
                </label>
                <label>
                  <span className="font-semibold text-slate-600">Color Yield (pgs)</span>
                  <input
                    type="number"
                    min={0}
                    value={box.state.colorYield}
                    onChange={(e) =>
                      box.setter({ ...box.state, colorYield: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-2.5 py-1.5 font-bold"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Volume & Policy Sliders */}
      <div className="mt-5 grid gap-4 rounded-2xl border border-[var(--line)] bg-slate-50/80 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex justify-between text-xs font-bold">
            <span>Monthly B&amp;W Pages</span>
            <span className="text-opccyandeep">{monthlyBw.toLocaleString()} / mo</span>
          </div>
          <input
            type="range"
            min={50}
            max={8000}
            step={50}
            value={monthlyBw}
            onChange={(e) => setMonthlyBw(Number(e.target.value))}
            className="mt-2 w-full accent-[#0284c7]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold">
            <span>Monthly Color Pages</span>
            <span className="text-[#059669]">{monthlyColor.toLocaleString()} / mo</span>
          </div>
          <input
            type="range"
            min={0}
            max={4000}
            step={25}
            value={monthlyColor}
            onChange={(e) => setMonthlyColor(Number(e.target.value))}
            className="mt-2 w-full accent-[#10b981]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            Page Coverage Density
          </label>
          <select
            value={coverage}
            onChange={(e) => setCoverage(e.target.value as CoverageKey)}
            className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-white px-2.5 py-2 text-xs font-semibold"
          >
            <option value="iso5">5% ISO Standard (Memos)</option>
            <option value="dense10">10% Dense Contracts</option>
            <option value="heavy20">20% Heavy Color Flyers</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            Supply Tier &amp; Paper
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {!customMode && (
              <button
                type="button"
                onClick={() => setUseCompat((v) => !v)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border ${
                  useCompat
                    ? "bg-amber-100 border-amber-400 text-amber-950"
                    : "bg-white border-[var(--line)] text-slate-700"
                }`}
              >
                {useCompat ? "Compatible" : "Genuine OEM"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setDuplex((v) => !v)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border ${
                duplex
                  ? "bg-emerald-100 border-emerald-400 text-emerald-950"
                  : "bg-white border-[var(--line)] text-slate-700"
              }`}
            >
              {duplex ? "Duplex ON" : "1-Sided"}
            </button>
            <button
              type="button"
              onClick={() => setIncludePaper((v) => !v)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border ${
                includePaper
                  ? "bg-sky-100 border-sky-400 text-sky-950"
                  : "bg-white border-[var(--line)] text-slate-700"
              }`}
            >
              {includePaper ? "+ Paper" : "No Paper"}
            </button>
          </div>
        </div>
      </div>

      {includePaper && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-600">Paper Stock:</span>
          {(
            [
              ["standard20lbCase", "20 lb Copy Case ($6.80/ream)"],
              ["duplex24lbLaser", "24 lb Duplex Laser ($11.50/ream)"],
              ["presentation28lb", "28 lb Color Stock ($18/ream)"],
            ] as [PaperKey, string][]
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setPaper(k)}
              className={`rounded-full px-3 py-1 font-semibold border ${
                paper === k
                  ? "bg-opcink text-white border-opcink"
                  : "bg-white text-slate-700 border-[var(--line)]"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      )}

      {/* Break-Even Callout Banner */}
      <div className="mt-6 rounded-2xl bg-[#071320] p-5 text-white">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#a3e635]">
              Break-Even &amp; 3-Year Winner Verdict ({(monthlyBw + monthlyColor).toLocaleString()} pages/mo · {resA.totalPages36Mo.toLocaleString()} total pages)
            </p>
            <p className="mt-1 font-display text-lg sm:text-xl font-extrabold">
              {be.winnerAt36Months === "tie"
                ? "Both printers cost virtually the same over 36 months."
                : `${be.winnerAt36Months === "A" ? nameA : nameB} saves ${fmtUsd(
                    be.threeYearNetSavingsUsd
                  )} over 3 years.`}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-white/80">
              {be.breakEvenPages !== null
                ? `Paying ${fmtUsd(be.upfrontDiffUsd)} more upfront for ${
                    be.higherUpfrontName
                  } saves ${fmtCents(
                    be.cppSavingsPerPageUsd
                  )}/page and breaks even at exactly ${be.breakEvenPages.toLocaleString()} total pages (${be.breakEvenMonths} months).`
                : `${
                    be.lowerUpfrontName
                  } is both cheaper upfront and equal or cheaper per page at this print mix—zero upfront premium to pay back.`}
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-right">
            <span className="block text-[10px] uppercase tracking-wider text-white/60">
              3-Year Net Savings
            </span>
            <span className="font-display text-2xl font-extrabold text-[#a3e635]">
              {fmtUsd(be.threeYearNetSavingsUsd)}
            </span>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {[
          { tag: "Printer A", name: nameA, input: inputA, res: resA, win: be.winnerAt36Months === "A", accent: "border-[#0284c7]" },
          { tag: "Printer B", name: nameB, input: inputB, res: resB, win: be.winnerAt36Months === "B", accent: "border-[#10b981]" },
        ].map((item) => (
          <div
            key={item.tag}
            className={`rounded-2xl border-2 p-5 ${
              item.win
                ? `${item.accent} bg-[#f8fcff] shadow-md`
                : "border-[var(--line)] bg-white"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {item.tag}
              </span>
              {item.win && (
                <span className="rounded-full bg-[#10b981] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  Lowest 3-Year TCO
                </span>
              )}
            </div>
            <h3 className="mt-1 font-display text-lg font-extrabold text-opcink">
              {item.name}
            </h3>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-500">
                  Mono CPP
                </span>
                <span className="font-display text-base font-extrabold text-opcink">
                  {fmtCents(item.res.monoSupplyCppUsd)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-500">
                  Color CPP
                </span>
                <span className="font-display text-base font-extrabold text-opcink">
                  {item.input.colorSetYield > 0
                    ? fmtCents(item.res.colorSupplyCppUsd)
                    : "B&W Only"}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-500">
                  3-Year TCO
                </span>
                <span className="font-display text-base font-extrabold text-opccyandeep">
                  {fmtUsd(item.res.threeYearTcoUsd)}
                </span>
              </div>
            </div>

            <dl className="mt-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600">Hardware Upfront</dt>
                <dd className="font-bold text-opcink">{fmtUsd(item.res.threeYearHardwareUsd)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Replacement Toner / Ink (36 mo)</dt>
                <dd className="font-bold text-opcink">{fmtUsd(item.res.threeYearSuppliesUsd)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Drums / Maint. Boxes / Idle Purge</dt>
                <dd className="font-bold text-opcink">{fmtUsd(item.res.threeYearDrumAndMaintUsd)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Paper Cost (36 mo)</dt>
                <dd className="font-bold text-opcink">{fmtUsd(item.res.threeYearPaperUsd)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5">
                <dt className="font-bold text-slate-700">Year 1 → Year 2 → Year 3 Cumulative</dt>
                <dd className="font-extrabold text-opccyandeep">
                  {fmtUsd(item.res.year1TotalUsd)} → {fmtUsd(item.res.year2TotalUsd)} →{" "}
                  {fmtUsd(item.res.year3TotalUsd)}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      {/* 36-Month Cumulative Cost Crossover Chart */}
      <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[#f9fcff] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="font-display text-sm font-extrabold text-opcink">
            36-Month Cumulative Spend Curve (Month 1 to Month 36)
          </p>
          <div className="flex items-center gap-4 text-xs font-bold">
            <span className="flex items-center gap-1.5 text-[#0284c7]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0284c7]" /> {nameA}
            </span>
            <span className="flex items-center gap-1.5 text-[#059669]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" /> {nameB}
            </span>
          </div>
        </div>
        <svg viewBox={`0 0 ${chart.w} ${chart.h}`} className="w-full h-auto overflow-visible">
          {[0, 0.5, 1].map((frac) => {
            const y = chart.h - chart.padB - frac * (chart.h - 18 - chart.padB);
            const val = chart.maxVal * frac;
            return (
              <g key={frac}>
                <line
                  x1={chart.padL}
                  y1={y}
                  x2={chart.w - 16}
                  y2={y}
                  stroke="#dbe7f0"
                  strokeDasharray="4 4"
                />
                <text x={4} y={y + 4} fontSize="10" fill="#64748b" fontWeight="600">
                  {fmtUsd(val)}
                </text>
              </g>
            );
          })}
          <polyline
            fill="none"
            stroke="#0284c7"
            strokeWidth="3"
            strokeLinejoin="round"
            points={chart.ptsA}
          />
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="3"
            strokeLinejoin="round"
            points={chart.ptsB}
          />
          {chart.crossX !== null && chart.crossY !== null && (
            <g>
              <circle cx={chart.crossX} cy={chart.crossY} r="6" fill="#f59e0b" stroke="#071320" strokeWidth="2" />
              <text
                x={Math.min(chart.w - 120, chart.crossX + 8)}
                y={Math.max(16, chart.crossY - 10)}
                fontSize="11"
                fontWeight="800"
                fill="#071320"
              >
                Break-Even (Mo {be.crossoverMonthSeries})
              </text>
            </g>
          )}
          <text x={chart.padL} y={chart.h - 6} fontSize="10" fill="#64748b">
            Month 1
          </text>
          <text x={chart.w / 2} y={chart.h - 6} fontSize="10" fill="#64748b" textAnchor="middle">
            Month 18
          </text>
          <text x={chart.w - 16} y={chart.h - 6} fontSize="10" fill="#64748b" textAnchor="end">
            Month 36
          </text>
        </svg>
      </div>

      <AmazonAffiliateBox
        variant="showcase"
        sectionTitle="Compatible Printers, Toner Cartridges & Ink Bottles for This Comparison"
        sectionSubtitle="Match your 3-year TCO model with genuine or chipped high-yield supplies on Amazon US."
        products={contextualProducts}
        source="calculator-widget"
      />
    </div>
  );
}
