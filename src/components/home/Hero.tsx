"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import OpenChatButton from "../OpenChatButton";

function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let running = false;
    let w = 0,
      h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const COLORS = ["52,211,153", "163,230,53", "56,189,248", "2,132,199", "251,191,36"];
    const N = w < 700 ? 40 : 95;
    const ps = Array.from({ length: N }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.2 + 0.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -Math.random() * 0.35 - 0.05,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      a: Math.random() * 0.55 + 0.25,
    }));
    let mx = -999,
      my = -999;
    const onMove = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const dx = p.x - mx,
          dy = p.y - my,
          d2 = dx * dx + dy * dy;
        if (d2 < 16000) {
          const f = (16000 - d2) / 16000;
          p.vx += (dx / 4000) * f;
          p.vy += (dy / 4000) * f;
        }
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 - 0.006;
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.c},${p.a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ric = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 300));
    ric(() => io.observe(c));
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      pause();
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 -z-[1] h-full w-full" aria-hidden />;
}

export default function Hero() {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = card.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      raf = 0;
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      el.style.transform = `rotateY(${cx}deg) rotateX(${cy}deg)`;
      if (Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / window.innerWidth - 0.5) * 20;
      ty = -(e.clientY / window.innerHeight - 0.5) * 14;
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section className="hero relative pt-[104px] pb-20 sm:pb-24">
      <div className="hero-aurora" aria-hidden />
      <div className="hero-grid" aria-hidden />
      <Particles />

      <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1.12fr_0.88fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-[#a3e635] backdrop-blur-md">
            <span>🇺🇸 US Small-Office Print Cost Benchmark</span>
            <span className="text-white/40">·</span>
            <span className="text-white/90">75 Printers · 813 Guides</span>
          </div>

          <h1 className="hero-title mt-5 text-white">
            Stop Overpaying Per Page.{" "}
            <span className="hw">Master 3-Year Print TCO.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-white/80">
            Compare exact cost per page and 36-month Total Cost of Ownership between office laser and ink tank printers—including starter cartridge traps, drum units, compatible toner, and exact break-even page thresholds.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#calculator"
              data-magnetic
              className="btn btn-lime shine text-sm"
            >
              Launch 3-Year TCO Calculator →
            </a>
            <Link
              href="/printer-break-even-volume-calculator/"
              data-magnetic
              className="btn btn-glass text-sm"
            >
              Find Break-Even Pages
            </Link>
            <OpenChatButton
              className="btn btn-glass text-sm"
              prompt="Compare 3-year cost of Brother MFC-L3780CDW vs Epson EcoTank Pro ET-5850 at 1,000 pages/mo"
            >
              Ask AI Print Advisor
            </OpenChatButton>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            <span className="chip">✓ Mono Laser ~1.0¢–3.0¢/pg</span>
            <span className="chip">✓ Ink Tank Color ~0.5¢–1.8¢/pg</span>
            <span className="chip">✓ OEM vs. Compatible Math</span>
            <span className="chip">✓ Amazon US Verified SKUs</span>
          </div>
        </div>

        {/* 3D Tilt Interactive Visual Card */}
        <div className="tilt-stage relative mx-auto w-full max-w-[440px]">
          <div ref={card} className="tilt-card relative">
            <div className="tilt-glow" aria-hidden />
            <div className="halo-ring" aria-hidden />

            <div className="glass relative overflow-hidden p-6 shadow-2xl">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#04111d]">
                <img
                  src="/img/ambient/home-hero-printer.webp"
                  alt="Modern US small office printer station with laser and supertank workflow"
                  className="h-full w-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071320] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                  <span className="rounded-lg bg-black/55 px-2.5 py-1 font-bold backdrop-blur">
                    1,150 pgs/mo · 36-Mo Audit
                  </span>
                  <span className="rounded-lg bg-[#10b981] px-2.5 py-1 font-extrabold text-slate-950">
                    Save $1,240+
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-white/10 p-2.5">
                  <span className="block text-[10px] uppercase text-white/60">Mono Laser</span>
                  <span className="font-display text-base font-extrabold text-sky-300">2.9¢/pg</span>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <span className="block text-[10px] uppercase text-white/60">Ink Tank Color</span>
                  <span className="font-display text-base font-extrabold text-[#a3e635]">1.5¢/pg</span>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <span className="block text-[10px] uppercase text-white/60">Break-Even</span>
                  <span className="font-display text-base font-extrabold text-amber-300">5,400 pgs</span>
                </div>
              </div>
            </div>

            <div className="price-badge float-y -right-4 -top-6 hidden sm:grid" aria-hidden>
              <svg viewBox="0 0 120 120" className="h-full w-full">
                <defs>
                  <path
                    id="badgeCircle"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text fontSize="10.2" fontWeight="800" fill="#052e16" letterSpacing="2.2">
                  <textPath href="#badgeCircle">
                    3-YEAR TCO · ISO PAGE YIELD · BREAK-EVEN ·
                  </textPath>
                </text>
              </svg>
              <div className="relative z-10 leading-tight">
                <span className="block font-display text-xl font-extrabold">-48%</span>
                <span className="block text-[10px] font-extrabold uppercase">Print Spend</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
