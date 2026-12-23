import Link from "next/link";
import {
  AFFILIATE_DISCLOSURE,
  LEGAL_EMAIL,
  LEGAL_LOCATION,
  getCategories,
} from "@/lib/content";

export default function Footer() {
  const cats = getCategories();
  return (
    <footer className="bg-[#071320] text-white/80 pt-16 pb-12 border-t border-white/10">
      <div className="wrap grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-white">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#0284c7] to-[#10b981] text-sm">
              🖨️
            </span>
            <span>
              Office<span className="text-[#34d399]">PrintCost</span>.com
            </span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-white/65">
            Independent US small-office printing cost guide: cost per page, 3-year laser vs. ink tank TCO, break-even volume math, and verified Amazon US supplies.
          </p>
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-white/75 space-y-1">
            <p>Domiciled in {LEGAL_LOCATION}</p>
            <p>
              Email:{" "}
              <a href={`mailto:${LEGAL_EMAIL}`} className="text-[#34d399] underline">
                {LEGAL_EMAIL}
              </a>
            </p>
          </div>
        </div>

        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
            Interactive Calculators
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/printer-cost-per-page-calculator/" className="hover:text-[#34d399]">
                Cost-Per-Page &amp; 3-Year TCO Calculator
              </Link>
            </li>
            <li>
              <Link href="/laser-vs-ink-tank-tco-calculator/" className="hover:text-[#34d399]">
                Laser vs. Ink Tank TCO Comparator
              </Link>
            </li>
            <li>
              <Link href="/printer-break-even-volume-calculator/" className="hover:text-[#34d399]">
                Break-Even Page Volume Solver
              </Link>
            </li>
            <li>
              <Link href="/html-sitemap/" className="hover:text-[#34d399]">
                HTML Sitemap (825+ Pages)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
            Guides &amp; Amazon Supplies
          </p>
          <ul className="mt-3 space-y-1.5 text-xs">
            {cats.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}/`} className="hover:text-[#34d399]">
                  {c.name} ({c.count})
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
            Policies &amp; Transparency
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/about/" className="hover:text-[#34d399]">About Us</Link></li>
            <li><Link href="/contact/" className="hover:text-[#34d399]">Contact</Link></li>
            <li><Link href="/editorial-policy/" className="hover:text-[#34d399]">Editorial Policy</Link></li>
            <li><Link href="/affiliate-disclosure/" className="hover:text-[#34d399]">Affiliate Disclosure</Link></li>
            <li><Link href="/privacy-policy/" className="hover:text-[#34d399]">Privacy Policy</Link></li>
            <li><Link href="/cookie-policy/" className="hover:text-[#34d399]">Cookie Policy</Link></li>
            <li><Link href="/terms-of-use/" className="hover:text-[#34d399]">Terms of Use</Link></li>
          </ul>
        </div>
      </div>

      <div className="wrap mt-10 border-t border-white/10 pt-6 text-xs text-white/55 space-y-2">
        <p>{AFFILIATE_DISCLOSURE}</p>
        <p>
          © {new Date().getFullYear()} OfficePrintCost.com. This website is owned by{" "}
          <Link
            href="/carlos-eden-lingan-borja/"
            className="font-semibold text-[#34d399] underline decoration-[#34d399]/50 underline-offset-4 hover:text-white transition"
          >
            CARLOS EDEN LINGAN BORJA
          </Link>
          . All cost-per-page and 3-year TCO models are informational benchmarks.
        </p>
      </div>
    </footer>
  );
}
