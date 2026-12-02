import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { PROJECTS, getProject, nextProject } from "@/lib/data";
import {
  breadcrumbJsonLd,
  pageAlternates,
  pageOpenGraph,
  projectJsonLd,
  SITE_NAME,
} from "@/lib/metadata";
import ProjectView from "@/components/ProjectView";
import ProjectInfo from "@/components/ProjectInfo";
import NextProjectCTA from "@/components/NextProjectCTA";
import JsonLd from "@/components/JsonLd";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PROJECTS.map((p) => ({ locale, slug: p.slug }))
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  const t = await getTranslations({ locale, namespace: "data.projects" });
  // Search results show a short title and description saying what and where;
  // a new project without them falls back to its name and full text.
  const text = (key: string, fallback: string) =>
    t.has(`${slug}.${key}`) ? t(`${slug}.${key}`) : t(`${slug}.${fallback}`);
  const title = text("metaTitle", "title");
  const description = text("metaDescription", "description");
  return {
    title,
    description,
    alternates: pageAlternates(locale, `/projects/${slug}`),
    openGraph: pageOpenGraph(locale, `/projects/${slug}`, {
      title: `${title} | ${SITE_NAME}`,
      description,
      // The plain cover: link previews crop it, which would cut the watermark.
      images: [{ url: project.cover.plain }],
    }),
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const project = getProject(slug);
  if (!project) notFound();

  const t = await getTranslations("data.projects");
  const tt = await getTranslations("projectTypes");
  const tn = await getTranslations("nav");
  const title = t(`${slug}.title`);

  return (
    <div className="pt-16">
      <ProjectView title={title} images={project.images}>
        <ProjectInfo project={project} />
      </ProjectView>
      <NextProjectCTA project={nextProject(slug)} />

      <JsonLd
        data={projectJsonLd(project, locale, {
          title,
          description: t(`${slug}.description`),
          type: tt(project.type),
          location: t.has(`${slug}.location`) ? t(`${slug}.location`) : undefined,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("projects"), url: "/projects" },
          { name: title, url: `/projects/${slug}` },
        ])}
      />
    </div>
  );
}
