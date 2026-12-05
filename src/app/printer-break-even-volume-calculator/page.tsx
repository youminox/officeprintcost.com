import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import BreakEvenVolumeTool from "@/components/BreakEvenVolumeTool";
import ClientEffects from "@/components/ClientEffects";
import { SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Printer Break-Even Page Volume Calculator | OfficePrintCost.com",
  description:
    "Calculate at how many total pages paying more upfront for a lower cost-per-page office printer pays off completely.",
  alternates: { canonical: `${SITE_URL}/printer-break-even-volume-calculator/` },
};

export default function BreakEvenCalcPage() {
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="bg-gradient-to-b from-opcsky via-white to-white py-12 border-b border-[var(--line)]">
          <div className="wrap">
            <Breadcrumbs
              items={[
                {
                  name: "Printer Break-Even Volume Calculator",
                  href: "/printer-break-even-volume-calculator/",
                },
              ]}
            />
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold text-opcink">
              Printer Break-Even Page Volume Solver
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[var(--muted)]">
              Find the exact total page count and month where paying more upfront for a lower-CPP office printer beats a cheap starter machine.
            </p>
          </div>
        </section>
        <section className="wrap py-10 pb-20">
          <BreakEvenVolumeTool />
        </section>
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}
