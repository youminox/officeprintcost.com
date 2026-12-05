"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type SearchItem = { t: string; p: string; c: string; tr?: boolean };

export default function Header({ variant = "light" }: { variant?: "dark" | "light" }) {
  const [openSearch, setOpenSearch] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<SearchItem[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpenSearch((v) => !v);
      } else if (e.key === "Escape") {
        setOpenSearch(false);
        setOpenMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!openSearch) return;
    setTimeout(() => inputRef.current?.focus(), 60);
    if (items.length === 0) {
      fetch("/search-index.json")
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d)) setItems(d);
        })
        .catch(() => {});
    }
  }, [openSearch, items.length]);

  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? items
        .filter((it) => {
          const hay = `${it.t} ${it.c} ${it.p}`.toLowerCase();
          return terms.every((t) => hay.includes(t));
        })
        .slice(0, 14)
    : items.slice(0, 10);

  const dark = variant === "dark" && !scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          dark
            ? "bg-[#071320]/65 text-white backdrop-blur-md border-b border-white/10"
            : "bg-white/95 text-opcink backdrop-blur-md border-b border-[var(--line)] shadow-sm"
        }`}
      >
        <div className="wrap flex h-[68px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#0284c7] to-[#10b981] text-white shadow-md">
              🖨️
            </span>
            <span>
              Office<span className="text-opcemerald">PrintCost</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold">
            <Link href="/printer-cost-per-page-calculator/" className="hover:text-opcemerald transition">
              3-Year TCO Calc
            </Link>
            <Link href="/laser-vs-ink-tank-tco-calculator/" className="hover:text-opcemerald transition">
              Laser vs. Tank
            </Link>
            <Link href="/printer-break-even-volume-calculator/" className="hover:text-opcemerald transition">
              Break-Even Tool
            </Link>
            <Link href="/cost-per-page-and-tco-benchmarks/" className="hover:text-opcemerald transition">
              75 Printer Audits
            </Link>
            <Link href="/compatible-and-oem-toner-cartridges/" className="hover:text-opcemerald transition">
              Toner SKUs
            </Link>
            <Link href="/ink-tank-bottles-and-high-yield-ink/" className="hover:text-opcemerald transition">
              Ink Bottles
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOpenSearch(true)}
              className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                dark
                  ? "bg-white/10 border border-white/20 text-white hover:bg-white/20"
                  : "bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200/70"
              }`}
            >
              <span>Search 800+ Guides</span>
              <kbd className="hidden sm:inline rounded bg-black/15 px-1.5 py-0.5 text-[10px] font-bold">
                ⌘K
              </kbd>
            </button>
            <Link
              href="/printer-cost-per-page-calculator/"
              className="hidden sm:inline-flex btn btn-lime !px-4 !py-2 text-xs"
            >
              TCO Calculator
            </Link>
            <button
              type="button"
              onClick={() => setOpenMenu((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden rounded-xl border border-current/20 p-2 text-sm font-bold"
            >
              {openMenu ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {openMenu && (
          <div className="lg:hidden border-t border-[var(--line)] bg-white text-opcink px-5 py-4 space-y-2.5 text-sm font-semibold shadow-xl">
            <Link href="/printer-cost-per-page-calculator/" className="block py-1" onClick={() => setOpenMenu(false)}>
              3-Year Printer TCO &amp; CPP Calculator
            </Link>
            <Link href="/laser-vs-ink-tank-tco-calculator/" className="block py-1" onClick={() => setOpenMenu(false)}>
              Laser vs. Ink Tank TCO Calculator
            </Link>
            <Link href="/printer-break-even-volume-calculator/" className="block py-1" onClick={() => setOpenMenu(false)}>
              Printer Break-Even Volume Calculator
            </Link>
            <Link href="/cost-per-page-and-tco-benchmarks/" className="block py-1" onClick={() => setOpenMenu(false)}>
              75 Printer TCO Audits
            </Link>
            <Link href="/best-small-office-printers/" className="block py-1" onClick={() => setOpenMenu(false)}>
              Best Small-Office Printers (Amazon US)
            </Link>
            <Link href="/compatible-and-oem-toner-cartridges/" className="block py-1" onClick={() => setOpenMenu(false)}>
              Compatible &amp; OEM Toner Cartridges
            </Link>
            <Link href="/ink-tank-bottles-and-high-yield-ink/" className="block py-1" onClick={() => setOpenMenu(false)}>
              Ink Tank Bottles &amp; High-Yield Ink
            </Link>
            <Link href="/html-sitemap/" className="block py-1" onClick={() => setOpenMenu(false)}>
              Full HTML Sitemap
            </Link>
          </div>
        )}
      </header>

      {openSearch && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#071320]/70 p-4 pt-20 backdrop-blur-sm"
          onClick={() => setOpenSearch(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4">
              <span className="text-lg">🔎</span>
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search printer models, TN830XL, EcoTank 542, 3-year TCO, break-even..."
                className="w-full text-sm font-medium text-opcink outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setOpenSearch(false)}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"
              >
                ESC
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 p-2">
              {results.length === 0 ? (
                <p className="p-6 text-center text-sm text-[var(--muted)]">
                  No matching guides found. Try &quot;Brother TN830XL&quot;, &quot;EcoTank ET-5850&quot;, or &quot;break-even&quot;.
                </p>
              ) : (
                results.map((r) => (
                  <Link
                    key={r.p}
                    href={r.p}
                    onClick={() => setOpenSearch(false)}
                    className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 hover:bg-opcsky transition"
                  >
                    <div>
                      <p className="text-sm font-bold text-opcink">{r.t}</p>
                      <p className="text-[11px] font-semibold text-opccyandeep">{r.c}</p>
                    </div>
                    {r.tr && (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                        Amazon Guide
                      </span>
                    )}
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
