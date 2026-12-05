import Link from "next/link";
import type { Block } from "@/lib/content";
import Inline, { slugify } from "./Inline";

const CALLOUT_STYLES: Record<
  "benchmark" | "warning" | "compliance" | "tip",
  { wrap: string; label: string; icon: string }
> = {
  benchmark: {
    wrap: "border-[#0284c7]/35 bg-[#f1f7fc]",
    label: "TCO Cost Benchmark",
    icon: "📊",
  },
  warning: {
    wrap: "border-amber-300 bg-amber-50/90",
    label: "Hidden Cost Alert",
    icon: "⚠️",
  },
  compliance: {
    wrap: "border-emerald-300 bg-emerald-50/85",
    label: "ISO & Warranty Rule",
    icon: "🖨️",
  },
  tip: {
    wrap: "border-[#10b981]/35 bg-[#ecfdf5]",
    label: "Small-Office Strategy",
    icon: "💡",
  },
};

export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-fx">
      {blocks.map((b, i) => {
        if (b.type === "h2") {
          const id = slugify(b.text);
          return (
            <h2 key={i} id={id}>
              {b.text}
            </h2>
          );
        }
        if (b.type === "h3") {
          return <h3 key={i}>{b.text}</h3>;
        }
        if (b.type === "p") {
          return (
            <p key={i}>
              <Inline text={b.text} />
            </p>
          );
        }
        if (b.type === "ul") {
          return (
            <ul key={i}>
              {b.items.map((it, j) => (
                <li key={j}>
                  <Inline text={it} />
                </li>
              ))}
            </ul>
          );
        }
        if (b.type === "ol") {
          return (
            <ol key={i}>
              {b.items.map((it, j) => (
                <li key={j}>
                  <Inline text={it} />
                </li>
              ))}
            </ol>
          );
        }
        if (b.type === "table") {
          return (
            <div key={i} className="my-7 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white shadow-sm">
              {b.caption && (
                <p className="border-b border-[var(--line)] bg-slate-50 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  {b.caption}
                </p>
              )}
              <table>
                <thead>
                  <tr>
                    {b.headers.map((h, j) => (
                      <th key={j}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((cell, ci) => (
                        <td key={ci}>
                          <Inline text={String(cell)} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (b.type === "callout") {
          const st = CALLOUT_STYLES[b.variant] || CALLOUT_STYLES.tip;
          return (
            <aside
              key={i}
              className={`my-6 rounded-2xl border p-5 ${st.wrap}`}
            >
              <p className="text-xs font-extrabold uppercase tracking-wider text-opcink">
                {st.icon} {b.title || st.label}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                <Inline text={b.text} />
              </p>
            </aside>
          );
        }
        if (b.type === "steps") {
          return (
            <div key={i} className="my-7 grid gap-3">
              {b.items.map((st, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 rounded-2xl border border-[var(--line)] bg-white p-4"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-opccyan font-display text-xs font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-display text-base font-bold text-opcink">
                      {st.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                      <Inline text={st.text} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          );
        }
        if (b.type === "cta") {
          return (
            <div
              key={i}
              className="my-8 flex flex-col gap-4 rounded-2xl bg-[#071320] p-6 text-white sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="font-display text-base sm:text-lg font-bold leading-snug">
                {b.text}
              </p>
              <Link
                href="/printer-cost-per-page-calculator/"
                className="btn btn-lime shrink-0 !px-5 !py-2.5 text-xs"
              >
                Open 3-Year TCO Calculator →
              </Link>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}
