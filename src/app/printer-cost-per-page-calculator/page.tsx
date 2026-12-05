import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import CalculatorWidget from "@/components/CalculatorWidget";
import ClientEffects from "@/components/ClientEffects";
import { SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Printer Cost Per Page & 3-Year TCO Calculator | OfficePrintCost.com",
  description:
    "Calculate exact cost per page, 36-month laser vs. ink tank TCO, and break-even page volume across 75 US small-office printers.",
  alternates: { canonical: `${SITE_URL}/printer-cost-per-page-calculator/` },
};

export default function CalculatorPage() {
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="bg-gradient-to-b from-opcsky via-white to-white py-12 border-b border-[var(--line)]">
          <div className="wrap">
            <Breadcrumbs
              items={[
                {
                  name: "Printer Cost-Per-Page & 3-Year TCO Calculator",
                  href: "/printer-cost-per-page-calculator/",
                },
              ]}
            />
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold text-opcink">
              Printer Cost Per Page &amp; 3-Year TCO Calculator
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[var(--muted)]">
              Compare any two laser or refillable ink tank printers by upfront price, inbox starter yield, replacement toner/ink cost, separate drum unit, and monthly B&amp;W/color volume.
            </p>
          </div>
        </section>
        <section className="wrap py-10 pb-20">
          <CalculatorWidget />
        </section>
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}
