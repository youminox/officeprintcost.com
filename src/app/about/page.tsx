import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "About OfficePrintCost.com | Independent US Print TCO Research",
  description:
    "About OfficePrintCost.com, owned and operated by CARLOS EDEN LINGAN BORJA (Lima, Peru) for US small offices comparing laser and ink tank print costs.",
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <SimplePage
      title="About OfficePrintCost.com"
      subtitle="Independent US small-office printer cost-per-page, 3-year TCO, and consumable yield benchmarks."
      path="/about/"
    >
      <p>
        <strong>OfficePrintCost.com</strong> is an independent US small-office print economics publication owned and operated by{" "}
        <strong>{LEGAL_OWNER}</strong>, domiciled in <strong>{LEGAL_LOCATION}</strong> (contact:{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>).
      </p>
      <h2>Why We Built This 3-Year Print Cost Model</h2>
      <p>
        Sticker prices on office printers hide 80%+ of true spending. Budget machines ship with small starter cartridges, while high-capacity laser and refillable ink tank models recover their higher upfront cost within months once you track real 5%–20% coverage, separate drum replacements, and paper stock.
      </p>
      <h2>What Our Guides Cover</h2>
      <ul>
        <li>75 US small-office laser, ink tank, and multifunction printer 3-year TCO audits.</li>
        <li>Side-by-side monochrome/color laser vs. EcoTank and MegaTank break-even math.</li>
        <li>300 dedicated Amazon US buyer guides for high-yield compatible/OEM toners, pigment bottles, drums, maintenance boxes, and 20 lb/24 lb copy paper cases.</li>
      </ul>
    </SimplePage>
  );
}
