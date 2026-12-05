import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReadingProgress from "@/components/ReadingProgress";
import SplitHeading from "@/components/SplitHeading";
import ClientEffects from "@/components/ClientEffects";
import CalculatorWidget from "@/components/CalculatorWidget";
import OpenChatButton from "@/components/OpenChatButton";
import { JsonLd } from "@/components/Breadcrumbs";
import Hero from "@/components/home/Hero";
import ScrollStory from "@/components/home/ScrollStory";
import LaserVsTankFlow from "@/components/home/LaserVsTankFlow";
import PrintCostOrbit from "@/components/home/PrintCostOrbit";
import PrintCostCounters from "@/components/home/PrintCostCounters";
import LaserVsInkTankSlider from "@/components/home/LaserVsInkTankSlider";
import OfficeScenariosCarousel, {
  type OfficeScenarioCard,
} from "@/components/home/OfficeScenariosCarousel";
import EssentialSuppliesBlock from "@/components/home/EssentialSuppliesBlock";
import PrinterBenchmarksExplorer from "@/components/home/PrinterBenchmarksExplorer";
import {
  OG_DEFAULT,
  SITE_URL,
  ambient,
  getCategories,
  safeHref,
} from "@/lib/content";

export const metadata: Metadata = {
  title:
    "OfficePrintCost.com | US Small-Office Printer Cost Per Page & 3-Year TCO Calculator",
  description:
    "Compare cost per page, 3-year total cost of ownership (TCO), and break-even page volume for laser vs. ink tank printers across 75 US small-office models.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    title: "OfficePrintCost.com — US Small-Office Printer Cost Per Page & 3-Year TCO",
    description:
      "Interactive laser vs. ink tank 3-year TCO calculator, break-even volume solver, and 813 guides for US small offices.",
    images: [
      {
        url: OG_DEFAULT(),
        width: 1200,
        height: 800,
        alt: "OfficePrintCost.com — US Small-Office Printer Cost Per Page & TCO Guide",
      },
    ],
  },
};

const MARQUEE_1 = [
  "Brother HL-L2460DW · 2.9¢ OEM / 1.0¢ Compat",
  "Epson EcoTank Pro ET-5850 · 0.4¢ B&W / 1.6¢ Color",
  "Canon MAXIFY GX7021 · 14,000 Color Page Yield",
  "Brother MFC-L3780CDW · 31 ppm Color Duplex",
  "HP LaserJet Pro 4001dw · 9,500-Page 148X Toner",
  "Canon imageCLASS MF465dw · 10,200-Page 070H",
  "Epson EcoTank ET-4850 · 7,500/6,000 Inbox Bottles",
  "Brother MFC-J6955DW · 11x17 Ledger Supertank",
];

const MARQUEE_2 = [
  "Brother TN830XL (3,000 pgs)",
  "Brother DR830 Drum (15,000 pgs)",
  "Epson 542 DURABrite Pigment",
  "Canon GI-26 MegaTank Bottles",
  "HP 148X / 210X Chipped Toner",
  "Canon 067H / 069H Color Sets",
  "Hammermill 24 lb Duplex Laser",
  "ISO/IEC 19752 & 24711 Audits",
];

