import type { MetadataRoute } from "next";

const DEFAULT_SITE_URL = "https://wujie.coolmoli.online";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/preview/", "/profile", "/api/auth/", "/api/profile", "/api/interactions"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
