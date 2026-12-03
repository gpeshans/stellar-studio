import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import WorkGrid from "@/components/WorkGrid";
import JsonLd from "@/components/JsonLd";
import { PROJECT_FILTERS, PROJECTS } from "@/lib/data";
import {
  breadcrumbJsonLd,
  pageAlternates,
  pageOpenGraph,
  SITE_NAME,
} from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("projectsTitle"),
    description: t("projectsDesc"),
    alternates: pageAlternates(locale, "/projects"),
    openGraph: pageOpenGraph(locale, "/projects", {
      title: `${t("projectsTitle")} | ${SITE_NAME}`,
      description: t("projectsDesc"),
    }),
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("projects");
  const tn = await getTranslations("nav");

  // Work: every project, three to a row, with filters above. The header says
  // which page this is, so the heading is for screen readers and search engines only.
  return (
    <div className="px-side pt-[calc(var(--spacing-hpad)*0.4)] pb-sec">
      <h1 className="sr-only">{t("title")}</h1>
      <WorkGrid projects={PROJECTS} filters={PROJECT_FILTERS} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("projects"), url: "/projects" },
        ])}
      />
    </div>
  );
}