const SPOTLIGHT_DRIVERS = [
  {
    icon: "📦",
    title: "The Starter Cartridge Trap",
    desc: "Sub-$150 printers ship with 300–700 page starter supplies that run empty in Month 2—adding $90–$180 to Year 1 TCO immediately.",
    href: "/page-yield-iso-standards-and-coverage-math/starter-inbox-cartridge-yield-trap-math/",
  },
  {
    icon: "📐",
    title: "5% ISO vs. 10% Contract Coverage",
    desc: "Manufacturer page yields assume 5% memo coverage. Dense US legal contracts and spreadsheets double real toner consumption per page.",
    href: "/page-yield-iso-standards-and-coverage-math/5-percent-vs-10-percent-page-coverage-cost/",
  },
  {
    icon: "⚙️",
    title: "Separate Drum & Waste Boxes",
    desc: "Two-piece Brother lasers require DR830 or DR229CL drums every 15k–30k pages; EcoTanks need T04D1/C9345 waste boxes.",
    href: "/printer-maintenance-lifespan-and-hidden-costs/hidden-cost-of-separate-drum-units-over-3-years/",
  },
  {
    icon: "💧",
    title: "Ink Tank Idle Purge Overhead",
    desc: "Offices printing fewer than 120 pages/month lose bottled ink to automatic nozzle cleanings—where dry laser toner never clogs.",
    href: "/laser-vs-ink-tank-comparisons/laser-vs-ink-tank-when-printing-under-150-pages-month/",
  },
  {
    icon: "🔁",
    title: "OEM vs. Chipped Compatible Toner",
    desc: "Pre-chipped compatible XL cartridges cut monochrome and color laser 3-year costs by 60%–75% without changing your printer.",
    href: "/oem-vs-compatible-consumable-economics/oem-vs-compatible-toner-3-year-savings-math/",
  },
  {
    icon: "⚖️",
    title: "Exact Break-Even Page Volume",
    desc: "Paying $200 more upfront to save 3.5¢/page breaks even at 5,715 total pages—typically Month 5 to Month 8 in a 5-person office.",
    href: "/printer-break-even-volume-calculator/",
  },
];

const FAQ = [
  {
    q: "How do you calculate true 3-year printer Total Cost of Ownership (TCO)?",
    a: "We sum upfront printer hardware price + replacement black and color toner/ink needed over 36 months (after subtracting the inbox starter yield) + amortized drum unit or maintenance box replacements + paper cost if enabled. That reveals whether a $149 cheap printer actually costs more over 3 years than a $449 workhorse.",
  },
  {
    q: "When is an ink tank printer cheaper than a laser printer for a small office?",
    a: "For monochrome text-only offices under 1,500 pages/month, a compact monochrome laser like the Brother HL-L2460DW wins on reliability and upfront cost. However, once a small office prints 250+ color pages per month (flyers, patient packets, proposals), a pigment ink tank like the Epson EcoTank Pro ET-5850 or Canon MAXIFY GX7021 typically saves $1,200–$2,400 over 3 years.",
  },
  {
    q: "At how many pages does it pay to buy a more expensive printer with lower cost per page?",
    a: "Divide the upfront price difference by the per-page savings: Break-Even Pages = (Price B - Price A) / (CPP A - CPP B). For example, paying $210 more upfront to save 3.5¢ ($0.035) per page breaks even at exactly 6,000 total pages—about 6 months at 1,000 pages/month.",
  },
  {
    q: "Does using compatible toner cartridges void my printer warranty in the US?",
    a: "Under the US Magnuson-Moss Warranty Act, manufacturers cannot void your hardware warranty solely for using third-party supplies unless they prove the compatible cartridge directly caused damage. However, certain HP+ ('e') printers use dynamic security firmware that may reject non-OEM chips.",
  },
  {
    q: "How much does 5% ISO yield change on real office contracts?",
    a: "ISO/IEC 19752 and 19798 test pages cover 5% of a Letter sheet. Dense multi-column legal contracts, tax forms, and bold spreadsheets typically run 9%–12% coverage (~1.85x burn), while full-color flyers run 20%–35% coverage.",
  },
];

