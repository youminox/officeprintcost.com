"use client";

import { useMemo, useState } from "react";
import {
  PRINTERS,
  computeBreakEvenComparison,
  computePrinterTco,
  printerToCalcInput,
} from "@/lib/pricing";
import { getContextualAmazonProducts } from "@/lib/amazon";
import AmazonAffiliateBox from "./AmazonAffiliateBox";

export default function LaserVsInkTankTool() {
  const lasers = PRINTERS.filter((p) => p.tech === "color-laser" || p.tech === "mono-laser");
  const tanks = PRINTERS.filter((p) => p.tech === "ink-tank");

  const [laserSlug, setLaserSlug] = useState("brother-mfc-l3780cdw");
  const [tankSlug, setTankSlug] = useState("canon-maxify-gx7021");
  const [bwMo, setBwMo] = useState(700);
  const [colorMo, setColorMo] = useState(400);
  const [useCompat, setUseCompat] = useState(false);

  const laser = useMemo(
    () => lasers.find((p) => p.slug === laserSlug) || lasers[0],
    [lasers, laserSlug]
  );
  const tank = useMemo(
    () => tanks.find((p) => p.slug === tankSlug) || tanks[0],
    [tanks, tankSlug]
  );

  const inLaser = useMemo(
    () =>
      printerToCalcInput(laser, {
        useCompatible: useCompat,
        monthlyBwPages: bwMo,
        monthlyColorPages: colorMo,
        coverage: "iso5",
        paper: "standard20lbCase",
        includePaper: true,
        duplex: true,
      }),
    [laser, useCompat, bwMo, colorMo]
  );
  const inTank = useMemo(
    () =>
      printerToCalcInput(tank, {
        useCompatible: useCompat,
        monthlyBwPages: bwMo,
        monthlyColorPages: colorMo,
        coverage: "iso5",
        paper: "standard20lbCase",
        includePaper: true,
        duplex: true,
      }),
    [tank, useCompat, bwMo, colorMo]
  );

  const rLaser = useMemo(() => computePrinterTco(inLaser), [inLaser]);
  const rTank = useMemo(() => computePrinterTco(inTank), [inTank]);
  const be = useMemo(
    () =>
      computeBreakEvenComparison(
        laser.name,
        inLaser,
        rLaser,
        tank.name,
        inTank,
        rTank
      ),
    [laser.name, inLaser, rLaser, tank.name, inTank, rTank]
  );

  const totalMonthly = bwMo + colorMo;
  const idleWarning = totalMonthly < 120;
  const products = getContextualAmazonProducts({
    slug: `${laser.slug} ${tank.slug}`,
    count: 3,
  });

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#0284c7]/30 bg-[#f1f7fc] p-4">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-opccyandeep">
              Laser Printer Model
            </label>
            <select
              value={laserSlug}
              onChange={(e) => setLaserSlug(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm font-semibold"
            >
              {lasers.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.name} (${l.upfrontPriceUsd})
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-2xl border border-[#10b981]/30 bg-[#ecfdf5]/75 p-4">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#047857]">
              Refillable Ink Tank Model
            </label>
            <select
              value={tankSlug}
              onChange={(e) => setTankSlug(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm font-semibold"
            >
              {tanks.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name} (${t.upfrontPriceUsd})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-xs font-bold">
              <span>B&amp;W Pages / Month</span>
              <span>{bwMo.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={20}
              max={5000}
              step={20}
              value={bwMo}
              onChange={(e) => setBwMo(Number(e.target.value))}
              className="mt-2 w-full accent-[#0284c7]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-bold">
              <span>Color Pages / Month</span>
              <span>{colorMo.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={0}
              max={3000}
              step={20}
              value={colorMo}
              onChange={(e) => setColorMo(Number(e.target.value))}
              className="mt-2 w-full accent-[#10b981]"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setUseCompat((v) => !v)}
              className={`w-full rounded-xl border px-4 py-2.5 text-xs font-extrabold ${
                useCompat
                  ? "border-amber-400 bg-amber-100 text-amber-950"
                  : "border-[var(--line)] bg-slate-50 text-slate-700"
              }`}
            >
              Supplies: {useCompat ? "Compatible Third-Party" : "Genuine OEM"}
            </button>
          </div>
        </div>

        {idleWarning && (
          <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950">
            <strong>Low-Volume Idle Alert (&lt;120 pages/mo):</strong> At very sporadic monthly volumes, ink tank printers run automatic printhead cleaning cycles that consume extra ink (modeled at $2.40/month overhead), whereas laser toner never dries out.
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[var(--line)] p-4">
            <p className="text-xs font-bold uppercase text-opccyandeep">Laser 3-Year TCO</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-opcink">
              ${rLaser.threeYearTcoUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Mono {(rLaser.monoSupplyCppUsd * 100).toFixed(2)}¢ · Color{" "}
              {laser.tech === "mono-laser"
                ? "B&W Only"
                : `${(rLaser.colorSupplyCppUsd * 100).toFixed(2)}¢`}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] p-4">
            <p className="text-xs font-bold uppercase text-[#059669]">Ink Tank 3-Year TCO</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-opcink">
              ${rTank.threeYearTcoUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Mono {(rTank.monoSupplyCppUsd * 100).toFixed(2)}¢ · Color{" "}
              {(rTank.colorSupplyCppUsd * 100).toFixed(2)}¢
            </p>
          </div>
          <div className="rounded-2xl bg-[#071320] p-4 text-white">
            <p className="text-xs font-bold uppercase text-[#a3e635]">Break-Even Verdict</p>
            <p className="mt-1 font-display text-2xl font-extrabold">
              Save ${be.threeYearNetSavingsUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </p>
            <p className="mt-1 text-xs text-white/80">
              {be.breakEvenPages
                ? `Pays back in ${be.breakEvenPages.toLocaleString()} pages (${be.breakEvenMonths} mo)`
                : `${be.winnerAt36Months === "A" ? laser.model : tank.model} leads from Month 1`}
            </p>
          </div>
        </div>
      </div>

      <AmazonAffiliateBox
        variant="showcase"
        sectionTitle="Laser & Ink Tank Printers + High-Yield Refills on Amazon US"
        products={products}
        source="laser-vs-tank-tool"
      />
    </div>
  );
}
