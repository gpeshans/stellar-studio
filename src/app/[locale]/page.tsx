import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HomeSlides from "@/components/HomeSlides";
import { pageAlternates, pageOpenGraph, SITE_NAME } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: { absolute: `${t("homeTitle")} | ${SITE_NAME}` },
    alternates: pageAlternates(locale, ""),
    openGraph: pageOpenGraph(locale, "", {
      title: `${t("homeTitle")} | ${SITE_NAME}`,
      description: t("description"),
    }),
  };
}

/** The home page: the slideshow, then the footer every page ends with. */
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HomeSlides />;
}