export default function HomePage() {
  const cats = getCategories();

  const scenarios: OfficeScenarioCard[] = [
    {
      img: ambient("home-law-office"),
      t: "Law Firms & Legal 8.5×14",
      d: "Why mono lasers with 10,000-page XL toner and 24 lb duplex stock crush slow inkjets on contracts.",
      href: "/small-office-printing-costs-by-industry/solo-law-firm-printing-costs-and-printer-tco/",
      alt: "Small US law office printer station printing double-sided legal contracts",
    },
    {
      img: ambient("home-real-estate"),
      t: "Real Estate Color Flyers",
      d: "Compare 15.6¢ color laser flyers against 1.5¢ pigment MegaTank/EcoTank property handouts.",
      href: "/small-office-printing-costs-by-industry/residential-real-estate-brokerage-printing-costs-and-printer-tco/",
      alt: "Real estate office desk with full-color property flyers beside a supertank printer",
    },
    {
      img: ambient("home-cpa-office"),
      t: "CPA & Tax Season Surges",
      d: "Budgeting for Q1 5,000-page tax return spikes without clogging printheads during quiet summer months.",
      href: "/small-office-printing-costs-by-industry/cpa-tax-accounting-firm-printing-costs-and-printer-tco/",
      alt: "US CPA accounting office laser printer stacked with financial folders",
    },
    {
      img: ambient("home-medical-desk"),
      t: "Medical & Dental Front Desks",
      d: "Fast single-pass duplex intake scanning plus reliable low-CPP patient after-visit summaries.",
      href: "/small-office-printing-costs-by-industry/dental-practice-front-desk-printing-costs-and-printer-tco/",
      alt: "Dental clinic reception printer and duplex ADF scanner station",
    },
    {
      img: ambient("home-construction-11x17"),
      t: "Contractors & 11×17 Bids",
      d: "When in-house 11×17 EcoTank ET-16600 or Brother MFC-J6955DW beats retail blueprint shops.",
      href: "/small-office-printing-costs-by-industry/general-contractor-office-printing-costs-and-printer-tco/",
      alt: "Construction office table with 11x17 printed floor plans and wide-format printer",
    },
    {
      img: ambient("home-supply-closet"),
      t: "Toner, Drums & Case Paper",
      d: "Eliminate retail single-ream markups with 10-ream 20 lb cases and pre-chipped XL 2-packs.",
      href: "/office-print-cost-reduction-strategies/bulk-10-ream-case-paper-purchasing-roi/",
      alt: "Organized small office supply shelf with bulk printer paper cases and spare toner",
    },
  ];

  return (
    <>
      <ReadingProgress />
      <Header variant="dark" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${SITE_URL}/#webpage`,
              url: `${SITE_URL}/`,
              name: "OfficePrintCost.com — US Small-Office Printer Cost Per Page & 3-Year TCO Calculator",
              inLanguage: "en-US",
              isPartOf: { "@id": `${SITE_URL}/#website` },
              primaryImageOfPage: `${SITE_URL}${OG_DEFAULT()}`,
            },
            {
              "@type": "FAQPage",
              "@id": `${SITE_URL}/#faq`,
              mainEntity: FAQ.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />

      <main>
        <Hero />

        {/* Dual Opposite Infinite Marquee */}
        <div className="relative border-b border-[var(--line)] bg-white py-5">
          <div className="marquee">
            <div className="marquee-track">
              {MARQUEE_1.concat(MARQUEE_1).map((m, i) => (
                <span key={i} className="whitespace-nowrap font-display text-sm font-bold text-opcink">
                  <span className="mr-2 text-opcemerald">●</span>
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div className="marquee reverse mt-2.5">
            <div className="marquee-track">
              {MARQUEE_2.concat(MARQUEE_2).map((m, i) => (
                <span key={i} className="whitespace-nowrap text-xs font-semibold text-[var(--muted)]">
                  <span className="mr-2 text-opccyan">◆</span>
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Embedded 3-Year TCO & Break-Even Calculator */}
        <section id="calculator" className="wrap py-16">
          <CalculatorWidget embedded />
        </section>

        {/* 6 Spotlight Cards */}
        <section className="wrap py-10 pb-20">
          <div className="mb-8 max-w-2xl">
            <span className="eyebrow">Real-World Print Math</span>
            <SplitHeading
              text="Why Sticker Price Lies Over"
              accent="36 Months"
              className="section-title mt-2 text-opcink"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SPOTLIGHT_DRIVERS.map((d, i) => (
              <Link
                key={d.title}
                href={d.href}
                data-reveal
                data-reveal-delay={String(i % 3)}
                className="card spot group p-6"
              >
                <span className="text-3xl">{d.icon}</span>
                <h3 className="mt-3 font-display text-xl font-extrabold text-opcink group-hover:text-opccyan transition">
                  {d.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">
                  {d.desc}
                </p>
                <span className="mt-4 inline-block text-xs font-extrabold text-opccyandeep">
                  Read breakdown →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <ScrollStory />
        <LaserVsTankFlow />
        <PrintCostOrbit />
        <PrintCostCounters />
        <LaserVsInkTankSlider />
        <OfficeScenariosCarousel scenarios={scenarios} />
        <EssentialSuppliesBlock />
        <PrinterBenchmarksExplorer />

        {/* 13-Silo Bento Grid */}
        <section className="wrap py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Complete Editorial Architecture</span>
              <h2 className="section-title mt-2 text-opcink">
                13 Guides &amp; Amazon Supply Hubs (813 Pages)
              </h2>
            </div>
            <Link href="/html-sitemap/" className="btn btn-ghost text-xs">
              Browse Full Sitemap →
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cats.map((c, idx) => (
              <Link
                key={c.slug}
                href={safeHref(`/${c.slug}`)}
                className={`card spot p-5 flex flex-col justify-between ${
                  idx === 0 || idx === 9 ? "lg:col-span-2 bg-[#f1f7fc]/60" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        c.group === "transactional"
                          ? "bg-amber-100 text-amber-950"
                          : "bg-sky-100 text-sky-900"
                      }`}
                    >
                      {c.group === "transactional" ? "Amazon US Guide" : "SEO Research"}
                    </span>
                    <span className="text-xs font-extrabold text-opccyandeep">
                      {c.count} guides
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-extrabold text-opcink">
                    {c.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
                    {c.description}
                  </p>
                </div>
                <span className="mt-4 text-xs font-bold text-opccyandeep">
                  Explore hub →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Home FAQ + Final AI CTA */}
        <section className="bg-[#f1f7fc] py-20 border-t border-[var(--line)]">
          <div className="wrap grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <span className="eyebrow">Frequently Asked Questions</span>
              <h2 className="section-title mt-2 text-opcink">
                Small-Office Print Cost &amp; Break-Even FAQs
              </h2>
              <div className="mt-6 space-y-3">
                {FAQ.map((f, i) => (
                  <details
                    key={i}
                    className="group rounded-2xl border border-[var(--line)] bg-white p-5 open:border-[#10b981]/50 open:shadow-sm"
                  >
                    <summary className="cursor-pointer list-none font-display text-base font-bold text-opcink flex items-center justify-between gap-3">
                      <span>{f.q}</span>
                      <span className="text-opccyan group-open:rotate-45 transition text-xl">+</span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                      {f.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-[#071320] p-7 sm:p-9 text-white flex flex-col justify-between shadow-2xl">
              <div>
                <span className="eyebrow !text-[#a3e635]">Instant Print Cost AI</span>
                <h3 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold">
                  Need a Custom Laser vs. Ink Tank Recommendation?
                </h3>
                <p className="mt-3 text-sm text-white/75 leading-relaxed">
                  Tell our AI Print Cost Advisor your team size, monthly B&amp;W and color page counts, or current printer model—get exact 3-year TCO numbers, break-even page volume, and matching Amazon US toner/ink SKUs in seconds.
                </p>
              </div>
              <div className="mt-7 flex flex-col gap-3">
                <OpenChatButton className="btn btn-lime shine w-full text-sm">
                  Open AI Print Cost Advisor →
                </OpenChatButton>
                <Link
                  href="/printer-break-even-volume-calculator/"
                  className="btn btn-glass w-full text-sm"
                >
                  Open Break-Even Volume Solver
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ClientEffects />
    </>
  );
}
