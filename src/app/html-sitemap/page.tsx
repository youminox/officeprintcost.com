import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { SITE_URL, getAllContent, getCategories, safeHref } from "@/lib/content";

export const metadata: Metadata = {
  title: "HTML Sitemap (All 825+ Pages) | OfficePrintCost.com",
  description:
    "Browse all 13 print-cost pillars, 500 small-office SEO guides, 300 Amazon supply pages, and 3 interactive TCO calculators.",
  alternates: { canonical: `${SITE_URL}/html-sitemap/` },
};

export default function HtmlSitemapPage() {
  const cats = getCategories();
  const all = getAllContent();
  return (
    <SimplePage
      title="HTML Sitemap"
      subtitle="Complete directory of OfficePrintCost.com calculators, 13 editorial hubs, 500 SEO articles, and 300 transactional Amazon US pages."
      path="/html-sitemap/"
    >
      <h2>Interactive Calculators</h2>
      <ul>
        <li><Link href="/printer-cost-per-page-calculator/">Printer Cost-Per-Page &amp; 3-Year TCO Calculator</Link></li>
        <li><Link href="/laser-vs-ink-tank-tco-calculator/">Laser vs. Ink Tank TCO Calculator</Link></li>
        <li><Link href="/printer-break-even-volume-calculator/">Printer Break-Even Volume Solver</Link></li>
        <li><Link href="/carlos-eden-lingan-borja/">Website Owner &amp; Editorial Director (Carlos Eden Lingan Borja)</Link></li>
      </ul>

      {cats.map((c) => {
        const items = all.filter((a) => a.pillar === c.slug && !a.isPillar);
        return (
          <div key={c.slug} className="mt-8">
            <h2>
              <Link href={`/${c.slug}/`}>
                {c.name} ({items.length})
              </Link>
            </h2>
            <ul>
              {items.map((it) => (
                <li key={it.path}>
                  <Link href={safeHref(it.path)}>{it.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </SimplePage>
  );
}
