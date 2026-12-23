import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact | OfficePrintCost.com",
  description:
    "Contact CARLOS EDEN LINGAN BORJA regarding OfficePrintCost.com print TCO benchmarks, corrections, or legal inquiries.",
  alternates: { canonical: `${SITE_URL}/contact/` },
};

export default function ContactPage() {
  return (
    <SimplePage
      title="Contact Us"
      subtitle="Reach the publisher for printer yield updates, data corrections, or compliance inquiries."
      path="/contact/"
    >
      <p>
        <strong>OfficePrintCost.com</strong> is published and maintained by <strong>{LEGAL_OWNER}</strong>, domiciled in{" "}
        <strong>{LEGAL_LOCATION}</strong>.
      </p>
      <ul>
        <li>
          <strong>Owner &amp; Operator:</strong> {LEGAL_OWNER}
        </li>
        <li>
          <strong>Domicile:</strong> {LEGAL_LOCATION}
        </li>
        <li>
          <strong>Email:</strong> <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>
        </li>
      </ul>
      <p>
        For questions about printer specs, OEM or compatible cartridge yields, or corrections to any benchmark table, email{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> or ask our AI Print Cost Advisor directly on any page.
      </p>
    </SimplePage>
  );
}
