import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Cookie Policy | OfficePrintCost.com",
  description:
    "Cookie Policy for OfficePrintCost.com, operated by CARLOS EDEN LINGAN BORJA (Lima, Peru).",
  alternates: { canonical: `${SITE_URL}/cookie-policy/` },
};

export default function CookiePolicyPage() {
  return (
    <SimplePage
      title="Cookie Policy"
      subtitle="Essential local storage, Google AdSense cookies, and Amazon Associates attribution."
      path="/cookie-policy/"
    >
      <p>
        <strong>OfficePrintCost.com</strong> is operated by <strong>{LEGAL_OWNER}</strong>, domiciled in{" "}
        <strong>{LEGAL_LOCATION}</strong> (<a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>).
      </p>
      <h2>Types of Storage &amp; Cookies Used</h2>
      <ul>
        <li><strong>Local Storage (Functional):</strong> Preserves your AI Print Cost Advisor conversation thread (<code>opc_chat_session_id</code>, <code>opc_visitor_id</code>) so follow-up questions keep context.</li>
        <li><strong>Advertising Cookies:</strong> Google AdSense may set cookies to deliver and measure display ads. You can manage Google ad personalization in your Google Ads Settings.</li>
        <li><strong>Amazon Referral Cookies:</strong> When you click an Amazon product link, Amazon sets its standard referral attribution cookie for qualifying purchases.</li>
      </ul>
    </SimplePage>
  );
}
