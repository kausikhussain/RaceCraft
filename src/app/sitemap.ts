import type { MetadataRoute } from "next";
import { KTM_INDIA_CATALOG } from "@/data/bikes";
import { EDITORIAL_DISPATCHES } from "@/data/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
  const now = new Date();

  const staticRoutes = [
    "",
    "/models",
    "/compare",
    "/pricing",
    "/archives",
    "/dealers",
    "/ownership",
    "/experiences",
    "/legal",
  ].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.85,
    })
  );

  const modelRoutes = KTM_INDIA_CATALOG.map((bike) => ({
    url: `${base}/models/${bike.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const archiveRoutes = EDITORIAL_DISPATCHES.map((item) => ({
    url: `${base}/archives/${item.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.72,
  }));

  return [...staticRoutes, ...modelRoutes, ...archiveRoutes];
}
