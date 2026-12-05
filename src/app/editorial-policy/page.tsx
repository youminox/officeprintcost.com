import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Editorial Policy | OfficePrintCost.com",
  description:
    "How OfficePrintCost.com audits ISO/IEC page yields, 3-year printer TCO math, and break-even thresholds.",
  alternates: { canonical: `${SITE_URL}/editorial-policy/` },
};

export default function EditorialPolicyPage() {
  return (
    <SimplePage
      title="Editorial Policy & TCO Methodology"
      subtitle="Transparent ISO/IEC yield formulas, starter cartridge accounting, and strict independence."
      path="/editorial-policy/"
    >
      <p>
        All editorial content on <strong>OfficePrintCost.com</strong> is published under the oversight of{" "}
        <strong>{LEGAL_OWNER}</strong> ({LEGAL_LOCATION} · <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>).
      </p>
      <h2>Calculation Standards</h2>
      <ul>
        <li><strong>ISO/IEC Yield Baselines:</strong> Standard page yields reference ISO/IEC 19752 (mono laser), ISO/IEC 19798 (color laser), and ISO/IEC 24711 (inkjet) 5% coverage benchmarks, with explicit multipliers for dense 10% contracts and 20% graphics.</li>
        <li><strong>Inbox Starter Accounting:</strong> Our 36-month TCO engine deducts included starter cartridge or inbox bottle capacity before counting replacement purchases.</li>
        <li><strong>Separate Drums &amp; Waste Boxes:</strong> Two-piece laser drums (e.g., Brother DR830/DR229CL) and EcoTank/MegaTank maintenance boxes (T04D1/C9345/MC-G01) are amortized across rated page life.</li>
      </ul>
    </SimplePage>
  );
}
