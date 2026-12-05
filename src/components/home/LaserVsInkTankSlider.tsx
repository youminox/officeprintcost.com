"use client";

import { useState } from "react";

export default function LaserVsInkTankSlider() {
  const [pct, setPct] = useState(50);

  return (
    <section className="wrap py-20">
      <div className="mb-8 max-w-2xl">
        <span className="eyebrow">Drag To Compare</span>
        <h2 className="section-title mt-3 text-opcink">
          OEM Color Laser Fleet vs. Pigment Ink Tank at 1,200 Pages/Month
        </h2>
        <p className="mt-3 text-base text-[var(--muted)]">
          Slide left or right to compare 3-year total spending for a US small office printing 800 B&amp;W and 400 color pages monthly (43,200 total pages).
        </p>
      </div>

      <div className="daynight border border-[var(--line)] bg-white shadow-xl">
        <div className="relative min-h-[340px] sm:min-h-[380px] overflow-hidden">
          {/* Left Layer: Pigment Ink Tank */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#ecfdf5] via-white to-[#f1f7fc] p-6 sm:p-10 flex flex-col justify-between">
            <div className="max-w-md">
              <span className="inline-block rounded-full bg-[#10b981] px-3 py-1 text-xs font-extrabold text-white">
                Pigment Ink Tank (EcoTank Pro / MegaTank)
              </span>
              <h3 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-opcink">
                ~$1,180 / 3 years
              </h3>
              <p className="mt-1 text-sm font-bold text-[#059669]">
                ~1.4¢ blended supply CPP + generous inbox bottles
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-700">
                <li>✓ First 4,500–14,000 pages often included in the box</li>
                <li>✓ Cuts 36-month color flyer &amp; chart spend by $1,800+</li>
                <li>✓ 75% lower standby &amp; active electricity draw</li>
              </ul>
            </div>
            <p className="text-xs font-semibold text-slate-500">
              Best for: Real estate, clinics, insurance, &amp; offices printing 250+ color pages monthly.
            </p>
          </div>

          {/* Right Layer: OEM Color Laser */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#071320] via-[#0d2236] to-[#291518] p-6 sm:p-10 text-white flex flex-col justify-between"
            style={{ clipPath: `inset(0 0 0 ${pct}%)` }}
          >
            <div className="ml-auto max-w-md text-right">
              <span className="inline-block rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-slate-950">
                Compact Color Laser (OEM Cartridges)
              </span>
              <h3 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-white">
                ~$3,150 / 3 years
              </h3>
              <p className="mt-1 text-sm font-bold text-amber-300">
                ~15.6¢ color OEM CPP + 1,000-page starter toners
              </p>
              <ul className="mt-5 space-y-2 text-sm text-white/85">
                <li>• Zero printhead clogs even if idle for 4+ weeks</li>
                <li>• 31+ ppm speed and crisp edge-to-edge contract text</li>
                <li>• Cut 3-year laser spend ~60% using pre-chipped compatible XL sets</li>
              </ul>
            </div>
            <p className="ml-auto text-right text-xs font-semibold text-white/60">
              Best for: Sporadic color (&lt;100 pages/mo) or pure B&amp;W legal teams using mono laser.
            </p>
          </div>

          {/* Divider line */}
          <div
            className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)]"
            style={{ left: `${pct}%` }}
          >
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#071320] px-2.5 py-1 text-xs font-extrabold text-[#a3e635] shadow-lg">
              ↔
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--line)] bg-slate-50 px-6 py-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
            <span>← Pigment Ink Tank (~$1,180 / 3 yr)</span>
            <span>OEM Color Laser (~$3,150 / 3 yr) →</span>
          </div>
          <input
            type="range"
            min={5}
            max={95}
            value={pct}
            onChange={(e) => setPct(Number(e.target.value))}
            aria-label="Compare ink tank vs OEM color laser 3-year cost"
          />
        </div>
      </div>
    </section>
  );
}
