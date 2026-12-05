"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PRINTERS, computePrinterTco, printerToCalcInput } from "@/lib/pricing";

export default function PrinterBenchmarksExplorer() {
  const [q, setQ] = useState("");
  const [tech, setTech] = useState<string>("all");
  const [useCompat, setUseCompat] = useState(false);

  const rows = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return PRINTERS.filter((p) => {
      if (tech !== "all" && p.tech !== tech) return false;
      if (terms.length) {
        const hay = `${p.name} ${p.brand} ${p.consumableCode} ${p.bestFor}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return false;
      }
      return true;
    }).map((p) => {
      const inp = printerToCalcInput(p, {
        useCompatible: useCompat,
        monthlyBwPages: 750,
        monthlyColorPages: p.tech === "mono-laser" ? 0 : 250,
        coverage: "iso5",
        paper: "standard20lbCase",
        includePaper: false,
        duplex: true,
      });
      const tco = computePrinterTco(inp);
      return { p, tco };
    });
  }, [q, tech, useCompat]);

  return (
    <section className="bg-[#f1f7fc] py-20 border-y border-[var(--line)]">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">75 US Office Printers Audited</span>
            <h2 className="section-title mt-2 text-opcink">
              Live Cost-Per-Page &amp; 3-Year TCO Benchmark Explorer
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
              Pre-calculated at 1,000 pages/month (1,000 B&amp;W for mono; 750 B&amp;W + 250 color for color units, hardware + supplies excluding paper). Click any printer to read its full 3-year audit.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter Brother, EcoTank, TN830XL..."
              className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-opcink outline-none focus:border-opccyan"
            />
            <select
              value={tech}
              onChange={(e) => setTech(e.target.value)}
              className="rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold text-opcink"
            >
              <option value="all">All 75 Printers</option>
              <option value="mono-laser">Mono Lasers (26)</option>
              <option value="color-laser">Color Lasers (22)</option>
              <option value="ink-tank">Ink Tanks (20)</option>
              <option value="cartridge-inkjet">Business Inkjet (7)</option>
            </select>
            <button
              type="button"
              onClick={() => setUseCompat((v) => !v)}
              className={`rounded-xl border px-3 py-2 text-xs font-extrabold ${
                useCompat
                  ? "bg-amber-100 border-amber-400 text-amber-950"
                  : "bg-white border-[var(--line)] text-slate-700"
              }`}
            >
              {useCompat ? "Compatible Supplies" : "OEM Supplies"}
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white shadow-sm">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#071320] text-white">
              <tr>
                <th className="px-4 py-3 font-display">Printer Model</th>
                <th className="px-4 py-3 font-display">Type</th>
                <th className="px-4 py-3 font-display">Upfront</th>
                <th className="px-4 py-3 font-display">Supply SKU</th>
                <th className="px-4 py-3 font-display">Mono CPP</th>
                <th className="px-4 py-3 font-display">Color CPP</th>
                <th className="px-4 py-3 font-display">3-Yr TCO (1k/mo)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.slice(0, 18).map(({ p, tco }) => (
                <tr key={p.slug} className="hover:bg-[#f1f7fc]/60 transition">
                  <td className="px-4 py-3 font-bold text-opcink">
                    <Link
                      href={`/cost-per-page-and-tco-benchmarks/${p.slug}-cost-per-page-and-3-year-tco/`}
                      className="text-opccyandeep hover:underline"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-xs capitalize text-slate-600">
                    {p.tech.replace("-", " ")}
                  </td>
                  <td className="px-4 py-3 font-semibold">${p.upfrontPriceUsd}</td>
                  <td className="px-4 py-3 text-xs font-bold text-slate-700">
                    {p.consumableCode}
                  </td>
                  <td className="px-4 py-3 font-bold text-opcink">
                    {(tco.monoSupplyCppUsd * 100).toFixed(2)}¢
                  </td>
                  <td className="px-4 py-3 font-bold text-opcink">
                    {p.tech === "mono-laser"
                      ? "—"
                      : `${(tco.colorSupplyCppUsd * 100).toFixed(2)}¢`}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-[#059669]">
                    ${tco.threeYearTcoUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]">
          <span>Showing {Math.min(18, rows.length)} of {rows.length} matching printers</span>
          <Link
            href="/cost-per-page-and-tco-benchmarks/"
            className="font-extrabold text-opccyandeep hover:underline"
          >
            Browse all 75 Printer 3-Year TCO Audits →
          </Link>
        </div>
      </div>
    </section>
  );
}
