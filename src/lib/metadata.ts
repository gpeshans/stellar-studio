import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import type { Project } from "./types";
import { CONTACT } from "./contact";
import { FOUNDER_PHOTO, SERVICES, STATS, serviceAnchor } from "./data";
import { isQuoteService } from "./enquiry";

/** The site's public address, for canonical URLs, the sitemap and structured data. */
export const SITE_URL = "https://stellararchitecture.com";
/** The studio's name everywhere: titles, structured data, llms.txt, the footer. */
export const SITE_NAME = "Stellar Architecture";

/** The title of the English root 404 page, for addresses outside /mk, /en and /sq. */
export const NOT_FOUND_TITLE = `Page not found | ${SITE_NAME}`;

/** The link-preview image for pages without their own; `npm run images` builds it. */
const SHARE_IMAGE = { url: "/og-default.jpg", width: 1200, height: 630 };

const OG_LOCALES: Record<string, string> = { en: "en_US", mk: "mk_MK", sq: "sq_AL" };

// Ids that join the structured data on every page into one studio.
const STUDIO_ID = `${SITE_URL}/#studio`;
const FOUNDER_ID = `${SITE_URL}/#founder`;

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/** A page's address in a language. The home page's path is "". */
export function pageUrl(locale: string, path: string) {
  return `${SITE_URL}/${locale}${path}`;
}

/** The page's markdown version, for LLMs and agents, e.g. /en/studio.md. */
export function markdownUrl(locale: string, path: string) {
  return `${pageUrl(locale, path)}.md`;
}

/**
 * A page's canonical address, the same page in each language, and its
 * markdown version. x-default is the Macedonian page, which the bare domain
 * opens.
 */
export function pageAlternates(locale: string, path: string): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const language of routing.locales) languages[language] = pageUrl(language, path);
  languages["x-default"] = pageUrl(routing.defaultLocale, path);

  return {
    canonical: pageUrl(locale, path),
    languages,
    types: { "text/markdown": markdownUrl(locale, path) },
  };
}

/** Open Graph fields every page shares. */
export function openGraphDefaults(locale: string): OpenGraph {
  return {
    type: "website",
    siteName: SITE_NAME,
    locale: OG_LOCALES[locale] ?? OG_LOCALES.en,
    alternateLocale: routing.locales
      .filter((language) => language !== locale)
      .map((language) => OG_LOCALES[language]),
    images: [SHARE_IMAGE],
  };
}

/**
 * A page's Open Graph. Next.js replaces the layout's openGraph with a page's
 * instead of merging the two, so each page starts from the shared fields.
 */
export function pageOpenGraph(
  locale: string,
  path: string,
  page: { title: string; description: string; images?: { url: string }[] }
): OpenGraph {
  return { ...openGraphDefaults(locale), url: pageUrl(locale, path), ...page };
}

const POSTAL_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: CONTACT.address.street,
  addressLocality: CONTACT.address.city,
  postalCode: CONTACT.address.postalCode,
  addressCountry: CONTACT.address.country,
};

/**
 * Structured data for every page: the studio, Brankica and the website as
 * one linked graph, in the page's language. Keep it to what the site shows;
 * search engines ignore claims the page doesn't make.
 */
export async function siteJsonLd(locale: string) {
  const t = await getTranslations({ locale });
  const profiles = (owner: "studio" | "founder") =>
    CONTACT.social.filter((profile) => profile.owner === owner).map((profile) => profile.url);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": STUDIO_ID,
        name: SITE_NAME,
        // Earlier names: the site's until December 2026, and Google Maps'.
        alternateName: ["Stellar Architecture Studio", "Stellar.Architecture"],
        description: t("llms.summary"),
        url: pageUrl(locale, ""),
        logo: { "@type": "ImageObject", url: `${SITE_URL}/apple-icon.png`, width: 180, height: 180 },
        image: `${SITE_URL}${SHARE_IMAGE.url}`,
        foundingDate: STATS.find((stat) => stat.key === "established")?.value,
        founder: { "@id": FOUNDER_ID },
        email: CONTACT.email,
        telephone: CONTACT.phoneE164,
        address: POSTAL_ADDRESS,
        geo: { "@type": "GeoCoordinates", ...CONTACT.geo },
        hasMap: CONTACT.mapsUrl,
        openingHours: CONTACT.openingHours,
        knowsLanguage: routing.locales,
        sameAs: profiles("studio"),
        contactPoint: {
          "@type": "ContactPoint",
          email: CONTACT.email,
          telephone: CONTACT.phoneE164,
          contactType: "customer service",
          availableLanguage: routing.locales,
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: t("nav.services"),
          itemListElement: SERVICES.map((key) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: t(`data.services.${key}.title`),
              description: t(`data.services.${key}.summary`),
              // Architecture and Interiors have their own pages; the rest are on About.
              url: isQuoteService(key)
                ? pageUrl(locale, `/services/${key}`)
                : `${pageUrl(locale, "/studio")}#${serviceAnchor(key)}`,
            },
          })),
        },
      },
      {
        "@type": "Person",
        "@id": FOUNDER_ID,
        name: t("studio.founder.name"),
        jobTitle: t("studio.founder.role"),
        image: `${SITE_URL}${FOUNDER_PHOTO}`,
        worksFor: { "@id": STUDIO_ID },
        sameAs: profiles("founder"),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: routing.locales,
        publisher: { "@id": STUDIO_ID },
      },
    ],
  };
}

/** Breadcrumbs for a page; names come translated from the page. */
export function breadcrumbJsonLd(
  locale: string,
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: pageUrl(locale, item.url === "/" ? "" : item.url),
    })),
  };
}

/** Structured data for a project page, in the page's language. */
export function projectJsonLd(
  project: Project,
  locale: string,
  text: { title: string; description: string; type: string; location?: string }
) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: text.title,
    description: text.description,
    image: project.images.map((image) => `${SITE_URL}${image.src}`),
    url: pageUrl(locale, `/projects/${project.slug}`),
    inLanguage: locale,
    creator: { "@type": "ProfessionalService", "@id": STUDIO_ID, name: SITE_NAME },
    ...(text.location && {
      locationCreated: { "@type": "Place", name: text.location },
    }),
    ...(project.year && { dateCreated: project.year }),
    genre: text.type,
  };
}
