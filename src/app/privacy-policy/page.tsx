import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy Policy | OfficePrintCost.com",
  description:
    "Privacy Policy for OfficePrintCost.com, owned and operated by CARLOS EDEN LINGAN BORJA (Lima, Peru).",
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <SimplePage
      title="Privacy Policy"
      subtitle="How OfficePrintCost.com handles analytics, AI chat sessions, and advertising."
      path="/privacy-policy/"
    >
      <p>
        This Privacy Policy governs <strong>OfficePrintCost.com</strong> (<code>https://officeprintcost.com</code>), owned and operated by{" "}
        <strong>{LEGAL_OWNER}</strong>, domiciled in <strong>{LEGAL_LOCATION}</strong>, contact email{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
      <h2>1. Data Collected</h2>
      <p>
        Our interactive printer cost calculators run inside your browser without storing personal financial records. When you voluntarily use our AI Print Cost Advisor chat widget, your submitted questions, page URL, and an anonymous browser visitor identifier are stored in our database to answer your query and improve calculation quality.
      </p>
      <h2>2. Advertising &amp; Affiliate Links</h2>
      <p>
        OfficePrintCost.com displays advertisements via Google AdSense (<code>pub-1070738569472471</code>) and outbound affiliate links to Amazon.com (<code>officeprintcost.com-20</code>) and Amazon.es (<code>officeprintcost.com-21</code>). Third-party vendors may use cookies to serve relevant ads or attribute qualifying purchases.
      </p>
      <h2>3. Contact</h2>
      <p>
        To request deletion of a chat session or ask privacy questions, write to{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
