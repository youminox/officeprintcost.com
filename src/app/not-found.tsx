import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { getContextualAmazonProducts } from "@/lib/amazon";

export default function NotFound() {
  const products = getContextualAmazonProducts({ count: 3 });
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="wrap py-20 text-center">
          <p className="eyebrow justify-center">404 · Page Not Found</p>
          <h1 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold text-opcink">
            That Print Cost Guide Moved or Does Not Exist
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--muted)]">
            Jump into our 3-year printer TCO calculator, compare laser vs. ink tank cost per page, or explore all 813 small-office printing guides.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-primary">
              Back to Home
            </Link>
            <Link href="/printer-cost-per-page-calculator/" className="btn btn-lime">
              Open 3-Year TCO Calculator
            </Link>
            <Link href="/html-sitemap/" className="btn btn-ghost">
              Browse Full Sitemap
            </Link>
          </div>
          <div className="mt-12 text-left">
            <AmazonAffiliateBox
              variant="showcase"
              sectionTitle="Top Small-Office Printers & Low-CPP Supplies on Amazon US"
              products={products}
              source="not-found"
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
