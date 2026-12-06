import type { MetadataRoute } from "next";
import { workRepository } from "@/lib/repository";

const DEFAULT_SITE_URL = "https://wujie.coolmoli.online";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/explore`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/submit`, lastModified: now, changeFrequency: "weekly", priority: 0.75 },
    { url: `${baseUrl}/collections`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const works = workRepository.listWorks();

  const workRoutes: MetadataRoute.Sitemap = works.map((w) => ({
    url: `${baseUrl}/work/${w.slug}`,
    lastModified: new Date(w.createdAt),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const appRoutes: MetadataRoute.Sitemap = works
    .filter((w) => w.links.liveUrl?.startsWith(`${DEFAULT_SITE_URL}/apps/`))
    .map((w) => ({
      url: `${baseUrl}/apps/${w.slug}`,
      lastModified: new Date(w.createdAt),
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  const creatorRoutes: MetadataRoute.Sitemap = workRepository.listCreators().map((c) => ({
    url: `${baseUrl}/creator/${encodeURIComponent(c.handle.replace(/^@/, ""))}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...workRoutes, ...appRoutes, ...creatorRoutes];
}
