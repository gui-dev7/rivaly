import type { MetadataRoute } from "next";
import { NAV, SITE } from "@/config/site";

/** As páginas do menu (o mapa do site legível fica em /sobre#mapa). */
export default function sitemap(): MetadataRoute.Sitemap {
  return NAV.map((item) => ({
    url: `${SITE.url}${item.href === "/" ? "" : item.href}`,
    changeFrequency: "weekly" as const,
    priority: item.href === "/" ? 1 : 0.6,
  }));
}
