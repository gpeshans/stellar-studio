import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";

// Every crawler is welcome, AI ones included: we want the studio to be found.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
