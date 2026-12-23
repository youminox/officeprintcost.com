import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_NAME, SITE_URL } from "@/lib/content";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: `Carlos Eden Lingan Borja (Charlie Lingan) — Owner of ${SITE_NAME}`,
  description:
    "Official owner profile and E-E-A-T disclosure for Carlos Eden Lingan Borja (Charlie Lingan), founder, legal owner, and editorial director of OfficePrintCost.com.",
  alternates: { canonical: CANONICAL_URL },
  robots: { index: true, follow: true },
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: CANONICAL_URL,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Owner of ${SITE_NAME}`,
    description:
      "Ownership, editorial mission, and business trajectory of Carlos Eden Lingan Borja (Charlie Lingan) behind OfficePrintCost.com.",
    siteName: SITE_NAME,
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${CANONICAL_URL}#profilepage`,
    url: CANONICAL_URL,
    name: `Carlos Eden Lingan Borja (Charlie Lingan) — Owner of ${SITE_NAME}`,
    inLanguage: "en-US",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    mainEntity: {
      "@type": "Person",
      "@id": `${CANONICAL_URL}#person`,
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      jobTitle: `Founder, Legal Owner & Editorial Director of ${SITE_NAME}`,
      knowsAbout: [
        "Small-Office Printer Cost Per Page & 3-Year TCO Modeling",
        "Laser vs. Ink Tank Break-Even Page Volume Analysis",
        "ISO/IEC 19752, 19798 & 24711 Consumable Yield Audits",
        "Digital Brand Building & Independent Publishing",
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />
      <Header />
      <main className="pt-[68px]">
        {/* Layout Variant 1: Dark Deep-Ink Editorial Hero + Single-Column Focused Reading Flow */}
        <section className="hero py-14 sm:py-20">
          <div className="hero-aurora" aria-hidden="true" />
          <div className="hero-grid" aria-hidden="true" />

          <div className="wrap relative z-10 max-w-4xl">
            <div className="text-white/75 [&_a]:text-[#34d399] [&_a:hover]:text-white">
              <Breadcrumbs
                items={[
                  {
                    name: "Carlos Eden Lingan Borja",
                    href: "/carlos-eden-lingan-borja/",
                  },
                ]}
              />
            </div>

            <div className="mt-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#34d399]/35 bg-[#10b981]/15 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-[#bef264]">
                Verified Publisher &amp; E-E-A-T Ownership
              </span>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                CARLOS EDEN LINGAN BORJA{" "}
                <span className="text-[#34d399]">(Charlie Lingan)</span>
              </h1>

              <p className="max-w-3xl text-base leading-relaxed text-white/80 sm:text-lg">
                Founder, legal owner, and editorial director responsible for{" "}
                <strong className="text-white">officeprintcost.com</strong>, the
                independent US print-economics guide built to compare printer
                cost per page, 3-year total cost of ownership (TCO), and
                break-even page volumes across 75 small-office models.
              </p>

              <div className="grid gap-3 pt-2 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#34d399]">
                    Legal Owner
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold text-white">
                    CARLOS EDEN LINGAN BORJA
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#34d399]">
                    Domain Covered
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold text-white">
                    officeprintcost.com
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#34d399]">
                    Official Email
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold text-white">
                    <a
                      href="mailto:info@charlielingan.com"
                      className="underline decoration-[#34d399]/60 underline-offset-4 hover:text-[#bef264]"
                    >
                      info@charlielingan.com
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stacked Single-Column Editorial Flow (Layout Variant 1) */}
        <div className="wrap max-w-4xl py-12 sm:py-16 space-y-8">
          {/* Section 1: Clear Owner Identity & Standards */}
          <section className="rounded-3xl border border-[var(--line)] bg-white p-7 sm:p-9 space-y-4 shadow-sm">
            <span className="eyebrow">Transparent Publisher Identity</span>
            <h2 className="font-display text-2xl font-extrabold text-opcink sm:text-3xl">
              Ownership &amp; Editorial Accountability Behind
              OfficePrintCost.com
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              In the interest of full editorial and commercial clarity, we state
              that <strong>officeprintcost.com</strong> is owned by{" "}
              <strong>
                CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan
              </strong>
              , who acts as the founder, legal owner, and editorial director
              responsible for the site&apos;s TCO calculators, consumable yield
              research, and publishing standards.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              Every ownership notice, monetization disclosure, and methodology
              page on this website is maintained in strict alignment with{" "}
              <strong>Google AdSense</strong> publisher policies, the{" "}
              <strong>Amazon Associates Operating Agreement</strong>, and Google{" "}
              <strong>E-E-A-T</strong> (Experience, Expertise,
              Authoritativeness, and Trustworthiness) guidelines. Printer
              brands, toner manufacturers, and retail affiliates have zero
              influence over our cost-per-page rankings or break-even math.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href="/editorial-policy/"
                className="rounded-full border border-[var(--line)] bg-opcsky px-4 py-1.5 text-xs font-bold text-opccyandeep hover:border-opccyan"
              >
                Editorial Policy
              </Link>
              <Link
                href="/affiliate-disclosure/"
                className="rounded-full border border-[var(--line)] bg-opcsky px-4 py-1.5 text-xs font-bold text-opccyandeep hover:border-opccyan"
              >
                Affiliate Disclosure
              </Link>
              <Link
                href="/privacy-policy/"
                className="rounded-full border border-[var(--line)] bg-opcsky px-4 py-1.5 text-xs font-bold text-opccyandeep hover:border-opccyan"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-of-use/"
                className="rounded-full border border-[var(--line)] bg-opcsky px-4 py-1.5 text-xs font-bold text-opccyandeep hover:border-opccyan"
              >
                Terms of Use
              </Link>
            </div>
          </section>

          {/* Section 2: Real Purpose Adapted to OfficePrintCost.com Niche */}
          <section className="rounded-3xl border border-[var(--line)] bg-opcsky/70 p-7 sm:p-9 space-y-4">
            <span className="eyebrow">Small-Office Print Economics</span>
            <h2 className="font-display text-2xl font-extrabold text-opcink sm:text-3xl">
              Why OfficePrintCost.com Models 3-Year Laser &amp; Ink Tank Print
              TCO
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              Most small offices pick a printer based on the retail sticker
              price—only to discover months later that low-yield cartridges,
              separate imaging drums, maintenance boxes, and high-coverage legal
              or color documents quietly triple their true 36-month outlay.
              OfficePrintCost.com was created to expose those hidden consumable
              economics with clear math rather than vague manufacturer claims.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              Across 75 US small-office monochrome laser, color laser, and
              refillable ink tank printers, our interactive calculators model
              real cost per page (CPP), 3-year Total Cost of Ownership (TCO),
              and exact break-even page volumes. By putting transparent yield
              comparisons, starter-cartridge adjustments, and practical supply
              guides in one place, we help offices choose hardware that saves
              both procurement time and recurring supply budget.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/printer-cost-per-page-calculator/"
                className="btn btn-primary !px-5 !py-2.5 text-xs"
              >
                Open Cost-Per-Page &amp; TCO Calculator
              </Link>
              <Link
                href="/laser-vs-ink-tank-tco-calculator/"
                className="btn btn-ghost !px-5 !py-2.5 text-xs"
              >
                Laser vs. Ink Tank Comparator
              </Link>
            </div>
          </section>

          {/* Section 3: Visual Business Trajectory Credential Card (ZERO external links to You Minox, Venzzio, Proflimsa) */}
          <section className="rounded-3xl border border-[#0f293d] bg-[#071320] p-7 sm:p-9 text-white space-y-6">
            <div className="space-y-2">
              <div className="xrule" aria-hidden="true" />
              <p className="pt-2 font-display text-xs font-bold uppercase tracking-widest text-[#34d399]">
                Professional Credentials
              </p>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Entrepreneurial Track Record Powering OfficePrintCost.com
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-white/80">
                As a digital entrepreneur and builder of established brands,
                Carlos Eden Lingan Borja applies practical unit-economics
                thinking and hands-on operational discipline gained through
                building and managing commercial ventures:
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-2">
                <p className="font-display text-lg font-extrabold text-white">
                  You Minox
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#38bdf8]">
                  Direct-to-Consumer Brand
                </p>
                <p className="text-xs leading-relaxed text-white/75">
                  Demonstrated track record in specialized brand positioning,
                  product positioning, and digital commerce execution built on
                  transparent customer trust.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-2">
                <p className="font-display text-lg font-extrabold text-white">
                  Venzzio
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#34d399]">
                  Brand Development
                </p>
                <p className="text-xs leading-relaxed text-white/75">
                  Experience developing distinctive commercial identity,
                  scalable online channels, and data-backed merchandising
                  decisions for lasting market presence.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-2">
                <p className="font-display text-lg font-extrabold text-white">
                  Proflimsa
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#bef264]">
                  Business Operations
                </p>
                <p className="text-xs leading-relaxed text-white/75">
                  Real-world operational management focused on cost efficiency,
                  dependable supply chains, and measurable business-to-business
                  service standards.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4: SINGLE Contextual Dofollow Link to https://charlielingan.com */}
          <section className="rounded-3xl border border-[#10b981]/30 bg-gradient-to-br from-[#ecfdf5] via-white to-[#f1f7fc] p-7 sm:p-9 space-y-4">
            <span className="eyebrow">Founder Digital Home</span>
            <h2 className="font-display text-2xl font-extrabold text-opcink">
              Founder Portfolio Beyond OfficePrintCost.com Printer TCO Studies
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              In addition to overseeing the 75-model printer cost database and
              break-even volume tools on OfficePrintCost.com, the founder
              publishes his broader entrepreneurial background, brand projects,
              and business commentary on the{" "}
              <a
                href="https://charlielingan.com"
                className="font-bold text-opccyandeep underline decoration-[#0284c7]/50 underline-offset-4 hover:text-opcink"
              >
                official website of Charlie Lingan
              </a>
              , which serves as his primary personal and corporate hub.
            </p>
          </section>

          {/* Section 5: Direct Official Contact */}
          <section className="rounded-3xl border border-[var(--line)] bg-white p-7 sm:p-9 space-y-4 shadow-sm">
            <span className="eyebrow">Direct Publisher Inbox</span>
            <h2 className="font-display text-2xl font-extrabold text-opcink">
              Direct Contact for OfficePrintCost.com Yield Audits &amp;
              Inquiries
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              If you have a question about our ISO/IEC yield formulas, want to
              suggest a small-office laser or ink tank model for our 3-year TCO
              database, spot an editorial correction, or have a commercial
              inquiry regarding OfficePrintCost.com, please write directly to:
            </p>
            <div className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-opcsky p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  Official Email Contact
                </p>
                <a
                  href="mailto:info@charlielingan.com"
                  className="mt-1 inline-block font-display text-lg font-extrabold text-opccyandeep underline decoration-[#0284c7]/50 underline-offset-4 hover:text-opcink"
                >
                  info@charlielingan.com
                </a>
              </div>
              <Link
                href="/printer-break-even-volume-calculator/"
                className="btn btn-lime !px-5 !py-2.5 text-xs"
              >
                Try Break-Even Volume Solver →
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
