import type { MetadataRoute } from "next";
import { PUBLISHED, SITE_URL, getAllContent } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    { url: `${SITE_URL}/`, priority: 1.0, changeFrequency: "weekly" as const },
    { url: `${SITE_URL}/printer-cost-per-page-calculator/`, priority: 0.95, changeFrequency: "weekly" as const },
    { url: `${SITE_URL}/laser-vs-ink-tank-tco-calculator/`, priority: 0.9, changeFrequency: "weekly" as const },
    { url: `${SITE_URL}/printer-break-even-volume-calculator/`, priority: 0.9, changeFrequency: "weekly" as const },
    { url: `${SITE_URL}/about/`, priority: 0.5, changeFrequency: "monthly" as const },
    { url: `${SITE_URL}/carlos-eden-lingan-borja/`, priority: 0.6, changeFrequency: "monthly" as const },
    { url: `${SITE_URL}/contact/`, priority: 0.5, changeFrequency: "monthly" as const },
    { url: `${SITE_URL}/editorial-policy/`, priority: 0.4, changeFrequency: "monthly" as const },
    { url: `${SITE_URL}/affiliate-disclosure/`, priority: 0.4, changeFrequency: "monthly" as const },
    { url: `${SITE_URL}/privacy-policy/`, priority: 0.4, changeFrequency: "monthly" as const },
    { url: `${SITE_URL}/cookie-policy/`, priority: 0.4, changeFrequency: "monthly" as const },
    { url: `${SITE_URL}/terms-of-use/`, priority: 0.4, changeFrequency: "monthly" as const },
    { url: `${SITE_URL}/html-sitemap/`, priority: 0.5, changeFrequency: "weekly" as const },
  ].map((r) => ({ ...r, lastModified: PUBLISHED }));

  const articleRoutes = getAllContent().map((a) => ({
    url: `${SITE_URL}${a.path}`,
    lastModified: a.dateModified || PUBLISHED,
    changeFrequency: a.isPillar ? ("weekly" as const) : ("monthly" as const),
    priority: a.isPillar ? 0.9 : a.isTransactional ? 0.85 : 0.8,
  }));

  return [...staticRoutes, ...articleRoutes];
}
