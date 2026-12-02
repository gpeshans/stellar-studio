import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/data";
import { QUOTE_SERVICES } from "@/lib/enquiry";
import { routing } from "@/i18n/routing";
import { pageUrl, SITE_URL } from "@/lib/metadata";

// No lastModified: the build time would mark every page as changed on every
// deploy, and search engines learn to ignore dates that are always new.
export default function sitemap(): MetadataRoute.Sitemap {
  function alternates(path: string) {
    const languages: Record<string, string> = {};
    for (const locale of routing.locales) {
      languages[locale] = pageUrl(locale, path);
    }
    languages["x-default"] = pageUrl(routing.defaultLocale, path);
    return { languages };
  }

  const staticPaths = [
    { path: "", priority: 1, changeFrequency: "monthly" as const },
    { path: "/projects", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/studio", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/services", priority: 0.7, changeFrequency: "monthly" as const },
    ...QUOTE_SERVICES.map((service) => ({
      path: `/services/${service}`,
      priority: 0.8,
      changeFrequency: "monthly" as const,
    })),
    { path: "/contact", priority: 0.6, changeFrequency: "yearly" as const },
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const page of staticPaths) {
      entries.push({
        url: pageUrl(locale, page.path),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: alternates(page.path),
      });
    }

    for (const project of PROJECTS) {
      const path = `/projects/${project.slug}`;
      entries.push({
        url: pageUrl(locale, path),
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: alternates(path),
        // So Google Images can find every photo of the project.
        images: project.images.map((image) => `${SITE_URL}${image.src}`),
      });
    }
  }

  return entries;
}
