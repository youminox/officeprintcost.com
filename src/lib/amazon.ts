import productsData from "@/data/amazon-products.json";

export const AMAZON_TAG_US = "officeprintcost.com-20";
export const AMAZON_TAG_ES = "officeprintcost.com-21";

export type AmazonStoreRegion = "US" | "ES";

export interface AmazonProduct {
  id: string;
  category: string;
  badge: string;
  brand: string;
  title: string;
  subtitle: string;
  specs: Record<string, string>;
  bestForTech: string;
  features: string[];
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

export const AMAZON_PRODUCTS: AmazonProduct[] = productsData as unknown as AmazonProduct[];

const BY_ID = new Map<string, AmazonProduct>(
  AMAZON_PRODUCTS.map((p) => [p.id, p])
);

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") return "US";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}

export function buildAmazonUrl(
  product: AmazonProduct,
  region: AmazonStoreRegion = "US"
): string {
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${encodeURIComponent(
      product.queryES
    )}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(
    product.queryUS
  )}&tag=${AMAZON_TAG_US}`;
}

export function getAmazonProductById(id: string): AmazonProduct | undefined {
  return BY_ID.get(id);
}

export function getProductsByIds(ids?: string[], count = 3): AmazonProduct[] {
  const out: AmazonProduct[] = [];
  const used = new Set<string>();
  if (Array.isArray(ids)) {
    for (const id of ids) {
      const p = BY_ID.get(id);
      if (p && !used.has(p.id)) {
        used.add(p.id);
        out.push(p);
      }
    }
  }
  for (const p of AMAZON_PRODUCTS) {
    if (out.length >= count) break;
    if (!used.has(p.id)) {
      used.add(p.id);
      out.push(p);
    }
  }
  return out.slice(0, Math.max(count, out.length));
}

export function getContextualAmazonProducts(opts: {
  productIds?: string[];
  pillar?: string;
  slug?: string;
  tech?: string;
  count?: number;
}): AmazonProduct[] {
  const count = opts.count ?? 3;
  if (opts.productIds && opts.productIds.length > 0) {
    return getProductsByIds(opts.productIds, count);
  }

  const hay = `${opts.pillar || ""} ${opts.slug || ""} ${opts.tech || ""}`.toLowerCase();
  const scored = AMAZON_PRODUCTS.map((p, idx) => {
    let score = 0;
    if (opts.tech && p.bestForTech.toLowerCase() === opts.tech.toLowerCase()) score += 8;
    if (/tn830|tn760|tn880|tn920|tn229|tn227|tn436|148x|134x|58x|206x|210x|414x|057|067|069|toner/.test(hay) && p.category === "compatible-and-oem-toner-cartridges") score += 6;
    if (/502|522|532|542|gi-26|gi26|gi20|gi21|32xl|lc406|ecotank|megatank|bottle|ink/.test(hay) && p.category === "ink-tank-bottles-and-high-yield-ink") score += 6;
    if (/dr830|dr730|dr920|dr229|wt229|t04d1|c9345|mc-g|drum|maintenance|surge/.test(hay) && p.category === "drum-units-maintenance-boxes-and-parts") score += 6;
    if (/paper|20lb|24lb|28lb|legal|11x17|ledger|stand|scanner/.test(hay) && p.category === "office-printer-paper-and-print-station-gear") score += 6;
    if (/printer|laser|supertank|review|best-/.test(hay) && p.category === "best-small-office-printers") score += 4;
    const hash = Array.from(hay).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 997, 7);
    return { p, score: score * 100 - ((idx + hash) % 37) };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.p);
}
