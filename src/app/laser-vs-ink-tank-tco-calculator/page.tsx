import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import LaserVsInkTankTool from "@/components/LaserVsInkTankTool";
import ClientEffects from "@/components/ClientEffects";
import { SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Laser vs. Ink Tank 3-Year TCO Calculator | OfficePrintCost.com",
  description:
    "Side-by-side 3-year total cost comparison between office laser printers and EcoTank/MegaTank ink tank printers with idle purge overhead.",
  alternates: { canonical: `${SITE_URL}/laser-vs-ink-tank-tco-calculator/` },
};

export default function LaserVsTankCalcPage() {
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="bg-gradient-to-b from-opcsky via-white to-white py-12 border-b border-[var(--line)]">
          <div className="wrap">
            <Breadcrumbs
              items={[
                {
                  name: "Laser vs. Ink Tank TCO Calculator",
                  href: "/laser-vs-ink-tank-tco-calculator/",
                },
              ]}
            />
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold text-opcink">
              Laser vs. Ink Tank 3-Year TCO Calculator
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[var(--muted)]">
              See whether monochrome/color toner or refillable ink tank bottles win over 36 months at your exact monthly B&amp;W and color print volume.
            </p>
          </div>
        </section>
        <section className="wrap py-10 pb-20">
          <LaserVsInkTankTool />
        </section>
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}
