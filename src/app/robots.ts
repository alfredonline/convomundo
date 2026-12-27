import type { MetadataRoute } from "next";
import { SITE_BASE_URL } from "@/lib/constants";

// Searches and filtered views are left crawlable so that their noindex tag can be read.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_BASE_URL}/sitemap.xml`,
  };
}
