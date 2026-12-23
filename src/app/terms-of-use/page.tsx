import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Terms of Use | OfficePrintCost.com",
  description:
    "Terms of Use for OfficePrintCost.com, owned by CARLOS EDEN LINGAN BORJA (Lima, Peru).",
  alternates: { canonical: `${SITE_URL}/terms-of-use/` },
};

export default function TermsOfUsePage() {
  return (
    <SimplePage
      title="Terms of Use"
      subtitle="Terms governing access to OfficePrintCost.com calculators, benchmarks, and guides."
      path="/terms-of-use/"
    >
      <p>
        By accessing <strong>OfficePrintCost.com</strong>, owned by <strong>{LEGAL_OWNER}</strong> (domiciled in{" "}
        <strong>{LEGAL_LOCATION}</strong>, email <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>), you agree to these Terms of Use.
      </p>
      <h2>Informational Benchmarks Only</h2>
      <p>
        All cost-per-page (CPP), 3-year Total Cost of Ownership (TCO), and break-even page volume figures are informational estimates based on ISO/IEC test yields and benchmark US pricing. Actual office expenses vary with document coverage, firmware updates, maintenance cycles, and live Amazon US/retail prices.
      </p>
      <h2>Intellectual Property</h2>
      <p>
        All original text, TCO models, and graphics on OfficePrintCost.com belong to {LEGAL_OWNER}. Automated scraping or bulk republication without written consent is prohibited.
      </p>
    </SimplePage>
  );
}
