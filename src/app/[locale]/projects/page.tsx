import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import SectionTitle from "@/components/SectionTitle";
import ProjectBrowser, { ProjectList } from "@/components/ProjectBrowser";
import JsonLd from "@/components/JsonLd";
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

  return (
    <div className="pt-16">
      <SectionTitle as="h1" label={t("label")} title={t("title")} sub={t("sub")} />
      {/* The filter reads the address, which the static page can't know. */}
      <Suspense fallback={<ProjectList category={null} />}>
        <ProjectBrowser />
      </Suspense>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("projects"), url: "/projects" },
        ])}
      />
    </div>
  );
}
