import type { MetadataRoute } from "next";
import { workRepository } from "@/lib/repository";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://wujie.example.com").replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/explore`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/submit`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/collections`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const workRoutes: MetadataRoute.Sitemap = workRepository.listWorks().map((w) => ({
    url: `${baseUrl}/work/${w.slug}`,
    lastModified: new Date(w.createdAt),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const creatorRoutes: MetadataRoute.Sitemap = workRepository.listCreators().map((c) => ({
    url: `${baseUrl}/creator/${encodeURIComponent(c.handle.replace(/^@/, ""))}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...workRoutes, ...creatorRoutes];
}
