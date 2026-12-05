import Link from "next/link";
import ResponsiveImg from "../ResponsiveImg";

export interface OfficeScenarioCard {
  img: string;
  t: string;
  d: string;
  href: string;
  alt: string;
}

export default function OfficeScenariosCarousel({
  scenarios,
}: {
  scenarios: OfficeScenarioCard[];
}) {
  return (
    <section className="bg-gradient-to-b from-white to-[#f1f7fc] py-20">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Real US Office Profiles</span>
            <h2 className="section-title mt-2 text-opcink">
              Printing Cost Playbooks by Small-Office Workflow
            </h2>
          </div>
          <Link
            href="/small-office-printing-costs-by-industry/"
            className="btn btn-ghost text-xs"
          >
            All 65 Industry Guides →
          </Link>
        </div>

        <div className="no-scrollbar mt-8 flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
          {scenarios.map((s) => (
            <Link
              key={s.t}
              href={s.href}
              className="group relative flex w-[280px] sm:w-[310px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-slate-200">
                <ResponsiveImg
                  src={s.img}
                  alt={s.alt}
                  sizes="320px"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-extrabold text-opcink group-hover:text-opccyan transition">
                  {s.t}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                  {s.d}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
