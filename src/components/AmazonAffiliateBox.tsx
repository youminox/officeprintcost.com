"use client";

import { useEffect, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProduct,
  AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import { trackClick } from "@/lib/client-constants";

interface AmazonAffiliateBoxProps {
  variant: "verdict" | "vs" | "inline" | "showcase" | "sidebar" | "compact";
  sectionTitle: string;
  sectionSubtitle?: string;
  products: AmazonProduct[];
  source?: string;
}

function CategoryBadgeIcon({ cat }: { cat: string }) {
  const map: Record<string, string> = {
    "best-small-office-printers": "🖨️",
    "compatible-and-oem-toner-cartridges": "🖤",
    "ink-tank-bottles-and-high-yield-ink": "💧",
    "drum-units-maintenance-boxes-and-parts": "⚙️",
    "office-printer-paper-and-print-station-gear": "📄",
  };
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#071320] text-[#a3e635] border border-[#10b981]/40 text-xl">
      <span aria-hidden>{map[cat] || "🖨️"}</span>
    </div>
  );
}

function RegionToggle({
  region,
  setRegion,
  dark = false,
}: {
  region: AmazonStoreRegion;
  setRegion: (r: AmazonStoreRegion) => void;
  dark?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center rounded-full p-0.5 text-[11px] font-bold ${
        dark
          ? "bg-white/10 border border-white/15 text-white"
          : "bg-slate-100 border border-slate-200 text-slate-700"
      }`}
      role="group"
      aria-label="Select Amazon store region"
    >
      <button
        type="button"
        onClick={() => setRegion("US")}
        className={`rounded-full px-2.5 py-0.5 transition ${
          region === "US"
            ? "bg-[#0284c7] text-white shadow-sm"
            : "hover:opacity-80"
        }`}
      >
        🇺🇸 Amazon.com
      </button>
      <button
        type="button"
        onClick={() => setRegion("ES")}
        className={`rounded-full px-2.5 py-0.5 transition ${
          region === "ES"
            ? "bg-[#059669] text-white shadow-sm"
            : "hover:opacity-80"
        }`}
      >
        🇪🇸 Amazon.es
      </button>
    </div>
  );
}

function specEntries(specs: Record<string, string>) {
  return Object.entries(specs || {}).slice(0, 4);
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle,
  sectionSubtitle,
  products,
  source = "page",
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!products || products.length === 0) return null;
  const primary = products[0];
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  const storeDomain = region === "ES" ? "Amazon.es" : "Amazon.com";

  const onAmazonClick = (prod: AmazonProduct, pos: string) => {
    const url = buildAmazonUrl(prod, region);
    trackClick(`${source}-${variant}-${pos}`, {
      article_slug: prod.id,
      article_title: prod.title,
      category: "amazon",
      target_url: url,
    });
  };

  if (variant === "compact") {
    const url = buildAmazonUrl(primary, region);
    return (
      <aside
        aria-label="Recommended Office Printer Supply on Amazon"
        className="my-8 rounded-2xl border border-[var(--line)] bg-gradient-to-r from-[#f1f7fc] via-white to-[#ecfdf5]/75 p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-opccyandeep">
            {primary.badge} · {storeDomain} ({activeTag})
          </span>
          <RegionToggle region={region} setRegion={setRegion} />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CategoryBadgeIcon cat={primary.category} />
            <div>
              <p className="font-display text-base font-extrabold text-opcink">
                {primary.title}
              </p>
              <p className="text-xs text-[var(--muted)]">{primary.subtitle}</p>
            </div>
          </div>
          <a
            href={url}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            onClick={() => onAmazonClick(primary, "compact")}
            className="btn btn-amber shrink-0 !px-5 !py-2.5 text-xs"
          >
            {primary.ctaLabel} →
          </a>
        </div>
        <p className="mt-2.5 text-[11px] text-[var(--muted)]">
          As an Amazon Associate we earn from qualifying purchases.
        </p>
      </aside>
    );
  }

  if (variant === "sidebar") {
    return (
      <aside
        aria-label="Compatible Office Supplies on Amazon"
        className="rounded-2xl bg-gradient-to-b from-[#071320] to-[#0b2236] p-5 text-white shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#a3e635]">
            {storeDomain} Supply Picks
          </p>
          <RegionToggle region={region} setRegion={setRegion} dark />
        </div>
        <p className="mt-2 font-display text-lg font-extrabold leading-snug">
          {sectionTitle}
        </p>
        <div className="mt-4 space-y-3">
          {products.slice(0, 2).map((prod, idx) => (
            <div
              key={prod.id}
              className="rounded-xl border border-white/15 bg-white/5 p-3.5"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                {prod.brand} · {specEntries(prod.specs).slice(0, 2).map(([, v]) => v).join(" · ")}
              </p>
              <p className="mt-1 font-display text-sm font-bold leading-snug text-white">
                {prod.title}
              </p>
              <p className="mt-1 text-xs text-white/70 line-clamp-2">
                {prod.subtitle}
              </p>
              <a
                href={buildAmazonUrl(prod, region)}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                onClick={() => onAmazonClick(prod, `sidebar-${idx}`)}
                className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
              >
                {prod.ctaLabel} →
              </a>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10px] leading-relaxed text-white/60">
          Affiliate ID: {activeTag}. As an Amazon Associate we earn from qualifying purchases.
        </p>
      </aside>
    );
  }

  if (variant === "verdict") {
    const url = buildAmazonUrl(primary, region);
    const specs = specEntries(primary.specs);
    return (
      <section
        aria-label="Top Small-Office Printer or Supply Recommendation"
        className="my-8 rounded-3xl border-2 border-[#10b981]/40 bg-gradient-to-br from-[#f1f7fc] via-white to-[#ecfdf5]/75 p-5 sm:p-7 shadow-[0_20px_50px_-28px_rgba(16,185,129,0.28)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--line)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#071320] px-3 py-1 text-xs font-extrabold text-[#a3e635]">
            {primary.badge}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-600">
              {storeDomain} · Tag: {activeTag}
            </span>
            <RegionToggle region={region} setRegion={setRegion} />
          </div>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="flex items-start gap-3.5">
              <CategoryBadgeIcon cat={primary.category} />
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  {primary.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                  {primary.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-2xl bg-white/95 border border-[var(--line)] p-3.5 text-xs">
              {specs.map(([k, v]) => (
                <div key={k}>
                  <span className="font-extrabold text-opccyandeep uppercase block">
                    {k}
                  </span>
                  <span className="text-slate-800 font-semibold">{v}</span>
                </div>
              ))}
            </div>

            <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
              {primary.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="mt-0.5 font-bold text-[#059669]">✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-stretch md:items-end gap-2 shrink-0">
            <a
              href={url}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              onClick={() => onAmazonClick(primary, "verdict")}
              className="btn btn-amber shine !px-6 !py-3.5 text-sm"
            >
              {primary.ctaLabel} on {storeDomain} →
            </a>
            <span className="text-[11px] text-slate-500 text-center md:text-right">
              Verify live Amazon listing &amp; availability
            </span>
          </div>
        </div>
        <p className="mt-4 border-t border-[var(--line)] pt-3 text-[11px] text-[var(--muted)]">
          As an Amazon Associate we earn from qualifying purchases.
        </p>
      </section>
    );
  }

  if (variant === "vs" && products.length >= 2) {
    const a = products[0];
    const b = products[1];
    return (
      <section
        aria-label="Side-by-Side Office Print Hardware Comparison on Amazon"
        className="my-8 rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-7 shadow-lg"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-opccyandeep">
              Head-to-Head Comparison · {storeDomain} ({activeTag})
            </p>
            <h3 className="font-display text-xl font-extrabold text-opcink">
              {sectionTitle}
            </h3>
          </div>
          <RegionToggle region={region} setRegion={setRegion} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[a, b].map((prod, idx) => (
            <div
              key={prod.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 ${
                idx === 0
                  ? "border-[#10b981]/50 bg-[#ecfdf5]/45"
                  : "border-[var(--line)] bg-slate-50/70"
              }`}
            >
              <div>
                <span className="inline-block rounded-full bg-[#071320] px-2.5 py-0.5 text-[11px] font-bold text-[#a3e635]">
                  {prod.badge}
                </span>
                <h4 className="mt-2.5 font-display text-lg font-extrabold text-opcink">
                  {prod.title}
                </h4>
                <p className="mt-1 text-xs text-slate-600">{prod.subtitle}</p>
                <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-white p-3 text-xs border border-slate-200/80">
                  {specEntries(prod.specs).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-slate-400 font-semibold uppercase">{k}</dt>
                      <dd className="font-bold text-slate-800">{v}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-3 space-y-1 text-xs text-slate-700">
                  {prod.features.map((f) => (
                    <li key={f} className="flex gap-1.5">
                      <span className="text-[#059669] font-bold">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={buildAmazonUrl(prod, region)}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                onClick={() => onAmazonClick(prod, `vs-${idx}`)}
                className="btn btn-amber mt-5 w-full !py-2.5 text-xs"
              >
                Check {prod.brand} on {storeDomain} →
              </a>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-[var(--muted)]">
          As an Amazon Associate we earn from qualifying purchases.
        </p>
      </section>
    );
  }

  if (variant === "inline") {
    const specSummary = specEntries(primary.specs)
      .slice(0, 2)
      .map(([, v]) => v)
      .join(" · ");
    return (
      <aside
        aria-label="Recommended Printer Supply on Amazon"
        className="my-8 rounded-2xl border border-[#0284c7]/30 bg-gradient-to-r from-[#f1f7fc] to-white p-5 shadow-sm"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-opccyandeep">
            🖨️ Compatible Office Supply Pick · {storeDomain} ({activeTag})
          </span>
          <RegionToggle region={region} setRegion={setRegion} />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CategoryBadgeIcon cat={primary.category} />
            <div>
              <p className="font-display text-base sm:text-lg font-extrabold text-opcink">
                {primary.title}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-700">
                {primary.subtitle} ({specSummary})
              </p>
            </div>
          </div>
          <a
            href={buildAmazonUrl(primary, region)}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            onClick={() => onAmazonClick(primary, "inline")}
            className="btn btn-amber shrink-0 !px-5 !py-2.5 text-xs"
          >
            {primary.ctaLabel} →
          </a>
        </div>
        <p className="mt-2.5 text-[11px] text-[var(--muted)]">
          As an Amazon Associate we earn from qualifying purchases.
        </p>
      </aside>
    );
  }

  return (
    <section
      aria-label={sectionTitle}
      className="my-10 rounded-3xl border border-[var(--line)] bg-gradient-to-b from-white to-[#f1f7fc] p-6 sm:p-8 shadow-sm"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-opccyandeep">
            Recommended Office Hardware &amp; Supplies · {storeDomain} ({activeTag})
          </p>
          <h3 className="mt-1 font-display text-2xl font-extrabold text-opcink">
            {sectionTitle}
          </h3>
          {sectionSubtitle && (
            <p className="mt-1 text-sm text-[var(--muted)]">{sectionSubtitle}</p>
          )}
        </div>
        <RegionToggle region={region} setRegion={setRegion} />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((prod, idx) => (
          <div
            key={prod.id}
            className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">
                  {prod.badge}
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  {prod.brand}
                </span>
              </div>
              <h4 className="mt-3 font-display text-base font-extrabold leading-snug text-opcink">
                {prod.title}
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {prod.subtitle}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-700">
                {specEntries(prod.specs).map(([k, v], si) => (
                  <span
                    key={k}
                    className={`rounded-md px-2 py-0.5 ${
                      si === 3 ? "bg-emerald-50 text-emerald-800" : "bg-slate-100"
                    }`}
                  >
                    {v}
                  </span>
                ))}
              </div>
              <ul className="mt-3 space-y-1 text-xs text-slate-700">
                {prod.features.slice(0, 2).map((f) => (
                  <li key={f} className="flex items-start gap-1.5">
                    <span className="font-bold text-[#059669]">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={buildAmazonUrl(prod, region)}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              onClick={() => onAmazonClick(prod, `showcase-${idx}`)}
              className="btn btn-amber mt-5 w-full !py-2.5 text-xs"
            >
              {prod.ctaLabel} →
            </a>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11px] text-[var(--muted)]">
        As an Amazon Associate we earn from qualifying purchases.
      </p>
    </section>
  );
}
