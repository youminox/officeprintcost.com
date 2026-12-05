export default function LaserVsTankFlow() {
  return (
    <section className="bg-[#071320] py-20 text-white">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="eyebrow !text-[#a3e635]">Engineering &amp; Consumable Flow</span>
          <h2 className="section-title mt-3 text-white">
            Dry Toner Fusing vs. Refillable Pigment Ink Tanks
          </h2>
          <p className="mt-4 text-base text-white/75 leading-relaxed">
            Laser printers electrostatically bond dry polymer powder onto paper at 350°F—meaning cartridges never dry out even if your office sits idle for a month. Refillable ink tanks eliminate pressurized plastic cartridges, flowing bottled ink straight into high-yield reservoirs for sub-2-cent color.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                Laser Toner + Drum Path
              </p>
              <p className="mt-1 text-sm text-white/80">
                Zero clog risk, 36–52 ppm bursts, waterproof text—best for B&amp;W contracts and sporadic color.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#a3e635]">
                Pigment Ink Tank Path
              </p>
              <p className="mt-1 text-sm text-white/80">
                6,000–14,000 pages per bottle set, 75% lower heat draw—unbeatable for 300+ color pages/mo.
              </p>
            </div>
          </div>
        </div>

        <div className="gel-scene rounded-3xl border border-white/15 bg-white/[0.04] p-6">
          <svg viewBox="0 0 520 290" className="w-full h-auto" aria-label="Laser vs Ink Tank Consumable Flow Diagram">
            <defs>
              <linearGradient id="lGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <linearGradient id="tGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#a3e635" />
              </linearGradient>
            </defs>

            {/* Track 1: Laser */}
            <rect x="18" y="24" width="130" height="84" rx="14" fill="#0d2236" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="83" y="58" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">XL Toner Hopper</text>
            <text x="83" y="78" textAnchor="middle" fill="#7dd3fc" fontSize="11">3k–12k Pages Dry</text>

            <path d="M 152 66 L 236 66" stroke="url(#lGrad)" strokeWidth="4" className="fiber-strand" fill="none" />

            <rect x="240" y="24" width="120" height="84" rx="14" fill="#0d2236" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="300" y="58" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">OPC Drum Unit</text>
            <text x="300" y="78" textAnchor="middle" fill="#7dd3fc" fontSize="11">15k–45k Life</text>

            <path d="M 364 66 L 418 66" stroke="url(#lGrad)" strokeWidth="4" className="fiber-strand" fill="none" />

            <rect x="422" y="24" width="84" height="84" rx="14" fill="#0284c7" />
            <text x="464" y="60" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">2.9¢</text>
            <text x="464" y="78" textAnchor="middle" fill="#e0f2fe" fontSize="10.5">OEM Mono</text>

            {/* Track 2: Ink Tank */}
            <rect x="18" y="170" width="130" height="84" rx="14" fill="#0a2924" stroke="#34d399" strokeWidth="1.5" />
            <text x="83" y="204" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">Bottle Reservoir</text>
            <text x="83" y="224" textAnchor="middle" fill="#a7f3d0" fontSize="11">6k–14k Pigment</text>

            <path d="M 152 212 L 236 212" stroke="url(#tGrad)" strokeWidth="4" className="fiber-strand" fill="none" />

            <rect x="240" y="170" width="120" height="84" rx="14" fill="#0a2924" stroke="#34d399" strokeWidth="1.5" />
            <text x="300" y="204" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">Piezo Printhead</text>
            <text x="300" y="224" textAnchor="middle" fill="#a7f3d0" fontSize="11">Maint. Box C9345</text>

            <path d="M 364 212 L 418 212" stroke="url(#tGrad)" strokeWidth="4" className="fiber-strand" fill="none" />

            <rect x="422" y="170" width="84" height="84" rx="14" fill="#10b981" />
            <text x="464" y="206" textAnchor="middle" fill="#052e16" fontSize="13" fontWeight="800">1.5¢</text>
            <text x="464" y="224" textAnchor="middle" fill="#052e16" fontSize="10.5">Color/Page</text>
          </svg>
        </div>
      </div>
    </section>
  );
}
