import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { AFFILIATE_DISCLOSURE, LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Affiliate Disclosure | OfficePrintCost.com",
  description:
    "Amazon Associates Program disclosure for OfficePrintCost.com (officeprintcost.com-20), operated by CARLOS EDEN LINGAN BORJA.",
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <SimplePage
      title="Affiliate Disclosure"
      subtitle="FTC and Amazon Associates transparency notice."
      path="/affiliate-disclosure/"
    >
      <p>
        <strong>{AFFILIATE_DISCLOSURE}</strong>
      </p>
      <p>
        <strong>OfficePrintCost.com</strong> is owned and operated by <strong>{LEGAL_OWNER}</strong>, domiciled in{" "}
        <strong>{LEGAL_LOCATION}</strong> (<a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>).
      </p>
      <p>
        When you click a product card or comparison button pointing to Amazon.com (<code>officeprintcost.com-20</code>) or Amazon.es (<code>officeprintcost.com-21</code>) and complete a qualifying purchase, we may earn a small referral commission at zero additional cost to your business. Affiliate commissions never alter our cost-per-page formulas or break-even calculations.
      </p>
    </SimplePage>
  );
}
