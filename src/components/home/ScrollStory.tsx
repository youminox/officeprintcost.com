"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    n: "01",
    tag: "Dodge the Starter Trap",
    title: "Check Inbox Page Yield Before Buying Sub-$150 Printers",
    desc: "Entry-level lasers and cartridge inkjets ship with 300–700 page starter supplies, forcing a $90–$180 replacement bill in Month 2. Supertanks and 4001/L5210 workgroup lasers ship with 3,000–7,500 pages inside the box.",
    metric: "$180 Saved Yr 1",
  },
  {
    n: "02",
    tag: "Match Tech to Color %",
    title: "Use Mono Laser for Text & Pigment Ink Tanks for Frequent Color",
    desc: "If 90%+ of your office volume is contracts and invoices, a $159 Brother HL-L2460DW beats any inkjet. Once color flyers or charts exceed 250–300 pages/month, an EcoTank Pro or MAXIFY MegaTank cuts 3-year TCO in half.",
    metric: "-52% Color CPP",
  },
  {
    n: "03",
    tag: "Audit Real 10% Coverage",
    title: "Adjust ISO 5% Yields for Dense Contracts & Duplex Paper",
    desc: "Manufacturer ISO yields assume 5% page coverage—like a short memo. Dense legal agreements (10%–12%) or graphics (20%+) double consumable burn rate, while auto-duplex with 24 lb stock cuts paper sheets by ~48%.",
    metric: "True TCO Math",
  },
  {
    n: "04",
    tag: "Hit Your Break-Even Point",
    title: "Pay More Upfront Only When Volume Clears Break-Even Pages",
    desc: "Spending $220 extra upfront to drop cost per page by 3.5¢ pays back at 6,286 pages. For a 1,000-page/month office, that payback hits in Month 6.3—leaving 29+ months of pure savings.",
    metric: "Month 6 Payback",
  },
];

export default function ScrollStory() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    (async () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      if (!wrapRef.current) return;
      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: wrapRef.current,
          start: "top 18%",
          end: "bottom 75%",
          onUpdate: (self) => {
            const idx = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length));
            setActive(idx);
          },
        });
      }, wrapRef);
    })();
    return () => ctx?.revert();
  }, []);

  return (
    <section ref={wrapRef} className="wrap py-20">
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="lg:sticky lg:top-28 rounded-3xl bg-gradient-to-br from-[#071320] via-[#0b2336] to-[#082f28] p-7 sm:p-9 text-white shadow-2xl">
          <span className="eyebrow !text-[#a3e635]">Small-Office Print Playbook</span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold leading-tight">
            4 Decisions That Cut 3-Year Office Printing Costs by 45%+
          </h2>
          <p className="mt-3 text-sm text-white/75 leading-relaxed">
            Hardware sticker price is less than 20% of a small office&apos;s 3-year printing bill. Consumable yield, drum intervals, and coverage density decide the real check you write.
          </p>

          <div className="mt-7 rounded-2xl border border-white/15 bg-white/5 p-5">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#a3e635]">
              <span>Step {STEPS[active].n} · {STEPS[active].tag}</span>
              <span>{STEPS[active].metric}</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-extrabold text-white">
              {STEPS[active].title}
            </h3>
            <p className="mt-2 text-sm text-white/80 leading-relaxed">
              {STEPS[active].desc}
            </p>
            <div className="mt-4 flex gap-1.5">
              {STEPS.map((s, idx) => (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Select step ${s.n}`}
                  className={`h-2 flex-1 rounded-full transition ${
                    idx === active ? "bg-[#a3e635]" : "bg-white/20 hover:bg-white/35"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {STEPS.map((s, idx) => (
            <button
              key={s.n}
              type="button"
              onClick={() => setActive(idx)}
              className={`spot w-full text-left rounded-2xl border p-6 transition ${
                idx === active
                  ? "border-[#10b981] bg-[#ecfdf5]/70 shadow-lg"
                  : "border-[var(--line)] bg-white hover:border-sky-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-opccyandeep">
                  {s.n} · {s.tag}
                </span>
                <span className="rounded-full bg-[#071320] px-2.5 py-0.5 text-[11px] font-bold text-[#a3e635]">
                  {s.metric}
                </span>
              </div>
              <h3 className="mt-2 font-display text-xl font-extrabold text-opcink">
                {s.title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
                {s.desc}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
