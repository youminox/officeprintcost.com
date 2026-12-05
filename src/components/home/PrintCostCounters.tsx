"use client";

import { useEffect, useRef, useState } from "react";

const STATS = [
  { v: 2.9, dec: 1, prefix: "", suffix: "¢", label: "OEM Mono Laser CPP", sub: "Brother TN830XL + DR830" },
  { v: 1.0, dec: 1, prefix: "", suffix: "¢", label: "Compatible Mono CPP", sub: "Pre-chipped XL 2-pack" },
  { v: 1.5, dec: 1, prefix: "", suffix: "¢", label: "Pigment Tank Color", sub: "EcoTank / MAXIFY bottles" },
  { v: 15.6, dec: 1, prefix: "", suffix: "¢", label: "OEM Color Laser CPP", sub: "Standard color laser set" },
  { v: 75, dec: 0, prefix: "", suffix: "", label: "US Office Printers", sub: "3-year TCO benchmarked" },
  { v: 813, dec: 0, prefix: "", suffix: "", label: "Guides & SKUs", sub: "500 SEO + 300 Amazon" },
];

export default function PrintCostCounters() {
  const ref = useRef<HTMLDivElement>(null);
  const [prog, setProg] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          const t0 = performance.now();
          const tick = (now: number) => {
            const p = Math.min(1, (now - t0) / 1100);
            setProg(1 - Math.pow(1 - p, 3));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="bg-gradient-to-r from-[#071320] via-[#0b2538] to-[#062922] py-16 text-white">
      <div className="wrap">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {STATS.map((s) => (
            <div key={s.label} className="spot spot-dark rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="font-display text-3xl font-extrabold text-[#a3e635]">
                {s.prefix}
                {(s.v * prog).toFixed(s.dec)}
                {s.suffix}
              </p>
              <p className="mt-1.5 text-sm font-bold text-white">{s.label}</p>
              <p className="mt-0.5 text-[11px] text-white/60">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
